import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { toast } from "sonner";
import {
  Cart, PackSize, ProductHandle, shopifyConfigured,
  cartCreate, cartFetch, cartLinesAdd, cartLinesRemove, cartLinesUpdate, variantId,
} from "@/lib/shopify";

interface CartState {
  cart: Cart | null;
  open: boolean;
  busy: boolean;
  setOpen: (o: boolean) => void;
  add: (handle: ProductHandle, pack: PackSize, opts?: { subscribe?: boolean; note?: string }) => Promise<void>;
  setQty: (lineId: string, qty: number) => Promise<void>;
  remove: (lineId: string) => Promise<void>;
}

const Ctx = createContext<CartState | null>(null);
export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

const KEY = "blp-cart-id";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Restore cart across visits — Shopify keeps it ~10 days
  useEffect(() => {
    if (!shopifyConfigured) return;
    const id = localStorage.getItem(KEY);
    if (!id) return;
    cartFetch(id).then((c) => { if (c) setCart(c); else localStorage.removeItem(KEY); }).catch(() => {});
  }, []);

  const commit = (c: Cart) => { setCart(c); localStorage.setItem(KEY, c.id); };

  const run = useCallback(async (fn: () => Promise<Cart>) => {
    setBusy(true);
    try { commit(await fn()); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Cart error"); throw e; }
    finally { setBusy(false); }
  }, []);

  const add = useCallback<CartState["add"]>(async (handle, pack, opts) => {
    if (!shopifyConfigured) { toast.error("Store is not connected yet"); return; }
    const attributes = [
      ...(opts?.subscribe ? [{ key: "Subscribe monthly", value: "Yes (5% off)" }] : []),
      ...(opts?.note ? [{ key: "Dosing", value: opts.note }] : []),
    ];
    const merchandiseId = await variantId(handle, pack);
    const line = { merchandiseId, quantity: 1, attributes };
    await run(() => (cart ? cartLinesAdd(cart.id, [line]) : cartCreate([line])));
    setOpen(true);
  }, [cart, run]);

  const setQty = useCallback<CartState["setQty"]>(async (lineId, qty) => {
    if (!cart) return;
    await run(() => (qty <= 0 ? cartLinesRemove(cart.id, [lineId]) : cartLinesUpdate(cart.id, [{ id: lineId, quantity: qty }])));
  }, [cart, run]);

  const remove = useCallback<CartState["remove"]>(async (lineId) => {
    if (!cart) return;
    await run(() => cartLinesRemove(cart.id, [lineId]));
  }, [cart, run]);

  return <Ctx.Provider value={{ cart, open, busy, setOpen, add, setQty, remove }}>{children}</Ctx.Provider>;
};

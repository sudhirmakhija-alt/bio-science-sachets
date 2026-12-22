import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Minus, Plus, ArrowRight, ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/components/CartContext";

const FREE_SHIP = 2999;
const ACCENT: Record<string, string> = {
  "joint-balance": "hsl(var(--joint))",
  "gut-balance":   "hsl(var(--gut))",
  "vital-balance": "hsl(var(--vital))",
};
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const CartDrawer = () => {
  const { cart, open, busy, setOpen, setQty, remove } = useCart();
  const reduced = useReducedMotion();
  const subtotal = Number(cart?.cost.subtotalAmount.amount ?? 0);
  const lines = cart?.lines.nodes ?? [];
  const toFree = Math.max(0, FREE_SHIP - subtotal);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            key="drawer"
            role="dialog" aria-label="Your cart"
            className="fixed top-0 right-0 z-[100] h-full w-full max-w-[420px] bg-background flex flex-col shadow-2xl"
            initial={{ x: reduced ? 0 : "100%" }} animate={{ x: 0 }} exit={{ x: reduced ? 0 : "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="flex items-center justify-between px-6 h-[72px] border-b border-border">
              <span className="font-display font-black text-lg">Your cart</span>
              <button onClick={() => setOpen(false)} aria-label="Close cart" className="w-11 h-11 -mr-3 flex items-center justify-center text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground px-6 text-center">
                <ShoppingBag className="w-8 h-8 opacity-40" />
                <p className="t-body">Nothing here yet.</p>
                <a href="#buy" onClick={() => setOpen(false)} className="text-xs font-semibold underline underline-offset-2">See the three formulas</a>
              </div>
            ) : (
              <>
                {/* Free shipping nudge */}
                <div className="px-6 pt-4">
                  <p className="t-small text-muted-foreground mb-1.5">
                    {toFree > 0 ? <>Add <b className="text-foreground">{inr(toFree)}</b> more for free shipping</> : <b className="text-foreground">Free shipping unlocked</b>}
                  </p>
                  <div className="h-1 rounded-full bg-border overflow-hidden">
                    <motion.div className="h-full bg-foreground" initial={false} animate={{ width: `${Math.min(100, (subtotal / FREE_SHIP) * 100)}%` }} transition={{ duration: 0.5 }} />
                  </div>
                </div>

                <ul className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-border">
                  {lines.map((l) => {
                    const handle = l.merchandise.product.handle;
                    const sub = l.attributes.find((a) => a.key === "Subscribe monthly");
                    const dosing = l.attributes.find((a) => a.key === "Dosing");
                    return (
                      <li key={l.id} className="py-4 flex gap-4">
                        {l.merchandise.product.featuredImage ? (
                          <img src={l.merchandise.product.featuredImage.url} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0 border border-border" />
                        ) : (
                          <span className="mt-1.5 w-2.5 h-2.5 rounded-full shrink-0" style={{ background: ACCENT[handle] ?? "hsl(var(--foreground))" }} />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-3">
                            <span className="font-semibold text-sm leading-tight">{l.merchandise.product.title}</span>
                            <span className="text-sm font-bold tabular-nums">{inr(Number(l.merchandise.price.amount) * l.quantity)}</span>
                          </div>
                          <p className="t-small text-muted-foreground mt-0.5">
                            {l.merchandise.title}{sub && " · monthly, 5% off"}
                          </p>
                          {dosing && <p className="t-small text-muted-foreground">{dosing.value}</p>}
                          <div className="flex items-center justify-between mt-2.5">
                            <div className="inline-flex items-center border border-border rounded-lg">
                              <button disabled={busy} onClick={() => setQty(l.id, l.quantity - 1)} aria-label="Decrease" className="w-9 h-9 flex items-center justify-center hover:bg-muted/50 disabled:opacity-40"><Minus className="w-3 h-3" /></button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums">{l.quantity}</span>
                              <button disabled={busy} onClick={() => setQty(l.id, l.quantity + 1)} aria-label="Increase" className="w-9 h-9 flex items-center justify-center hover:bg-muted/50 disabled:opacity-40"><Plus className="w-3 h-3" /></button>
                            </div>
                            <button disabled={busy} onClick={() => remove(l.id)} className="t-small py-2 text-muted-foreground hover:text-foreground underline underline-offset-2">Remove</button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <footer className="px-6 py-5 border-t border-border">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-bold tabular-nums">{inr(subtotal)}</span>
                  </div>
                  <p className="t-small text-muted-foreground mb-4">Shipping and any discount calculated at checkout. UPI, cards and cash on delivery.</p>
                  <a
                    href={cart!.checkoutUrl}
                    className={`btn-press w-full flex items-center justify-center gap-2 py-3.5 rounded-lg text-sm font-semibold tracking-wide bg-brand text-background ${busy ? "pointer-events-none opacity-60" : ""}`}
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </a>
                  <button onClick={() => setOpen(false)} className="w-full mt-3 text-xs text-muted-foreground hover:text-foreground">Keep browsing</button>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;

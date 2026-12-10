// Minimal Shopify Storefront API client — cart only. No SDK.
const DOMAIN = import.meta.env.VITE_SHOPIFY_DOMAIN as string | undefined;
const TOKEN  = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN as string | undefined;
export const shopifyConfigured = Boolean(DOMAIN && TOKEN);

export type ProductHandle = "joint-balance" | "gut-balance" | "vital-balance";
export type PackSize = 30 | 60;

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;                 // "30 sachets"
    product: { title: string; handle: string; featuredImage: { url: string } | null };
    price: { amount: string };
  };
  attributes: { key: string; value: string }[];
}
export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: { amount: string } };
  lines: { nodes: CartLine[] };
}

const CART_FIELDS = `
  id checkoutUrl totalQuantity
  cost { subtotalAmount { amount } }
  lines(first: 20) { nodes {
    id quantity
    attributes { key value }
    merchandise { ... on ProductVariant { id title product { title handle featuredImage { url(transform: { maxWidth: 160, maxHeight: 160 }) } } price { amount } } }
  } }`;

async function gql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!shopifyConfigured) throw new Error("Shopify not configured");
  const r = await fetch(`https://${DOMAIN}/api/2025-01/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": TOKEN! },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(j.errors.map((e: { message: string }) => e.message).join("; "));
  return j.data;
}

const variantCache = new Map<string, string>();
export async function variantId(handle: ProductHandle, pack: PackSize): Promise<string> {
  const key = `${handle}:${pack}`;
  const hit = variantCache.get(key);
  if (hit) return hit;
  const d = await gql<{ product: { variants: { nodes: { id: string; title: string }[] } } | null }>(
    `query($h: String!) { product(handle: $h) { variants(first: 10) { nodes { id title } } } }`, { h: handle });
  const v = d.product?.variants.nodes.find((n) => n.title.startsWith(String(pack)));
  if (!v) throw new Error(`No ${pack}-sachet variant for ${handle}`);
  variantCache.set(key, v.id);
  return v.id;
}

export const cartFetch = (id: string) =>
  gql<{ cart: Cart | null }>(`query($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`, { id }).then((d) => d.cart);

export const cartCreate = (lines: { merchandiseId: string; quantity: number; attributes?: { key: string; value: string }[] }[]) =>
  gql<{ cartCreate: { cart: Cart } }>(`mutation($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) { cart { ${CART_FIELDS} } } }`, { lines })
    .then((d) => d.cartCreate.cart);

export const cartLinesAdd = (cartId: string, lines: { merchandiseId: string; quantity: number; attributes?: { key: string; value: string }[] }[]) =>
  gql<{ cartLinesAdd: { cart: Cart } }>(`mutation($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } } }`, { cartId, lines })
    .then((d) => d.cartLinesAdd.cart);

export const cartLinesUpdate = (cartId: string, lines: { id: string; quantity: number }[]) =>
  gql<{ cartLinesUpdate: { cart: Cart } }>(`mutation($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } } }`, { cartId, lines })
    .then((d) => d.cartLinesUpdate.cart);

export const cartLinesRemove = (cartId: string, lineIds: string[]) =>
  gql<{ cartLinesRemove: { cart: Cart } }>(`mutation($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } } }`, { cartId, lineIds })
    .then((d) => d.cartLinesRemove.cart);

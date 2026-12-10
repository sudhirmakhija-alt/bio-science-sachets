// PROVISIONAL pricing. Change here only. Shopify remains the source of truth at checkout.
export const PRICING_PROVISIONAL = true;
export const PACKS = [
  { sachets: 60, price: 2999, recommended: true },
  { sachets: 30, price: 1899, recommended: false },
] as const;
export const SUBSCRIBE_DISCOUNT = 0.05;
export const FREE_SHIPPING_FROM = 2999;
export const SHIPPING_FLAT = 99;

export const perSachet = (price: number, sachets: number) => price / sachets;
export const costPerDay = (sachetsPerDay: number, pack: { price: number; sachets: number }) =>
  sachetsPerDay * perSachet(pack.price, pack.sachets);
export const costPerMonth = (sachetsPerDay: number, pack: { price: number; sachets: number }) =>
  costPerDay(sachetsPerDay, pack) * 30;
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

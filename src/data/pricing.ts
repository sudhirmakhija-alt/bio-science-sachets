// Pack prices in rupees (Mak, 22 Dec 2026). The one place these numbers live.
export type PricedProduct = "joint" | "gut" | "vital";

export const PACK_PRICES: Record<PricedProduct, { 30: number; 60: number }> = {
  joint: { 30: 2099, 60: 3199 },
  gut: { 30: 1999, 60: 2999 },
  vital: { 30: 1999, 60: 2999 },
};

export const perSachet = (price: number, sachets: number) => Math.round((price / sachets) * 100) / 100;

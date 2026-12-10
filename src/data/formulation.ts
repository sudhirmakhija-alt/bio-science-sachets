// Formulation v8.5 (10 Dec 2026). PROVISIONAL: ingredient testing is still under way
// and the label may change. Keep every dose and tier on the site derived from here.
export type ProductKey = "joint" | "vital" | "gut";

export const FORMULATION_VERSION = "8.5";
export const FORMULATION_PROVISIONAL = true;

export interface TierBand { min: number; max: number; sachets: number }

// Daily sachets by body weight (kg). Weights under 6 kg round up to 1 sachet (the lowest approved band).
export const TIERS: Record<ProductKey, TierBand[]> = {
  joint: [
    { min: 1, max: 10, sachets: 1 },
    { min: 11, max: 25, sachets: 2 },
    { min: 26, max: 40, sachets: 3 },
    { min: 41, max: 120, sachets: 4 },
  ],
  vital: [
    { min: 1, max: 10, sachets: 1 },
    { min: 11, max: 25, sachets: 2 },
    { min: 26, max: 120, sachets: 3 }, // capped at 3; 40+ kg: ask your vet
  ],
  gut: [
    { min: 1, max: 10, sachets: 1 },
    { min: 11, max: 25, sachets: 2 },
    { min: 26, max: 120, sachets: 3 },
  ],
};

export const sachetsFor = (product: ProductKey, kg: number): number => {
  const bands = TIERS[product];
  return (bands.find((b) => kg >= b.min && kg <= b.max) ?? bands[bands.length - 1]).sachets;
};

export const UNDER_5KG_NOTE = "For dogs under 5 kg, ask your vet before use."
export const OVER_40_NOTE = "Up to 3 sachets a day. For dogs over 40 kg, ask your vet.";

// Joint Balance+ per 2 g sachet
export const JOINT_PER_SACHET = {
  epaDhaMg: 170, // minimum; label and marketing use 170 mg
  boswelliaMg: 260,
  akbaMg: 78,
  uc2MaterialMg: 60,
  uc2UndenaturedMg: 3.3,
};

export const INGREDIENTS: Record<ProductKey, { name: string; mg: number | null }[]> = {
  gut: [
    { name: "L-Glutamine", mg: 408 }, { name: "Whey protein", mg: 360 }, { name: "Inulin", mg: 260 },
    { name: "Postbiotic yeast", mg: 260 }, { name: "Nutritional yeast", mg: 220 }, { name: "Psyllium husk", mg: 200 },
    { name: "Sunflower lecithin", mg: 160 }, { name: "Pumpkin seed", mg: 60 }, { name: "Silica", mg: 40 },
    { name: "Ginger", mg: 20 }, { name: "Mixed tocopherols", mg: 5 }, { name: "Zinc bisglycinate", mg: 5 }, { name: "Rosemary extract", mg: 2 },
  ],
  joint: [
    { name: "Fish oil powder (EPA+DHA 170 mg minimum)", mg: 1000 }, { name: "Marine collagen", mg: 300 },
    { name: "Sardine/anchovy hydrolysate", mg: 298 }, { name: "Boswellia extract 30% AKBA", mg: 260 },
    { name: "Undenatured type II collagen", mg: 60 }, { name: "Silica", mg: 40 }, { name: "Fennel", mg: 20 },
    { name: "Astaxanthin 10%", mg: 10 }, { name: "Mixed tocopherols", mg: 6 }, { name: "Rosemary extract", mg: 6 },
  ],
  vital: [
    { name: "Chicken liver", mg: 1370 }, { name: "BCM-95 curcumin", mg: 220 }, { name: "Pumpkin seed", mg: 110 },
    { name: "Taurine", mg: 100 }, { name: "Egg yolk", mg: 50 }, { name: "Nutritional yeast", mg: 50 }, { name: "Silica", mg: 40 },
    { name: "Fennel", mg: 30 }, { name: "CoQ10", mg: 15 }, { name: "Black pepper oleoresin", mg: 5 },
    { name: "Zinc bisglycinate", mg: 4 }, { name: "Mixed tocopherols", mg: 4 }, { name: "Rosemary extract", mg: 2 },
  ],
};

export const ALLERGENS: Record<ProductKey, string> = {
  gut: "Contains milk.",
  joint: "Contains fish and chicken-derived collagen.",
  vital: "Contains chicken and egg.",
};

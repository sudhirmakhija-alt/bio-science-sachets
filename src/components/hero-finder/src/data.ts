import { PACK_PRICES } from "../../../data/pricing";
import jointPack from "../assets/joint-pack.webp";
import gutPack from "../assets/gut-pack.webp";
import vitalPack from "../assets/vital-pack.webp";

export type ProductKey = "joint" | "gut" | "vital";
export type Accent = ProductKey | "neutral";
export type AgeGroup = "Puppy" | "Adult" | "Senior";

export interface Ingredient {
  name: string;
  sub: string;
}

export interface Product {
  key: ProductKey;
  /** Full name, e.g. "Joint Balance+" */
  name: string;
  /** First word, shown on the small tabs and in the headline */
  short: string;
  /** Pack colour: dots, selected tab, buttons */
  color: string;
  /** Pastel stage background of the result screen */
  bg: string;
  /** Selected symptom pill tint */
  tint: string;
  pack: string;
  ingredients: Ingredient[];
}

export const PRODUCTS: Record<ProductKey, Product> = {
  joint: {
    key: "joint",
    name: "Joint Balance+",
    short: "Joint",
    color: "#61A2D1",
    bg: "#A8D8F0",
    tint: "#DCEBF5",
    pack: jointPack,
    ingredients: [
      { name: "Boswellia + Native Type II Collagen", sub: "Joint mobility" },
      { name: "Omega-3 (EPA + DHA) from fish oil", sub: "Skin and coat" },
    ],
  },
  gut: {
    key: "gut",
    name: "Gut Balance+",
    short: "Gut",
    color: "#5BB974",
    bg: "#A0E0B0",
    tint: "#DDEFE1",
    pack: gutPack,
    ingredients: [
      { name: "Psyllium husk + inulin", sub: "Stool consistency" },
      { name: "L-glutamine + ginger", sub: "Digestive comfort" },
    ],
  },
  vital: {
    key: "vital",
    name: "Vital Balance+",
    short: "Vital",
    color: "#D37387",
    bg: "#F0A8B8",
    tint: "#F6DDE2",
    pack: vitalPack,
    ingredients: [
      { name: "Chicken liver + CoQ10", sub: "Energy" },
      { name: "Curcumin + zinc", sub: "Immunity" },
    ],
  },
};

/** Order used for ties and for the default tab order. */
export const PRODUCT_ORDER: ProductKey[] = ["joint", "gut", "vital"];

export const NEUTRAL = { tint: "#E8E5E0", dot: "#9A948B" };

/**
 * Symptom scoring, same as the live site (DiagnosticTool.computeRec).
 * `accent` is the formula with the highest score and drives the pill colour.
 */
type Scores = Partial<Record<ProductKey, number>>;
const SYMPTOM_SCORES: { label: string; scores: Scores }[] = [
  { label: "Stiff joints", scores: { joint: 3 } },
  { label: "Dull coat", scores: { joint: 3 } },
  { label: "Low alertness", scores: { joint: 2, vital: 1 } },
  { label: "Low energy", scores: { vital: 3 } },
  { label: "Weak immunity", scores: { vital: 3 } },
  { label: "Loose stools", scores: { gut: 3 } },
  { label: "Sensitive stomach", scores: { gut: 3 } },
  { label: "Itchy skin", scores: { joint: 2, gut: 1 } },
  { label: "Poor appetite", scores: { vital: 3 } },
  { label: "Gas and bloating", scores: { gut: 3 } },
];

/**
 * Each picked symptom belongs to one formula only (its accent, the highest score), so the
 * result never counts a symptom twice. The line names the ingredient in that formula
 * (formula v8.5) that covers it.
 */
export const SYMPTOM_LINES: Record<string, string> = {
  "Stiff joints": "Boswellia + Native Type II Collagen",
  "Dull coat": "Omega-3 (EPA + DHA) from fish oil",
  "Low alertness": "DHA from fish oil",
  "Itchy skin": "Omega-3 (EPA + DHA) from fish oil",
  "Low energy": "Chicken liver, CoQ10 + taurine",
  "Weak immunity": "Curcumin (BCM-95) + zinc",
  "Poor appetite": "Chicken liver",
  "Loose stools": "Psyllium husk + inulin",
  "Sensitive stomach": "L-glutamine + ginger",
  "Gas and bloating": "Postbiotic yeast + ginger",
};

export const SYMPTOMS: { label: string; accent: Accent; scores: Scores }[] = SYMPTOM_SCORES.map((s) => ({
  ...s,
  accent: (Object.entries(s.scores).sort(([, a], [, b]) => (b ?? 0) - (a ?? 0))[0]?.[0] ?? "neutral") as Accent,
}));

export const AGES: { label: AgeGroup; def: string }[] = [
  { label: "Puppy", def: "0-1 yr" },
  { label: "Adult", def: "1-7 yr" },
  { label: "Senior", def: "7+ yr" },
];

export const WEIGHT_MIN = 2;
export const WEIGHT_MAX = 60;
export const WEIGHT_STEPS = ["Toy", "Small", "Medium", "Large", "Giant"];

/** Pack pricing comes from the site's one price list. PACK_PRICE is the Gut and Vital 60-sachet price. */
export const PACK_PRICE = PACK_PRICES.gut[60];
export const PACK_SACHETS = 60;

export interface DoseBand {
  /** Band applies up to and including this weight. Bands are checked in order. */
  upToKg: number;
  sachetsPerDay: number;
}

const GUT_VITAL_DOSE: DoseBand[] = [
  { upToKg: 10, sachetsPerDay: 1 }, // 2 to 10 kg
  { upToKg: 25, sachetsPerDay: 2 }, // above 10 to 25 kg
  { upToKg: Infinity, sachetsPerDay: 3 }, // above 25 kg
];

/** Weight to daily sachets, per formula (supplied by the brand). Joint has one more band. */
export const DOSE_TABLES: Record<ProductKey, DoseBand[]> = {
  gut: GUT_VITAL_DOSE,
  vital: GUT_VITAL_DOSE,
  joint: [
    { upToKg: 10, sachetsPerDay: 1 }, // 2 to 10 kg
    { upToKg: 25, sachetsPerDay: 2 }, // above 10 to 25 kg
    { upToKg: 40, sachetsPerDay: 3 }, // above 25 to 40 kg
    { upToKg: Infinity, sachetsPerDay: 4 }, // above 40 kg
  ],
};

export interface Onset {
  /** Weeks, for the bar: first changes and full effect */
  first: [number, number];
  full: [number, number];
  /** Bar runs 0 to this many weeks */
  scaleMax: number;
  note: string;
}

/** Expected onset per formula and age group, same table as the live site. */
const ONSET_TABLE: Record<ProductKey, Record<AgeGroup, { first: [number, number]; full: [number, number] }>> = {
  joint: { Puppy: { first: [2, 3], full: [4, 6] }, Adult: { first: [3, 4], full: [6, 8] }, Senior: { first: [4, 6], full: [8, 10] } },
  vital: { Puppy: { first: [2, 3], full: [4, 5] }, Adult: { first: [3, 4], full: [5, 6] }, Senior: { first: [4, 6], full: [7, 8] } },
  gut: { Puppy: { first: [1, 2], full: [3, 4] }, Adult: { first: [2, 3], full: [4, 5] }, Senior: { first: [3, 4], full: [5, 6] } },
};

export function onsetFor(product: ProductKey, age: AgeGroup): Onset {
  const o = ONSET_TABLE[product][age];
  return {
    ...o,
    scaleMax: 10,
    note: age === "Senior" ? "Weeks of daily use. Seniors may take longer." : "Weeks of daily use.",
  };
}

export const DISCLAIMER = [
  "Always follow the product label and consult your vet.",
  "This tool is not a substitute for veterinary guidance.",
];

export const BADGES = ["Start here", "Also consider", "Or consider"];
export const LEADS = ["needs", "also needs", "may also need"];

export function doseFor(weightKg: number, product: ProductKey): DoseBand {
  const table = DOSE_TABLES[product];
  return table.find((b) => weightKg <= b.upToKg) ?? table[table.length - 1];
}

const WORDS_PACK = ["zero", "one", "two", "three", "four", "five"];

/** Which packs cover a 30 day month, e.g. "one 60-sachet pack" (60s first, then a 30 for any rest). */
export function packsPerMonthParts(sachetsPerDay: number): { count: string; size: string }[] {
  const need = sachetsPerDay * 30;
  let sixties = Math.floor(need / 60);
  let thirties = Math.ceil((need - sixties * 60) / 30);
  if (thirties === 2) { sixties += 1; thirties = 0; }
  const out: { count: string; size: string }[] = [];
  if (sixties) out.push({ count: WORDS_PACK[sixties] ?? String(sixties), size: "60-sachet" });
  if (thirties) out.push({ count: WORDS_PACK[thirties] ?? String(thirties), size: "30-sachet" });
  return out;
}
export function packsPerMonth(sachetsPerDay: number): string {
  const need = sachetsPerDay * 30;
  let sixties = Math.floor(need / 60);
  let thirties = Math.ceil((need - sixties * 60) / 30);
  if (thirties === 2) { sixties += 1; thirties = 0; }
  const n = (k: number) => (k === 1 ? "one" : WORDS_PACK[k] ?? String(k));
  const parts: string[] = [];
  if (sixties) parts.push(`${n(sixties)} 60-sachet`);
  if (thirties) parts.push(`${n(thirties)} 30-sachet`);
  const plural = parts.length === 1 && (sixties > 1 || thirties > 1);
  return `${parts.join(" and ")} pack${plural ? "s" : ""}`;
}

/** Sachets needed for a 30 day month. */
export function sachetsPerMonth(sachetsPerDay: number): number {
  return sachetsPerDay * 30;
}

/** Real cost per day: the packs we tell them to buy for a 30 day month, divided by 30. */
export function costPerDay(sachetsPerDay: number, product: ProductKey = "gut"): number {
  const prices = PACK_PRICES[product];
  const month = packsPerMonthParts(sachetsPerDay).reduce(
    (sum, pk) => sum + (WORDS_PACK.indexOf(pk.count) || Number(pk.count)) * prices[pk.size === "60-sachet" ? 60 : 30],
    0,
  );
  return Math.round(month / 30);
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const word = (n: number) => WORDS[n] ?? String(n);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

export interface Ranked {
  product: Product;
  matched: string[];
}

/**
 * Rank formulas like the live site: sum symptom scores per formula, add age modifiers
 * (Senior: Joint +2, Vital +1; Puppy: Vital +1), keep formulas with a score above 0,
 * highest first (ties keep PRODUCT_ORDER). A formula that only scores from age and has
 * no matching symptom is dropped, because there is nothing to explain it with.
 */
export function rank(selected: string[], age: AgeGroup): Ranked[] {
  const chosen = SYMPTOMS.filter((s) => selected.includes(s.label));
  const ranked = PRODUCT_ORDER.map((key, i) => {
    let score = chosen.reduce((n, s) => n + (s.scores[key] ?? 0), 0);
    // A symptom is matched only by the formula it belongs to (its accent), so counts add up.
    const matched = chosen.filter((s) => s.accent === key).map((s) => s.label);
    if (age === "Senior" && key === "joint") score += 2;
    if (age === "Senior" && key === "vital") score += 1;
    if (age === "Puppy" && key === "vital") score += 1;
    return { i, product: PRODUCTS[key], matched, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i);
  const out = ranked.filter((x, idx) => idx === 0 || x.matched.length > 0);
  return out.map(({ product, matched }) => ({ product, matched }));
}

export function whyLines(r: Ranked, rankIndex: number, dog: string, total: number): [string, string] {
  const n = r.matched.length;
  if (n === 0) return [`None of ${dog}'s symptoms point here.`, ""];
  const list = joinList(r.matched.map((s) => s.toLowerCase())) + ".";
  if (rankIndex === 0) {
    return [
      total === 1 ? `${cap(dog)}'s one symptom points here:` : `${cap(word(n))} of ${dog}'s ${word(total)} symptoms point here:`,
      list,
    ];
  }
  return [n === 1 ? "One more symptom points here:" : `${cap(word(n))} more symptoms point here:`, list];
}

// BJFE-01 field evaluation: THE ONE FILE TO EDIT when real results arrive.
// While status is "template" every number below is a PLACEHOLDER showing how the launch site will look,
// and the site shows a "template data" ribbon. Set status to "complete" with real, signed-off numbers to remove it.
// `npm run build` with LAUNCH=1 fails while status is "template" (see scripts/check-claims.mjs).
export type EvaluationStatus = "template" | "complete";

export interface ResultCardData {
  product: string;
  enrolled: string;
  completed: string;
  results: string[];
  footnote?: string;
}

export const EVALUATION = {
  code: "BJFE-01",
  status: "template" as EvaluationStatus,
  window: "January to March 2027", // placeholder
  totals: { enrolled: 68, completed: 60, clinics: 4, pairs: 120 }, // placeholder
  weeks: 4,
  headline: {
    jointImproved: 27, jointOf: 32,       // dogs improved on pain index (placeholder)
    gutBetter: 13, gutOf: 16,             // owners reporting better digestion (placeholder)
  },
  cards: {
    joint: {
      product: "Joint Balance+", enrolled: "35", completed: "32",
      results: [
        "Helsinki Chronic Pain Index: 24.6 → 16.9 (change: −7.7)",
        "27 of 32 dogs improved on the pain index",
        "24 of 32 owners reported their dog moving better",
        "29 of 32 said they would carry on giving it",
        "Getting up after rest improved for 21 of 32, stairs for 19 of 32",
      ],
    },
    gut: {
      product: "Gut Balance+", enrolled: "19", completed: "16",
      results: [
        "Loose stool days per week: 3.5 → 1.2",
        "Stool score: 1.8 → 0.7",
        "13 of 16 owners reported better digestion",
        "11 of 16 noticed change inside two weeks",
      ],
      footnote: "The fastest of the three.",
    },
    vital: {
      product: "Vital Balance+", enrolled: "14", completed: "12",
      results: [
        "Coat rated better: 9 of 12",
        "Shedding reduced: 6 of 12",
        "Keenness to play improved: 6 of 12",
        "Ate it happily: 12 of 12",
      ],
      footnote: "The smallest group. Reported as counts only.",
    },
  } as Record<"joint" | "gut" | "vital", ResultCardData>,
};

export const IS_TEMPLATE = EVALUATION.status === "template";

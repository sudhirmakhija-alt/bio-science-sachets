// BJFE-01 field evaluation. Status MUST stay "pending" until real, signed-off results exist.
// The production build fails if this is anything but "pending" and results are empty (see scripts/check-claims.mjs).
export type EvaluationStatus = "pending" | "running" | "complete";
export const EVALUATION = {
  code: "BJFE-01",
  status: "pending" as EvaluationStatus,
  targetStart: "End of January 2027",
  summary:
    "A small field evaluation with veterinarians, who give BioLogica to their own patients and record how the dogs get on. It is not a clinical trial and has no placebo group. We will publish the protocol first and the results in full, whatever they show.",
  results: [] as string[],
};

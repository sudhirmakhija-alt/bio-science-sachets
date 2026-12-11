// Veterinary endorsement. Fill from the SIGNED letter, and only use wording the letter permits.
// While status is "template" the site shows placeholder text with a ribbon, and LAUNCH=1 builds fail.
export type EndorsementStatus = "template" | "signed";
export const ENDORSEMENT = {
  status: "template" as EndorsementStatus,
  vetName: "Dr. [Name]",                 // exactly as in the letter
  credentials: "[Qualification, clinic / institution]",
  quote: "[Quote or approved wording from the signed letter]",
  claim: "Vet recommended",              // exact claim the letter allows, e.g. "Recommended by Dr. X"
  letterDate: "[date]",
};
export const ENDORSEMENT_IS_TEMPLATE = ENDORSEMENT.status === "template";

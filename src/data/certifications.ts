// Source of truth for manufacturing credentials shown on the site.
// Only documents we hold are listed. Update expiry dates here, not in components.
export interface Certification {
  id: string;
  label: string;
  issuer: string;
  number: string | null; // null = certificate details still to be added
  validTo: string | null; // ISO date
  note: string;
}

export const MANUFACTURER = "LivLong Nutraceuticals Limited";

export const CERTIFICATIONS: Certification[] = [
  {
    id: "iso22000",
    label: "ISO 22000:2018",
    issuer: "Bureau Veritas (UKAS-accredited)",
    number: "IND.24.10579/FM/U",
    validTo: "2027-06-22",
    note: "Food safety management system certification held by the manufacturer.",
  },
  {
    id: "gmp",
    label: "Good manufacturing practice (Codex)",
    issuer: "Bureau Veritas",
    number: "IND.26.1013/BA-GMP",
    validTo: "2027-07-15",
    note: "Attestation of assessment against Codex CAC/RCP 1-1969 (Rev. 4, 2003).",
  },
  {
    id: "halal",
    label: "Halal certified",
    issuer: "Held by the manufacturer",
    number: null, // TODO(Mak): add issuer, certificate number and expiry from the halal certificate, then fill these fields
    validTo: null,
    note: "Certificate available on request.",
  },
];

export const CERTIFICATION_STATEMENT =
  "Made by LivLong Nutraceuticals Limited in an ISO 22000:2018-certified facility (Bureau Veritas, UKAS-accredited, certificate IND.24.10579/FM/U) and assessed against Codex good manufacturing practice (attestation IND.26.1013/BA-GMP). Halal certified.";

export const CERTIFICATION_SHORT = ["ISO 22000:2018", "Codex GMP assessed", "Halal"];

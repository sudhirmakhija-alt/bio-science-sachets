# Claims rules (v2 branch)

Source of truth: formulation v8.5 (provisional), the manufacturer documents we hold, and the site data files in `src/data/`.
`npm run build` runs `scripts/check-claims.mjs` and fails if a banned claim reappears.

## Allowed
- Made by LivLong Nutraceuticals Limited in an ISO 22000:2018-certified facility (Bureau Veritas, UKAS-accredited, IND.24.10579/FM/U); assessed against Codex GMP (IND.26.1013/BA-GMP); halal certified (details to add in `src/data/certifications.ts`).
- Ingredient names and amounts exactly as in `src/data/formulation.ts`. Omega-3 is "at least 170 mg EPA+DHA", never 240 or 400.
- "Supports" language for ingredients. No disease, treatment or "anti-inflammatory" claims.
- The evaluation as pending: no numbers, quotes, named dogs or photos until BJFE-01 reports and the data is signed off.

## Not allowed
Vet-formulated / recommended / approved, veterinary-grade, clinical-grade, topper, India's first, WHO-GMP+, FAMI-QS, AAFCO/FEDIAF compliance, green-lipped mussel, zero oxidation / nitrogen flushed / freshness or shelf-life claims (testing under way), any outcome statistic.

## Open decisions (not decided by the build)
Halal certificate details; regulatory position for complementary feed; prices (provisional in `src/data/pricing.ts`); the named vets' role and any wording about them; guarantee / refund policy; sub-5 kg dosing; Gut/Vital over 40 kg (capped at 3, "ask your vet").

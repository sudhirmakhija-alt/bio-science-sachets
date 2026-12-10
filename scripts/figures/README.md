# Ingredient figures: real leaf into exact molecule

Shipped on the Science page inside "Inside Every Sachet", under the three pillars
(`src/components/IngredientFigures.tsx`). Deep Forest. Decided with Mak on 2026-11-03 after he
rejected botanical line art ("8th std class drawing") and asked for "an actual leaf merging into a
combination of the molecular structure".

## Rebuild
    python3 scripts/figures/build_figs.py      # ~40 s; writes src/assets/figures/

Outputs per figure: `<key>.svg` (landscape, md and up), `<key>.m.svg` (portrait, phones),
`leaf-<key>.webp` for leaf figures (SVGs reference it as `__LEAF__`; the component swaps in the URL),
and `manifest.json`. Never edit the SVGs by hand.

## Files
- `mol.py`: skeletal formula from a PubChem 2D SDF (bonds, ring double bonds, wedges/hashes,
  O/N/S labels with H counts, IBM Plex Mono). Chemistry is never drawn by hand or by AI.
- `compose.py`: leaf cutout (by colour, so grey shadows drop; small enclosed highlights kept, large
  enclosed gaps removed) and the landscape leaf-to-molecule figure.
- `build_figs.py`: the figure list (FIGS), lab plates for molecule-only figures, portrait builds.
- `pubchem/`, `leaves/`: source data.

## Rules
- A plant source appears only where formulation v8.3 confirms it. Fish oil is Z3624EE, an
  ethyl-ester concentrate, so EPA/DHA are drawn as ethyl esters. Inulin and astaxanthin sources are not
  stated in the spec, so they have no source image.
- Check formula and weight on PubChem before using a CID. Watch isomers: "Gly-Pro-Hyp" first resolves
  to 3-hydroxyproline (CID 21252274); collagen's unit is trans-4-hydroxyproline (CID 11778669).
- Amounts come from v8.3, per sachet.
- New leaf: Nano Banana Pro in Magnific, 4:3 1K, flat on seamless white, diagonal, tip upper right
  (75 credits).
- AI-only merges were rejected: they invent the chemistry.

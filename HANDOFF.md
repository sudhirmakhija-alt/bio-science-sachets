# BioLogica Sept — Website Handoff

**Last updated:** 2026-09-19
**Working directory:** `~/Documents/Claude/Projects/Code/biologica-sept`

---

## Stack

- **Vite + React 18 + TypeScript + Tailwind CSS + shadcn/ui**
- **Framer Motion** for all animations (AnimatePresence, motion.div/img, useReducedMotion, clip-path wipe transitions)
- **React Router** (useNavigate, Routes, Link) — 3-page site + blog + 404
- **Fonts:** Barlow (headings, 900 weight), Barlow Condensed (numbers/stats), Onest (body text)
- **Dev server:** port 8081 via `npm run dev -- --port 8081`

---

## Deploy (preview)

- Netlify site **`biologica-preview`** (id `5d65b641-129e-4dfe-a593-1e7b81cacf65`) → https://biologica-preview.netlify.app. Folder is linked (`.netlify/`). Deploy:
  ```
  npm run build && netlify deploy --prod --dir dist
  ```
- `public/_redirects` has the SPA rule (`/* /index.html 200`) so `/about`, `/science` etc. load directly.
- Shopify domain + Storefront token are baked in at build time from `.env` (public token, fine). Build the machine that has `.env`.
- This folder was previously linked to the unrelated `skyvayu-preview` Netlify project. Never deploy there.
- Production domain `biologicapets.com` not pointed yet. When ready: Netlify → Domain management → add domain, GoDaddy CNAME/A per Netlify. Also `shop.biologicapets.com` checkout domain in Shopify.

## Dev Server Setup

The `.claude/launch.json` uses the full nvm npm path:
```json
{
  "runtimeExecutable": "/Users/sudhirmakhija/.nvm/versions/node/v24.14.1/bin/npm",
  "runtimeArgs": ["run", "dev", "--", "--port", "8081"],
  "port": 8081
}
```

**Known issue:** `preview_start` consistently fails with a Python `http.server` `PermissionError`. **Workaround:** Start the dev server via Bash with `run_in_background: true`, then navigate the browser to `localhost:8081`.

---

## Routes & Page Architecture

| Route | Page | Sections (in order) |
|-------|------|---------------------|
| `/` | `Index.tsx` | MolecularNetwork, ScrollGradientOverlay, Navbar, CinematicHero, **main:** ProductShowcase, CredentialsMarquee, ProblemSection, ProofSnapshot, ProductCatalog, DiagnosticTool, FAQSection, Footer |
| `/results` | `Results.tsx` | Navbar, EvaluationSection, BeforeAfterSection, OwnerQuotesSection, DoseTableSection, ComparisonSection, Footer |
| `/science` | `Science.tsx` | Navbar, DifferentiatorSection, ScienceGrid, InsideEverySachet, JournalSection, VetSection, Footer |
| `/about` | `About.tsx` | Cat origin story, GLM arithmetic, "Obsessive is the right word" checks, LivLong/Arjuna, close CTA. Copy lifted from the approved consumer deck (`biologica-decks/src/build_consumer.py`). Cat photos in `src/assets/cat/` (brindle boxer, docked tail). No em-dashes anywhere in copy (Mak rule). |
| `/blog/:slug` | `BlogPost.tsx` | Blog post renderer |
| `*` | `NotFound.tsx` | 404 |

### Nav links (`Navbar.tsx`)
- Products → hash `#buy` (ProductCatalog on homepage)
- Results → `/results`
- Science → `/science`
- Dosing → hash `#find-your-formula` (DiagnosticTool on homepage)
- FAQ → hash `#faq`
- BUY NOW button → hash `#buy`

Hash links use `handleNavClick()` which scrolls on homepage or navigates with hash from other pages.

---

## Brand Colours

### Product accent colours (CSS vars in `index.css`)
```css
--joint: 205 55% 60%;   /* powder blue #5BA8D4 */
--vital: 348 52% 64%;   /* blush rose  #D46878 */
--gut:   136 40% 54%;   /* sage green  #5CB875 */
```

### DiagnosticTool inline colour tokens
```tsx
// C = form column colours (dark gunmetal)
const C = { formBg: "#161a1e", borderLo: "#1e2226", borderMd: "#272d33", borderHi: "#3a4550", textHi: "#dfe3ea", textBody: "#8a96a4", textMeta: "#5e6b78", textDim: "#3a444e" };

// W = center column (result state)
const W = { bg: "#1c1f22", text: "#e8eef4", textMid: "rgba(232,238,244,0.50)", textLow: "rgba(232,238,244,0.26)", border: "rgba(255,255,255,0.08)" };

// R = right panel
const R = { text: "#e8eef4", textMid: "rgba(232,238,244,0.52)", textLow: "rgba(232,238,244,0.26)", border: "rgba(255,255,255,0.08)", surf: "rgba(255,255,255,0.05)" };
```

### Product hex/foundHex/rgb (in PRODUCTS constant, DiagnosticTool.tsx)
| Product | hex | foundHex | rgb |
|---------|-----|----------|-----|
| Joint Balance+ | `#A8D8F0` | `#0dd6c8` | `168,216,240` |
| Vital Balance+ | `#F0A8B8` | `#f28030` | `240,168,184` |
| Gut Balance+ | `#A0E0B0` | `#5ece2a` | `160,224,176` |

---

## DiagnosticTool Component (`src/components/DiagnosticTool.tsx`)

**694 lines.** This is the most complex component, heavily iterated.

### Layout
- `.dt-grid` = CSS Grid: `1fr 1fr 1fr` on desktop, single column below 1024px
- **Left column** (`.dt-form`): Dog name, age group, weight slider, symptom chips, "Find My Formula" CTA
- **Center column** (`.dt-center`): Headline "FIND MY FORMULA" → wipe-transitions to "FOUND [NAME'S] FORMULA" + product hero image + dose info + Buy Now CTA
- **Right panel**: Slides in from right (desktop) or fades in (mobile). Contains: product header with small image, weight/days/box grid, ingredient connections, expected onset, "Also Consider" secondary products, disclaimer

### State machine
- `slideState`: `"input"` | `"result"` — drives all transitions
- Input state: form visible in left column, headline says "FIND MY FORMULA"
- Result state: headline wipes to "FOUND [NAME'S] FORMULA", center shows product hero + dose, right panel slides in

### Recommendation engine (`computeRec()`)
- Scores symptoms against products (joint/vital/gut), each symptom has weighted scores
- Age modifiers: senior +2 joint +1 vital, puppy +1 vital
- Returns `{ primary, primaryScore, secondary[], matched[] }`

### Symptoms (10 total, audited against v8.3 spec)
| Symptom | Scores | Ingredient |
|---------|--------|------------|
| Stiff Joints | joint:3 | Boswellia + undenatured type II collagen |
| Dull Coat | joint:3 | omega-3 fatty acids |
| Low Alertness | joint:2, vital:1 | DHA + B vitamins |
| Low Energy | vital:3 | organ peptides |
| Weak Immunity | vital:3 | organ micronutrients |
| Loose Stools | gut:3 | prebiotics & probiotics |
| Sensitive Stomach | gut:3 | gut lining support |
| Itchy Skin | joint:2, gut:1 | EPA/DHA + gut flora |
| Poor Appetite | vital:3 | organ peptides |
| Gas & Bloating | gut:3 | ginger extract & psyllium |

**Important:** Gas & Bloating was fixed from "digestive enzymes" — Gut Balance+ has NO digestive enzymes per v8.3 spec.

### Center column result state (current layout)
1. Headline: "FOUND [NAME'S] FORMULA" with clip-path wipe animation
2. Sub-label: "HERE'S BIOLOGICA'S RECOMMENDATION"
3. **Product hero:** Image (`clamp(180px, 42%, 300px)`) + dose text side by side with `gap: 20px`
   - Image uses `flex: 0 0 auto`, drop-shadow glow in product colour
   - Dose: large animated number (Barlow Condensed), "sachets per day · with food"
   - Below dose: "Recommended for [matched symptoms]" in product colour
4. Summary line: dog name + age + weight + symptom count
5. **Start Over button + Buy Now CTA** side by side

### Right panel (`recPanelContent`)
1. Product header (name/system/tagline/confLabel + small 90px image)
2. Weight / days / box size grid (3-column)
3. Ingredient connections (symptom → ingredient → benefit)
4. Expected onset (First Changes / Full Effect timeline by age)
5. "Also Consider" / "Or Consider" secondary products
6. **Disclaimer** at bottom: "Always follow the product label and consult your vet..."

### Dosing weight ranges (v8.3 bands — whole sachets, half only under 5kg)
```
1-5kg → 0.5 sachets | 6-10kg → 1 | 11-25kg → 2 | 26-40kg → 3 | 41-60kg → 4
```
`WEIGHT_RANGES` is exported from DiagnosticTool and reused by the ProductCatalog dose popover — one source.
Half sachet exists only because a full one puts a <5kg dog over the Boswellia 5–40 mg/kg range. Never add 1.5 / 2.5 back. The 4-sachet band for 41kg+ is Mak's decision (2026-09-19); v8.3 itself stops at 3.

### Animation details
- All animations respect `useReducedMotion()`
- Headline FIND→FOUND: clip-path wipe, 0.62s, expo ease
- Dog name: blur(8px)→blur(0px) with text-shadow glow
- Product image: scale 0.85→1, opacity 0→1, 0.9s
- Dose text: opacity 0→1 + x:12→0, delayed 0.45s
- Right panel: slides from x:100%→0% (desktop), fades in (mobile)
- AnimatedNumber: rAF-based cubic easeOut interpolation

### CSS classes (`index.css` lines 275-325)
```css
.dt-grid { grid-template-columns: 1fr 1fr 1fr; align-items: stretch; }
.dt-form { padding: 44px; }
.dt-center { padding: clamp(80px, 9vh, 140px) 48px 44px 48px; }
.dt-disclaimer { ... } /* DEAD CODE — HTML element was removed */
```

---

## Other Key Components

### ProductCatalog.tsx
- Products ordered: Joint → Gut → Vital
- Accent-coloured image backgrounds: `hsl(var(--joint/vital/gut))`
- Pack selector: 60 sachets (₹2,999) / 30 sachets (₹1,899)
- Section ID: `#buy`

### CinematicHero.tsx
- "See the results" CTA navigates to `/results` via `useNavigate()`

### Navbar.tsx
- Logo with 3D tilt effect (useLogoTilt hook, spring physics, cursor proximity)
- Desktop + mobile hamburger menu
- Scrolled state: background + border + shadow transition at 60% viewport

---

## Assets

- Logos: `src/assets/logo-black.png` (navbar) and `logo-white.png` (footer), cropped from the supplied files. `logo-mark.png` is the dog-in-O, used for favicons in `public/`. OG image `public/og-image.jpg` (logo + 3 products), meta points at biologicapets.com.

All product images in `src/assets/`:
- `BLP_Joint_Balance.png`, `BLP_Vital_Balance.png`, `BLP_Gut_Balance.png` (used in DiagnosticTool)
- `BLP_*_Catalog.png` variants (used in ProductCatalog)
- Various other images: hero-packaging, sachet-single, origin-dog, cat images

---

## Potentially Dead Code

These files exist but are NOT imported anywhere in the active pages:
- `src/components/HeroSection.tsx` — old hero, replaced by CinematicHero
- `src/components/BuySection.tsx` — old buy section, replaced by ProductCatalog
- `src/components/AboutSection.tsx`
- `src/components/TestimonialsSection.tsx`
- `src/components/WhyNutritionSection.tsx`
- `src/components/XRaySection.tsx`
- `src/components/OriginSection.tsx`
- `src/components/OriginStorySection.tsx`
- `src/components/DosingCalculator.tsx` — old standalone calculator, replaced by DiagnosticTool
- `src/components/NavLink.tsx`
- `src/components/SpotlightCard.tsx`
- `src/components/ProductCardSkeleton.tsx`
- `src/components/BioBackground.tsx`
- `src/components/MolecularRing.tsx`
- `.dt-disclaimer` CSS class in `index.css` — HTML element was deleted

Many `src/components/ui/*.tsx` files are shadcn components installed but likely unused.

---

## Formulation Source of Truth

`~/.claude/skills/biologica-brand/reference/formulation-v8.3.md` — full ingredient tables, dosing by weight band, evidence base for all 3 products.

Key facts:
- GLM (Green Lipped Mussel) was removed in v8, replaced by Boswellia + undenatured type II collagen (never use the branded trademark name for collagen: it belongs to Lonza and is not our ingredient)
- Gut Balance+ has NO digestive enzymes (uses ginger extract + psyllium)
- Vital is the weakest evidence-wise (no canine RCTs for BCM-95 curcumin)

---

## Shopping (Shopify headless, added 2026-09-19)

- **Live store: `h8f1qa-2f.myshopify.com`** (paid Basic, ₹20/mo intro until 22 Dec 2026, then ₹1,994). Admin: `admin.shopify.com/store/h8f1qa-2f`. **`biologica-pets.myshopify.com` is a dev store — sandbox only, cannot take payments.** Both sit under the "BioLogica Pets" org.
- Site talks to the **Storefront API** only (`src/lib/shopify.ts`, cart mutations, no SDK). Token comes from the **Headless** channel app on the live store (public token; the private `shpat_` one is server-only, never in the site).
- Admin API: no static token exists (new Dev Dashboard flow). `scripts/shopify-seed.mjs` mints a 24h token via client-credentials grant from the dev-dashboard app `biologicapets.com` (client id `07bf7116…`). Secret goes in `.env` as `SHOPIFY_CLIENT_SECRET` only while seeding, then delete. App must be installed on the target store with `write_products, write_publications`.
- Payments: **Bogus Gateway active** (test card `1` = approved, `2` = declined, `3` = error). Razorpay Shopify app installed, onboarding in progress by Mak — deactivate Bogus once Razorpay is live. Do NOT build a direct Razorpay Standard Checkout on the site: it bypasses Shopify orders.
- Shipping: India zone, "Standard delivery" ₹99, **free at ₹2,999+**. ₹99 is a placeholder.
- Store password OFF (Online Store → Preferences). First test order #43EPL58WM placed 2026-09-19.
- Cart clears itself after checkout (Shopify returns null for completed carts; `cartFetch` drops the stored id).
- `.env` (never commit): `VITE_SHOPIFY_DOMAIN`, `VITE_SHOPIFY_STOREFRONT_TOKEN`. Template in `.env.example`. Without these, `add()` toasts "Store is not connected yet".
- `CartContext.tsx` — cart id persisted in localStorage (`blp-cart-id`), restored on load. `add(handle, pack, {subscribe, note})`.
- `CartDrawer.tsx` — slide-in drawer, free-shipping bar at ₹2,999, qty +/-, Checkout → `cart.checkoutUrl` (Shopify hosted).
- Entry points: Navbar bag icon (count), ProductCatalog "Buy now" (selected pack + subscribe toggle), DiagnosticTool "Buy now" → inline 30/60 pack picker with "N days at this dose".
- Product handles: `joint-balance` / `gut-balance` / `vital-balance`, option "Pack size" → variants "30 sachets" ₹1,899 / "60 sachets" ₹2,999.
- `scripts/shopify-images.mjs` uploaded the 3 product images (staged upload → productCreateMedia); cart drawer and checkout show them.
- `scripts/shopify-seed.mjs` creates those products via Admin API — needs `SHOPIFY_ADMIN_TOKEN` in `.env` temporarily, delete after.
- **Subscribe toggle is a line attribute only** ("Subscribe monthly: Yes (5% off)") until Appstle selling plans exist — then pass `sellingPlanId` on the line and drop the attribute.
- Amazon removed everywhere live (still referenced in dead `SpotlightCard.tsx`). D2C only.
- Section order is now DiagnosticTool → ProductCatalog.

---

## Active Modes

- **Caveman mode** (terse communication) — ACTIVE
- **Ponytail mode** (lazy/efficient coding) — ACTIVE at FULL intensity

---

## Language Rules

- Never call the product a "tin" — call it a product (see `biologica_never_say_tin` memory)
- State facts directly, never use "please verify" / "you might want to check" language (see `biologica_mak_voice` memory)
- Always discuss options before building; never build off an unstated decision (see `biologica_discuss_before_building` memory)

---

## Science page: ingredient figures (2026-11-03)

11 figures in `IngredientFigures.tsx`, inside "Inside Every Sachet". Each active's exact PubChem
structure, with a real leaf dissolving into it where the spec confirms a plant source. Landscape on md+,
portrait on phones. Rebuild with `python3 scripts/figures/build_figs.py`; rules in
`scripts/figures/README.md`. Decisions and comparison pages: `design-options-compare*.html` in the
project root (review files, not shipped).

Same day: Deep Forest `#1C2B1E` became the brand colour (`--brand`) for every dark section and
non-product button; the diagnostic tool moved to forest at its own deeper depth; IBM Plex Mono
(`font-mono`) is for dose and spec values only. See DESIGN_SYSTEM.md.

---

## Web Resources

**`WEB_RESOURCES.md` in this folder is a standing read.** At the start of any new website
work session, read it and open the Tier 1 recommendations relevant to the job before
writing code. It filters a 42-tool list (shared by Mak, 2026-11-03) against this exact
stack and names the five or six things that would actually improve the site, plus the
licensing status of each for commercial use.

Fonts were moved to self-hosted Fontsource on 2026-11-03 (imports in `src/main.tsx`; do not
re-add a Google Fonts `@import`). Top of the list now: pull reference DESIGN.md files from Refero Styles to pressure-test `DESIGN_SYSTEM.md`.

---

## Open Items / Cleanup

1. **Dead code:** ~14 unused component files could be deleted (listed above)
2. **Dead CSS:** `.dt-disclaimer` class in `index.css` (lines 290-294, 308-311, 321-323)
3. **Design pass:** Full `/impeccable` skill sweep was discussed but deferred — user prioritised DiagnosticTool iterations
4. **Mobile responsiveness:** DiagnosticTool switches to single-column at <1024px, tighter padding at <640px — needs visual testing
5. **Buy Now links:** Currently `#buy` (scroll to ProductCatalog) — may need real purchase URLs later

---

## Gotchas

1. **preview_start fails** — always use Bash `run_in_background` to start dev server, then navigate browser to localhost:8081
2. **Percentage widths in flex containers** — caused the "huge gap" bug. Use `gap` + `flex: 0 0 auto` for tight side-by-side layouts, not `justifyContent: center` with percentage widths
3. **v8.3 formulation is the ONLY truth** — never rely on UI text or memory for ingredient claims, always cross-check the spec
4. **No git repo** — this project is not git-initialized

## Science page: pack anatomy section (2026-11-07)

`src/components/IngredientAnatomy.tsx` opens the Science page: pick a product, drag the handle, the pack opens into six glass plates. Ported from Mak's prototype (claude.ai/artifact/San3aCNMH3c3kyd8xkpX4P). Styles are in `ingredient-anatomy.css`.

- Photos in `src/assets/anatomy/` have their ground baked in at #f5f7f2. If `--ia-ground` changes, re-run `scripts/anatomy/recolour.py` on the originals (published files of that artifact) or the photo edges show.
- Timeline numbers (lid, plate rims) are measured off the 2000 x 1116 photos. New photos need new rims.
- Copy says "Six key ingredients": the sachets hold 11 to 13 ingredients (v8.3), so never "six ingredients". Dosing is 1 to 3 sachets by weight, so never "one daily sachet".
- CTAs go to `/#buy`; there are no product pages.

## Homepage product section: forest trial (2026-11-07)

`DARK` in `ProductShowcase.tsx` is a temporary switch: forest by default, `?light` shows the colour flood. `CredentialsMarquee.tsx` reads it too. Mak will choose later; remove the switch and the losing branch then.

## Science page: "Where it works" x-ray section (2026-11-08)
- `src/components/WhereItWorks.tsx` + `where-it-works.css`, rendered after `<IngredientAnatomy />` on Science. Ported from Mak's artifact claude.ai/artifact/4tJD5SYkS9X4uDV8VzLK2m ("Where It Works").
- Ground is Deep Forest (--brand). The artifact's plates are on pure black, so `scripts/xray/bake.py` screens them onto #1C2B1E; baked files live in `src/assets/xray/`. Edges are feathered with a CSS mask because webp drift leaves a seam otherwise.
- Accent comes from the product tokens (--joint / --gut / --vital), not the artifact's own hexes. The glow ramps (blue/green/pink x-ray light) are kept from the artifact.
- Fonts follow the site: Barlow for headings and week titles, Onest for body, labels and tabs. No mono (it has no numerals-only use here).
- Copy is verbatim from the artifact. Claims worth a second look before launch: "Many owners notice a glossier coat", "many owners notice more energy on walks", "Taurine supports normal heart function".
- Anatomy section fonts were swapped to match the site (Barlow headings, Onest body); `.ia-look` headline uses the display font.

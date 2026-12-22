# BioLogica Pets: Design System

Paste this into Claude design as the project's design system. Everything below is extracted from the live
site (`biologica-sept`) and the deck/PDF build kit (`biologica-decks`). Nothing here is invented.

**What the brand is:** advanced daily nutrition for dogs, sold in 2 g sachets, dosed by body weight.
The design job is *clinical credibility without coldness*. Precise, evidenced, calm. Never cute, never
wellness-fluffy, never a pharmacy.

---

## 1. Two tracks, one brand

There are two surfaces and they do **not** share a palette or typeface. Keep them separate on purpose.

| | **Digital** (website, web app, artifacts) | **Print** (decks, PDFs, dossier) |
|---|---|---|
| Ground | Warm ivory, near-white | Deep forest green |
| Type | Barlow + Barlow Condensed + Onest | Avenir Next + Baskerville |
| Accent | The three product colours | Orange `#FF6D02` |
| Why | Web fonts, light, retail-facing | Ships on macOS *and* iPadOS so Keynote never substitutes |

Default to **Digital** unless the output is a deck or a printed/PDF document.

---

## 2. Colour

### Digital core (CSS custom properties, HSL)

| Token | HSL | Hex | Use |
|---|---|---|---|
| `--background` | `36 30% 98%` | `#FBFAF8` | Page ground |
| `--background-subtle` | `36 20% 96%` | `#F7F5F3` | Alternate band |
| `--foreground` | `30 8% 10%` | `#1C1A17` | Text, and the dark section ground |
| `--card` | `0 0% 100%` | `#FFFFFF` | Raised surfaces |
| `--muted` | `36 15% 95%` | `#F4F3F0` | Quiet fills |
| `--muted-foreground` | `30 5% 44%` | `#76706B` | Secondary text |
| `--border` | `36 12% 88%` | `#E4E1DD` | Hairlines, inputs |
| `--destructive` | `0 84% 60%` | `#EF4444` | Errors only |
| `--brand` | `128 21% 14%` | `#1C2B1E` | **Deep Forest, the brand colour.** Every dark section ground and every non-product button |
| `--brand-raised` | `128 17% 19%` | `#28392B` | Cards sitting on a Deep Forest section |

Two literal section grounds appear alongside the tokens and are part of the system:
`#F8F7F4` (hero / warm ivory) and `#F5F7F2` (section band, faintest green cast).
The dark UI shell inside the diagnostic tool is forest at its own, deeper depth (adopted 2026-11-03):
`#0E140F` (section), `#121A13` (panel), `#161E17` (form), `#1B231C` (centre), borders `#1D271F` / `#273328` / `#3A503D`,
text warm `#F0EEEC` / `#E8E5E1` / `#A49A8A` / `#786E5E`. It is deliberately darker than `--brand`: a focused tool, same family.

**Deep Forest (adopted 2026-11-03).** The same colour as the print/deck primary ground, so web, decks and
packaging share one brand colour. Use `bg-brand` for dark sections (Science page sections, Journal, footer,
credentials marquee, About) and for non-product buttons (navbar Buy Now, cart checkout, page CTAs). Product
Buy buttons stay in their product colour. Ink `--foreground` stays the text colour.

Every colour is warm-neutral. **Never introduce a cool grey** (`#F5F5F5`, `#111827` etc.). It reads
clinical-cheap against the ivory.

### Product accents, the only chromatic colours

| Product | System | Token | HSL | Hex |
|---|---|---|---|---|
| Joint Balance+ | joint | `--joint` | `205 55% 60%` | `#61A2D1` powder blue |
| Vital Balance+ | vital | `--vital` | `348 52% 64%` | `#D37387` blush rose |
| Gut Balance+ | gut | `--gut` | `136 40% 54%` | `#5BB974` sage green |

Pastel pack-matched variants, used for product art backgrounds and large fills:
Joint `#A8D8F0` · Vital `#F0A8B8` · Gut `#A0E0B0`.

Rules:
- One product colour per component. Never two accents in one card.
- Accent is for *identification*, not decoration: the abbreviation, the dot, the 3px top rule, the CTA fill.
- Body copy is never an accent colour. Numbers may be.

### Print / deck palette

| Role | Hex |
|---|---|
| Deep Forest, primary ground | `#1C2B1E` |
| Warm Ivory, light ground | `#F5F0E8` |
| Moss, rules and support | `#4A6741` |
| Silver Slate, secondary text | `#B8BDB8` |
| Charcoal, dark text | `#2E2E2E` |
| **Orange, the accent** | **`#FF6D02`** |

Deck SKU colours are *slightly different* from web: Joint `#A9C7DE` · Gut `#A8C69A` · Vital `#F0B9C0`.
They are sampled from the packaging PDF. Do not reconcile them silently. If a single set is ever needed,
that is a decision to make, not a bug to fix. Amber Clay `#C9824A` is the retired accent; never use it.

---

## 3. Typography

### Digital

```
Barlow            900 only          headings, numbers-as-statements
Barlow Condensed  700/800/900       big figures, ghost type, stat tiles
Onest             300–800           all body, UI, labels
IBM Plex Mono     400/500           dose values and spec labels ONLY (font-mono)
```

**The monospace rule (adopted 2026-11-03).** `font-mono` is IBM Plex Mono and is used only for dose and
spec values: mg amounts in formulation lists, the dose table, the dose calculator's per-kg readouts and
ranges, and the small label heading a spec list. Never for body copy, headings, prices, or big stat figures
(those stay Barlow / Barlow Condensed). It reads as a lab spec sheet; spread wider, it turns gimmicky.

Self-hosted via Fontsource (`@fontsource/barlow`, `barlow-condensed`, `onest`), imported per weight in
`src/main.tsx`. Never load them from Google Fonts.

**The tracking law:** headings are `letter-spacing: 0 !important`. Barlow 900 is drawn to breathe at
natural spacing and any negative tracking closes it up. Per-component `tracking-tight` classes are
deliberately overridden in base CSS. Body carries `-0.01em`.

Scale as used on the site:

| Role | Size | Font | Notes |
|---|---|---|---|
| Page hero | `text-5xl md:text-7xl` | Barlow 900 | `leading-[0.95]` |
| Section h2 | `text-4xl md:text-5xl` | Barlow 900 | `leading-[1.02]` |
| Card h3/h4 | `text-xl md:text-2xl` | Barlow 900 | |
| Lede | `text-base md:text-lg` | Onest | `leading-relaxed`, max `~64ch` |
| Body | `text-sm md:text-base` | Onest | `leading-relaxed` |
| Kicker | `text-xs` | Onest 500 | `tracking-[0.3em]`, uppercase, muted |
| Micro-label | `text-[10px]/[11px]` | Onest 700 | `tracking-[0.18em]–[0.2em]`, uppercase |
| Big figure | `clamp(120px, 14vw, 210px)` | Barlow Condensed 900 | ghost type at 4–5% opacity |

The **kicker** is the signature: a small uppercase eyebrow, 0.3em tracking, muted, sitting 16px above
every section heading. In print it gains a short orange rule beneath it.

### Print

Avenir Next (sans, all weights) and Baskerville (serif, quotes and pull-outs). SF Pro is **not**
user-installable and is absent on iPad, so never specify it. PDF scale: hero 96 / h1 64 / h2 44 / h3 30 /
body 22 / caption 15 / kicker 13, on a 1920×1080 canvas with a 120px margin and 12-column grid.

---

## 4. Layout and space

- Content max width **1400px**, centred.
- Section padding: `px-5 py-12` → `md:px-12 md:py-20` → `lg:px-24 lg:py-24` → `xl:px-32`.
- Radius base **0.25rem**; cards and inputs use `rounded-lg` (8px); pills `rounded-full`.
- Grids: 2-up and 4-up use a `gap-px` on a border-coloured background so cells share hairlines instead of
  each carrying a border. 3-up product grids use `gap-6`.
- Alternate grounds band by band: ivory → subtle → ivory → **one dark section** → ivory.
  Exactly one `--foreground` section per page. It is the emphasis device; two of them and neither lands.
- **Finder: the screen size never changes (Mak, 22 Dec 2026).** From the moment the packs settle into the
  finder, the stage keeps one fixed size and scale through the intake and every result panel (Joint, Gut,
  Vital, any number of symptoms). Nothing scales per panel or per symptom count. When a card has more to
  show, make that card more compact (tighter list spacing); never grow or shrink the stage. The black band
  at the bottom must stay fully on screen. Guarded by a test in `hero-finder/src/finder-logic.test.ts`.

---

## 5. Motion

Easing tokens, on `:root`:

```css
--ease-out-expo:    cubic-bezier(0.16, 1, 0.3, 1);   /* default for everything */
--ease-in-out-expo: cubic-bezier(0.77, 0, 0.175, 1);
--ease-spring:      cubic-bezier(0.32, 0.72, 0, 1);
```

| Interaction | Spec |
|---|---|
| Scroll reveal | `opacity 0→1`, `translateY(24px)→0`, 500ms ease-out, `once: true` |
| Stagger | 60–80ms per item, never more than ~5 items |
| Button press | hover `opacity .88`, active `scale(.97)`, 160ms expo, pointer devices only |
| Card lift | `translateY(-4px)` + `0 20px 60px rgba(0,0,0,0.1)`, 250ms expo |
| Nav underline | 1px rule revealed by `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`, 200ms |
| Panel slide-in | `x: 100% → 0%`, 750ms expo |
| Headline swap | clip-path wipe, 620ms expo |
| Marquee | 30s linear infinite, `translate3d`, mask-faded both edges, pauses on hover |

Scroll-linked sections use a spring (`stiffness 160, damping 22`) over raw progress, and start their
transform window at ~0.1 so nothing sits blank while the section scrolls in.

`prefers-reduced-motion` forces every revealed element to `opacity: 1; transform: none` with
`!important`, and every Framer component checks `useReducedMotion()`. There is also a `.no-js` fallback.
**Content must never depend on animation to become visible.**

---

## 6. Components

**Button, primary.** `bg-foreground text-background`, `rounded-lg`, `py-3 px-6`, `text-sm font-semibold
tracking-wide`, `.btn-press`. Arrow icon `w-4 h-4` on the right for forward motion.

**Button, product.** Same geometry, filled with that product's accent, white label.

**Button, secondary.** `border border-border text-foreground hover:bg-muted/40`.

**Card.** White or ivory, `border border-border`, `rounded-lg`, `p-7 md:p-8`. Product cards get a 3px
accent bar on top and `.card-lift`.

**Stat tile.** Barlow Condensed figure at `text-3xl md:text-4xl`, uppercase micro-label beneath in muted.
Used in 4-up grids.

**Chip / selector.** `rounded` (4px), 1px border, `text-[12px] font-medium`, left-aligned text. Selected
state = accent border + `rgba(accent, 0.12)` fill + accent text. Never a checkbox.

**Range slider** (`.dosing-range`). 6px track in `--border`, 20px `--foreground` thumb with a 2px
background-coloured ring and a soft shadow, `scale(1.1)` on hover.

**Input** (`.input-clean`). `border-border`, focus = `border-foreground/40` + `0 0 0 3px foreground/0.06`.
No blue browser ring, ever.

**Kicker.** See typography. Every section gets one.

---

## 7. Imagery

Files for all of the below are listed in §10.

- Product renders on transparent ground, with a two-layer drop shadow:
  `drop-shadow(0 28px 18px rgba(0,0,0,0.18)) drop-shadow(0 50px 40px rgba(0,0,0,0.10))`.
- Dog photography: **premium, modern Indian** homes and apartments, natural light, believable
  owner-taken framing. Dogs alive and engaged, never facing away, never stray-looking or dead-eyed.
- **Banned props:** steel tiffin boxes, newspapers, rubber slippers/flip-flops, the same potted plant.
- Breed rotation: never the same breed in consecutive pieces.
- **Cat** is the founder's dog and the origin story: a **female brindle boxer with a docked tail** (short
  stump, never a full-length tail). Any image of Cat obeys this without exception.
- Avoid AI tells: waxy fur, over-perfect symmetry, studio-sterile rooms.

---

## 8. Copy rules that affect design

- **No em-dashes.** Use a colon, a full stop, or restructure. This is a hard rule.
- **No emoji.** Anywhere.
- **Never call the product a "tin."** It is a product, a pack, or a sachet.
- **State the fact, offer the evidence.** Never ask to be checked ("let us know if the dose maths is
  wrong", "we'd love your feedback"). That posture is rejected. The CTA is "Ask for the papers."
- **AAFCO and FEDIAF publish standards, they do not certify.** Copy says *formulated to* AAFCO and FEDIAF
  nutrient standards. Only WHO-GMP+ and FAMI-QS get the word *certified*. Getting this pairing wrong is
  the single easiest way to lose a vet.
- Doses are stated exactly as printed on the pack, in mg. Never a percentage the spec does not support.
- Sentence case in body, uppercase reserved for kickers and micro-labels. No Title Case Headlines.

---

## 9. Don't

- Cool greys, pure black `#000`, or pure white page grounds. That includes Tailwind `bg-black` and `bg-gray-9xx`.
- Near-black ink as a section ground or button fill. That is Deep Forest's job now.
- Monospace anywhere except dose and spec values.
- Two accent colours in one component, or accent-coloured body text.
- More than one dark section per page.
- Negative tracking on Barlow headings.
- Gradients as decoration. The only gradients are image masks and the product-colour bloom behind a
  result state (`radial-gradient(ellipse 110% 55% at -8% 38%, {accent}28, transparent 62%)`).
- Drop shadows on flat UI. Shadows belong to product renders, lifted cards, and the slider thumb.
- Placeholder testimonials or invented statistics. Every number on a surface traces to the formulation
  spec or the field evaluation.

---

## 10. Where the files live

Two repos, both under `~/Documents/Claude/Projects/Code/`:

```
biologica-sept/     the website  (this system's digital track)
biologica-decks/    decks, PDFs, dossier, packaging sources  (print track)
```

### Fonts

**There are no local font files.** All three web faces load from Google Fonts in a single `@import` at
the top of `biologica-sept/src/index.css`:

```
Barlow            400;500;600;700;800;900
Barlow Condensed  700;800;900
Onest             300;400;500;600;700;800
```

Print faces (Avenir Next, Baskerville) are macOS/iPadOS system fonts: nothing to install, nothing to
ship. That is the whole reason they were chosen.

### Logo

| File | Size | Use |
|---|---|---|
| `biologica-sept/src/assets/logo-black.png` | 1526×430 | Navbar, light grounds. **Live.** |
| `biologica-sept/src/assets/logo-white.png` | 1526×430 | Footer, dark grounds. **Live.** |
| `biologica-sept/src/assets/logo-mark.png` | 189×192 | The dog-in-the-O mark alone. Source for favicons. |
| `biologica-decks/study/sticker/BioLogica Pets_Biologica Logo Solo_Rectangle _Black Transparent copy.png` | n/a | Original solo mark from the brand folder |

Both web logos are transparent PNGs, cropped to content with 12px padding, and carry the full
"ADVANCED NUTRITION for PETS" lockup, so they need ~44px of height to stay legible, not the 28px a
bare wordmark would take.

`biologica-sept/src/assets/biologica-logo.jpg` is the **old** logo. Not imported anywhere. Do not use.

### Favicons and social

| File | Size |
|---|---|
| `biologica-sept/public/favicon.ico` | 16/32/48 multi-res |
| `biologica-sept/public/favicon-32.png` | 32×32 |
| `biologica-sept/public/favicon-192.png` | 192×192 |
| `biologica-sept/public/favicon-512.png` | 512×512 |
| `biologica-sept/public/og-image-v2.jpg` | 1200×630. **Current** card: logo + three products on ivory |

All four favicons are the dog-in-the-O mark on an ivory rounded square, generated from `logo-mark.png`.
`og-image.jpg` and `og-image.png` in the same folder are the **old** cards, superseded by `-v2`.

The OG URL is built from `VITE_SITE_URL` in `.env` at build time, so it follows whichever host the
build is deployed to.

### Product renders

The live set, 3000×3000 transparent PNGs:

| Product | Tool / showcase | Catalog card |
|---|---|---|
| Joint | `src/assets/BLP_Joint_Balance.png` | `BLP_Joint_Balance_Catalog.png` |
| Vital | `src/assets/BLP_Vital_Balance.png` | `BLP_Vital_Balance_Catalog.png` |
| Gut | `src/assets/BLP_Gut_Balance.png` | `BLP_Gut_Balance_Catalog.png` |

Square-cropped 1600×1600 JPGs of the same three were uploaded to Shopify as product media (that's what
shows in the cart drawer and checkout).

Higher-res packaging mockups (angled, front, sachet, with and without shadow) are in
`biologica-decks/assets/packs/` (16 files, plus a `v2/` folder). Use these for print and anything needing
a shadow baked in.

**Naming trap:** `Omega Balance` and `Organ Balance` are the *old internal* names for **Joint** and
**Vital**. Any file with Omega/Organ in the name is superseded. Dead in `src/assets/`:
`BLP_Omega_*`, `BLP_Organ_*`, `BLP_Gut_Balance_New/_OLD`, `omega-*`, `organ-*`, `gut-*`,
`hero-packaging.png`, `sachet-single.png`. None are imported.

### Photography

| File | Use |
|---|---|
| `biologica-sept/src/assets/cat_smile.png` (752×1024) | **Live** on `/about`. Cat, greyscaled in-component |
| `biologica-sept/src/assets/origin-dog.png` | **Live** in `CinematicHero` |
| `biologica-decks/assets/cat/deck/cat-{hero,tilt,today,young}.jpg` | 1050×1400, EXIF-corrected, one warm grade. Deck use |
| `biologica-decks/assets/cat/photos/` | Full-resolution Cat originals (HEIC/JPG). Export unmodified, never AirDrop-small |
| `biologica-decks/assets/cat/video/` | The balloon clip, original export |
| `biologica-sept/src/assets/evaluation/` | 12 files, `{dog}-before.jpg` / `{dog}-after.jpg`, 800×600 |

The evaluation folder is **placeholder stock** (Unsplash licence), graded cool-and-flat for "before" and
warm-and-crisp for "after" from the same frame, so the dog matches. Simba, Kaju, Coco, Nyra, Bruno,
Pixie. Replace with real BJFE-01 media when it lands; the component picks files up by filename via
`import.meta.glob`, so same names in, no code change.

`cat2.png` is unused.

### Reference documents

| File | What it is |
|---|---|
| `~/.claude/skills/biologica-brand/SKILL.md` | Brand rules, image generation constraints, Cat's description |
| `~/.claude/skills/biologica-brand/reference/formulation-v8.3.md` | **The only source of truth for doses and ingredients** |
| `biologica-decks/src/tokens.json` | Deck colour/type tokens, machine-readable |
| `biologica-decks/src/deckkit.py` | 1920×1080 slide kit, the print constants in code |
| `biologica-decks/dossier/dossier.html` | A4 PDF stylesheet. The print type scale in practice |
| `biologica-decks/HANDOFF.md` §5 | Where the print palette was sampled from |
| `biologica-sept/HANDOFF.md` | Site architecture, Shopify wiring, deploy |

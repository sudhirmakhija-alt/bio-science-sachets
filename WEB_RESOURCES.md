# Web Resources Shortlist

Source: a 42-tool reference list Mak shared on 2026-11-03.
Standing instruction: **at the start of any new website work session, read this file and
open the Tier 1 recommendations relevant to the job before writing code.**

Every tool below was filtered against the stack this site actually runs on. The point is
not the list, it is the five or six things that would measurably improve this site.

---

## 1. The filter: what this site is

| | |
|---|---|
| Build | Vite 5 + React 18 + TypeScript |
| Styling | Tailwind **3.4.17** (not v4) |
| Components | shadcn/ui, `rsc: false`, aliases at `@/components/ui` |
| Animation | framer-motion **11.18.2** |
| Icons | lucide-react |
| Fonts | Barlow, Barlow Condensed, Onest, self-hosted via Fontsource (since 2026-11-03) |
| 3D | three 0.170 + @react-three/fiber 8 already installed |

Three consequences that kill most of the list before it starts:

1. **Not Next.js.** Anything shipping `next/image`, `next/link` or server components needs
   porting. shadcn registry items usually work, Next-specific demos do not.
2. **Tailwind 3, not 4.** Rules out HeroUI outright.
3. **framer-motion already present.** A second animation library has to earn its weight,
   not just be nice.

---

## 2. Tier 1: do these

### 2.1 Self-host the fonts (Fontsource or Bunny Fonts)

**DONE 2026-11-03.** Fontsource packages installed (`@fontsource/barlow`, `barlow-condensed`,
`onest`), imported per weight in `src/main.tsx`, Google `@import` removed from `src/index.css`.
Verified: 0 Google requests, all faces load from our origin, ₹ resolves via the latin-ext subset.
What follows is kept for the reasoning.

**The actual problem.** `src/index.css` line 1 is:

```
@import url('https://fonts.googleapis.com/css2?family=Barlow:...&family=Onest:...&display=swap');
```

A CSS `@import` to a third-party host is the worst case for font loading: the browser has
to download and parse our CSS before it even discovers the font request, then do a DNS
lookup, TLS handshake and two round trips to Google. On an Indian mobile connection that
is real, visible text reflow on first paint of every page.

**Fix A, Fontsource** (fontsource.org): fonts as npm packages, bundled and served from our
own origin, versioned in the lockfile. `npm i @fontsource/barlow @fontsource/onest`, then
import the weights we use. Vite fingerprints and long-caches them. This is the right answer.

**Fix B, Bunny Fonts** (fonts.bunny.net): drop-in replacement for the Google URL, same API,
GDPR-friendly, no Google. One-line change, keeps the third-party hop. Use this only if we
want the fix in sixty seconds.

Do Fix A. Preload the two weights above the fold, `font-display: swap` on the rest.

### 2.2 Refero Styles (styles.refero.design)

2,000+ design systems scraped from real product sites, each published **as a DESIGN.md
file** meant to be fed to Claude Code, Cursor or v0. It also offers an MCP server.

This is directly relevant because we already built `DESIGN_SYSTEM.md` by hand for pasting
into Claude design. Refero is the same artifact, at scale, from sites that already look
like what we want. Use it two ways:

- Pull the DESIGN.md of two or three reference sites in our register (restrained
  supplement, clinical-but-warm, type-led) and diff them against ours to find what our
  spec is missing.
- Browse by their category tags to pressure-test our palette and type scale.

Free to browse at time of checking. Beta.

**Reviewed 2026-11-03. The three references closest to us:**

| Style | Why it is relevant | URL |
|---|---|---|
| Finn | US dog-supplement brand. Same structure as ours: a colour wash per product line, condensed display face, one dark vet-endorsement band | styles.refero.design/style/07546cf0-b9df-49dd-9da9-319d7a654703 |
| Seed | Clinical probiotics. Monospace for product codes and ingredient specs, thin-line science illustration, warm off-white, zero shadow | styles.refero.design/style/cd723d5a-e7ea-4e4c-a3bb-6cf56e05057a |
| Function | Health testing. Credentialed doctor-quote card, stat blocks split by hairlines, single warm accent | styles.refero.design/style/21b71be3-78a0-4681-a5b9-64cc4b40eb67 |

Search works by URL: `styles.refero.design/?q=supplement` (also `wellness`, `health`, `dog`).

### 2.3 Cult UI (cult-ui.com) and Magic UI (magicui.design)

The two best fits for us: **shadcn-compatible, Tailwind, free, MIT**, and they drop into a
Vite project without Next.js shims.

- **Cult UI**, 154 components, MIT, explicitly "drops into any shadcn/ui project". Has the
  card and glass treatments that suit the product sections.
- **Magic UI**, ~150 animated components, MIT, the companion library to shadcn/ui.

Where they earn their place on this site: the marquee, the FAQ accordion, the testimonial
and owner-quote sections, and the number/stat reveals in `EvaluationSection` and
`ProofSnapshot`. All of those are currently hand-rolled and could be both better and less code.

**Rule: lift the component, then restyle it to our tokens before it ships.** These
libraries have a look. If it reads as a component library, we have failed.

### 2.4 GSAP + ScrollTrigger and SplitText (gsap.com)

Verified on their licensing page: GSAP is free for commercial use under Webflow's Standard
"No Charge" licence (effective 30 Apr 2025), and the formerly paid club plugins, SplitText
and MorphSVG named explicitly, are included. The only real restriction is that you cannot
use it to build a no-code animation builder that competes with Webflow.

Why it matters here: `ProductShowcase` is a pinned scroll sequence driven by framer-motion's
`useScroll`, and `CinematicHero` plus the ghost-type headlines are exactly what SplitText
does in one line. ScrollTrigger is genuinely better than `useScroll` for pinned, scrubbed
sequences with multiple timed beats.

**The trade-off, honestly:** it is roughly 70KB gzipped on top of framer-motion, and two
animation systems on one page is a maintenance cost. My recommendation is to consider it
for the one hard section (`ProductShowcase`), not as a replacement, and only if we hit a
wall with framer-motion again. Not a default yes.

### 2.5 Mobbin (mobbin.com)

400,000+ real app and web screenshots, organised by flow. The use is not inspiration, it
is research on the three screens we have the least conviction about: the cart drawer, the
pack-size choice, and the post-checkout state. Looking at thirty real supplement and D2C
checkouts beats guessing. Free tier is limited and pricing is behind a login I could not
read, so treat the paid tier as an open question.

### 2.6 fffuel (fffuel.co) and Pattern Monster (pattern.monster)

The site's ground is off-white. A very low-opacity SVG noise or grain layer is the cheapest
way to stop large flat panels reading as flat, and fffuel's generators output exactly that
as inline SVG with no dependency. Pattern Monster for tileable patterns if a section needs
texture rather than grain.

Keep it under 4% opacity. This is a texture note, not a decoration note.

---

## 3. Tier 2: reach for these when the specific need comes up

| Tool | Use it when |
|---|---|
| **Iconify** (icon-sets.iconify.design) | lucide is missing an icon. 300k icons, 200+ sets. Use the React component so only used icons ship. |
| **HyperUI** (hyperui.dev) | Pure-Tailwind, zero-JS blocks. Good for the footer, FAQ and policy pages where animation is wrong. |
| **Motion Primitives** (motion-primitives.com) | Small, well-made motion components for Tailwind + Motion. Free tier plus a pro tier. |
| **React Bits** (reactbits.dev) | Text effects and animated backgrounds. Treat as a reference for technique, most of it is too loud for us. |
| **Aceternity UI** (ui.aceternity.com) | Big hero and scroll effects. High slop risk, heavily used, so only with restyling. |
| **21st.dev** | shadcn registry with an AI generation layer. Useful for finding a registry item by description. |
| **Animista** (animista.net) | Copy a CSS keyframe animation when the job does not justify JS. |
| **Anime.js** (animejs.com) | Lighter than GSAP if we need a timeline but not ScrollTrigger. |
| **Haikei** (haikei.app), **Shape Divider** (shapedivider.app) | SVG blobs, waves, section dividers. Dividers are a dated look, use with care. |
| **Realtime Colors** (realtimecolors.com) | Previews a palette and type pairing on a live mockup. Our palette is locked, so this is for sanity-checking a new accent only. |
| **Mesh Gradient** (meshgradient.com), **Shader Gradient** (shadergradient.co) | WebGL gradient backgrounds, exportable to React. Beautiful and expensive: a canvas that animates forever is a battery and CPU cost on mobile. Only for a single hero, never two per page. |
| **Spline** (spline.design) | Browser 3D. We already have three.js and R3F installed, and we already have high-res 3D renders as images. A live Spline scene of a product is typically 1MB+ and a mobile GPU cost, to replace an image that already works. Only revisit if we want an interactive 360 of the product. |
| **Jitter** (jitter.video), **Swishy** (swishy.ai) | Not website tools. These are for the **Instagram and Reels** work: Jitter exports to video, GIF and Lottie, Swishy generates kinetic typography from a prompt. Worth a look for the Nov/Dec social build, not for this codebase. |
| **Fontjoy** (fontjoy.com), **Fontshare** (fontshare.com) | Pairing and free commercial typefaces from Indian Type Foundry. Our type is locked to Barlow + Onest, so this is only for a future sub-brand. Fontshare licence terms were not readable when checked, so read the ITF FFL before shipping one. |
| **Phosphor** (phosphoricons.com), **Heroicons**, **Tabler Icons** | Alternative icon sets. No reason to switch off lucide, which is already installed and consistent. |

---

## 4. Tier 3: skip, and why

- **HeroUI** (heroui.com). Requires Tailwind v4. We are on 3.4.17 and it owns the whole
  component layer. Adopting it means rebuilding every shadcn component. No.
- **Skiper UI** (skiper-ui.com). 106+ components, but most are marked Premium: $129
  one-time for Premium, $549 for Exclusive. Built for Next.js and Motion.dev. Paying to
  port Next components into Vite is the wrong trade when Cult UI and Magic UI are MIT.
- **Uiverse.io**. 4,000+ community CSS elements. Quality is uneven and per-element
  licensing varies. Their licence page would not load when checked. For a brand that needs
  to read clinical and premium, this is the wrong register.
- **React Spring** (react-spring.dev). Redundant. framer-motion already does spring physics.
- **Theatre.js** (theatrejs.com). A visual keyframe editor for complex 3D and UI sequences.
  Far more machinery than anything on this site needs.
- **CSS Gradient** (cssgradient.io). Solves a problem Tailwind and twenty seconds of CSS
  already solve.
- **10x** (10x.app). Generates native apps from a prompt. Nothing to do with this website.
- **Godly** (godly.website). Fine gallery, but inspiration browsing is not a bottleneck we
  have. Our constraint is the brand system, not a shortage of ideas.
- **Componentry** (componentry.dev). 54 animated React components, shadcn CLI and MCP, and
  it looks active. The site states no licence. Do not ship anything from it until the
  GitHub licence is confirmed.
- **Watermelon UI** (ui.watermelon.sh). The platform repo is MIT and components install as
  shadcn registry items: `npx shadcn@latest add https://registry.watermelon.sh/r/<item>.json`.
  Genuinely compatible, just redundant next to Cult UI and Magic UI. Keep as a backup source.

---

## 5. MCP servers worth wiring up

Several of these publish an MCP server, which means I can pull components and design specs
straight into a session instead of copying from a browser:

- **Refero Styles** (design systems as DESIGN.md)
- **Watermelon UI** (800+ source-backed registry examples)
- **Cult UI**
- **Componentry**
- **21st.dev**

Refero is the one with the clearest payoff for us. Ask Mak before installing any of them,
since each one is a third-party server reading into the session.

---

## 6. Licensing notes for a commercial site

BioLogica Pets LLP sells from this site, so "free" has to mean free for commercial use.

| Tool | Status |
|---|---|
| GSAP, incl. SplitText and MorphSVG | **Verified** free for commercial use, Webflow Standard No Charge licence, 30 Apr 2025. No competing no-code animation builders. |
| Cult UI | MIT, stated on site. |
| Magic UI, shadcn/ui, HyperUI, Watermelon platform | MIT. |
| Tabler Icons | MIT. |
| Skiper UI | Mostly paid, $129 one-time. |
| Componentry | **Licence not stated.** Confirm on GitHub before use. |
| Uiverse | **Varies per element**, licence page unreadable when checked. |
| Fontshare / ITF FFL | **Not verified.** Read the licence before shipping a typeface. |
| Mobbin | Paid tiers, pricing page behind a login. |

---

## 7. The one rule that matters

Every library on this list has a house style, and most of the popular ones have been used
on ten thousand landing pages. Lifting a component as-is is how a site starts to look
generated. The workflow is: take the **mechanism**, throw away the **styling**, rebuild it
on our tokens from `DESIGN_SYSTEM.md`, then check it against the brand rules.

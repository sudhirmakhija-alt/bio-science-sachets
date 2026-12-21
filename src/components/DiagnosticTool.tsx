import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCart } from "@/components/CartContext";
import type { ProductHandle, PackSize } from "@/lib/shopify";
import { ArrowRight, RotateCcw } from "lucide-react";
import { sachetsFor, OVER_40_NOTE, UNDER_5KG_NOTE } from "@/data/formulation";
import { PACKS, PRICING_PROVISIONAL, costPerDay, inr } from "@/data/pricing";
import { track } from "@/lib/analytics";
import jointProduct from "@/assets/BLP_Joint_Balance.png";
import vitalProduct from "@/assets/BLP_Vital_Balance.png";
import gutProduct   from "@/assets/BLP_Gut_Balance.png";

// ── Colour tokens ──────────────────────────────────────────────────────────
const C = {
  formBg:   "#161e17",
  borderLo: "#1d271f",
  borderMd: "#273328",
  borderHi: "#3a503d",
  textHi:   "#e8e5e1",
  textBody: "#a49a8a",
  textMeta: "#786e5e",
  textDim:  "#3a4e3d",
} as const;

const W = {
  bg:      "#1b231c",
  text:    "#f0eeec",
  textMid: "rgba(240,238,236,0.50)",
  textLow: "rgba(240,238,236,0.26)",
  border:  "rgba(255,255,255,0.08)",
} as const;

const R = {
  text:    "#f0eeec",
  textMid: "rgba(240,238,236,0.52)",
  textLow: "rgba(240,238,236,0.26)",
  border:  "rgba(255,255,255,0.08)",
  surf:    "rgba(255,255,255,0.05)",
} as const;

const BC = "'Barlow', sans-serif";
const BN = "'Barlow Condensed', sans-serif";

// ── Dosing ─────────────────────────────────────────────────────────────────
// Tiers live in src/data/formulation.ts (v8.5, provisional) and are per product:
// Joint goes to 4 sachets above 40 kg; Gut and Vital cap at 3.
const SIZE_LABELS = ["Toy", "Small", "Medium", "Large", "Giant"];

// ── Types ──────────────────────────────────────────────────────────────────
type AgeGroup   = "puppy" | "adult" | "senior";
type ProductKey = "joint" | "vital" | "gut";
type SymptomKey =
  | "stiffJoints" | "dullCoat"    | "lowAlertness"     | "lowEnergy"
  | "weakImmunity"| "looseStools" | "sensitiveStomach"  | "itchySkin"
  | "poorAppetite"| "gasBloating";

// ── Symptom data ───────────────────────────────────────────────────────────
interface SymptomData { label: string; scores: Partial<Record<ProductKey, number>>; ingredient: string; benefit: string; }
const SYMPTOMS: Record<SymptomKey, SymptomData> = {
  stiffJoints:      { label: "Stiff Joints",      scores: { joint: 3 },           ingredient: "Boswellia, UC-II, EPA+DHA", benefit: "joint comfort"       },
  dullCoat:         { label: "Dull Coat",          scores: { joint: 3 },           ingredient: "fish oil omega-3 (EPA+DHA)", benefit: "skin & coat support"   },
  lowAlertness:     { label: "Low Alertness",      scores: { joint: 2, vital: 1 }, ingredient: "omega-3 and organ nutrients", benefit: "everyday vitality"       },
  lowEnergy:        { label: "Low Energy",         scores: { vital: 3 },           ingredient: "chicken liver, CoQ10, taurine", benefit: "everyday vitality"    },
  weakImmunity:     { label: "Weak Immunity",      scores: { vital: 3 },           ingredient: "organ nutrients (vitamin A, B12, zinc)", benefit: "general wellbeing"       },
  looseStools:      { label: "Loose Stools",       scores: { gut: 3 },             ingredient: "inulin, psyllium, postbiotic yeast", benefit: "digestive support"    },
  sensitiveStomach: { label: "Sensitive Stomach",  scores: { gut: 3 },             ingredient: "L-glutamine and prebiotic fibre", benefit: "digestive comfort"    },
  itchySkin:        { label: "Itchy Skin",         scores: { joint: 2, gut: 1 },   ingredient: "omega-3 (EPA+DHA) and gut support", benefit: "skin & coat support"  },
  poorAppetite:     { label: "Poor Appetite",      scores: { vital: 3 },           ingredient: "chicken liver and egg yolk", benefit: "a tasty, nutrient-dense add-in" },
  gasBloating:      { label: "Gas & Bloating",     scores: { gut: 3 },             ingredient: "ginger and psyllium", benefit: "digestive comfort"       },
};

// ── Product definitions ────────────────────────────────────────────────────
interface ProductDef { name: string; system: string; tagline: string; image: string; url: string; handle: ProductHandle; hex: string; foundHex: string; rgb: string; }
const PRODUCTS: Record<ProductKey, ProductDef> = {
  joint: { name: "Joint Balance+", system: "JOINT SYSTEM", tagline: "Joint supplement: fish oil omega-3, Boswellia and undenatured type II collagen", image: jointProduct, url: "#buy", handle: "joint-balance", hex: "#A8D8F0", foundHex: "#0dd6c8", rgb: "168,216,240" },
  vital: { name: "Vital Balance+", system: "VITAL SYSTEM", tagline: "Chicken liver based daily supplement with curcumin, taurine and CoQ10",          image: vitalProduct, url: "#buy", handle: "vital-balance", hex: "#F0A8B8", foundHex: "#f28030", rgb: "240,168,184" },
  gut:   { name: "Gut Balance+",   system: "GUT SYSTEM",   tagline: "Gut supplement: L-glutamine, prebiotic fibre and postbiotic yeast",      image: gutProduct,   url: "#buy", handle: "gut-balance", hex: "#A0E0B0", foundHex: "#5ece2a", rgb: "160,224,176" },
};

// ── Recommendation engine ──────────────────────────────────────────────────
interface MatchedSymptom { key: SymptomKey; product: ProductKey; ingredient: string; benefit: string; }
interface Recommendation { primary: ProductKey; primaryScore: number; secondary: ProductKey[]; matched: MatchedSymptom[]; }

function computeRec(selected: SymptomKey[], age: AgeGroup | null): Recommendation | null {
  if (!selected.length) return null;
  const scores: Record<ProductKey, number> = { joint: 0, vital: 0, gut: 0 };
  for (const sk of selected) {
    for (const [pk, s] of Object.entries(SYMPTOMS[sk].scores) as [ProductKey, number][]) scores[pk] += s;
  }
  if (age === "senior") { scores.joint += 2; scores.vital += 1; }
  if (age === "puppy")  { scores.vital += 1; }
  const ranked = (Object.entries(scores) as [ProductKey, number][]).filter(([, s]) => s > 0).sort(([, a], [, b]) => b - a);
  if (!ranked.length) return null;
  const [[primary, primaryScore], ...rest] = ranked;
  const secondary = rest.map(([k]) => k);
  const matched: MatchedSymptom[] = selected.map((sk) => {
    const top = (Object.entries(SYMPTOMS[sk].scores) as [ProductKey, number][]).sort(([, a], [, b]) => b - a)[0]?.[0] ?? primary;
    return { key: sk, product: top, ingredient: SYMPTOMS[sk].ingredient, benefit: SYMPTOMS[sk].benefit };
  });
  return { primary, primaryScore, secondary, matched };
}

// Returns full chip style — unified for selected + unselected, with spotlight glow
const SCAN_STEPS = ["Reading symptoms", "Matching formula", "Dosing by weight"];

function chipStyle(sk: SymptomKey, selected: boolean): React.CSSProperties {
  const top = (Object.entries(SYMPTOMS[sk].scores) as [ProductKey, number][])
    .sort(([, a], [, b]) => b - a)[0]?.[0];
  const prod = top ? PRODUCTS[top] : null;
  const glowRgb = prod ? prod.rgb : "255,255,255";
  return {
    backgroundColor:      selected && prod ? `rgba(${prod.rgb},0.14)` : "rgba(255,255,255,0.02)",
    backgroundImage:      `radial-gradient(160px 160px at calc(var(--cursor-x, -9999) * 1px) calc(var(--cursor-y, -9999) * 1px), rgba(${glowRgb},0.11), transparent)`,
    backgroundAttachment: "fixed",
    borderWidth:          "1px",
    borderColor:          selected && prod ? `rgba(${prod.rgb},0.5)` : "rgba(255,255,255,0.12)",
    color:                selected && prod ? prod.hex : "rgba(240,238,236,0.55)",
  };
}

// ── Animated number ────────────────────────────────────────────────────────
const AnimatedNumber = ({ value, duration = 500 }: { value: number; duration?: number }) => {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay]   = useState(value);
  const rafRef   = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  useEffect(() => {
    if (prefersReducedMotion) { setDisplay(value); return; }
    const from = display, to = value;
    startRef.current = null;
    const step = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const t = Math.min((ts - startRef.current) / duration, 1);
      setDisplay(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, prefersReducedMotion]);
  return <>{Number.isInteger(display) ? display.toString() : display.toFixed(1)}</>;
};

// ── Shared inline style for headline words (position:absolute so they never shift layout)
const wordStyle = (fontSize: string, color: string): React.CSSProperties => ({
  fontFamily: BC,
  fontSize,
  fontWeight: 900,
  letterSpacing: "-0.02em",
  lineHeight: 1,
  color,
  display: "block",
  position: "absolute",
  top: 0,
  left: 0,
  whiteSpace: "nowrap",
});

// ══════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════
const DiagnosticTool = () => {
  const prefersReducedMotion = useReducedMotion();

  const [dogName,     setDogName]     = useState("");
  const [age,         setAge]         = useState<AgeGroup | null>(null);
  const [weight,      setWeight]      = useState(12);
  const [weightInput, setWeightInput] = useState("12");
  const [symptoms,    setSymptoms]    = useState<Set<SymptomKey>>(new Set());
  const [slideState,  setSlideState]  = useState<"input" | "scanning" | "result">("input");
  const [pickPack,    setPickPack]    = useState(false);
  const [showAllConnections, setShowAllConnections] = useState(false);
  const { add: addToCart, busy: cartBusy } = useCart();
  const [isMobile,    setIsMobile]    = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 1024
  );

  const toggleSymptom = (sk: SymptomKey) => {
    if (symptoms.size === 0) track("finder_started");
    setSymptoms((prev) => { const next = new Set(prev); if (next.has(sk)) next.delete(sk); else next.add(sk); return next; });
  };

  const handleSlider      = (e: React.ChangeEvent<HTMLInputElement>) => { const v = parseInt(e.target.value, 10); setWeight(v); setWeightInput(String(v)); };
  const handleWeightInput = (e: React.ChangeEvent<HTMLInputElement>) => { const raw = e.target.value.replace(/[^0-9]/g, ""); setWeightInput(raw); const n = parseInt(raw, 10); if (!isNaN(n)) setWeight(Math.min(60, Math.max(1, n))); };
  const handleWeightBlur  = () => { const n = parseInt(weightInput, 10); const c = isNaN(n) ? 12 : Math.min(60, Math.max(1, n)); setWeight(c); setWeightInput(String(c)); };

  const rec         = useMemo(() => computeRec([...symptoms] as SymptomKey[], age), [symptoms, age]);
  const displayName = dogName.trim();
  const canFind     = symptoms.size > 0;

  const SCAN_MS = 1150;
  const handleFind  = () => {
    if (!rec) return;
    track("finder_completed", { product: rec.primary, weight, age: age ?? "unknown" });
    if (prefersReducedMotion) { setSlideState("result"); return; }
    setSlideState("scanning");
    window.setTimeout(() => setSlideState((st) => (st === "scanning" ? "result" : st)), SCAN_MS);
  };
  const handleReset = () => { setSlideState("input"); setPickPack(false); setShowAllConnections(false); };

  // Track global cursor position for spotlight effects — no re-renders, pure CSS vars
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--cursor-x", String(e.clientX));
      document.documentElement.style.setProperty("--cursor-y", String(e.clientY));
    };
    document.addEventListener("pointermove", handler);
    return () => document.removeEventListener("pointermove", handler);
  }, []);

  // Responsive breakpoint tracker
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const p            = rec ? PRODUCTS[rec.primary] : PRODUCTS.joint;
  const sachets      = sachetsFor(rec ? rec.primary : "joint", weight);
  const sachetLabel  = Number.isInteger(sachets) ? sachets.toString() : sachets.toFixed(1);
  // Pack logic: a month at this dose. Anything over one 30-box → recommend the 60.
  const monthlyNeed  = sachets * 30;
  const recPack: PackSize = monthlyNeed > 30 ? 60 : 30;
  const daysPerPack  = Math.floor(recPack / sachets);
  const boxesPerMonth = Math.ceil(monthlyNeed / recPack);
  const ageKey       = age ?? "adult";
    const primaryCount = rec ? rec.matched.filter((m) => m.product === rec.primary).length : 0;
  const confLabel    = rec
    ? primaryCount === rec.matched.length
      ? `All ${rec.matched.length} symptom${rec.matched.length > 1 ? "s" : ""} point here`
      : `${primaryCount} of ${rec.matched.length} symptoms point here`
    : "";

  // Headline font size tokens
  const FS_LARGE  = "clamp(52px, 5.2vw, 80px)";
  const FS_MEDIUM = "clamp(36px, 3.6vw, 55px)";

  // Word 2 result: "BUDDY'S" or "YOUR"
  const word2ResultText = displayName ? `${displayName.toUpperCase()}'S` : "YOUR";
  const word2ResultFS =
    displayName && displayName.length > 8 ? "clamp(22px, 2.2vw, 34px)" :
    displayName && displayName.length > 5 ? "clamp(28px, 2.8vw, 44px)" :
    FS_MEDIUM;

  // Age button spotlight
  const ageButtonStyle = (selected: boolean): React.CSSProperties => ({
    backgroundImage:      `radial-gradient(180px 180px at calc(var(--cursor-x, -9999) * 1px) calc(var(--cursor-y, -9999) * 1px), rgba(255,255,255,0.07), transparent)`,
    backgroundAttachment: "fixed",
    backgroundColor:      selected ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
    borderColor:          selected ? C.borderHi : "rgba(255,255,255,0.12)",
    color:                selected ? C.textHi : "rgba(240,238,236,0.55)",
  });

  // ── Extracted rec panel content (shared by desktop slide + mobile fade) ──
  const recPanelContent = rec ? (
    <>
      {/* Product header */}
      <div style={{ borderBottom: `1px solid ${R.border}`, display: "flex", alignItems: "stretch", flexShrink: 0 }}>
        <div style={{ flex: 1, padding: "24px 20px 22px 28px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.20em", textTransform: "uppercase", color: p.hex, marginBottom: "7px" }}>{p.system}</div>
          <div style={{ fontFamily: BN, fontSize: "30px", fontWeight: 800, letterSpacing: "-0.01em", color: R.text, lineHeight: 1, marginBottom: "7px" }}>{p.name}</div>
          <div style={{ fontSize: "12px", color: R.textMid, lineHeight: "1.5", marginBottom: "14px" }}>{p.tagline}</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 11px", borderRadius: "999px", fontSize: "11px", fontWeight: 600, background: `rgba(${p.rgb},0.1)`, border: `1px solid rgba(${p.rgb},0.22)`, color: p.hex }}>
            {confLabel}
          </div>
        </div>
        {/* Tin — 20% smaller than previous 112px = 90px */}
        <div style={{ width: "120px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: `rgba(${p.rgb},0.07)`, padding: "14px 12px" }}>
          <motion.img
            key={rec.primary} src={p.image} alt={p.name}
            style={{ width: "90px", height: "auto", objectFit: "contain", filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))" }}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Also consider — directly under the main pick so it is never below the fold */}
      <div style={{ flexShrink: 0 }}>
    {rec.secondary.slice(0, 2).map((secKey, idx) => {
      const sp = PRODUCTS[secKey];
      return (
        <div key={secKey} style={{ padding: "12px 28px", background: `rgba(${sp.rgb},0.07)`, borderTop: `1px solid rgba(${sp.rgb},0.18)`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: sp.hex, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: sp.hex, opacity: 0.7 }}>
                {idx === 0 ? "Also Consider" : "Or Consider"}
              </div>
              <div style={{ fontFamily: BN, fontSize: "18px", fontWeight: 800, color: sp.hex, lineHeight: 1 }}>{sp.name}</div>
            </div>
          </div>
          <img src={sp.image} alt={sp.name} style={{ width: "44px", height: "44px", objectFit: "contain", opacity: 0.9 }} />
        </div>
      );
    })}
      </div>

      {/* Weight / days / box size grid */}
      <div style={{ padding: "22px 28px 20px", borderBottom: `1px solid ${R.border}`, flexShrink: 0 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderRadius: "6px", overflow: "hidden", border: `1px solid ${R.border}` }}>
          {([
            { val: weight.toString(), unit: "kg",      sub: "body weight" },
            { val: String(daysPerPack), unit: "days",    sub: "per pack"  },
            { val: String(recPack),     unit: "sachets", sub: boxesPerMonth > 1 ? `pack · ${boxesPerMonth}/month` : "recommended pack" },
          ] as { val: string; unit: string; sub: string }[]).map((s, i) => (
            <div key={i} style={{ padding: "13px 14px", background: R.surf, borderLeft: i > 0 ? `1px solid ${R.border}` : undefined }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "3px" }}>
                <span style={{ fontFamily: BN, fontSize: "28px", fontWeight: 900, color: R.text, lineHeight: 1 }}>{s.val}</span>
                <span style={{ fontSize: "12px", fontWeight: 600, color: R.textMid, marginLeft: "2px" }}>{s.unit}</span>
              </div>
              <div style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.10em", color: R.textMid, marginTop: "4px" }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dose notes: cost, puppies, size caps */}
      <div style={{ padding: "14px 28px", borderBottom: `1px solid ${R.border}`, flexShrink: 0, fontSize: "12px", color: R.textMid, lineHeight: 1.55 }}>
        <div style={{ color: R.text, fontWeight: 600 }}>
          {sachetLabel} sachet{sachets === 1 ? "" : "s"} a day · about {inr(costPerDay(sachets, { price: PACKS.find((x) => x.sachets === recPack)!.price, sachets: recPack }))} a day, {inr(costPerDay(sachets, { price: PACKS.find((x) => x.sachets === recPack)!.price, sachets: recPack }) * 30)} a month
        </div>
        {PRICING_PROVISIONAL && <div>Launch pricing is provisional.</div>}
        {age === "puppy" && <div style={{ color: p.hex }}>Puppies: please ask your vet before starting.</div>}
        {rec && rec.primary !== "joint" && weight > 40 && <div style={{ color: p.hex }}>{OVER_40_NOTE}</div>}
        {weight < 5 && <div style={{ color: p.hex }}>{UNDER_5KG_NOTE}</div>}
      </div>

      {/* Ingredient connections */}
      <div style={{ padding: "16px 28px 12px", borderBottom: `1px solid ${R.border}`, flexShrink: 0 }}>
        <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.20em", textTransform: "uppercase", color: R.textMid, marginBottom: "10px" }}>INGREDIENT CONNECTIONS</div>
        {(showAllConnections ? rec.matched : rec.matched.slice(0, 3)).map((m) => {
          const mp = PRODUCTS[m.product];
          return (
            <div key={m.key} style={{ display: "flex", gap: "10px", padding: "7px 0", borderBottom: `1px solid ${R.border}` }}>
              <div style={{ width: "114px", flexShrink: 0 }}>
                <span style={{ fontSize: "12px", fontWeight: 500, color: m.product === rec.primary ? R.textMid : mp.hex }}>{SYMPTOMS[m.key].label}</span>
              </div>
              <span style={{ fontSize: "12px", color: R.textMid }}>→</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "12px", fontWeight: 600, color: mp.hex }}>{m.ingredient}</div>
                <div style={{ fontSize: "11px", color: R.textMid, marginTop: "1px" }}>{m.benefit}{m.product !== rec.primary ? ` · ${PRODUCTS[m.product].name}` : ""}</div>
              </div>
            </div>
          );
        })}
        {rec.matched.length > 3 && (
          <button
            type="button"
            onClick={() => setShowAllConnections((v) => !v)}
            aria-expanded={showAllConnections}
            style={{ marginTop: "8px", padding: 0, background: "none", border: "none", cursor: "pointer", fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: p.hex }}
          >
            {showAllConnections ? "Show less" : `+${rec.matched.length - 3} more`}
          </button>
        )}
      </div>

      {/* Expected onset */}
      <div style={{ padding: "16px 28px", borderBottom: `1px solid ${R.border}`, flexShrink: 0 }}>
        <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.20em", textTransform: "uppercase", color: R.textMid, marginBottom: "10px" }}>
          WHAT TO EXPECT
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
          {[
            { label: "ASSESS AFTER", wk: "6–8 wk" },
            { label: "NO CHANGE?",   wk: "ASK VET" },
            null,
          ].map((cell, i) => (
            <div key={i} style={{ background: R.surf, borderRadius: "5px", padding: "11px 12px" }}>
              {cell ? (
                <>
                  <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: p.hex, marginBottom: "6px" }}>{cell.label}</div>
                  <div style={{ fontFamily: BN, fontSize: "26px", fontWeight: 900, color: R.text, lineHeight: 1, letterSpacing: "0.06em" }}>{cell.wk}</div>
                </>
              ) : (
                <div style={{ fontSize: "11px", fontStyle: "italic", color: R.textMid, lineHeight: "1.6" }}>Give daily with food. Not every dog responds.</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Also consider + CTA */}
      <div style={{ marginTop: "auto" }}>
        <p style={{ padding: "14px 28px", fontSize: "10px", color: R.textMid, lineHeight: 1.6, opacity: 0.5 }}>
          Always follow the product label and consult your vet, especially for puppies, seniors, or dogs on medication. This tool is not a substitute for veterinary guidance.
        </p>
      </div>
    </>
  ) : null;

  return (
    <section id="find-your-formula" style={{ background: "#0e140f", overflow: "hidden", scrollMarginTop: "72px" }}>

      {/* ── Three-column grid — responsive via .dt-grid class ── */}
      <div className="dt-grid">

        {/* ══════ LEFT — FORM ══════ */}
        <div className="dt-form" style={{ background: C.formBg, display: "flex", flexDirection: "column" }}>

          {/* Dog name */}
          <div style={{ marginBottom: "20px" }}>
            <span className="block text-[9px] font-semibold tracking-[0.22em] uppercase mb-2" style={{ color: C.textBody }}>YOUR DOG'S NAME</span>
            <input
              type="text" value={dogName} onChange={(e) => setDogName(e.target.value)}
              placeholder="e.g. Buddy" maxLength={24}
              className="w-full bg-transparent text-2xl font-bold outline-none pb-2 border-b placeholder:opacity-45 transition-colors duration-200"
              style={{ fontFamily: BC, color: C.textHi, caretColor: C.textHi, borderColor: C.borderHi }}
              onFocus={(e) => (e.target.style.borderColor = C.textBody)}
              onBlur={(e)  => (e.target.style.borderColor = C.borderHi)}
            />
          </div>

          {/* Age group */}
          <div style={{ marginBottom: "20px" }}>
            <span className="block text-[9px] font-semibold tracking-[0.22em] uppercase mb-2" style={{ color: C.textMeta }}>AGE GROUP</span>
            <div className="flex gap-2">
              {(["puppy", "adult", "senior"] as AgeGroup[]).map((a) => (
                <button key={a} onClick={() => setAge(age === a ? null : a)}
                  className="flex-1 py-2.5 text-center rounded border transition-all duration-200"
                  style={ageButtonStyle(age === a)}>
                  <div className="text-xs font-semibold">{a.charAt(0).toUpperCase() + a.slice(1)}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: age === a ? C.textBody : "rgba(240,238,236,0.32)" }}>
                    {a === "puppy" ? "0–1 yr" : a === "adult" ? "1–7 yr" : "7+ yr"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Weight */}
          <div style={{ marginBottom: "20px" }}>
            <span className="block text-[9px] font-semibold tracking-[0.22em] uppercase mb-2" style={{ color: C.textMeta }}>BODY WEIGHT</span>
            <div className="flex items-baseline gap-2 mb-3">
              <input type="text" inputMode="numeric" value={weightInput}
                onChange={handleWeightInput}
                className="text-3xl font-black bg-transparent outline-none w-14 text-center border-b transition-colors duration-150"
                style={{ fontFamily: BC, color: C.textHi, borderColor: C.borderMd }}
                onFocus={(e) => { e.target.select(); (e.target as HTMLInputElement).style.borderColor = C.borderHi; }}
                onBlur={(e)  => { handleWeightBlur(); (e.target as HTMLInputElement).style.borderColor = C.borderMd; }}
              />
              <span className="text-base font-bold" style={{ color: C.textBody }}>kg</span>
            </div>
            <input type="range" min={1} max={60} step={1} value={weight} onChange={handleSlider} className="dosing-range w-full" />
            <div className="flex justify-between mt-2">
              {SIZE_LABELS.map((s, i) => (
                <span key={s} className={`text-[9px] ${i === 0 ? "text-left" : i === SIZE_LABELS.length - 1 ? "text-right" : "text-center"}`} style={{ color: C.textDim }}>{s}</span>
              ))}
            </div>
          </div>

          {/* Symptoms */}
          <div style={{ flex: 1 }}>
            <div className="flex items-center justify-between mb-2">
              <span className="block text-[9px] font-semibold tracking-[0.22em] uppercase" style={{ color: C.textMeta }}>PRESENTING SYMPTOMS</span>
              {symptoms.size > 0 && (
                <button onClick={() => setSymptoms(new Set())} className="text-[9px] font-semibold tracking-widest uppercase transition-colors duration-150" style={{ color: C.textMeta }}>CLEAR</button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(SYMPTOMS) as SymptomKey[]).map((sk) => {
                const sel = symptoms.has(sk);
                const scanIdx = sel && slideState === "scanning" ? [...symptoms].indexOf(sk) : -1;
                return (
                  <button key={sk} onClick={() => toggleSymptom(sk)}
                    className="px-2.5 py-2 text-left text-[12px] font-medium rounded border transition-all duration-150"
                    style={{ ...chipStyle(sk, sel), ...(scanIdx >= 0 ? { animation: `dt-chip-scan 0.45s ease-out ${0.1 + scanIdx * 0.14}s both` } : {}) }}>
                    {SYMPTOMS[sk].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status + CTA */}
          <div style={{ marginTop: "16px", flexShrink: 0 }}>
            <AnimatePresence>
              {symptoms.size > 0 && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                  className="text-[10px] mb-3" style={{ color: C.textMeta }}>
                  {symptoms.size} symptom{symptoms.size > 1 ? "s" : ""} selected{age ? ` · ${age}` : ""}
                </motion.p>
              )}
            </AnimatePresence>
            <button
              onClick={handleFind} disabled={!canFind || slideState === "scanning"}
              className="w-full flex items-center justify-center gap-2 py-3 rounded font-semibold text-sm tracking-wide transition-all duration-200"
              style={{
                background: canFind ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
                border:     `1px solid ${canFind ? C.borderHi : C.borderMd}`,
                color:      canFind ? C.textHi : C.textDim,
                cursor:     canFind ? "pointer" : "default",
              }}>
              Find My Formula
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>{/* end form */}

        {/* ══════ CENTRE — HEADLINE ══════ */}
        <div className="dt-center" style={{ background: W.bg, display: "flex", flexDirection: "column", position: "relative" }}>

          {/* ── Scan line — sweeps the column once while "scanning" ── */}
          <AnimatePresence>
            {slideState === "scanning" && (
              <motion.div
                aria-hidden
                initial={{ top: "-4%", opacity: 0 }}
                animate={{ top: "104%", opacity: [0, 1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1], opacity: { times: [0, 0.1, 0.85, 1] } }}
                style={{
                  position: "absolute", left: 0, right: 0, height: "2px", zIndex: 2, pointerEvents: "none",
                  background: `linear-gradient(90deg, transparent, ${p.hex}, transparent)`,
                  boxShadow: `0 0 18px 4px ${p.hex}55, 0 0 60px 20px ${p.hex}22`,
                }}
              />
            )}
          </AnimatePresence>

          {/* ── Product-colour bloom — fades in with transition ── */}
          <motion.div
            aria-hidden
            style={{
              position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0,
              background: `radial-gradient(ellipse 110% 55% at -8% 38%, ${p.hex}28 0%, transparent 62%)`,
            }}
            animate={{ opacity: slideState === "result" ? 1 : 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : {
              duration: 1.1,
              ease: [0.16, 1, 0.3, 1],
              delay: slideState === "result" ? 0.05 : 0.2,
            }}
          />

          {/* Content above bloom glow */}
          <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", flex: 1 }}>

            {/* Word 1: FIND → FOUND (clip-path wipe, both always in DOM) */}
            <div style={{ position: "relative", height: `clamp(52px, 5.2vw, 80px)`, overflow: "hidden" }}>
              <motion.span
                animate={prefersReducedMotion
                  ? { opacity: slideState === "result" ? 0 : 1 }
                  : { opacity: slideState === "result" ? 0 : 1, filter: slideState === "result" ? "blur(4px)" : "blur(0px)" }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.18, ease: "easeIn" }}
                style={wordStyle(FS_LARGE, W.text)}
              >FIND</motion.span>

              <motion.span
                animate={prefersReducedMotion
                  ? { opacity: slideState === "result" ? 1 : 0 }
                  : { clipPath: slideState === "result" ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                transition={prefersReducedMotion ? { duration: 0 } : {
                  duration: 0.62, ease: [0.16, 1, 0.3, 1], delay: slideState === "result" ? 0.08 : 0,
                }}
                style={wordStyle(FS_LARGE, p.hex)}
              >FOUND</motion.span>
            </div>

            {/* Word 2: MY → BUDDY'S / YOUR */}
            <div style={{ position: "relative", height: `clamp(36px, 3.6vw, 55px)`, overflow: "hidden", marginTop: "4px" }}>
              <motion.span
                animate={prefersReducedMotion
                  ? { opacity: slideState === "result" ? 0 : 1 }
                  : { opacity: slideState === "result" ? 0 : 1, filter: slideState === "result" ? "blur(6px)" : "blur(0px)" }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2, delay: slideState === "result" ? 0.04 : 0 }}
                style={wordStyle(FS_MEDIUM, W.text)}
              >MY</motion.span>

              {/* Dog name — glows when it appears */}
              <motion.span
                animate={prefersReducedMotion
                  ? { opacity: slideState === "result" ? 1 : 0 }
                  : { opacity: slideState === "result" ? 1 : 0, filter: slideState === "result" ? "blur(0px)" : "blur(8px)" }}
                transition={prefersReducedMotion ? { duration: 0 } : {
                  duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: slideState === "result" ? 0.38 : 0,
                }}
                style={{
                  ...wordStyle(word2ResultFS, W.text),
                  textShadow: slideState === "result"
                    ? `0 0 32px ${p.hex}99, 0 0 60px ${p.hex}44`
                    : "none",
                  transition: "text-shadow 0.6s ease 0.5s",
                }}
              >{word2ResultText}</motion.span>
            </div>

            {/* FORMULA — static */}
            <div style={{ marginTop: "6px" }}>
              <span style={{ fontFamily: BC, fontSize: FS_MEDIUM, fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1, display: "block", color: W.text }}>
                FORMULA
              </span>
            </div>

            {/* Recommendation sub-label */}
            <div style={{ marginTop: "14px", minHeight: "16px" }}>
              <AnimatePresence mode="wait">
                {slideState === "scanning" && (
                  <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    style={{ display: "flex", gap: "14px", fontSize: "9px", fontWeight: 700, letterSpacing: "0.20em", textTransform: "uppercase" }}>
                    {SCAN_STEPS.map((step, i) => (
                      <motion.span key={step}
                        initial={{ color: W.textLow }} animate={{ color: [W.textLow, W.text, W.textMid] }}
                        transition={{ delay: 0.05 + i * 0.34, duration: 0.3, times: [0, 0.4, 1] }}>
                        {step}
                      </motion.span>
                    ))}
                  </motion.div>
                )}
                {slideState === "result" && (
                  <motion.span key="rec"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    transition={{ delay: 0.55, duration: 0.25 }}
                    style={{ display: "block", fontSize: "9px", fontWeight: 700, letterSpacing: "0.20em", textTransform: "uppercase", color: W.textMid }}>
                    HERE'S BIOLOGICA'S RECOMMENDATION
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Product hero — image dominates, dose beside it */}
            <AnimatePresence>
              {slideState === "result" && rec && (
                <motion.div
                  key="product-hero"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                  style={{ flex: 1, display: "flex", alignItems: "center", gap: "20px", padding: "20px 0 16px" }}
                >
                  {/* Product tin — the hero */}
                  <motion.img
                    src={p.image}
                    alt={p.name}
                    initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
                    style={{
                      flex: "0 0 auto",
                      width: "clamp(180px, 42%, 300px)",
                      height: "auto",
                      objectFit: "contain",
                      filter: `drop-shadow(0 32px 64px rgba(0,0,0,0.6)) drop-shadow(0 0 100px ${p.hex}18)`,
                    }}
                  />

                  {/* Dose + reason — snug beside the image */}
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.45 }}
                    style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: 0 }}
                  >
                    <div>
                      <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: W.textLow, marginBottom: "8px" }}>
                        DAILY DOSE{displayName ? ` FOR ${displayName.toUpperCase()}` : ""}
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                        <span style={{ fontFamily: BN, fontSize: "clamp(48px, 4.5vw, 72px)", fontWeight: 900, lineHeight: 1, color: W.text, letterSpacing: "-0.02em" }}>
                          <AnimatedNumber value={sachets} />
                        </span>
                        <div>
                          <div style={{ fontSize: "clamp(14px, 1.2vw, 18px)", fontWeight: 600, color: W.text, lineHeight: 1.1 }}>sachet{sachetLabel !== "1" ? "s" : ""}</div>
                          <div style={{ fontSize: "clamp(10px, 0.9vw, 13px)", color: W.textLow, marginTop: "3px" }}>per day · with food</div>
                        </div>
                      </div>
                    </div>
                    <p style={{ fontSize: "clamp(11px, 0.9vw, 13px)", color: W.textMid, maxWidth: "200px", lineHeight: 1.5 }}>
                      Recommended for{" "}
                      <span style={{ color: p.hex, fontWeight: 600 }}>
                        {rec.matched
                          .filter((m) => m.product === rec.primary)
                          .map((m) => SYMPTOMS[m.key].label.toLowerCase())
                          .join(" & ")}
                      </span>
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {slideState !== "result" && <div style={{ flex: 1 }} />}

            {/* Bottom summary + start over */}
            <AnimatePresence>
              {slideState === "result" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                  transition={{ delay: 0.6, duration: 0.3 }}>
                  <div style={{ borderTop: `1px solid ${W.border}`, paddingTop: "16px", marginBottom: "14px" }}>
                    <div style={{ fontSize: "12px", color: W.textMid, lineHeight: "1.7" }}>
                      {displayName && <span style={{ color: W.text, fontWeight: 600 }}>{displayName} · </span>}
                      {age && <span>{age.charAt(0).toUpperCase() + age.slice(1)} · </span>}
                      <span>{weight}kg</span>
                      {symptoms.size > 0 && <span> · {symptoms.size} symptom{symptoms.size > 1 ? "s" : ""} analysed</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "0" }}>
                    <button onClick={handleReset}
                      style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: W.textLow, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                      <RotateCcw style={{ width: "11px", height: "11px" }} />
                      Start over
                    </button>
                    {!pickPack && (
                      <button onClick={() => { track("pack_selected", { product: p.handle }); setPickPack(true); }}
                        style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 24px", background: p.hex, color: "#0e140f", fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", border: "none", cursor: "pointer", borderRadius: "2px" }}>
                        Buy now
                        <ArrowRight style={{ width: "13px", height: "13px" }} />
                      </button>
                    )}
                  </div>

                  {/* Pack picker — replaces Buy now, dose maths under each */}
                  <AnimatePresence>
                    {pickPack && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        style={{ marginTop: "14px" }}>
                        <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: W.textMid, marginBottom: "8px" }}>
                          Choose a pack · {sachetLabel}/day{displayName ? ` for ${displayName}` : ""}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                          {([...PACKS].sort((x, y) => x.sachets - y.sachets).map((pk) => [pk.sachets as PackSize, pk.price]) as [PackSize, number][]).map(([n, price]) => {
                            const days = Math.floor(n / sachets);
                            const best = n === recPack;
                            return (
                              <button key={n} disabled={cartBusy}
                                onClick={() => { track("add_to_cart", { product: p.handle, pack: n, weight, sachets_per_day: sachets }); addToCart(p.handle, n, { note: `${displayName ? displayName + " · " : ""}${weight}kg · ${sachetLabel} sachet${sachets === 1 ? "" : "s"}/day` }); }}
                                style={{
                                  textAlign: "left", padding: "10px 12px", borderRadius: "3px", cursor: cartBusy ? "wait" : "pointer",
                                  background: best ? `rgba(${p.rgb},0.12)` : "rgba(255,255,255,0.04)",
                                  border: `1px solid ${best ? p.hex : W.border}`, color: W.text, position: "relative",
                                }}>
                                {best && <span style={{ position: "absolute", top: "-7px", left: "10px", fontSize: "8px", fontWeight: 800, letterSpacing: "0.12em", padding: "2px 6px", borderRadius: "2px", background: p.hex, color: "#0e140f" }}>RECOMMENDED</span>}
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                                  <span style={{ fontSize: "13px", fontWeight: 700 }}>{n} sachets</span>
                                  <span style={{ fontFamily: BN, fontSize: "15px", fontWeight: 800 }}>₹{price.toLocaleString("en-IN")}</span>
                                </div>
                                <div style={{ fontSize: "11px", color: best ? p.hex : W.textMid, marginTop: "2px" }}>
                                  {days} days at this dose
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        {boxesPerMonth > 1 && (
                          <div style={{ marginTop: "8px", fontSize: "11px", color: W.textMid }}>
                            {displayName || "Your dog"} needs {monthlyNeed} sachets a month — that's {boxesPerMonth} × 60.
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

          </div>{/* end content wrapper */}
        </div>{/* end centre */}

        {/* ══════ RIGHT — REC PANEL ══════ */}
        {isMobile ? (
          /* Mobile: normal flow, AnimatePresence mount/unmount */
          <AnimatePresence>
            {slideState === "result" && (
              <motion.div
                key="mobile-rec"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ background: "#121a13", display: "flex", flexDirection: "column" }}
              >
                {recPanelContent}
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          /* Desktop: in-flow while showing results so the grid row grows to fit (no hidden inner scroll); parked absolute while off-screen */
          <div style={{ position: "relative", overflow: "hidden", background: "#121a13" }}>
            <motion.div
              style={slideState === "result"
                ? { position: "relative", background: "#121a13", display: "flex", flexDirection: "column", minHeight: "100%" }
                : { position: "absolute", inset: 0, background: "#121a13", display: "flex", flexDirection: "column", overflow: "hidden" }}
              initial={{ x: "100%" }}
              animate={{ x: slideState === "result" ? "0%" : "100%" }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            >
              {recPanelContent}
            </motion.div>
          </div>
        )}

      </div>{/* end dt-grid */}

    </section>
  );
};

export default DiagnosticTool;

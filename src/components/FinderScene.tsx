import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import FindYourFormula from "@/components/FindYourFormula";
import { useMediaQuery } from "@/components/hero-finder/src/useMediaQuery";
import type { ProductKey } from "@/components/hero-finder/src";
import { PRODUCT_ORDER } from "@/components/hero-finder/src/data";
import jointPack from "@/assets/showcase/joint.webp";
import vitalPack from "@/assets/showcase/vital.webp";
import gutPack from "@/assets/showcase/gut.webp";

const PACKS: Record<ProductKey, string> = { joint: jointPack, gut: gutPack, vital: vitalPack };
const NAVBAR_H = 64;
/** Extra scroll distance (in screen heights) the pinned scene lasts. */
const RUNWAY_VH = 1.6;
/** Scroll progress where the three packs sit centred on white (snap point 1). */
const P_SHOWN = 0.4;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutBack = (t: number, c1 = 1.5) => {
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// Per-pack fly-in vector [x, y, rotate]: left pack from the left, middle from below, right from the right.
const VECTORS: [number, number, number][] = [[-260, 90, -16], [0, 240, 0], [260, 90, 16]];

interface Target { cx: number; cy: number; w: number; h: number }

/**
 * Hero dog -> three packs on white -> packs settle into the finder.
 * Desktop: one pinned, scroll-driven scene with soft snap points. Phones: the plain finder
 * (its pack row fades up as it scrolls into view).
 */
const FinderScene = () => {
  const desktop = useMediaQuery("(min-width: 960px)");
  const reduce = useReducedMotion();
  if (!desktop || reduce) return <FindYourFormula />;
  return <PinnedScene />;
};

const PinnedScene = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const finderRef = useRef<HTMLDivElement>(null);
  const packRefs = useRef<(HTMLImageElement | null)[]>([]);
  const targets = useRef<Target[]>([]);
  const [settled, setSettled] = useState(false);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: [`start ${NAVBAR_H}px`, "end end"] });

  const measure = useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    const b = box.getBoundingClientRect();
    const tubs = finderRef.current?.querySelectorAll<HTMLElement>(".hf-pack-mini .hf-tub");
    if (!tubs || tubs.length < 3) return;
    targets.current = PRODUCT_ORDER.map((_, i) => {
      const r = tubs[i].getBoundingClientRect();
      return { cx: r.left + r.width / 2 - b.left, cy: r.top + r.height / 2 - b.top, w: r.width, h: r.height };
    });
    apply(scrollYProgress.get());
  }, [scrollYProgress]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (p: number) => {
    const box = boxRef.current;
    const t = targets.current;
    if (!box || t.length < 3) return;
    const W = box.clientWidth, H = box.clientHeight;
    // Phase 2: white -> finder colour, packs travel to their slots, finder fades in.
    const u = easeInOut(clamp((p - 0.45) / 0.37));
    const f = easeOut(clamp((p - 0.74) / 0.22));
    const bigH = Math.min(H * 0.6, 440);
    const spacing = Math.min(W * 0.26, 380);
    PRODUCT_ORDER.forEach((_, i) => {
      const el = packRefs.current[i];
      if (!el) return;
      const tg = t[i];
      const ent = clamp((p - 0.02 - i * 0.06) / 0.22);
      const e = easeOutBack(ent);
      const s0 = bigH / tg.h;
      const sx = W / 2 + (i - 1) * spacing, sy = H * 0.48;
      const [vx, vy, vr] = VECTORS[i];
      const cx = lerp(sx, tg.cx, u) + vx * (1 - e);
      const cy = lerp(sy, tg.cy, u) + vy * (1 - e);
      const sc = lerp(s0, 1, u) * lerp(0.72, 1, clamp(e));
      el.style.width = `${tg.w}px`;
      el.style.height = `${tg.h}px`;
      el.style.opacity = p > 0.997 ? "0" : String(clamp(ent * 4));
      el.style.transform = `translate3d(${cx - tg.w / 2}px, ${cy - tg.h / 2}px, 0) rotate(${vr * (1 - e)}deg) scale(${sc})`;
    });
    // #ffffff -> #fbfaf8 (the finder background)
    box.style.backgroundColor = `rgb(${lerp(255, 251, u)}, ${lerp(255, 250, u)}, ${lerp(255, 248, u)})`;
    if (finderRef.current) {
      finderRef.current.style.opacity = String(f);
      finderRef.current.style.pointerEvents = p > 0.9 ? "auto" : "none";
    }
    // Headline grows from small, overshoots a touch and settles at full size as the page locks.
    const h = finderRef.current?.querySelector<HTMLElement>(".hf-h-intake");
    if (h) {
      const g = clamp((p - 0.72) / 0.26);
      const sc = lerp(0.5, 1, easeOutBack(g, 2.6));
      h.style.transformOrigin = "0 50%";
      h.style.transform = g >= 1 ? "none" : `scale(${sc})`;
    }
    setSettled((s) => (s === p > 0.997 ? s : p > 0.997));
  };

  useMotionValueEvent(scrollYProgress, "change", apply);

  useLayoutEffect(() => {
    measure();
    const raf = requestAnimationFrame(() => requestAnimationFrame(measure));
    const ro = new ResizeObserver(measure);
    if (boxRef.current) ro.observe(boxRef.current);
    finderRef.current?.querySelectorAll(".hf-pack-mini .hf-tub").forEach((n) => ro.observe(n));
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Soft snap (proximity): only while this scene is on the page.
  useEffect(() => {
    document.documentElement.classList.add("finder-snap");
    return () => document.documentElement.classList.remove("finder-snap");
  }, []);

  const runway = `${RUNWAY_VH * 100}vh`;
  return (
    <div ref={wrapRef} className="relative" style={{ height: `calc(${runway} + 100vh - ${NAVBAR_H}px)` }}>
      {/* Snap points: packs shown on white, and the finder settled (also the #find-your-formula anchor). */}
      <div aria-hidden className="absolute left-0 w-px h-px" style={{ top: `calc(${runway} * ${P_SHOWN})`, scrollSnapAlign: "start", scrollMarginTop: `${NAVBAR_H}px` }} />
      <div id="find-your-formula" aria-hidden className="absolute left-0 w-px h-px" style={{ top: runway, scrollSnapAlign: "start", scrollMarginTop: `${NAVBAR_H}px` }} />

      <div ref={boxRef} className="sticky overflow-hidden" style={{ top: NAVBAR_H, height: `calc(100vh - ${NAVBAR_H}px)`, backgroundColor: "#fff" }}>
        <div ref={finderRef} style={{ opacity: 0, pointerEvents: "none" }}>
          <FindYourFormula anchorId={null} packImages={PACKS} hidePacks={!settled} />
        </div>
        {PRODUCT_ORDER.map((k, i) => (
          <img
            key={k}
            ref={(el) => (packRefs.current[i] = el)}
            src={PACKS[k]}
            alt=""
            aria-hidden
            draggable={false}
            className="absolute left-0 top-0 object-contain pointer-events-none will-change-transform"
            style={{ opacity: 0, filter: "drop-shadow(0 8px 10px rgba(28,26,23,0.25))", transformOrigin: "center" }}
          />
        ))}
      </div>
    </div>
  );
};

export default FinderScene;

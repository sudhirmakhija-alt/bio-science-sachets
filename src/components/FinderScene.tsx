import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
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
const RUNWAY_VH = 1.2;
/** Scroll progress where the three packs sit centred on white (magnet point 1). */
const P_SHOWN = 0;
/** Scroll progress where the finder is locked in place (magnet point 2). Past it the page stays pinned a little longer. */
const P_LOCK = 0.72;
/** The packs finish landing in their slots at this progress. */
const P_LANDED = 0.48;
/** Flying packs blend into the finder's own packs over this stretch. */
const SWAP_FROM = 0.5, SWAP_LEN = 0.1;
/** The finder fades in only after the packs have landed. */
const FINDER_FROM = 0.5, FINDER_LEN = 0.12;
/** The heading waits at this scale until the page locks on the finder, then grows to full size. */
const HEAD_FROM = 0.5;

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
  const lockedRef = useRef(false);
  const headAnim = useRef<{ stop: () => void } | null>(null);

  /** Progress through the pinned runway. Negative while the scene is still scrolling in (packs enter then). */
  const computeP = useCallback(() => {
    const w = wrapRef.current;
    return w ? (NAVBAR_H - w.getBoundingClientRect().top) / (RUNWAY_VH * window.innerHeight) : 0;
  }, []);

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
    apply(computeP());
  }, [computeP]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (p: number) => {
    const box = boxRef.current;
    const t = targets.current;
    if (!box || t.length < 3) return;
    const W = box.clientWidth, H = box.clientHeight;
    // Phase 2: white -> finder colour, packs travel to their slots, finder fades in.
    const u = easeInOut(clamp((p - 0.08) / (P_LANDED - 0.08)));
    const f = easeOut(clamp((p - FINDER_FROM) / FINDER_LEN));
    const swap = clamp((p - SWAP_FROM) / SWAP_LEN);
    const bigH = Math.min(H * 0.6, 440);
    const spacing = Math.min(W * 0.26, 380);
    PRODUCT_ORDER.forEach((_, i) => {
      const el = packRefs.current[i];
      if (!el) return;
      const tg = t[i];
      const ent = clamp((p + 0.4 - i * 0.05) / 0.3);
      const e = easeOutBack(ent);
      const s0 = bigH / tg.h;
      const sx = W / 2 + (i - 1) * spacing, sy = H * 0.48;
      const [vx, vy, vr] = VECTORS[i];
      const cx = lerp(sx, tg.cx, u) + vx * (1 - e);
      const cy = lerp(sy, tg.cy, u) + vy * (1 - e);
      const sc = lerp(s0, 1, u) * lerp(0.72, 1, clamp(e));
      el.style.width = `${tg.w}px`;
      el.style.height = `${tg.h}px`;
      el.style.opacity = String(clamp(ent * 4) * (1 - swap));
      el.style.transform = `translate3d(${cx - tg.w / 2}px, ${cy - tg.h / 2}px, 0) rotate(${vr * (1 - e)}deg) scale(${sc})`;
    });
    // #ffffff -> #fbfaf8 (the finder background)
    box.style.backgroundColor = `rgb(${lerp(255, 251, u)}, ${lerp(255, 250, u)}, ${lerp(255, 248, u)})`;
    if (finderRef.current) {
      finderRef.current.style.opacity = String(f);
      finderRef.current.style.pointerEvents = p > P_LOCK - 0.04 ? "auto" : "none";
    }
    // The finder's own packs fade in as the flying ones fade out, in the same spot.
    finderRef.current?.querySelectorAll<HTMLElement>(".hf-pack-mini .hf-tub").forEach((n) => {
      n.style.opacity = String(swap);
    });
    // Heading: half size until the page locks on the finder (after the packs have settled),
    // then it grows to full size, as before. Scrolling back up shrinks it again, ready to replay.
    const h = finderRef.current?.querySelector<HTMLElement>(".hf-h-intake");
    if (h) {
      h.style.transformOrigin = "0 50%";
      const isLocked = p >= P_LOCK - 0.005;
      if (isLocked !== lockedRef.current) {
        lockedRef.current = isLocked;
        headAnim.current?.stop();
        if (isLocked) {
          headAnim.current = animate(0, 1, {
            type: "spring", stiffness: 190, damping: 9, mass: 0.9,
            onUpdate: (v) => (h.style.transform = `scale(${lerp(HEAD_FROM, 1, v)})`),
            onComplete: () => (h.style.transform = "none"),
          });
        } else {
          headAnim.current = animate(1, 0, {
            duration: 0.3, ease: "easeOut",
            onUpdate: (v) => (h.style.transform = `scale(${lerp(HEAD_FROM, 1, v)})`),
          });
        }
      } else if (!isLocked && !headAnim.current) {
        h.style.transform = `scale(${HEAD_FROM})`;
      }
    }
  };

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; apply(computeP()); });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [computeP]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // Magnet: when scrolling stops between the two points, glide to the next one in the scroll direction,
  // so the page always ends up either showing the packs or locked on the finder.
  useEffect(() => {
    let timer = 0, last = window.scrollY, dir = 1, gliding = 0, restAt = -1;
    const R = () => RUNWAY_VH * window.innerHeight;
    const startY = () => (wrapRef.current ? wrapRef.current.getBoundingClientRect().top + window.scrollY - NAVBAR_H : 0);
    const cancelGlide = () => { if (gliding) { cancelAnimationFrame(gliding); gliding = 0; } };
    const glideTo = (y: number) => {
      cancelGlide();
      restAt = y;
      const from = window.scrollY, dist = y - from, t0 = performance.now(), D = 850;
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / D);
        window.scrollTo(0, from + dist * easeInOut(t));
        gliding = t < 1 ? requestAnimationFrame(tick) : 0;
      };
      gliding = requestAnimationFrame(tick);
    };
    const settle = () => {
      if (Math.abs(window.scrollY - restAt) < 3) return; // already resting on a magnet point
      const p = (window.scrollY - startY()) / R();
      if (p < -0.25 || p > P_LOCK + 0.12) return; // outside the scene: leave the page alone
      let target: number | null = null;
      if (dir > 0) target = p < P_SHOWN - 0.01 ? P_SHOWN : p < P_LOCK - 0.01 ? P_LOCK : null;
      else target = p > P_SHOWN + 0.01 && p <= P_LOCK + 0.02 ? P_SHOWN : null;
      if (target !== null) glideTo(startY() + target * R());
    };
    const onScroll = () => {
      if (gliding) return;
      const y = window.scrollY;
      if (y !== last) dir = y > last ? 1 : -1;
      last = y;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 320);
    };
    const onUser = () => { cancelGlide(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onUser, { passive: true });
    window.addEventListener("touchstart", onUser, { passive: true });
    window.addEventListener("keydown", onUser);
    return () => {
      window.clearTimeout(timer);
      cancelGlide();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onUser);
      window.removeEventListener("touchstart", onUser);
      window.removeEventListener("keydown", onUser);
    };
  }, []);

  const runway = `${RUNWAY_VH * 100}vh`;
  return (
    <div ref={wrapRef} className="relative" style={{ height: `calc(${runway} + 100vh - ${NAVBAR_H}px)` }}>
      {/* Anchor for #find-your-formula links: lands exactly on the locked state. */}
      <div id="find-your-formula" aria-hidden className="absolute left-0 w-px h-px" style={{ top: `calc(${runway} * ${P_LOCK})`, scrollMarginTop: `${NAVBAR_H}px` }} />

      <div ref={boxRef} className="hf-pinned sticky overflow-hidden" style={{ top: NAVBAR_H, height: `calc(100vh - ${NAVBAR_H}px)`, backgroundColor: "#fff" }}>
        <div ref={finderRef} style={{ opacity: 0, pointerEvents: "none" }}>
          <FindYourFormula anchorId={null} packImages={PACKS} />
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

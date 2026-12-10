import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "framer-motion";
import curtainDog from "@/assets/xray/curtain-dog.webp";
import curtainDogSmall from "@/assets/xray/curtain-dog-1200.webp";
import { useScienceProduct } from "@/lib/science-product";
import "./where-it-works.css";

import jointXray from "@/assets/xray/joint-xray.webp";
import jointXraySmall from "@/assets/xray/joint-xray-1200.webp";
import gutXray from "@/assets/xray/gut-xray.webp";
import gutXraySmall from "@/assets/xray/gut-xray-1200.webp";
import vitalXray from "@/assets/xray/vital-xray.webp";
import vitalXraySmall from "@/assets/xray/vital-xray-1200.webp";

interface Hotspot { x: number; y: number; r: number; sx?: number; from: number; label?: string }
interface Milestone { week: number; label?: string; title: string; body: string }
interface Product {
  product: string;
  color: "joint" | "gut" | "vital";
  /** Glow ramp, centre to edge: the x-ray light at each hotspot. */
  glow: [string, string, string, string];
  tint: number;
  alt: string;
  src: string;
  srcSmall: string;
  weeks: number;
  hotspots: Hotspot[];
  milestones: Milestone[];
}

const DRAG_HINT = "Drag to explore";
const TITLE = "See it work, week by week.";
const W = 2000;
const H = 1116;
const EASE = [0.16, 1, 0.3, 1] as const;
const SPRING = { type: "spring", stiffness: 300, damping: 34, mass: 0.8 } as const;

// Hotspot coordinates are measured off the 2000 x 1116 plates.
const PRODUCTS: Product[] = [
  {
    product: "Joint Balance+",
    color: "joint",
    glow: ["#e6f1ff", "#6fa8ff", "#1f66ff", "#0a3fe0"],
    tint: 1.5,
    src: jointXray,
    srcSmall: jointXraySmall,
    alt: "X-ray style illustration of a Labrador, side view, showing the skeleton and joints",
    weeks: 6,
    hotspots: [
      { x: 700, y: 335, r: 46, from: 1, label: "Spine" },
      { x: 930, y: 352, r: 50, sx: 1.6, from: 1 },
      { x: 1130, y: 368, r: 50, sx: 1.6, from: 1 },
      { x: 1290, y: 368, r: 46, sx: 1.4, from: 1 },
      { x: 1425, y: 455, r: 66, from: 2, label: "Hips" },
      { x: 1405, y: 655, r: 56, from: 3, label: "Knees" },
      { x: 770, y: 482, r: 62, from: 4, label: "Shoulders" },
      { x: 855, y: 675, r: 52, from: 4, label: "Elbows" },
      { x: 855, y: 930, r: 42, from: 5, label: "Wrists" },
      { x: 1565, y: 835, r: 46, from: 5, label: "Hocks" },
    ],
    milestones: [
      { week: 0, title: "Day one", body: "The first daily sachet, sprinkled on a normal meal.\nThe ingredients start building up from here." },
      { week: 1, title: "Building up", body: "With every daily sachet, omega‑" + "3s, boswellia\nand collagen begin to build up in the body." },
      { week: 2, title: "Hips", body: "Supports the hips, where a dog\ncarries much of its weight." },
      { week: 3, title: "Knees and coat", body: "Supports the knees on walks and stairs.\nMany owners notice a glossier coat around now." },
      { week: 4, title: "Shoulders and elbows", body: "Supports shoulders and elbows,\nfor easier getting up and lying down." },
      { week: 5, title: "Wrists and hocks", body: "Supports wrists and hocks\nthrough longer walks and play." },
      { week: 6, label: "Weeks 6–8", title: "Every major joint", body: "By six to eight weeks, every major joint\nis supported for comfortable, willing movement." },
    ],
  },
  {
    product: "Gut Balance+",
    color: "gut",
    glow: ["#effff0", "#9ee88f", "#3fc23a", "#118a2a"],
    tint: 1.5,
    src: gutXray,
    srcSmall: gutXraySmall,
    alt: "X-ray style illustration of a German Shepherd, side view, showing the stomach, intestines and skeleton",
    weeks: 5,
    hotspots: [
      { x: 1170, y: 412, r: 30, sx: 1.4, from: 1, label: "Colon" },
      { x: 1250, y: 426, r: 30, sx: 1.7, from: 1 },
      { x: 1335, y: 433, r: 30, sx: 1.7, from: 1 },
      { x: 1415, y: 448, r: 28, sx: 1.4, from: 1 },
      { x: 1200, y: 522, r: 56, sx: 1.7, from: 2, label: "Small intestine" },
      { x: 1055, y: 500, r: 66, from: 3, label: "Stomach" },
      { x: 790, y: 470, r: 18, sx: 2.6, from: 4, label: "Oesophagus" },
      { x: 890, y: 465, r: 18, sx: 2.6, from: 4 },
      { x: 975, y: 463, r: 18, sx: 2.2, from: 4 },
    ],
    milestones: [
      { week: 0, label: "Day 0", title: "Day one", body: "The first daily sachet, sprinkled on a normal meal.\nThe ingredients start working from here." },
      { week: 1, label: "Day 3", title: "Firmer stools", body: "Psyllium husk begins to support\nfirmer, better-formed stools." },
      { week: 2, label: "Week 1", title: "Regular and settled", body: "Supports more regular stools\nand less gas, day to day." },
      { week: 3, label: "Week 2", title: "A balanced gut", body: "Postbiotics and prebiotic fibre support\na balanced gut, with less bloating." },
      { week: 4, label: "Week 3", title: "Calmer digestion", body: "Supports calmer digestion,\neven through changes in food." },
      { week: 5, label: "Weeks 4+", title: "A resilient gut", body: "L-glutamine supports a healthy gut lining,\nfor resilient digestion over the long term." },
    ],
  },
  {
    product: "Vital Balance+",
    color: "vital",
    glow: ["#fff0f2", "#ff94a8", "#ff4870", "#e0123f"],
    tint: 1.9,
    src: vitalXray,
    srcSmall: vitalXraySmall,
    alt: "X-ray style illustration of a senior Golden Retriever, side view, showing the heart, digestive organs, muscles and skeleton",
    weeks: 5,
    hotspots: [
      { x: 890, y: 540, r: 60, from: 1, label: "Heart" },
      { x: 1050, y: 505, r: 52, from: 2, label: "Digestion" },
      { x: 1200, y: 520, r: 50, sx: 1.7, from: 2 },
      { x: 1185, y: 428, r: 26, sx: 1.6, from: 2 },
      { x: 1268, y: 440, r: 28, sx: 2, from: 2 },
      { x: 771, y: 420, r: 66, from: 3, label: "Shoulders" },
      { x: 1010, y: 362, r: 40, sx: 1.9, from: 3, label: "Back" },
      { x: 1225, y: 360, r: 40, sx: 1.9, from: 3 },
      { x: 1425, y: 520, r: 64, from: 4, label: "Hind legs" },
      { x: 1420, y: 650, r: 46, from: 4 },
    ],
    milestones: [
      { week: 0, title: "Day one", body: "The first daily sachet, sprinkled on a normal meal.\nChicken liver and egg yolk make it a treat." },
      { week: 1, title: "Heart", body: "Taurine supports normal heart function,\nbuilding up with every daily sachet." },
      { week: 2, title: "Digestion", body: "Pumpkin seed fibre supports\nhealthy, comfortable digestion." },
      { week: 3, title: "Energy", body: "CoQ10 helps cells make energy, supporting\nthe big muscles of the shoulders and back." },
      { week: 4, title: "Easy movement", body: "Curcumin supports everyday wellness\nand easy movement in the back legs." },
      { week: 5, label: "Weeks 6–8", title: "Everyday vitality", body: "By six to eight weeks, many owners notice\nmore energy on walks, especially in older dogs." },
    ],
  },
];

/** How lit a hotspot is at slider position `week`: fades in over the half-week before it opens, then keeps brightening. */
const lit = (week: number, h: Hotspot, weeks: number) => {
  if (week < h.from - 0.5) return 0;
  if (week < h.from) return 0.8 * ((week - (h.from - 0.5)) / 0.5);
  const span = Math.max(1, weeks - h.from);
  return 0.8 + 0.2 * Math.min(1, (week - h.from) / span);
};

interface Rect { x0: number; y0: number; x1: number; y1: number }
const hits = (r: Rect, cx: number, cy: number, rx: number, ry: number) => {
  const x = Math.min(r.x1, Math.max(r.x0, cx));
  const y = Math.min(r.y1, Math.max(r.y0, cy));
  return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
};
const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

interface Placed { h: Hotspot; left: number; top: number; line: [number, number, number, number] | null }

/** Puts each label beside its hotspot, clear of every lit glow, the copy block, the frame edge and the other labels. */
const placeLabels = (
  labelled: Hotspot[], litSpots: Hotspot[], sizes: { w: number; h: number }[], width: number, height: number, avoid: Rect[],
): Placed[] => {
  const taken = [...avoid];
  const dirs = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.71, -0.71], [-0.71, -0.71], [0.71, 0.71], [-0.71, 0.71]];
  return labelled.map((h, i) => {
    const { w, h: ht } = sizes[i];
    const ex = h.r * (h.sx ?? 1) * 1.15;
    const ey = h.r * 1.15;
    const fits = (r: Rect) =>
      r.x0 >= 8 && r.y0 >= 8 && r.x1 <= width - 8 && r.y1 <= height - 8 &&
      !litSpots.some((p) => hits(r, p.x, p.y, p.r * (p.sx ?? 1) * 1.15 + 10, p.r * 1.15 + 10)) &&
      !taken.some((t) => overlaps(r, t));
    for (let d = 14; d <= 520; d += 12) {
      for (const [dx, dy] of dirs) {
        const ax = h.x + dx * ex;
        const ay = h.y + dy * ey;
        const px = ax + dx * d;
        const py = ay + dy * d;
        const left = dx > 0.1 ? px : dx < -0.1 ? px - w : px - w / 2;
        const top = dy > 0.1 ? py : dy < -0.1 ? py - ht : py - ht / 2;
        const r = { x0: left, y0: top, x1: left + w, y1: top + ht };
        if (fits(r)) {
          taken.push({ x0: r.x0 - 6, y0: r.y0 - 6, x1: r.x1 + 6, y1: r.y1 + 6 });
          return { h, left, top, line: d > 30 ? [ax + dx * 6, ay + dy * 6, px, py] : null };
        }
      }
    }
    return { h, left: h.x + ex + 14, top: h.y - ht / 2, line: null };
  });
};

const Tint = ({ h, v, weeks, id }: { h: Hotspot; v: MotionValue<number>; weeks: number; id: string }) => {
  const opacity = useTransform(v, (w) => lit(w, h, weeks));
  const rx = h.r * (h.sx ?? 1);
  return (
    <motion.g style={{ opacity }}>
      <ellipse cx={h.x} cy={h.y} rx={rx * 1.5} ry={h.r * 1.5} fill={`url(#${id})`} />
    </motion.g>
  );
};

const Glow = ({ h, v, weeks, current, ids }: { h: Hotspot; v: MotionValue<number>; weeks: number; current: boolean; ids: { glow: string; halo: string } }) => {
  const opacity = useTransform(v, (w) => lit(w, h, weeks));
  const rx = h.r * (h.sx ?? 1);
  return (
    <motion.g style={{ opacity }}>
      <ellipse cx={h.x} cy={h.y} rx={rx * 2.3} ry={h.r * 2.3} fill={`url(#${ids.halo})`} />
      <ellipse cx={h.x} cy={h.y} rx={rx * 1.15} ry={h.r * 1.15} fill={`url(#${ids.glow})`} />
      {current && <ellipse className="bt-ring" cx={h.x} cy={h.y} rx={rx * 1.1} ry={h.r * 1.1} />}
    </motion.g>
  );
};

const Plate = ({ p, nudge }: { p: Product; nudge: boolean }) => {
  const reduced = !!useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const ids = { glow: `bt-glow-${uid}`, halo: `bt-halo-${uid}`, tint: `bt-tint-${uid}` };
  const [c0, c1, c2, edge] = p.glow;
  const first = p.milestones[0].week;
  const v = useMotionValue(first);
  const [week, setWeek] = useState(first);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const live = useRef(false);
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [m, setM] = useState<{ k: number; copy: Rect | null; font: number; padX: number; boxH: number } | null>(null);

  useMotionValueEvent(v, "change", (x) => {
    const n = Math.min(p.weeks, Math.max(first, Math.round(x)));
    setWeek((w) => (w === n ? w : n));
  });

  const pos = (x: number) => (x - first) / (p.weeks - first);
  const handleLeft = useTransform(v, (x) => `${pos(x) * 100}%`);

  const goTo = (target: number) => {
    setTouched(true);
    anim.current?.stop();
    if (reduced) v.set(target);
    else anim.current = animate(v, target, SPRING);
  };
  const toWeek = (clientX: number) => {
    const b = rail.current!.getBoundingClientRect();
    return first + Math.min(1, Math.max(0, (clientX - b.left) / b.width)) * (p.weeks - first);
  };
  const down = (e: PointerEvent) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    anim.current?.stop();
    live.current = true;
    setDragging(true);
    setTouched(true);
    v.set(toWeek(e.clientX));
  };
  const move = (e: PointerEvent) => { if (live.current) v.set(toWeek(e.clientX)); };
  const up = () => {
    if (!live.current) return;
    live.current = false;
    setDragging(false);
    goTo(Math.min(p.weeks, Math.max(first, Math.round(v.get()))));
  };
  const key = (e: KeyboardEvent) => {
    const t =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? Math.min(p.weeks, week + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? Math.max(first, week - 1)
      : e.key === "Home" ? first
      : e.key === "End" ? p.weeks
      : null;
    if (t !== null) { e.preventDefault(); goTo(t); }
  };

  // Once the plate is in place, the handle slides out and back on its own, to show it can be dragged.
  useEffect(() => {
    if (!nudge || reduced || touched) return;
    anim.current = animate(v, [first, first + 1.3, first], { duration: 2, ease: "easeInOut", times: [0, 0.45, 1], delay: 0.35 });
    return () => anim.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nudge]);

  const ms = p.milestones.find((x) => x.week === week)!;
  const labelled = p.hotspots.filter((h) => h.label && h.from === week);
  const open = p.hotspots.filter((h) => h.from <= week);

  // Measure the frame, the copy block and a label's type so labels can be placed in plate coordinates.
  useLayoutEffect(() => {
    const f = frame.current!;
    const measure = () => {
      const fb = f.getBoundingClientRect();
      if (!fb.width) return;
      const k = W / fb.width;
      const cb = copy.current!.getBoundingClientRect();
      const cs = getComputedStyle(probe.current!);
      setM({
        k,
        copy: cb.top < fb.bottom
          ? { x0: (cb.left - fb.left) * k - 16, y0: (cb.top - fb.top) * k - 16, x1: (cb.right - fb.left) * k + 16, y1: (cb.bottom - fb.top) * k + 16 }
          : null,
        font: parseFloat(cs.fontSize),
        padX: parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2,
        boxH: probe.current!.offsetHeight,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(f);
    ro.observe(copy.current!);
    return () => ro.disconnect();
  }, []);

  const placed = m
    ? placeLabels(labelled, open, labelled.map((h) => ({ w: (h.label!.length * m.font * 0.72 + m.padX) * m.k, h: m.boxH * m.k })), W, H, m.copy ? [m.copy] : [])
    : [];

  const swap = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 10, filter: "blur(6px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE } },
        exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.15 } },
      };

  const style = {
    "--bt-accent": `hsl(var(--${p.color}))`,
    "--bt-accent-ink": `hsl(var(--${p.color}-foreground))`,
    "--bt-soft": `color-mix(in srgb, hsl(var(--${p.color})) 45%, white)`,
  } as CSSProperties;

  return (
    <div style={style} aria-label={`Where ${p.product} works`} role="group">
      <div className="bt-stage">
        <div className="bt-frame" style={{ aspectRatio: `${W} / ${H}` }}>
          <div ref={frame} className="bt-plate">
          <img className="bt-img" src={p.src} srcSet={`${p.srcSmall} 1200w, ${p.src} 2000w`} sizes="(max-width: 719px) 100vw, 1600px" alt={p.alt} draggable={false} />

          <svg className="bt-tints" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <radialGradient id={ids.tint}>
                <stop offset="0" stopColor={edge} stopOpacity={Math.min(1, 0.5 * p.tint)} />
                <stop offset="0.6" stopColor={edge} stopOpacity={Math.min(1, 0.28 * p.tint)} />
                <stop offset="1" stopColor={edge} stopOpacity="0" />
              </radialGradient>
            </defs>
            {p.hotspots.map((h, i) => <Tint key={i} h={h} v={v} weeks={p.weeks} id={ids.tint} />)}
          </svg>

          <svg className="bt-glows" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <radialGradient id={ids.glow}>
                <stop offset="0" stopColor={c0} />
                <stop offset="0.22" stopColor={c1} />
                <stop offset="0.55" stopColor={c2} stopOpacity="0.9" />
                <stop offset="1" stopColor={edge} stopOpacity="0" />
              </radialGradient>
              <radialGradient id={ids.halo}>
                <stop offset="0" stopColor={c2} stopOpacity="0.55" />
                <stop offset="0.5" stopColor={edge} stopOpacity="0.22" />
                <stop offset="1" stopColor={edge} stopOpacity="0" />
              </radialGradient>
            </defs>
            {placed.map((l) =>
              l.line ? (
                <motion.line key={`${week}-${l.h.label}-line`} className="bt-leader" x1={l.line[0]} y1={l.line[1]} x2={l.line[2]} y2={l.line[3]}
                  initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.45, ease: EASE } }} />
              ) : null,
            )}
            <g className={reduced ? undefined : "bt-pulse"}>
              {p.hotspots.map((h, i) => (
                <Glow key={`${i}-${h.from === week ? week : "x"}`} h={h} v={v} weeks={p.weeks} current={h.from === week} ids={ids} />
              ))}
            </g>
          </svg>

          <span ref={probe} className="bt-tag bt-tag-probe" aria-hidden="true">X</span>
          <AnimatePresence>
            {placed.map((l) => (
              <motion.span key={`${week}-${l.h.label}`} className="bt-tag" style={{ left: `${(l.left / W) * 100}%`, top: `${(l.top / H) * 100}%` }} {...swap}>
                {l.h.label}
              </motion.span>
            ))}
          </AnimatePresence>

          </div>

          <div ref={copy} className="bt-copy" aria-live="polite">
            <div className="bt-copy-swap">
              <AnimatePresence initial={false}>
                <motion.div key={week} {...swap}>
                  <p className="bt-week">{ms.label ?? `Week ${week}`} <span>·</span> {ms.title}</p>
                  <p className="bt-copy-text">
                    {ms.body.split("\n").map((line, i) => (
                      <span key={i}>{i > 0 && " "}{i > 0 && <br className="bt-br" />}{line}</span>
                    ))}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <div className="bt-slider">
        <div ref={rail} className="bt-rail" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span className="bt-rail-line" />
          <motion.span className="bt-rail-fill" style={{ width: handleLeft }} />
          {p.milestones.map((x) => (
            <button
              key={x.week}
              type="button"
              className={`bt-tick${x.week <= week ? " is-on" : ""}${x.week === week ? " is-current" : ""}`}
              style={{ left: `${pos(x.week) * 100}%` }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => goTo(x.week)}
              tabIndex={-1}
              aria-label={x.label ?? `Week ${x.week}`}
            >
              <span className="bt-tick-label">{x.label ?? `Week ${x.week}`}</span>
            </button>
          ))}
          <motion.div
            className={`bt-handle${dragging ? " is-dragging" : ""}${touched ? "" : " is-idle"}`}
            style={{ left: handleLeft }}
            role="slider"
            tabIndex={0}
            aria-label={`${p.product}: time on daily use`}
            aria-valuemin={first}
            aria-valuemax={p.weeks}
            aria-valuenow={week}
            aria-valuetext={`${ms.label ?? `Week ${week}`}: ${ms.title}`}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onKeyDown={key}
          >
            <span className="bt-knob">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6.5 4 10.5 8 6.5 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={`bt-readout${pos(week) > 0.6 ? " is-left" : ""}`} aria-hidden="true">{touched ? (ms.label ?? `Week ${week}`) : DRAG_HINT}</span>
          </motion.div>
        </div>
        {week === p.weeks && (
          <a className="bt-cta" href="/#buy" style={{ background: `hsl(var(--${p.color}))`, color: `hsl(var(--${p.color}-foreground))` }}>
            Shop {p.product}
          </a>
        )}
      </div>
    </div>
  );
};

/** Sits on the Science page after the pack anatomy (Mak, 2026-11-08). Deep Forest ground; x-ray plates screened onto it. */
const CURTAIN_HEADLINE = "Now get ready\nto look inside\nyour dog.";

const WhereItWorks = () => {
  const [i, setI] = useScienceProduct();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const [stageH, setStageH] = useState(0);
  // The section sticks under the nav while the curtain slides up off it; the wrapper supplies that scroll distance.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start 65px", "end end"] });
  const curtainY = useTransform(scrollYProgress, [0.04, 0.5], ["0%", "-100%"]);
  const curtainEvents = useTransform(scrollYProgress, (v) => (v > 0.48 ? "none" : "auto"));
  // The heading and tabs arrive after the curtain is mostly gone, so the eye has the plate first, then the words.
  const headOpacity = useTransform(scrollYProgress, [0.46, 0.7], [0, 1]);
  const headY = useTransform(scrollYProgress, [0.46, 0.7], [18, 0]);
  // The headline starts drifting right as soon as the frame enters the screen (long before it pins), and is still once the frame is in place.
  const { scrollYProgress: arrive } = useScroll({ target: wrap, offset: ["start end", "start 65px"] });
  const [nudge, setNudge] = useState(false);
  const nudged = useRef(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > 0.74 && !nudged.current) { nudged.current = true; setNudge(true); }
  });
  const headlineX = useTransform(arrive, (a) => `${a * 12}vw`);

  useLayoutEffect(() => {
    const el = stage.current!;
    const measure = () => setStageH(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrap} className="bt-scroll" style={stageH ? { height: `calc(${stageH}px + 170svh)` } : undefined}>
      <section ref={stage} className="bt bt-sticky" aria-labelledby="bt-title">
        <motion.header className="bt-head" style={{ opacity: headOpacity, y: headY }}>
          <div className="bt-head-text">
            <h2 id="bt-title" className="bt-title">{TITLE}</h2>
          </div>
          <div className="bt-picker" role="tablist" aria-label="Choose a product" style={{ ["--bt-accent" as string]: `hsl(var(--${PRODUCTS[i].color}))`, ["--bt-accent-ink" as string]: `hsl(var(--${PRODUCTS[i].color}-foreground))` }}>
            {PRODUCTS.map((p, n) => (
              <button key={p.product} type="button" role="tab" aria-selected={n === i} className={`bt-picker-tab${n === i ? " is-on" : ""}`} onClick={() => setI(n)}>
                {p.product}
              </button>
            ))}
          </div>
        </motion.header>
        <div className="bt-body-wrap">
          <Plate key={PRODUCTS[i].product} p={PRODUCTS[i]} nudge={nudge} />
        </div>

        <motion.div className="bt-curtain" style={{ y: curtainY, pointerEvents: curtainEvents }}>
          <img className="bt-curtain-img" src={curtainDog} srcSet={`${curtainDogSmall} 1200w, ${curtainDog} 2000w`} sizes="100vw" alt="A surprised dog looking at the camera" draggable={false} />
          <motion.h2 className="bt-curtain-headline" style={{ x: headlineX }} aria-hidden="true">{CURTAIN_HEADLINE}</motion.h2>
        </motion.div>
      </section>
    </div>
  );
};

export default WhereItWorks;

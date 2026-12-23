import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";
import { useScienceProduct } from "@/lib/science-product";
import "./ingredient-anatomy.css";

import jointPack from "@/assets/anatomy/joint-pack.webp";
import jointPackSmall from "@/assets/anatomy/joint-pack-1200.webp";
import jointStack from "@/assets/anatomy/joint-ingredients.webp";
import jointStackSmall from "@/assets/anatomy/joint-ingredients-1200.webp";
import gutPack from "@/assets/anatomy/gut-pack.webp";
import gutPackSmall from "@/assets/anatomy/gut-pack-1200.webp";
import gutStack from "@/assets/anatomy/gut-ingredients.webp";
import gutStackSmall from "@/assets/anatomy/gut-ingredients-1200.webp";
import vitalPack from "@/assets/anatomy/vital-pack.webp";
import vitalPackSmall from "@/assets/anatomy/vital-pack-1200.webp";
import vitalStack from "@/assets/anatomy/vital-ingredients.webp";
import vitalStackSmall from "@/assets/anatomy/vital-ingredients-1200.webp";
import jointShadow from "@/assets/anatomy/joint-pack-shadow.webp";
import jointShadowSmall from "@/assets/anatomy/joint-pack-shadow-1200.webp";
import gutShadow from "@/assets/anatomy/gut-pack-shadow.webp";
import gutShadowSmall from "@/assets/anatomy/gut-pack-shadow-1200.webp";
import vitalShadow from "@/assets/anatomy/vital-pack-shadow.webp";
import vitalShadowSmall from "@/assets/anatomy/vital-pack-shadow-1200.webp";

interface Ingredient { name: string; description: string; benefit: string }
interface Image { src: string; srcSmall: string; alt: string }
interface Plate { centre: number; rim: number; cx: number; rx: number; ry: number }
interface Timeline {
  plates: Plate[];
  lid: { cx: number; rx: number; ry: number; top: number; rim: number };
  end: number;
  revealLead: number;
}
interface Product {
  product: string;
  color: "joint" | "gut" | "vital";
  ctaLabel: string;
  images: { pack: Image; stack: Image; shadow: { src: string; srcSmall: string }; aspect: number };
  timeline: Timeline;
  ingredients: Ingredient[];
}

// Everything in the timeline is measured off the 2000 x 1116 photos, as a fraction of each side.
const W = 2000;
const H = 1116;
const SCALE_X = 0.648;
const SCALE_X_DESKTOP = 0.673; // gives the slider room beside the pack; phones keep it tight
const EASE = [0.16, 1, 0.3, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;

const EYEBROW = "What's inside";
const HEADLINE = "Look Inside.\nWe have nothing\nto hide.";
const INTRO = "Six key ingredients, layer by layer.";
const OUTRO = "Six key ingredients.\nOne sealed sachet.";
const DRAG_HINT = "Drag to open";

// Plate outlines and lid from Mak's anatomy artifact (23 Dec): each plate has its own centre and
// width, so the wipe follows the glass and never shows pack outside it.
const jointTimeline: Timeline = {
  plates: [
    { centre: 292 / H, rim: 380.5 / H, cx: 999.5 / W, rx: 238.25 / W, ry: 61.58 / H },
    { centre: 412 / H, rim: 500.9 / H, cx: 1000 / W, rx: 239.25 / W, ry: 73.99 / H },
    { centre: 524 / H, rim: 608.8 / H, cx: 1000 / W, rx: 237.25 / W, ry: 78.75 / H },
    { centre: 634 / H, rim: 716.3 / H, cx: 1000.5 / W, rx: 234.75 / W, ry: 84.12 / H },
    { centre: 739 / H, rim: 822.4 / H, cx: 1000.5 / W, rx: 232.25 / W, ry: 89.46 / H },
    { centre: 859 / H, rim: 933.3 / H, cx: 999.5 / W, rx: 232.75 / W, ry: 98.85 / H },
  ],
  lid: { cx: 1000 / W, rx: 239.5 / W, ry: 78 / H, top: 94 / H, rim: 226 / H },
  end: 975 / H,
  revealLead: 0.35,
};
const withPlates = (rims: number[], shapes: [number, number, number][]): Timeline => ({
  ...jointTimeline,
  plates: jointTimeline.plates.map((p, i) => ({
    centre: p.centre,
    rim: rims[i] / H,
    cx: shapes[i][0] / W,
    rx: shapes[i][1] / W,
    ry: shapes[i][2] / H,
  })),
});

const PRODUCTS: Product[] = [
  {
    product: "Joint Balance+",
    color: "joint",
    ctaLabel: "Shop Joint Balance+",
    images: {
      pack: { src: jointPack, srcSmall: jointPackSmall, alt: "BioLogica Pets Joint Balance+ pack" },
      stack: {
        src: jointStack,
        srcSmall: jointStackSmall,
        alt: "Six glass plates stacked: fish oil, boswellia resin, collagen powder, rosemary, marine collagen flakes and fish protein powder",
      },
      shadow: { src: jointShadow, srcSmall: jointShadowSmall },
      aspect: W / H,
    },
    timeline: jointTimeline,
    ingredients: [
      { name: "Fish Oil (EPA + DHA)", description: "Concentrated marine omega‑3s in their long-chain EPA and DHA forms.", benefit: "Supports supple joints and a soft, glossy coat." },
      { name: "Boswellia Serrata", description: "An extract of Indian frankincense resin, standardised for boswellic acids (AKBA).", benefit: "Supports joint comfort and easy, willing movement." },
      { name: "Undenatured Type II Collagen", description: "Collagen kept in its native, undenatured form, given in a small daily amount.", benefit: "Helps maintain healthy joint cartilage." },
      { name: "Rosemary & Natural Tocopherols", description: "Rosemary extract and mixed vitamin E, two plant-based antioxidants.", benefit: "Keep the omega‑3 oils fresh in every sealed sachet." },
      { name: "Marine Collagen Peptides", description: "Collagen from fish, broken into small peptides that are easy to absorb.", benefit: "Supports tendons, ligaments, skin and coat." },
      { name: "Sardine & Anchovy Hydrolysate", description: "Whole-fish protein, pre-digested into small pieces, with its natural omega‑3s.", benefit: "A marine protein base that is gentle to digest and tastes of real fish." },
    ],
  },
  {
    product: "Gut Balance+",
    color: "gut",
    ctaLabel: "Shop Gut Balance+",
    images: {
      pack: { src: gutPack, srcSmall: gutPackSmall, alt: "BioLogica Pets Gut Balance+ pack" },
      stack: {
        src: gutStack,
        srcSmall: gutStackSmall,
        alt: "Six glass plates stacked: postbiotic yeast powder, dried chicory root, L-glutamine crystals, nutritional yeast flakes, psyllium husk and ginger slices",
      },
      shadow: { src: gutShadow, srcSmall: gutShadowSmall },
      aspect: W / H,
    },
    timeline: withPlates([380.1, 500.9, 607.2, 715.7, 821.8, 932.8], [
      [999.5, 238.5, 63.76], [999.5, 239.5, 76.2], [999.5, 237.75, 77.44],
      [1000.5, 235.75, 85.06], [1001.5, 231.5, 84.62], [999.5, 233.75, 98.26],
    ]),
    ingredients: [
      { name: "Postbiotic Yeast", description: "Heat-treated yeast, so there are no live cultures that need to survive on the shelf.", benefit: "Supports a balanced, resilient gut." },
      { name: "Inulin from Chicory Root", description: "A prebiotic fibre from chicory root.", benefit: "Feeds the good bacteria in the gut." },
      { name: "L-Glutamine", description: "An amino acid the cells of the gut lining use for energy.", benefit: "Supports a healthy gut lining." },
      { name: "Nutritional Yeast", description: "Inactive yeast, naturally rich in B vitamins.", benefit: "Adds B vitamins and a savoury taste dogs enjoy." },
      { name: "Psyllium Husk", description: "A gentle soluble fibre.", benefit: "Supports firm, regular stools." },
      { name: "Ginger Extract", description: "A traditional digestive botanical.", benefit: "Helps settle the stomach." },
    ],
  },
  {
    product: "Vital Balance+",
    color: "vital",
    ctaLabel: "Shop Vital Balance+",
    images: {
      pack: { src: vitalPack, srcSmall: vitalPackSmall, alt: "BioLogica Pets Vital Balance+ pack" },
      stack: {
        src: vitalStack,
        srcSmall: vitalStackSmall,
        alt: "Six glass plates stacked: chicken liver powder, curcumin extract, taurine crystals, CoQ10 powder, pumpkin seeds and egg yolk powder",
      },
      shadow: { src: vitalShadow, srcSmall: vitalShadowSmall },
      aspect: W / H,
    },
    timeline: withPlates([384.3, 503.6, 607.4, 719.1, 823.7, 936.6], [
      [1000, 239.5, 64.22], [1000.5, 239, 72.2], [1001, 235.75, 70.74],
      [1000.5, 235.75, 85.65], [1001, 229, 78.83], [1000.5, 232.75, 97.09],
    ]),
    ingredients: [
      { name: "Chicken Liver", description: "Whole dehydrated chicken liver, the base of every sachet.", benefit: "Nature's multivitamin: vitamin A, B12 and iron." },
      { name: "Curcumin Extract", description: "The active compound of turmeric, paired with black pepper to help absorption.", benefit: "Supports everyday wellness and easy movement." },
      { name: "Taurine", description: "A pharmaceutical-grade amino acid.", benefit: "Supports normal heart function." },
      { name: "CoQ10", description: "A natural co-factor that cells use to make energy.", benefit: "Supports energy and vitality, especially in older dogs." },
      { name: "Pumpkin Seed", description: "Ground pumpkin seed, rich in fibre and minerals.", benefit: "Supports healthy digestion." },
      { name: "Egg Yolk", description: "A natural source of choline and fat-soluble vitamins.", benefit: "Adds nutrition, and a taste dogs love." },
    ],
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Where the scrubber sits decides how far the pack is wiped, how high the lid has lifted, and which plate is active. */
const stateAt = (pos: number, t: Timeline) => {
  const n = t.plates.length;
  if (pos <= t.lid.rim) {
    const lift = clamp01((pos - t.lid.top) / (t.lid.rim - t.lid.top));
    return { wipe: t.lid.rim, lidTop: 1 - smooth(lift), active: -1 };
  }
  if (pos >= t.end - 0.002) return { wipe: t.end, lidTop: 0, active: n };
  let active = -1;
  for (let i = 0; i < n; i++) {
    const prev = i === 0 ? t.lid.rim : t.plates[i - 1].rim;
    if (pos >= t.plates[i].rim - t.revealLead * (t.plates[i].rim - prev)) active = i;
  }
  return { wipe: pos, lidTop: 0, active };
};

const stops = (t: Timeline) => [t.lid.top, ...t.plates.map((p) => p.rim), t.end];
const nearestStop = (pos: number, t: Timeline) =>
  stops(t).reduce((best, s) => (Math.abs(s - pos) < Math.abs(best - pos) ? s : best));

/** The wipe's curved edge eases from the lid's ellipse through each plate rim. */
const curveAt = (wipe: number, t: Timeline) => {
  const keys = [
    { y: t.lid.rim, cv: { cx: t.lid.cx, rx: t.lid.rx, ry: t.lid.ry } },
    ...t.plates.map((p) => ({ y: p.rim, cv: { cx: p.cx, rx: p.rx, ry: p.ry } })),
  ];
  if (wipe <= keys[0].y) return keys[0].cv;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (wipe <= b.y) {
      const f = (wipe - a.y) / (b.y - a.y);
      const mix = (x: number, y: number) => x + (y - x) * f;
      return { cx: mix(a.cv.cx, b.cv.cx), rx: mix(a.cv.rx, b.cv.rx), ry: mix(a.cv.ry, b.cv.ry) };
    }
  }
  return keys[keys.length - 1].cv;
};

/** Pack below the wipe edge stays, cut to the plate's width so no sliver of pack shows beside the glass. */
const wipeMask = (wipe: number, cv: { cx: number; rx: number; ry: number }, feather = 0.005) => {
  const y = wipe - cv.ry;
  const pct = (v: number) => (v * 100).toFixed(3) + "%";
  return [
    `radial-gradient(ellipse ${pct(cv.rx)} ${pct(cv.ry)} at ${pct(cv.cx)} ${pct(y)}, transparent 98.5%, #000 100%)`,
    `linear-gradient(to bottom, transparent ${pct(y - feather)}, #000 ${pct(y)})`,
    `linear-gradient(to right, transparent ${pct(cv.cx - cv.rx - 0.0006)}, #000 ${pct(cv.cx - cv.rx + 0.0004)}, #000 ${pct(cv.cx + cv.rx - 0.0004)}, transparent ${pct(cv.cx + cv.rx + 0.0006)})`,
  ].join(", ");
};

const MASK_STYLE = {
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
};

const Anatomy = ({ content }: { content: Product }) => {
  const { ingredients, timeline, images } = content;
  const count = ingredients.length;
  const reduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { amount: 0.6, once: true });
  const [box, setBox] = useState({ w: 0, h: 0, vw: 0, ox: 0, oy: 0, dpr: 1 });

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox({ w: r.width, h: r.height, vw: document.documentElement.clientWidth, ox: r.left + window.scrollX, oy: r.top + window.scrollY, dpr: window.devicePixelRatio || 1 });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Snap to device pixels so the rail, ticks and leader lines stay crisp.
  const ready = box.h > 0;
  const snapX = (v: number) => Math.round((box.ox + v) * box.dpr) / box.dpr - box.ox;
  const snapY = (v: number) => Math.round((box.oy + v) * box.dpr) / box.dpr - box.oy;
  const px = (v: number) => `${v}px`;
  const railTop = snapY(timeline.lid.top * box.h);
  const railX = snapX((box.vw >= 720 ? SCALE_X_DESKTOP : SCALE_X) * box.w);

  // The frame is capped by screen height, so on wide screens it leaves side margins. Labels and
  // statement spread out into them; leader lines stretch to stay attached to the plates.
  const margin = Math.max(0, (box.vw - box.w) / 2);
  const spreadL = Math.round(Math.min(0.04 * box.w, 0.025 * box.w + margin));
  const spreadR = Math.round(Math.min(0.03 * box.w, margin));

  const pos = useMotionValue(timeline.lid.top);
  const wipe = useMotionValue(timeline.lid.rim);
  const lidOpacity = useMotionValue(1);
  const mask = useTransform(wipe, (v) => wipeMask(v, curveAt(v, timeline)));
  // The pack's base fades out below the last plate, and its contact shadow fades as the pack opens.
  const lastRim = timeline.plates[timeline.plates.length - 1].rim;
  const packOpacity = useTransform(wipe, (v) => (v <= lastRim ? 1 : Math.max(0, 1 - (v - lastRim) / (timeline.end - lastRim))));
  const shadowOpacity = useTransform(wipe, (v) => Math.max(0, 1 - (v - timeline.lid.rim) / (timeline.end - timeline.lid.rim)));
  const handleTop = useTransform(pos, (v) => `${v * 100}%`);
  const railFill = useTransform(pos, (v) => `${((v - timeline.lid.top) / (timeline.end - timeline.lid.top)) * 100}%`);

  const [active, setActive] = useState(-1);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const pressed = useRef(false);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  useMotionValueEvent(pos, "change", (v) => {
    const s = stateAt(v, timeline);
    wipe.set(s.wipe);
    lidOpacity.set(s.lidTop);
    setActive((a) => (a === s.active ? a : s.active));
  });

  const goTo = (v: number) => {
    anim.current?.stop();
    if (reduced) pos.set(v);
    else anim.current = animate(pos, v, SPRING);
  };

  // One small lift of the lid when it first scrolls in, to show that it moves.
  useEffect(() => {
    if (!inView || touched || reduced) return;
    const id = window.setTimeout(() => {
      const peek = timeline.lid.top + ((timeline.plates[0].rim - timeline.lid.top) * 2) / 3;
      anim.current = animate(pos, [timeline.lid.top, peek, peek, timeline.lid.top], {
        duration: 2.4,
        times: [0, 0.46, 0.5, 1],
        ease: ["easeInOut", "linear", "easeInOut"],
      });
    }, 500);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const posFromPointer = (y: number) => {
    const r = frameRef.current!.getBoundingClientRect();
    return Math.min(timeline.end, Math.max(timeline.lid.top, (y - r.top) / r.height));
  };
  const onDown = (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    anim.current?.stop();
    setTouched(true);
    setDragging(true);
    pressed.current = true;
    pos.set(posFromPointer(e.clientY));
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (pressed.current) pos.set(posFromPointer(e.clientY));
  };
  const onUp = () => {
    if (!pressed.current) return;
    pressed.current = false;
    setDragging(false);
    goTo(nearestStop(pos.get(), timeline));
  };

  const allStops = stops(timeline);
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const i = allStops.indexOf(nearestStop(pos.get(), timeline));
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? Math.min(allStops.length - 1, i + 1)
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? Math.max(0, i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? allStops.length - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    setTouched(true);
    goTo(allStops[next]);
  };

  const finished = active >= count;
  // Holds through the lid's first-view peek, leaves the moment someone takes the slider, and comes
  // back if they close the pack again.
  const showHeadline = active < 0 && !dragging;
  const stepKey = active < 0 ? "intro" : finished ? "outro" : `s${active}`;
  const statement =
    active < 0 ? (
      <>
        <p className="ia-kicker">{EYEBROW}</p>
        <h2 className="ia-headline">{content.product}</h2>
        <p className="ia-lede">{INTRO}</p>
      </>
    ) : finished ? (
      <>
        <h2 className="ia-headline ia-headline--outro">{OUTRO}</h2>
        <a
          className="ia-cta"
          href="/#buy"
          style={{ background: `hsl(var(--${content.color}))`, color: `hsl(var(--${content.color}-foreground))` }}
        >
          {content.ctaLabel}
        </a>
      </>
    ) : (
      <>
        <p className="ia-kicker">
          <span className="ia-num">{String(active + 1).padStart(2, "0")}</span> For your dog
        </p>
        <p className="ia-benefit">{ingredients[active].benefit}</p>
      </>
    );

  const swap = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 12, filter: "blur(6px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: EASE } },
        exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.16, ease: "easeIn" as const } },
      };

  const imgProps = (which: "pack" | "stack") => ({
    src: images[which].src,
    srcSet: `${images[which].srcSmall} 1200w, ${images[which].src} 2000w`,
    sizes: "(max-width: 719px) 260vw, 100vw",
    draggable: false,
    className: "ia-img",
  });
  const shown = String(Math.max(0, Math.min(count, active + 1))).padStart(2, "0");

  return (
    <section className="ia" style={{ background: "var(--ia-ground)" }} aria-label={`What's inside ${content.product}`}>
      <div className="ia-stage">
        <div ref={frameRef} className="ia-frame" style={{ aspectRatio: String(images.aspect), "--ia-spread-l": px(spreadL), "--ia-spread-r": px(spreadR) } as CSSProperties}>
          <div className="ia-photo">
            <img {...imgProps("stack")} alt={images.stack.alt} />
            <motion.img {...imgProps("pack")} alt="" aria-hidden="true" style={{ opacity: lidOpacity }} />
            <motion.img {...imgProps("pack")} alt={images.pack.alt} style={{ ...MASK_STYLE, opacity: packOpacity, maskImage: mask, WebkitMaskImage: mask }} />
            <motion.img
              src={images.shadow.src}
              srcSet={`${images.shadow.srcSmall} 1200w, ${images.shadow.src} 2000w`}
              sizes="(max-width: 719px) 260vw, 100vw"
              draggable={false}
              className="ia-img"
              alt=""
              aria-hidden="true"
              style={{ opacity: shadowOpacity }}
            />
          </div>

          <div className="ia-look-wrap">
            <motion.h2
              className="ia-look"
              initial={false}
              animate={{ opacity: showHeadline ? 1 : 0, y: showHeadline ? 0 : -10 }}
              transition={reduced ? { duration: 0 } : { duration: showHeadline ? 0.5 : 0.75, ease: "linear" }}
              aria-hidden={!showHeadline}
            >
              {HEADLINE}
            </motion.h2>
          </div>

          <ol className="ia-labels">
            {ingredients.map((ing, i) => {
              const reached = active >= i;
              const lit = active === i || finished;
              return (
                <li
                  key={ing.name}
                  className="ia-label"
                  style={{ top: ready ? px(snapY(timeline.plates[i].centre * box.h)) : `${timeline.plates[i].centre * 100}%` }}
                >
                  <motion.div
                    className="ia-label-text"
                    initial={false}
                    animate={{ opacity: reached ? (lit ? 1 : 0.38) : 0, x: reached ? 0 : -12, y: "-50%" }}
                    transition={reduced ? { duration: 0 } : { duration: 0.45, ease: EASE }}
                  >
                    <span className="ia-label-name">{ing.name}</span>
                    <motion.span
                      className="ia-label-desc"
                      initial={false}
                      animate={{ opacity: active === i ? 1 : 0, y: active === i ? 0 : -4 }}
                      transition={reduced ? { duration: 0 } : { duration: active === i ? 0.4 : 0.12, ease: EASE }}
                    >
                      {ing.description}
                    </motion.span>
                  </motion.div>
                  <motion.span
                    className="ia-leader"
                    style={ready ? { left: px(snapX(0.35 * box.w) - spreadL), width: px(Math.round(0.024 * box.w) + spreadL) } : undefined}
                    initial={false}
                    animate={{ scaleX: reached ? 1 : 0, opacity: reached ? (lit ? 1 : 0.4) : 0 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE }}
                  />
                </li>
              );
            })}
          </ol>

          <div
            className="ia-scale"
            style={
              ready
                ? { left: px(railX), top: px(railTop), height: px(snapY(timeline.end * box.h) - railTop), width: px(2 * Math.round(Math.max(36, 0.032 * box.w) / 2)) }
                : { left: `${SCALE_X * 100}%`, top: `${timeline.lid.top * 100}%`, height: `${(timeline.end - timeline.lid.top) * 100}%` }
            }
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <span className="ia-rail" />
            <motion.span className="ia-rail-fill" style={{ height: railFill }} />
            {timeline.plates.map((p, i) => (
              <button
                key={i}
                type="button"
                className={`ia-tick${active >= i ? " is-on" : ""}${active === i ? " is-current" : ""}`}
                style={{ top: ready ? px(snapY(p.rim * box.h) - railTop) : `${((p.rim - timeline.lid.top) / (timeline.end - timeline.lid.top)) * 100}%` }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  setTouched(true);
                  goTo(p.rim);
                }}
                aria-label={`Show ${ingredients[i].name}`}
                tabIndex={-1}
              >
                <span className="ia-tick-num">{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>

          <motion.div
            className={`ia-handle${dragging ? " is-dragging" : ""}${touched ? "" : " is-idle"}`}
            style={{ top: handleTop, left: ready ? px(railX) : `${SCALE_X * 100}%` }}
            role="slider"
            tabIndex={0}
            aria-label={`Open ${content.product}`}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={count}
            aria-valuenow={Math.max(0, Math.min(count, active + 1))}
            aria-valuetext={active < 0 ? "Closed" : finished ? "Fully open" : ingredients[active].name}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
          >
            <span className="ia-knob">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="ia-readout">
              <AnimatePresence initial={false}>
                {touched ? (
                  <motion.span key="val" className="ia-readout-text ia-readout-value" initial={false}>
                    {shown} / {String(count).padStart(2, "0")}
                  </motion.span>
                ) : (
                  <motion.span key="hint" className="ia-readout-text" {...swap}>{DRAG_HINT}</motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.div>

          <div className="ia-statement" aria-live="polite">
            <AnimatePresence initial={false}>
              <motion.div key={stepKey} {...swap}>{statement}</motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="ia-mobile" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div
            key={`m-${stepKey}${showHeadline ? "-look" : ""}`}
            {...swap}
            exit={showHeadline && !reduced ? { opacity: 0, transition: { duration: 0.5, ease: "easeOut" } } : swap.exit}
          >
            {showHeadline && <h2 className="ia-look">{HEADLINE}</h2>}
            {active >= 0 && !finished && (
              <>
                <p className="ia-label-name">{ingredients[active].name}</p>
                <p className="ia-label-desc">{ingredients[active].description}</p>
              </>
            )}
            {showHeadline ? <p className="ia-lede">{INTRO}</p> : statement}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

/** Opens the Science page: drag the pack open, layer by layer. Ported from Mak's anatomy prototype (2026-11-07). */
const IngredientAnatomy = () => {
  const [index, setIndex] = useScienceProduct();
  return (
    <div className="ia-picker-wrap pt-10">
      <div className="ia-picker" role="tablist" aria-label="Choose a product">
        {PRODUCTS.map((p, i) => (
          <button
            key={p.product}
            type="button"
            role="tab"
            aria-selected={i === index}
            className={`ia-picker-tab${i === index ? " is-on" : ""}`}
            onClick={() => setIndex(i)}
          >
            {p.product}
          </button>
        ))}
      </div>
      <Anatomy key={PRODUCTS[index].product} content={PRODUCTS[index]} />
    </div>
  );
};

export default IngredientAnatomy;

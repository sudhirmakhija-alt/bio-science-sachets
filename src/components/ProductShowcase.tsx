import { motion, useReducedMotion, useScroll, useTransform, useSpring, type MotionValue } from "framer-motion";
import { useRef } from "react";

import jointBalance from "@/assets/showcase/joint.webp";
import vitalBalance from "@/assets/showcase/vital.webp";
import gutBalance from "@/assets/showcase/gut.webp";

const tins = [
  { src: jointBalance, alt: "BioLogica Joint Balance+", label: "JOINT BALANCE+", tagline: "Joint supplement with fish oil omega-3, Boswellia and undenatured type II collagen", flood: "#d6e9f4" },
  { src: vitalBalance, alt: "BioLogica Vital Balance+", label: "VITAL BALANCE+", tagline: "Chicken liver based daily supplement with curcumin, taurine and CoQ10", flood: "#f5d3da" },
  { src: gutBalance, alt: "BioLogica Gut Balance+", label: "GUT BALANCE+", tagline: "Gut supplement with L-glutamine, prebiotic fibre and postbiotic yeast", flood: "#d3ecd8" },
];
const BASE_BG = "#f8f7f4";
const FOREST = "#1C2B1E"; // --brand
// TEMP comparison (Mak, 2026-11-07): forest by default, add ?light to the URL for the colour flood.
export const DARK = !new URLSearchParams(window.location.search).has("light");
// Entrance timing per tin (progress 0-1 across the 140vh wrapper)
const entrance = (i: number) => {
  const a = 0.18 + i * 0.09;
  return { a, o: a + 0.24, b: a + 0.34 };
};

// Per-tin entrance vector: [x, y, rotate] at progress start; all settle to 0 with overshoot
const VECTORS: [number, number, number][] = [
  [-220, 80, -16],
  [0, 220, 0],
  [220, 80, 16],
];
const WORDS = ["JOINT", "VITAL", "GUT"];

const Tin = ({ tin, i, progress }: { tin: (typeof tins)[number]; i: number; progress: MotionValue<number> }) => {
  const [vx, vy, vr] = VECTORS[i];
  const { a, o, b } = entrance(i);  // start / overshoot peak / settle
  const x = useTransform(progress, [a, o, b], [vx, -vx * 0.08, 0]);
  const y = useTransform(progress, [a, o, b, 1], [vy, -vy * 0.08, 0, -14]);
  const rotate = useTransform(progress, [a, o, b], [vr, -vr * 0.25, 0]);
  const scale = useTransform(progress, [a, o, b], [0.72, 1.04, 1]);
  const opacity = useTransform(progress, [a, a + 0.1], [0, 1]);
  const labelOpacity = useTransform(progress, [b - 0.04, b + 0.08], [0, 1]);
  const labelY = useTransform(progress, [b - 0.04, b + 0.08], [10, 0]);
  // Ghost word: slower parallax, drifts up against the tin
  const ghostY = useTransform(progress, [a, 1], [140, -90]);
  const ghostOpacity = useTransform(progress, [a, a + 0.25], [0, 1]);
  return (
    <div className="relative flex flex-col items-center gap-10">
      <motion.span
        aria-hidden
        className={`absolute left-1/2 top-[-0.1em] font-black uppercase leading-none ${DARK ? "text-background/[0.06]" : "text-foreground/[0.05]"} pointer-events-none select-none whitespace-nowrap`}
        style={{ x: "-50%", y: ghostY, opacity: ghostOpacity, fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(120px, 13vw, 210px)", letterSpacing: "-0.02em" }}
      >
        {WORDS[i]}
      </motion.span>
      {/* Height is capped by the screen so the tagline below still fits on short laptops. */}
      <motion.img
        src={tin.src}
        alt={tin.alt}
        className="relative w-auto h-[min(293px,calc(82vh-140px))] lg:h-[min(343px,calc(82vh-140px))] xl:h-[min(375px,calc(82vh-140px))] object-contain will-change-transform"
        style={{ x, y, rotate, scale, opacity, filter: "drop-shadow(0 28px 18px rgba(0,0,0,0.18)) drop-shadow(0 50px 40px rgba(0,0,0,0.10))" }}
      />
      <motion.div className="text-center" style={{ opacity: labelOpacity, y: labelY }}>
        <span className={`block text-xs tracking-widest uppercase ${DARK ? "text-background/80" : "text-foreground/80"}`}>{tin.label}</span>
        <span className={`block mt-2 text-sm ${DARK ? "text-background/60" : "text-muted-foreground"} max-w-[30ch] mx-auto`}>{tin.tagline}</span>
      </motion.div>
    </div>
  );
};

const ProductShowcase = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start end", "end end"],
  });

  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 22, restDelta: 0.001 });

  // Colour flood: background sweeps to each product's tint as it lands, then back to base
  const bg = useTransform(
    progress,
    [entrance(0).a, entrance(0).o, entrance(1).o, entrance(2).o, 0.9, 1],
    // Forest throughout: a light-to-dark sweep passes through muddy grey.
    DARK
      ? [FOREST, FOREST, FOREST, FOREST, FOREST, FOREST]
      : [BASE_BG, tins[0].flood, tins[1].flood, tins[2].flood, tins[2].flood, BASE_BG],
  );

  if (prefersReducedMotion) {
    return (
      <section className={`relative ${DARK ? "bg-brand" : "bg-background"} py-12 px-6 md:px-12`}>
        <div className="max-w-[1400px] mx-auto flex md:grid md:grid-cols-3 justify-center items-end gap-4 md:gap-12">
          {tins.map((tin) => (
            <div key={tin.alt} className="flex flex-col items-center gap-3 min-w-0 flex-1 basis-0 md:flex-initial md:basis-auto">
              <img
                src={tin.src}
                alt={tin.alt}
                className="w-auto object-contain mx-auto max-w-full h-[176px] md:h-[212px] lg:h-[261px]"
                style={{ filter: "drop-shadow(0 28px 18px rgba(0,0,0,0.18)) drop-shadow(0 50px 40px rgba(0,0,0,0.10))" }}
              />
              <span className={`text-[10px] md:text-xs tracking-widest uppercase ${DARK ? "text-background/70" : "text-muted-foreground"} text-center`}>
                {tin.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Mobile: static tins */}
      <section className={`md:hidden relative ${DARK ? "bg-brand" : "bg-background"} py-8 px-3`}>
        <div className="flex justify-center items-end gap-2">
          {tins.map((tin) => (
            <div key={tin.alt} className="flex flex-col items-center gap-3 flex-1 basis-0">
              <img
                src={tin.src}
                alt={tin.alt}
                className="w-auto object-contain mx-auto max-w-full h-[176px]"
                style={{ filter: "drop-shadow(0 28px 18px rgba(0,0,0,0.18)) drop-shadow(0 50px 40px rgba(0,0,0,0.10))" }}
              />
              <span className={`text-[10px] tracking-widest uppercase ${DARK ? "text-background/70" : "text-muted-foreground"} text-center leading-tight`}>
                {tin.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Desktop: scroll-driven entrance */}
      <div ref={wrapperRef} className="relative hidden md:block" style={{ height: "140vh" }}>
        <motion.div className="sticky top-0 h-screen overflow-hidden flex items-start pt-[18vh] justify-center" style={{ backgroundColor: bg }}>
          <div className="relative w-full max-w-[1400px] mx-auto grid grid-cols-3 gap-12 items-center px-12">
            {tins.map((tin, i) => (
              <Tin key={tin.alt} tin={tin} i={i} progress={progress} />
            ))}
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default ProductShowcase;

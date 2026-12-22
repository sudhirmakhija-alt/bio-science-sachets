import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useSpring, useMotionValue, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import originDog from "@/assets/origin-dog.png";

const taglines = [
  { word: "Science-Backed", color: "#2F6E9E" },   // joint blue
  { word: "Vet-Approved", color: "#A8455A" },     // vital rose
  { word: "Precise-Dosed", color: "#2F7A45" },    // gut green
  { word: "Evidence-Based", color: "#1C1A17" },      // light grey
];

const CYCLE_MS = 3200;

const CinematicHero = () => {
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spring = { stiffness: 50, damping: 30, restDelta: 0.001 };
  const sx = useSpring(mouseX, spring);
  const sy = useSpring(mouseY, spring);

  const dogX = useTransform(sx, [-1, 1], [14, -14]);
  const dogY = useTransform(sy, [-1, 1], [8, -8]);
  const textX = useTransform(sx, [-1, 1], [-4, 4]);
  const textY = useTransform(sy, [-1, 1], [-3, 3]);

  const handleMouse = useCallback(
    (e: MouseEvent) => {
      if (!containerRef.current) return;
      const r = containerRef.current.getBoundingClientRect();
      mouseX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      mouseY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    },
    [mouseX, mouseY],
  );

  useEffect(() => {
    window.addEventListener("mousemove", handleMouse, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouse);
  }, [handleMouse]);

  useEffect(() => {
    const id = setInterval(() => setActive((p) => (p + 1) % taglines.length), CYCLE_MS);
    return () => clearInterval(id);
  }, []);

  const nav = useNavigate();
  const scrollDown = () => nav("/results");

  const currentColor = taglines[active].color;

  return (
    <section
      ref={containerRef}
      className="relative z-[3] h-[100svh] w-full overflow-hidden select-none"
      style={{ background: "#FBFAF8" }}
    >
      {/* Dog portrait — large, prominent */}
      <motion.div
        className="absolute inset-0 z-0 will-change-transform"
        style={{ x: dogX, y: dogY }}
      >
        <div className="absolute inset-0 flex items-end justify-center md:justify-end">
          <img
            src={originDog}
            alt="Golden Retriever portrait"
            className="h-[85%] md:h-[95%] w-auto max-w-none object-contain object-bottom opacity-90 md:mr-[5%]"
            style={{
              filter: "contrast(1.05) brightness(0.98)",
              maskImage: "linear-gradient(to bottom, transparent 0%, black 8%, black 85%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 8%, black 85%, transparent 100%)",
            }}
          />
        </div>
      </motion.div>

      {/* Left gradient for text readability on mobile */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none md:hidden"
        style={{
          background: "linear-gradient(to right, #FBFAF8 20%, rgba(248,247,244,0.85) 50%, transparent 80%)",
        }}
      />
      {/* Desktop: subtler left fade */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none hidden md:block"
        style={{
          background: "linear-gradient(to right, #FBFAF8 10%, rgba(248,247,244,0.7) 35%, transparent 60%)",
        }}
      />
      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 z-[1] pointer-events-none"
        style={{ background: "linear-gradient(to top, #FBFAF8 0%, transparent 100%)" }}
      />

      {/* Content — left-aligned on the shared site container */}
      <motion.div
        className="relative z-10 h-full site-container flex flex-col justify-center"
        style={{ x: textX, y: textY }}
      >
        <div className="max-w-[640px]">
        {/* Eyebrow */}
        <motion.p
          className="t-label mb-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Canine nutrition, dosed by weight, tested on real dogs
        </motion.p>

        {/* Rotating word: the one thing that moves. Changes as a whole word, no blur. */}
        <div className="h-[38px] md:h-[54px] lg:h-[70px] overflow-hidden mb-1">
          <AnimatePresence mode="wait">
            <motion.span
              key={active}
              className="t-h1 block"
              style={{ color: currentColor }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              {taglines[active].word}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Constant headline: always ink */}
        <motion.h1
          className="t-h1 text-foreground mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Dosed for the Dog.
          <br />
          Not the Owner.
        </motion.h1>

        {/* Progress: 44 px tall tap areas around thin bars */}
        <motion.div
          className="flex gap-1.5 mb-6 -ml-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          {taglines.map((t, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className="h-11 px-1 flex items-center"
              aria-label={`Tagline ${i + 1}`}
            >
              <span
                className="relative block h-[3px] overflow-hidden rounded-full transition-all duration-500"
                style={{ width: i === active ? 44 : 16 }}
              >
                <span className="absolute inset-0 bg-border rounded-full" />
                {i === active && (
                  <motion.span
                    className="absolute inset-0 rounded-full origin-left"
                    style={{ backgroundColor: t.color }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: CYCLE_MS / 1000, ease: "linear" }}
                  />
                )}
              </span>
            </button>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.button
          onClick={scrollDown}
          className="t-label group flex items-center gap-2 py-3 hover:text-foreground transition-colors duration-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          See the results
          <ChevronDown size={14} strokeWidth={2} />
        </motion.button>
        </div>
      </motion.div>

      {/* Top edge fade */}
      <div className="absolute top-0 left-0 right-0 h-20 z-[2] pointer-events-none" style={{ background: "linear-gradient(to bottom, #FBFAF8 0%, transparent 100%)" }} />
    </section>
  );
};

export default CinematicHero;

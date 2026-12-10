import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useSpring, useMotionValue, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import originDog from "@/assets/origin-dog.png";

const taglines = [
  { word: "Science-Backed", color: "hsl(205, 55%, 60%)" },   // joint blue
  { word: "Vet-Approved", color: "hsl(348, 52%, 64%)" },     // vital rose
  { word: "Precise-Dosed", color: "hsl(136, 40%, 54%)" },    // gut green
  { word: "Evidence-Based", color: "hsl(0, 0%, 62%)" },      // light grey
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
      className="relative z-[3] h-screen w-full overflow-hidden select-none"
      style={{ background: "#f8f7f4" }}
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
          background: "linear-gradient(to right, #f8f7f4 20%, rgba(248,247,244,0.85) 50%, transparent 80%)",
        }}
      />
      {/* Desktop: subtler left fade */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none hidden md:block"
        style={{
          background: "linear-gradient(to right, #f8f7f4 10%, rgba(248,247,244,0.7) 35%, transparent 60%)",
        }}
      />
      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 z-[1] pointer-events-none"
        style={{ background: "linear-gradient(to top, #f8f7f4 0%, transparent 100%)" }}
      />

      {/* Content — left-aligned */}
      <motion.div
        className="relative z-10 h-full flex flex-col justify-center px-8 md:px-16 lg:px-24 max-w-[720px]"
        style={{ x: textX, y: textY }}
      >
        {/* Eyebrow */}
        <motion.p
          className="text-[10px] md:text-[11px] tracking-[0.3em] uppercase font-medium text-neutral-400 mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          Canine nutrition, dosed by weight, tested on real dogs
        </motion.p>

        {/* Cycling emphasis word — this is the ONLY thing that moves */}
        <div className="h-[3rem] md:h-[4.5rem] lg:h-[5.5rem] overflow-hidden mb-1">
          <AnimatePresence mode="wait">
            <motion.span
              key={active}
              className="block text-[2.2rem] md:text-[3.5rem] lg:text-[4.2rem] font-black tracking-[-0.03em] leading-[1]"
              style={{ color: currentColor }}
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {taglines[active].word}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Constant headline — color wipes letter by letter */}
        <motion.h1
          className="relative text-[1.8rem] md:text-[3rem] lg:text-[3.6rem] font-black tracking-[-0.03em] leading-[1.1] mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {"Dosed for the Dog.".split("").map((char, i) => (
            <motion.span
              key={`a-${i}`}
              className="inline-block"
              style={{ color: char === " " ? undefined : currentColor }}
              animate={{ color: currentColor }}
              transition={{
                duration: 0.3,
                delay: i * 0.03,
                ease: "easeOut",
              }}
            >
              {char === " " ? " " : char}
            </motion.span>
          ))}
          <br />
          {"Not the Owner.".split("").map((char, i) => (
            <motion.span
              key={`b-${i}`}
              className="inline-block"
              style={{ color: char === " " ? undefined : currentColor }}
              animate={{ color: currentColor }}
              transition={{
                duration: 0.3,
                delay: (i + 19) * 0.03,
                ease: "easeOut",
              }}
            >
              {char === " " ? " " : char}
            </motion.span>
          ))}
        </motion.h1>

        {/* Progress bar */}
        <motion.div
          className="flex gap-1.5 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          {taglines.map((t, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className="relative h-[3px] overflow-hidden rounded-full transition-all duration-500"
              style={{ width: i === active ? 44 : 16 }}
              aria-label={`Tagline ${i + 1}`}
            >
              <div className="absolute inset-0 bg-neutral-200 rounded-full" />
              {i === active && (
                <motion.div
                  className="absolute inset-0 rounded-full origin-left"
                  style={{ backgroundColor: t.color }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: CYCLE_MS / 1000, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.button
          onClick={scrollDown}
          className="group flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase font-semibold text-neutral-400 hover:text-neutral-700 transition-colors duration-300"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          See the results
          <motion.span
            className="inline-block"
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown size={14} strokeWidth={2} />
          </motion.span>
        </motion.button>
      </motion.div>

      {/* Top edge fade */}
      <div className="absolute top-0 left-0 right-0 h-20 z-[2] pointer-events-none" style={{ background: "linear-gradient(to bottom, #f8f7f4 0%, transparent 100%)" }} />
    </section>
  );
};

export default CinematicHero;

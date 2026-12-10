import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Quote } from "lucide-react";
import { Link } from "react-router-dom";

const ease = [0.16, 1, 0.3, 1] as const;

const stats = [
  { value: "27/32", label: "dogs improved on pain index", color: "hsl(var(--joint))" },
  { value: "13/16", label: "owners reported better digestion", color: "hsl(var(--gut))" },
  { value: "68", label: "dogs tested across 4 clinics", color: "hsl(var(--foreground))" },
];

const quotes = [
  {
    text: "Four weeks in, Simba started using the stairs again instead of waiting at the bottom for someone to carry him.",
    dog: "Simba, Labrador, 11",
    color: "joint" as const,
  },
  {
    text: "Two weeks and the loose stools stopped. We had been through two diet changes and a course of antibiotics before this.",
    dog: "Coco, Beagle, 4",
    color: "gut" as const,
  },
  {
    text: "She comes running when she hears the sachet open. With the last supplement I was hiding it in cheese.",
    dog: "Pixie, Indie, 7",
    color: "vital" as const,
  },
];

const accentHsl: Record<string, string> = {
  joint: "hsl(var(--joint))",
  vital: "hsl(var(--vital))",
  gut: "hsl(var(--gut))",
};

const ProofSnapshot = () => {
  const prefersReducedMotion = useReducedMotion();

  const fade = (delay = 0) => ({
    initial: prefersReducedMotion ? false : ({ opacity: 0, y: 20 } as const),
    whileInView: prefersReducedMotion ? undefined : ({ opacity: 1, y: 0 } as const),
    viewport: { once: true, margin: "-60px" as const },
    transition: { duration: 0.6, ease, delay },
  });

  return (
    <section id="proof" className="section-padding" style={{ backgroundColor: "#f5f7f2" }}>
      <div className="max-w-[1400px] mx-auto">
        <motion.div {...fade()} className="mb-12">
          <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground/50 block mb-4">
            Tested on real dogs
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-foreground">
            68 dogs. 4 clinics. 4 weeks.
          </h2>
        </motion.div>

        {/* Stats row */}
        <motion.div {...fade(0.05)} className="grid grid-cols-3 gap-4 mb-14">
          {stats.map((s) => (
            <div key={s.label} className="border border-border bg-background p-5">
              <span className="text-2xl md:text-3xl font-black tracking-tight block" style={{ color: s.color }}>
                {s.value}
              </span>
              <span className="text-[10px] md:text-xs font-medium uppercase tracking-wider text-muted-foreground mt-1 block leading-snug">
                {s.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* 3 quotes */}
        <div className="grid md:grid-cols-3 gap-5 mb-12">
          {quotes.map((q, i) => (
            <motion.figure
              key={q.dog}
              {...fade(i * 0.06)}
              className="flex flex-col bg-background border border-border rounded-lg p-6"
              style={{ borderLeft: `3px solid ${accentHsl[q.color]}` }}
            >
              <Quote
                className="w-6 h-6 mb-3 opacity-[0.15]"
                style={{ color: accentHsl[q.color] }}
                strokeWidth={1.5}
              />
              <blockquote className="text-sm leading-relaxed text-foreground/80 flex-1 mb-4">
                "{q.text}"
              </blockquote>
              <figcaption className="text-xs font-semibold text-muted-foreground pt-3 border-t border-border">
                {q.dog}
              </figcaption>
            </motion.figure>
          ))}
        </div>

        {/* CTA to full results */}
        <motion.div {...fade(0.1)}>
          <Link
            to="/results"
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:gap-3 transition-all"
          >
            See all results, photos and methodology
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default ProofSnapshot;

import { motion, useReducedMotion } from "framer-motion";
import { Layers, ShieldCheck, Target, type LucideIcon } from "lucide-react";
import IngredientFigures from "@/components/IngredientFigures";

interface Pillar {
  icon: LucideIcon;
  title: string;
  body: string;
  stat: string;
}

const pillars: Pillar[] = [
  {
    icon: Layers,
    title: "Microencapsulated",
    body:
      "Unstable nutrients like Omega-3 are individually encapsulated, protecting them from heat, moisture and oxidation until digested.",
    stat: "94% nutrient retention",
  },
  {
    icon: ShieldCheck,
    title: "Zero Oxidation",
    body:
      "Single-dose sachets mean the product is never opened and re-exposed. No rancid fats. No degraded actives. Every sachet is as fresh as the day it was sealed.",
    stat: "Single-use sealed format",
  },
  {
    icon: Target,
    title: "Precision Dosing",
    body:
      "Mathematically calculated sachet weights remove dosing guesswork. No scoops, no spills, no under or over-supplementing. Consistent results, every day.",
    stat: "Exact weight per sachet",
  },
];

const certifications = ["WHO-GMP+", "FAMI-QS", "AAFCO Standards", "FEDIAF Standards"];

const InsideEverySachet = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="section-padding bg-background text-foreground">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div>
          <span className="t-label mb-3 block">
            The Science
          </span>
          <h2 className="t-h2 text-foreground">
            Inside Every Sachet
          </h2>
          <p className="t-body text-muted-foreground mt-3 max-w-xl">
            Every variable that degrades pet supplements has been engineered out.
          </p>
        </div>

        {/* Pillars grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mt-10 lg:mt-14">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={false}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.45,
                ease: "easeOut",
                delay: prefersReducedMotion ? 0 : i * 0.1,
              }}
              className="bg-card border border-border rounded-lg p-6 lg:p-8"
            >
              <p.icon className="w-8 h-8 text-foreground/80" strokeWidth={1.75} />
              <h3 className="t-h3 text-foreground mt-4">{p.title}</h3>
              <p className="t-body text-muted-foreground mt-3">{p.body}</p>
              <div className="t-label mt-6 border-t border-border pt-4">
                {p.stat}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Certifications row */}
        <div className="mt-10 lg:mt-14 flex flex-col items-start">
          <span className="text-xs text-muted-foreground mb-4">
            Manufactured & formulated to:
          </span>
          <div className="flex flex-wrap gap-3">
            {certifications.map((c) => (
              <span
                key={c}
                className="t-label border border-border px-4 py-2 rounded-full"
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <IngredientFigures />
      </div>
    </section>
  );
};

export default InsideEverySachet;

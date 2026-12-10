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
    title: "Every ingredient, every amount",
    body:
      "We publish the full ingredient list with the amount of each in milligrams, so your vet can check it against what they would recommend.",
    stat: "Full per-sachet list published",
  },
  {
    icon: ShieldCheck,
    title: "Single-dose sachets",
    body:
      "Each 2 g sachet is opened once and used once. Nothing sits open in a tub for weeks being re-exposed to air and moisture.",
    stat: "Sealed single-use format",
  },
  {
    icon: Target,
    title: "Dosed by weight",
    body:
      "Whole sachets by your dog's weight band. No scoops, no guessing. Our shelf-life testing is under way and we will publish the result.",
    stat: "Exact weight per sachet",
  },
];

const InsideEverySachet = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-brand text-background py-24 px-6 md:px-12">
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="text-center">
          <span className="text-xs tracking-widest uppercase text-background/50 mb-3 block">
            The Science
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-background">
            Inside Every Sachet
          </h2>
          <p className="text-base text-background/60 mt-3 max-w-xl mx-auto">
            Every variable that degrades pet supplements has been engineered out.
          </p>
        </div>

        {/* Pillars grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.45,
                ease: "easeOut",
                delay: prefersReducedMotion ? 0 : i * 0.1,
              }}
              className="bg-background/5 backdrop-blur-xl border border-background/10 rounded-2xl p-8 hover:border-background/20 hover:bg-background/[0.08] transition-all duration-300"
            >
              <p.icon className="w-8 h-8 text-background/80" strokeWidth={1.75} />
              <h3 className="text-xl font-bold text-background mt-4">{p.title}</h3>
              <p className="text-sm text-background/60 leading-relaxed mt-3">{p.body}</p>
              <div className="text-xs font-semibold tracking-wider text-background/40 uppercase mt-6 border-t border-background/10 pt-4">
                {p.stat}
              </div>
            </motion.div>
          ))}
        </div>

        <IngredientFigures />
      </div>
    </section>
  );
};

export default InsideEverySachet;

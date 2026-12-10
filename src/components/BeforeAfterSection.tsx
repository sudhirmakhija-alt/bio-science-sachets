import { useState } from "react";
import { EVALUATION as EV } from "@/data/evaluation";
import TemplateRibbon from "@/components/TemplateRibbon";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Camera } from "lucide-react";
// Placeholder photos (Unsplash licence) until BJFE-01 supplies real before/after pairs.
const shots = import.meta.glob("@/assets/evaluation/*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const shot = (dog: string, when: "before" | "after") =>
  Object.entries(shots).find(([k]) => k.endsWith(`/${dog.toLowerCase()}-${when}.jpg`))?.[1];

type ProductColor = "joint" | "vital" | "gut";
type FilterTab = "all" | ProductColor;

interface ComparisonCard {
  dogName: string;
  breed: string;
  age: number;
  product: ProductColor;
  productLabel: string;
  metric: string;
}

const comparisons: ComparisonCard[] = [
  {
    dogName: "Simba",
    breed: "Labrador",
    age: 11,
    product: "joint",
    productLabel: "Joint Balance+",
    metric: "Helsinki index 29 → 18.",
  },
  {
    dogName: "Kaju",
    breed: "Indie",
    age: 8,
    product: "joint",
    productLabel: "Joint Balance+",
    metric: "Getting up after rest: struggled → normal.",
  },
  {
    dogName: "Coco",
    breed: "Beagle",
    age: 4,
    product: "gut",
    productLabel: "Gut Balance+",
    metric: "Loose stool days: 5/week → 1/week.",
  },
  {
    dogName: "Nyra",
    breed: "Cocker Spaniel",
    age: 6,
    product: "gut",
    productLabel: "Gut Balance+",
    metric: "Stool score improved by 60%.",
  },
  {
    dogName: "Bruno",
    breed: "Golden Retriever",
    age: 5,
    product: "vital",
    productLabel: "Vital Balance+",
    metric: "Coat shine visible at week 6.",
  },
  {
    dogName: "Pixie",
    breed: "Indie",
    age: 7,
    product: "vital",
    productLabel: "Vital Balance+",
    metric: "Ate it happily from day one.",
  },
];

const accentHsl: Record<ProductColor, string> = {
  joint: "hsl(var(--joint))",
  vital: "hsl(var(--vital))",
  gut: "hsl(var(--gut))",
};

const accentRgb: Record<ProductColor, string> = {
  joint: "91,168,212",
  vital: "212,104,120",
  gut: "92,184,117",
};

const filterTabs: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "joint", label: "Joint" },
  { key: "gut", label: "Gut" },
  { key: "vital", label: "Vital" },
];

const ImagePlaceholder = ({ label, src }: { label: string; src?: string }) =>
  src ? (
    <div className="flex-1 relative rounded-lg overflow-hidden aspect-[4/3]">
      <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-background/85 text-[9px] font-bold tracking-wider uppercase text-foreground">
        {label}
      </span>
    </div>
  ) : (
    <div className="flex-1 bg-neutral-200 rounded-lg flex flex-col items-center justify-center gap-2 min-h-[140px]">
      <Camera className="w-5 h-5 text-neutral-400" />
      <span className="text-[10px] font-semibold tracking-wider uppercase text-neutral-400">{label}</span>
    </div>
  );

const ComparisonCardComponent = ({
  card,
  idx,
  prefersReducedMotion,
}: {
  card: ComparisonCard;
  idx: number;
  prefersReducedMotion: boolean | null;
}) => (
  <motion.div
    layout
    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
    transition={{
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      delay: prefersReducedMotion ? 0 : idx * 0.06,
    }}
    className="bg-background border rounded-xl overflow-hidden card-lift"
    style={{
      borderColor: `rgba(${accentRgb[card.product]}, 0.35)`,
      boxShadow: "0 2px 20px rgba(0,0,0,0.04)",
    }}
  >
    {/* Images */}
    <div className="flex gap-2 p-3">
      <ImagePlaceholder label="Before" src={shot(card.dogName, "before")} />
      <ImagePlaceholder label="After" src={shot(card.dogName, "after")} />
    </div>

    {/* Info */}
    <div className="px-4 pb-4">
      <div className="flex items-center gap-2 mb-2">
        <span
          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{ background: accentHsl[card.product] }}
        />
        <span
          className="text-[9px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: accentHsl[card.product] }}
        >
          {card.productLabel}
        </span>
      </div>
      <h4 className="text-base font-bold text-foreground leading-tight mb-1">
        {card.dogName}, {card.breed}, {card.age}.
      </h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {card.metric}
      </p>
    </div>
  </motion.div>
);

const BeforeAfterSection = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  const filtered =
    activeFilter === "all"
      ? comparisons
      : comparisons.filter((c) => c.product === activeFilter);

  return (
    <section id="before-after" className="section-padding bg-stone-50">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={
            prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
          }
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10"
        >
          <TemplateRibbon />
          <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground/50 block mb-4">
            Results
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4">
            What {EV.weeks} weeks looks like.
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            {EV.totals.pairs} before-and-after pairs, shot by owners on their own phones, same
            spot and same time of day {EV.weeks} weeks apart.
          </p>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={
            prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
          }
          viewport={{ once: true, margin: "-40px" }}
          transition={{
            duration: 0.5,
            delay: 0.1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex gap-2 mb-10"
        >
          {filterTabs.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className="px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 border"
                style={{
                  background: active
                    ? tab.key === "all"
                      ? "hsl(var(--foreground))"
                      : accentHsl[tab.key as ProductColor]
                    : "transparent",
                  color: active
                    ? "hsl(var(--background))"
                    : "hsl(var(--muted-foreground))",
                  borderColor: active
                    ? "transparent"
                    : "hsl(var(--border))",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((card, idx) => (
              <ComparisonCardComponent
                key={`${card.dogName}-${card.product}`}
                card={card}
                idx={idx}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Caption */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-xs text-muted-foreground/50 text-center mt-10 max-w-lg mx-auto italic"
        >
          No music, no slow motion, no colour grading. The rawness is the
          point.
        </motion.p>
      </div>
    </section>
  );
};

export default BeforeAfterSection;

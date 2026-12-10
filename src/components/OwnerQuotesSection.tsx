import { motion, useReducedMotion } from "framer-motion";
import { EVALUATION as EV } from "@/data/evaluation";
import TemplateRibbon from "@/components/TemplateRibbon";
import { Quote } from "lucide-react";

type ProductColor = "joint" | "vital" | "gut";

interface OwnerQuote {
  text: string;
  dogName: string;
  breed: string;
  age: number;
  location: string;
  product: ProductColor;
  productLabel: string;
}

const quotes: OwnerQuote[] = [
  {
    text: "Four weeks in, Simba started using the stairs again instead of waiting at the bottom for someone to carry him. He is eleven. I had stopped expecting that.",
    dogName: "Simba",
    breed: "Labrador",
    age: 11,
    location: "Bengaluru",
    product: "joint",
    productLabel: "Joint Balance+",
  },
  {
    text: "Mornings are the difference. He used to take a long time to get going after sleeping and that has mostly gone. Long walks are still long walks though.",
    dogName: "Kaju",
    breed: "Indie",
    age: 8,
    location: "Bengaluru",
    product: "joint",
    productLabel: "Joint Balance+",
  },
  {
    text: "Two weeks and the loose stools stopped. We had been through two diet changes and a course of antibiotics before this.",
    dogName: "Coco",
    breed: "Beagle",
    age: 4,
    location: "Bengaluru",
    product: "gut",
    productLabel: "Gut Balance+",
  },
  {
    text: "Firmer stools and much less wind. She still eats grass, so that one has not changed.",
    dogName: "Nyra",
    breed: "Cocker Spaniel",
    age: 6,
    location: "Bengaluru",
    product: "gut",
    productLabel: "Gut Balance+",
  },
  {
    text: "About six weeks before I noticed the coat, so be patient with it. It is the shine more than anything, and a lot less hair on the sofa.",
    dogName: "Bruno",
    breed: "Golden Retriever",
    age: 5,
    location: "Bengaluru",
    product: "vital",
    productLabel: "Vital Balance+",
  },
  {
    text: "She comes running when she hears the sachet open. With the last supplement I was hiding it in cheese.",
    dogName: "Pixie",
    breed: "Indie",
    age: 7,
    location: "Bengaluru",
    product: "vital",
    productLabel: "Vital Balance+",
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

interface PalatabilityRow {
  label: string;
  joint: string;
  gut: string;
  vital: string;
}

const palatabilityData: PalatabilityRow[] = [
  { label: "Ate it happily", joint: "29/32", gut: "15/16", vital: "12/12" },
  {
    label: "Acceptance got harder",
    joint: "3/32",
    gut: "1/16",
    vital: "0/12",
  },
  { label: "No side effects", joint: "30/32", gut: "16/16", vital: "12/12" },
  { label: "Would carry on", joint: "29/32", gut: "13/16", vital: "9/12" },
];

// Group quotes by product for display
const productGroups: {
  color: ProductColor;
  label: string;
  quotes: OwnerQuote[];
}[] = [
  {
    color: "joint",
    label: "Joint Balance+",
    quotes: quotes.filter((q) => q.product === "joint"),
  },
  {
    color: "gut",
    label: "Gut Balance+",
    quotes: quotes.filter((q) => q.product === "gut"),
  },
  {
    color: "vital",
    label: "Vital Balance+",
    quotes: quotes.filter((q) => q.product === "vital"),
  },
];

const OwnerQuotesSection = () => {
  const prefersReducedMotion = useReducedMotion();

  const fadeIn = (delay = 0) => ({
    initial: prefersReducedMotion ? false : ({ opacity: 0, y: 20 } as const),
    whileInView: prefersReducedMotion
      ? undefined
      : ({ opacity: 1, y: 0 } as const),
    viewport: { once: true, margin: "-60px" as const },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay },
  });

  return (
    <section id="owner-quotes" className="section-padding bg-background">
      <div className="max-w-[1400px] mx-auto"><TemplateRibbon /></div>
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <motion.div {...fadeIn()} className="mb-14">
          <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground/50 block mb-4">
            From the evaluation
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-foreground">
            What owners told us.
          </h2>
        </motion.div>

        {/* Quotes by product group */}
        <div className="space-y-12">
          {productGroups.map((group, groupIdx) => (
            <motion.div key={group.color} {...fadeIn(groupIdx * 0.08)}>
              {/* Product label */}
              <div className="flex items-center gap-2.5 mb-5">
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: accentHsl[group.color] }}
                />
                <span
                  className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: accentHsl[group.color] }}
                >
                  {group.label}
                </span>
              </div>

              {/* Quote cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {group.quotes.map((q, qIdx) => (
                  <motion.figure
                    key={`${q.dogName}-${q.product}`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 24 }
                    }
                    whileInView={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 1, y: 0 }
                    }
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.5,
                      delay: prefersReducedMotion
                        ? 0
                        : groupIdx * 0.08 + qIdx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="relative flex flex-col bg-white border border-border rounded-lg p-7 card-lift"
                    style={{
                      boxShadow: "0 2px 16px rgba(0,0,0,0.04)",
                      borderLeft: `3px solid`,
                      borderLeftColor: accentHsl[q.product],
                    }}
                  >
                    <Quote
                      className="absolute top-5 right-5 w-8 h-8 opacity-[0.08]"
                      style={{ color: accentHsl[q.product] }}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />

                    <blockquote className="text-base leading-relaxed text-foreground/80 flex-1 mb-5">
                      "{q.text}"
                    </blockquote>

                    <figcaption className="pt-4 border-t border-border">
                      <div className="text-sm font-semibold text-foreground">
                        {q.dogName}, {q.breed}, {q.age}. {q.location}.
                      </div>
                    </figcaption>
                  </motion.figure>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Palatability summary */}
        <motion.div {...fadeIn(0.2)} className="mt-16">
          <h3 className="text-lg font-bold text-foreground mb-1">
            Palatability summary
          </h3>
          <p className="text-xs text-muted-foreground mb-5">
            From the BJFE-01 evaluation. Self-reported by owners.
          </p>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
                    &nbsp;
                  </th>
                  {(
                    [
                      ["Joint", "joint"],
                      ["Gut", "gut"],
                      ["Vital", "vital"],
                    ] as [string, ProductColor][]
                  ).map(([label, color]) => (
                    <th
                      key={color}
                      className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: accentHsl[color] }}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {palatabilityData.map((row, i) => (
                  <tr
                    key={row.label}
                    className={i % 2 === 0 ? "bg-background" : "bg-muted/15"}
                    style={{
                      borderTop:
                        i > 0 ? "1px solid hsl(var(--border))" : undefined,
                    }}
                  >
                    <td className="py-2.5 px-4 text-sm text-foreground/70 font-medium">
                      {row.label}
                    </td>
                    <td className="py-2.5 px-4 text-center text-sm font-semibold tabular-nums text-foreground/80">
                      {row.joint}
                    </td>
                    <td className="py-2.5 px-4 text-center text-sm font-semibold tabular-nums text-foreground/80">
                      {row.gut}
                    </td>
                    <td className="py-2.5 px-4 text-center text-sm font-semibold tabular-nums text-foreground/80">
                      {row.vital}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground/40 text-center mt-10">
          Complementary feed only. No therapeutic claims.
        </p>
      </div>
    </section>
  );
};

export default OwnerQuotesSection;

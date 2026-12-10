import { motion, useReducedMotion } from "framer-motion";
import { FileDown } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

const stats = [
  { value: "68", label: "Dogs enrolled" },
  { value: "4", label: "Veterinary clinics, Bengaluru" },
  { value: "60", label: "Completed all four weeks" },
  { value: "120", label: "Before-and-after media pairs" },
];

interface ResultCardProps {
  product: string;
  color: string;
  borderColor: string;
  enrolled: string;
  completed: string;
  results: string[];
  footnote?: string;
  index: number;
  prefersReducedMotion: boolean | null;
}

const ResultCard = ({
  product,
  color,
  borderColor,
  enrolled,
  completed,
  results,
  footnote,
  index,
  prefersReducedMotion,
}: ResultCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{
      duration: 0.5,
      ease,
      delay: prefersReducedMotion ? 0 : index * 0.12,
    }}
    className="border border-border overflow-hidden flex flex-col"
  >
    <div className={`${borderColor} h-[3px]`} />
    <div className="p-8 flex-1 flex flex-col">
      <h3 className={`text-lg font-bold ${color} mb-1`}>{product}</h3>
      <span className="text-xs text-muted-foreground mb-6">
        {enrolled} enrolled, {completed} completed
      </span>

      <ul className="space-y-3 flex-1">
        {results.map((r, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-foreground">
            <div className="w-1 h-1 bg-foreground/30 mt-2 shrink-0 rounded-full" />
            <span>{r}</span>
          </li>
        ))}
      </ul>

      {footnote && (
        <p className="text-xs text-muted-foreground/70 italic mt-6 pt-4 border-t border-border">
          {footnote}
        </p>
      )}
    </div>
  </motion.div>
);

const EvaluationSection = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="evaluation" className="section-padding" style={{ backgroundColor: "#f5f7f2" }}>
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease }}
          className="mb-12"
        >
          <span className="inline-block px-3 py-1.5 bg-foreground text-background text-xs font-semibold tracking-[0.15em] uppercase rounded-sm mb-6">
            BJFE-01 &middot; September to December 2026
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-foreground max-w-3xl">
            Field evaluation results
          </h2>
        </motion.div>

        {/* Stat row */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {stats.map((s) => (
            <div key={s.label} className="border border-border p-5">
              <span className="text-3xl md:text-4xl font-black tracking-tight text-foreground block">
                {s.value}
              </span>
              <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground leading-snug mt-1 block">
                {s.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease }}
          className="text-base text-muted-foreground leading-relaxed max-w-3xl mb-16"
        >
          Three separate four-week evaluations, one per product. Owners scored their own dogs at day 0 and again at week 4, and sent video or photographs at both. The Joint study used the Helsinki Chronic Pain Index, a validated canine pain instrument.
        </motion.p>

        {/* Product result cards */}
        <div className="grid lg:grid-cols-3 gap-6 mb-16">
          <ResultCard
            product="Joint Balance+"
            color="text-joint"
            borderColor="bg-joint"
            enrolled="35"
            completed="32"
            results={[
              "Helsinki Chronic Pain Index: 24.6 → 16.9 (change: −7.7)",
              "27 of 32 dogs improved on the pain index",
              "24 of 32 owners reported their dog moving better",
              "29 of 32 said they would carry on giving it",
              "Getting up after rest improved for 21 of 32, stairs for 19 of 32",
            ]}
            index={0}
            prefersReducedMotion={prefersReducedMotion}
          />
          <ResultCard
            product="Gut Balance+"
            color="text-gut"
            borderColor="bg-gut"
            enrolled="19"
            completed="16"
            results={[
              "Loose stool days per week: 3.5 → 1.2",
              "Stool score: 1.8 → 0.7",
              "13 of 16 owners reported better digestion",
              "11 of 16 noticed change inside two weeks",
            ]}
            footnote="The fastest of the three."
            index={1}
            prefersReducedMotion={prefersReducedMotion}
          />
          <ResultCard
            product="Vital Balance+"
            color="text-vital"
            borderColor="bg-vital"
            enrolled="14"
            completed="12"
            results={[
              "Coat rated better: 9 of 12",
              "Shedding reduced: 6 of 12",
              "Keenness to play improved: 6 of 12",
              "Ate it happily: 12 of 12",
            ]}
            footnote="The smallest group. Reported as counts only."
            index={2}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        {/* Limits */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease }}
          className="border-t border-border pt-10 mb-10"
        >
          <span className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground block mb-4">
            Limits
          </span>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
            This was a field evaluation, not a clinical trial. Sixty-eight dogs, no placebo group, no randomisation, owners knew what their dog was taking, and everything except the videos was owner-reported. Four weeks is enough to see a change in comfort and digestion, and it is short for coat. We are publishing what we found rather than only the parts that suit us.
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease }}
        >
          <a
            href="#"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand text-background text-sm font-semibold tracking-wide rounded-sm btn-press"
          >
            <FileDown className="w-4 h-4" />
            Download full report
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default EvaluationSection;

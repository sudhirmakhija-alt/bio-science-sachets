import { motion, useReducedMotion } from "framer-motion";
import { Check, X } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

interface ComparisonRow {
  attribute: string;
  biologica: string;
  typical: string;
  biologicaPositive: boolean;
  typicalPositive: boolean;
}

const rows: ComparisonRow[] = [
  {
    attribute: "Dose published per kg of dog",
    biologica: "Yes, against the canine trial range",
    typical: "Rarely",
    biologicaPositive: true,
    typicalPositive: false,
  },
  {
    attribute: "Boswellia standardisation",
    biologica: "NLT 30% AKBA, numeric on every batch COA",
    typical: "'Boswellia extract', unspecified",
    biologicaPositive: true,
    typicalPositive: false,
  },
  {
    attribute: "Anti-inflammatory pathways",
    biologica: "Four, non-overlapping",
    typical: "Usually one",
    biologicaPositive: true,
    typicalPositive: false,
  },
  {
    attribute: "Evidence at the dose used",
    biologica: "Canine RCTs at these doses",
    typical: "Ingredient-level or human data",
    biologicaPositive: true,
    typicalPositive: false,
  },
  {
    attribute: "Tested on the actual product",
    biologica: "68 dogs, four weeks, published in full",
    typical: "Rarely",
    biologicaPositive: true,
    typicalPositive: false,
  },
  {
    attribute: "What a dog will actually eat",
    biologica: "Measured and published",
    typical: "Not measured",
    biologicaPositive: true,
    typicalPositive: false,
  },
];

const ComparisonSection = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="comparison" className="section-padding" style={{ backgroundColor: "#f5f7f2" }}>
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.3, ease }}
          className="mb-10 lg:mb-14"
        >
          <span className="t-label block mb-3">
            Comparison
          </span>
          <h2 className="t-h2 text-foreground">
            What makes us different.
          </h2>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: 0.5,
            ease,
            delay: prefersReducedMotion ? 0 : 0.1,
          }}
          className="hidden md:block overflow-x-auto"
        >
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b-2 border-foreground">
                <th className="t-label py-4 pr-6 w-[30%]">
                  &nbsp;
                </th>
                <th className="t-label text-foreground py-4 pr-6 w-[35%]">
                  BioLogica Joint Balance+
                </th>
                <th className="t-label py-4 w-[35%]">
                  A typical joint supplement
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={row.attribute}
                  className={`border-b border-border ${
                    i % 2 === 0 ? "bg-transparent" : "bg-background/50"
                  }`}
                >
                  <td className="py-5 pr-6 text-sm font-semibold text-foreground align-top">
                    {row.attribute}
                  </td>
                  <td className="py-5 pr-6 align-top">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0">
                        {row.biologicaPositive ? (
                          <Check className="w-4 h-4 text-gut" strokeWidth={2.5} />
                        ) : (
                          <X className="w-4 h-4 text-muted-foreground/40" strokeWidth={2.5} />
                        )}
                      </span>
                      <span className="text-sm text-foreground leading-relaxed">
                        {row.biologica}
                      </span>
                    </div>
                  </td>
                  <td className="py-5 align-top">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0">
                        {row.typicalPositive ? (
                          <Check className="w-4 h-4 text-gut" strokeWidth={2.5} />
                        ) : (
                          <X className="w-4 h-4 text-muted-foreground/40" strokeWidth={2.5} />
                        )}
                      </span>
                      <span className="text-sm text-muted-foreground leading-relaxed">
                        {row.typical}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Phone and small tablet: one card per row */}
        <div className="md:hidden space-y-3">
          {rows.map((row) => (
            <div key={row.attribute} className="rounded-lg border border-border bg-background p-4">
              <div className="t-body font-semibold text-foreground mb-3">{row.attribute}</div>
              <div className="flex items-start gap-2 mb-2">
                <span className="mt-0.5 shrink-0">
                  {row.biologicaPositive ? (
                    <Check className="w-4 h-4 text-gut" strokeWidth={2.5} />
                  ) : (
                    <X className="w-4 h-4 text-muted-foreground/40" strokeWidth={2.5} />
                  )}
                </span>
                <span className="t-small text-foreground"><span className="font-semibold">Joint Balance+: </span>{row.biologica}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0">
                  {row.typicalPositive ? (
                    <Check className="w-4 h-4 text-gut" strokeWidth={2.5} />
                  ) : (
                    <X className="w-4 h-4 text-muted-foreground/40" strokeWidth={2.5} />
                  )}
                </span>
                <span className="t-small text-muted-foreground"><span className="font-semibold">A typical joint supplement: </span>{row.typical}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ComparisonSection;

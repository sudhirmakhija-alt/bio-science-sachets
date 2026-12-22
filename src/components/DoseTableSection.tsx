import { motion, useReducedMotion } from "framer-motion";
import DoseCalculator from "@/components/DoseCalculator";

const ease = [0.16, 1, 0.3, 1] as const;

interface DoseRow {
  active: string;
  range: string;
  dose10: string;
  dose25: string;
  inRange10: boolean;
  inRange25: boolean;
}

const rows: DoseRow[] = [
  {
    active: "Boswellia extract",
    range: "5–40 mg/kg/day",
    dose10: "26.0 mg/kg",
    dose25: "20.8 mg/kg",
    inRange10: true,
    inRange25: true,
  },
  {
    active: "AKBA (standardised fraction)",
    range: "5–10 mg/kg/day",
    dose10: "7.8 mg/kg",
    dose25: "6.2 mg/kg",
    inRange10: true,
    inRange25: true,
  },
  {
    active: "Undenatured type II collagen",
    range: "Not compared by weight",
    dose10: "60 mg",
    dose25: "120 mg",
    inRange10: false,
    inRange25: false,
  },
  {
    active: "EPA + DHA (minimum)",
    range: "Not compared",
    dose10: "170 mg total",
    dose25: "340 mg total",
    inRange10: false,
    inRange25: false,
  },
];

const DoseTableSection = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="dose-table" className="section-padding" style={{ backgroundColor: "#FBFAF8" }}>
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
            Dose transparency
          </span>
          <h2 className="t-h2 text-foreground">
            The arithmetic behind the results.
          </h2>
          <p className="t-body text-muted-foreground mt-4 max-w-2xl">
            For a 10 kg and a 25 kg dog, against the published canine therapeutic range.
          </p>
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
          className="hidden sm:block overflow-x-auto mb-12"
        >
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b-2 border-foreground">
                <th className="t-label py-4 pr-6">
                  Active
                </th>
                <th className="t-label py-4 pr-6">
                  Published canine range
                </th>
                <th className="t-label py-4 pr-6">
                  10 kg dog, 1 sachet
                </th>
                <th className="t-label py-4">
                  25 kg dog, 2 sachets
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={row.active}
                  className={`border-b border-border ${
                    i % 2 === 0 ? "bg-transparent" : "bg-secondary/50"
                  }`}
                >
                  <td className="py-4 pr-6 text-sm font-semibold text-foreground">
                    {row.active}
                  </td>
                  <td className="py-4 pr-6 font-mono text-[13px] text-muted-foreground">
                    {row.range}
                  </td>
                  <td className="py-4 pr-6">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[13px] font-medium ${
                        row.inRange10 ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {row.inRange10 && (
                        <span className="w-2 h-2 rounded-full bg-gut shrink-0" />
                      )}
                      {row.dose10}
                    </span>
                  </td>
                  <td className="py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[13px] font-medium ${
                        row.inRange25 ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {row.inRange25 && (
                        <span className="w-2 h-2 rounded-full bg-gut shrink-0" />
                      )}
                      {row.dose25}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Phone: each row as a stacked card instead of a sideways-scrolling table */}
        <div className="sm:hidden space-y-3 mb-12">
          {rows.map((row) => (
            <div key={row.active} className="rounded-lg border border-border bg-background p-4">
              <div className="t-body font-semibold text-foreground mb-2">{row.active}</div>
              <dl className="space-y-1.5 t-small">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Published canine range</dt>
                  <dd className="font-mono text-muted-foreground text-right">{row.range}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">10 kg dog, 1 sachet</dt>
                  <dd className={`inline-flex items-center gap-1.5 font-mono font-medium text-right ${row.inRange10 ? "text-foreground" : "text-muted-foreground"}`}>
                    {row.inRange10 && <span className="w-2 h-2 rounded-full bg-gut shrink-0" />}
                    {row.dose10}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">25 kg dog, 2 sachets</dt>
                  <dd className={`inline-flex items-center gap-1.5 font-mono font-medium text-right ${row.inRange25 ? "text-foreground" : "text-muted-foreground"}`}>
                    {row.inRange25 && <span className="w-2 h-2 rounded-full bg-gut shrink-0" />}
                    {row.dose25}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.3, ease }}
          className="flex items-center gap-2 mb-12"
        >
          <span className="w-2 h-2 rounded-full bg-gut shrink-0" />
          <span className="text-xs text-muted-foreground">
            Within the published canine therapeutic range
          </span>
        </motion.div>

        {/* Check it for your dog */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.3, ease }}
        >
          <DoseCalculator />
        </motion.div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.3, ease }}
          className="t-small text-muted-foreground mt-6"
        >
          Position within a range, not a percentage of a floor.
        </motion.p>
      </div>
    </section>
  );
};

export default DoseTableSection;

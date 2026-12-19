import { motion, useReducedMotion } from "framer-motion";
import DoseCalculator from "@/components/DoseCalculator";
import { JOINT_PER_SACHET } from "@/data/formulation";

const ease = [0.16, 1, 0.3, 1] as const;

interface DoseRow {
  active: string;
  range: string;
  dose10: string;
  dose25: string;
  inRange10: boolean;
  inRange25: boolean;
}

const J = JOINT_PER_SACHET;
const kg = (mg: number, w: number) => `${(mg / w).toFixed(1)} mg/kg`;
const rows: DoseRow[] = [
  {
    active: "Boswellia extract",
    range: "5–40 mg/kg/day",
    dose10: kg(J.boswelliaMg * 1, 10),
    dose25: kg(J.boswelliaMg * 2, 25),
    inRange10: true,
    inRange25: true,
  },
  {
    active: "AKBA (standardised fraction)",
    range: "5–10 mg/kg/day",
    dose10: kg(J.akbaMg * 1, 10),
    dose25: kg(J.akbaMg * 2, 25),
    inRange10: true,
    inRange25: true,
  },
  {
    active: "Undenatured type II collagen (about 5.5% undenatured)",
    range: "Not compared by weight",
    dose10: `${J.uc2MaterialMg} mg`,
    dose25: `${J.uc2MaterialMg * 2} mg`,
    inRange10: false,
    inRange25: false,
  },
  {
    active: "EPA + DHA (minimum)",
    range: "Not compared",
    dose10: `${J.epaDhaMg} mg (${kg(J.epaDhaMg, 10)})`,
    dose25: `${J.epaDhaMg * 2} mg (${kg(J.epaDhaMg * 2, 25)})`,
    inRange10: false,
    inRange25: false,
  },
];

const DoseTableSection = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="dose-table" className="section-padding" style={{ backgroundColor: "#ffffff" }}>
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease }}
          className="mb-16"
        >
          <span className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground block mb-4">
            Dose transparency
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-foreground">
            The arithmetic, in the open.
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed mt-4 max-w-2xl">
            Joint Balance+ for a 10 kg and a 25 kg dog, against the canine study ranges we compare against. Provisional formulation v8.5.
          </p>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: 0.5,
            ease,
            delay: prefersReducedMotion ? 0 : 0.1,
          }}
          className="overflow-x-auto mb-12"
        >
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b-2 border-foreground">
                <th className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground py-4 pr-6">
                  Active
                </th>
                <th className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground py-4 pr-6">
                  Study range
                </th>
                <th className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground py-4 pr-6">
                  10 kg dog, 1 sachet
                </th>
                <th className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground py-4">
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

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease }}
          className="flex items-center gap-2 mb-12"
        >
          <span className="w-2 h-2 rounded-full bg-gut shrink-0" />
          <span className="text-xs text-muted-foreground">
            Within the published canine therapeutic range
          </span>
        </motion.div>

        {/* Check it for your dog */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease }}
        >
          <DoseCalculator />
        </motion.div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease }}
          className="text-xs text-muted-foreground/70 mt-6"
        >
          Position within a range, not a percentage of a floor.
        </motion.p>
      </div>
    </section>
  );
};

export default DoseTableSection;

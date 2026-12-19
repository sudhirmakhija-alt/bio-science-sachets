import { useState } from "react";
import { motion } from "framer-motion";
import { sachetsFor, JOINT_PER_SACHET, UNDER_5KG_NOTE } from "@/data/formulation";
import { EVALUATION } from "@/data/evaluation";

// Joint Balance+ per 2 g sachet (v8.5, provisional). Ranges are the canine study ranges we compare against.
const PER_SACHET = { boswellia: JOINT_PER_SACHET.boswelliaMg, akba: JOINT_PER_SACHET.akbaMg, epaDha: JOINT_PER_SACHET.epaDhaMg, collagen2: JOINT_PER_SACHET.uc2MaterialMg };
const ACTIVES = [
  { key: "boswellia", label: "Boswellia extract", lo: 5, hi: 40, unit: "mg/kg" },
  { key: "akba", label: "AKBA (the active fraction)", lo: 5, hi: 10, unit: "mg/kg" },
] as const;

// Pulls from src/data/evaluation.ts so it updates with the real results.
const J = EVALUATION.headline;
const TIMELINE = [
  { when: "Week 1 to 2", what: "Settling in. Tear, stir through dinner, done." },
  { when: "Week 3 to 4", what: "First changes. Getting up after rest, then stairs." },
  { when: `By week ${EVALUATION.weeks}`, what: `${J.jointImproved} of ${J.jointOf} dogs improved on a validated pain index in our evaluation.` },
  { when: "Week 6 to 8", what: "Full effect for an adult dog. Seniors take a little longer. Keep going." },
];

const sachetsForJoint = (w: number) => sachetsFor("joint", w);
const fmt = (n: number) => (n === 0.5 ? "half a" : String(n));

const DoseCalculator = () => {
  const [kg, setKg] = useState(20);
  const sachets = sachetsForJoint(kg);

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="grid lg:grid-cols-[1fr_1.2fr]">
        {/* Input + meters */}
        <div className="p-7 md:p-8 border-b lg:border-b-0 lg:border-r border-border">
          <h3 className="text-2xl font-black tracking-[-0.02em] text-foreground mb-1">Check it for your dog.</h3>
          <p className="text-sm text-muted-foreground mb-7">Slide to your dog's weight. We do the sums.</p>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-6xl font-black tracking-[-0.04em] text-foreground tabular-nums" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>{kg}</span>
            <span className="text-lg font-bold text-muted-foreground">kg</span>
          </div>
          <input type="range" min={1} max={60} value={kg} onChange={(e) => setKg(+e.target.value)} className="dosing-range w-full" aria-label="Dog weight in kilograms" />
          <div className="flex justify-between text-[10px] text-muted-foreground/70 mt-1 mb-7">
            <span>Toy</span><span>Small</span><span>Medium</span><span>Large</span><span>Giant</span>
          </div>

          <p className="text-base text-foreground mb-6">
            <b>{fmt(sachets)} sachet{sachets === 1 || sachets === 0.5 ? "" : "s"}</b> a day, with food. Here is where that lands against what the dog studies used:
          </p>

          <div className="space-y-5">
            {ACTIVES.map((a) => {
              const perKg = (PER_SACHET[a.key] * sachets) / kg;
              const pct = Math.min(100, Math.max(0, ((perKg - a.lo) / (a.hi - a.lo)) * 100));
              const inRange = perKg >= a.lo && perKg <= a.hi;
              return (
                <div key={a.key}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-foreground">{a.label}</span>
                    <span className={`font-mono font-medium ${inRange ? "text-gut" : "text-vital"}`}>{perKg.toFixed(1)} {a.unit}</span>
                  </div>
                  <div className="relative h-2 rounded-full bg-border">
                    <motion.div
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-background shadow"
                      style={{ background: inRange ? "hsl(var(--gut))" : "hsl(var(--vital))" }}
                      animate={{ left: `${pct}%` }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground/70 mt-1">
                    <span className="font-mono">{a.lo} {a.unit}</span><span>studied range</span><span className="font-mono">{a.hi} {a.unit}</span>
                  </div>
                </div>
              );
            })}
            <div className="flex justify-between text-xs pt-1">
              <span className="font-semibold text-foreground">EPA + DHA (minimum)</span>
              <span className="tabular-nums font-bold text-foreground">{PER_SACHET.epaDha * sachets} mg a day · {((PER_SACHET.epaDha * sachets) / kg).toFixed(1)} mg/kg</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-foreground">Undenatured type II collagen</span>
              <span className="tabular-nums font-bold text-foreground">{PER_SACHET.collagen2 * sachets} mg a day</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">Undenatured type II collagen is a small, fixed amount in every sachet. It is not dosed by body weight, so we show the amount only. We show omega-3 as the amount in the sachet and do not compare it to a studied range.</p>
            {kg < 5 && <p className="text-[11px] font-semibold text-vital">{UNDER_5KG_NOTE}</p>}
          </div>
        </div>

        {/* Timeline */}
        <div className="p-7 md:p-8 flex flex-col" style={{ backgroundColor: "#f5f7f2" }}>
          <div className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground mb-5">What to expect, week by week</div>
          <ol className="relative border-l border-border ml-2 flex-1 flex flex-col justify-around gap-6 py-2">
            {TIMELINE.map((t, i) => (
              <motion.li key={t.when} initial={false} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="pl-6 relative">
                <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-joint" />
                <div className="text-base font-black tracking-[-0.01em] text-foreground">{t.when}</div>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1.5 max-w-[46ch]">{t.what}</p>
              </motion.li>
            ))}
          </ol>
          <p className="text-[11px] text-muted-foreground/80 leading-relaxed mt-8 pt-5 border-t border-border">From our {EVALUATION.totals.enrolled}-dog field evaluation ({EVALUATION.code}). Every dog is different. If yours is not moving better by week 8, talk to your vet.</p>
        </div>
      </div>
    </div>
  );
};

export default DoseCalculator;

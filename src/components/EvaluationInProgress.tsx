import { EVALUATION } from "@/data/evaluation";
import WaitlistCapture from "@/components/WaitlistCapture";

// Shown in place of results while BJFE-01 has not reported. No numbers, quotes or photos until real ones exist.
const EvaluationInProgress = () => (
  <section id="evaluation" className="section-padding" style={{ backgroundColor: "#f5f7f2" }}>
    <div className="max-w-[900px] mx-auto">
      <span className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground block mb-4">
        {EVALUATION.code} · Field evaluation
      </span>
      <h1 className="text-4xl md:text-6xl font-black tracking-[-0.03em] leading-[1.02] text-foreground mb-6">
        We haven't got results yet. Here is how we will get them.
      </h1>
      <p className="text-lg text-muted-foreground leading-relaxed mb-8">{EVALUATION.summary}</p>
      <dl className="grid sm:grid-cols-3 gap-px bg-border border border-border mb-10">
        {[
          ["Status", "Not started"],
          ["Target start", EVALUATION.targetStart],
          ["Format", "Vets give it to their own patients and record outcomes"],
        ].map(([k, v]) => (
          <div key={k} className="bg-background p-5">
            <dt className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground mb-1.5">{k}</dt>
            <dd className="text-base font-semibold text-foreground">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="space-y-3 text-sm text-foreground mb-12 list-disc pl-5">
        <li>We will publish the protocol before the first dog is enrolled.</li>
        <li>We will publish the results in full, including dogs that did not improve.</li>
        <li>Until then, nothing on this site is a claim about how well BioLogica works.</li>
      </ul>
      <WaitlistCapture source="results" heading="Follow the evaluation" blurb="One email when the protocol is published, one when results are in. Nothing else." />
    </div>
  </section>
);

export default EvaluationInProgress;

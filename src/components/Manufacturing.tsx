import { CERTIFICATIONS, CERTIFICATION_STATEMENT, MANUFACTURER } from "@/data/certifications";

const Manufacturing = () => (
  <section id="manufacturing" className="section-padding bg-background">
    <div className="max-w-[1100px] mx-auto">
      <span className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground block mb-4">Who makes it</span>
      <h2 className="text-3xl md:text-5xl font-black tracking-[-0.03em] leading-[1.05] text-foreground mb-5">Made by {MANUFACTURER}.</h2>
      <p className="text-base text-muted-foreground leading-relaxed max-w-[780px] mb-10">{CERTIFICATION_STATEMENT}</p>
      <div className="grid md:grid-cols-3 gap-px bg-border border border-border">
        {CERTIFICATIONS.map((c) => (
          <div key={c.id} className="bg-background p-6">
            <div className="text-lg font-black tracking-[-0.02em] text-foreground">{c.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{c.issuer}</div>
            {c.number && <div className="text-xs font-mono text-foreground/80 mt-3">Certificate {c.number}</div>}
            {c.validTo && <div className="text-xs text-muted-foreground mt-1">Valid to {new Date(c.validTo).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</div>}
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">{c.note}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-4">These certify the manufacturer's facility and systems. They are not an endorsement of BioLogica's formulas.</p>
    </div>
  </section>
);

export default Manufacturing;

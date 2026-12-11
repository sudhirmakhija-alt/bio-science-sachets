import { ENDORSEMENT as E, ENDORSEMENT_IS_TEMPLATE } from "@/data/endorsement";

const VetEndorsement = () => (
  <section id="vet-endorsement" className="section-padding bg-background">
    <div className="max-w-[900px] mx-auto">
      {ENDORSEMENT_IS_TEMPLATE && (
        <div className="inline-block mb-4 px-3 py-1 border border-dashed border-vital text-vital text-[10px] font-bold tracking-[0.2em] uppercase">
          Template · placeholder · fill src/data/endorsement.ts from the signed letter
        </div>
      )}
      <span className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground block mb-4">{E.claim}</span>
      <blockquote className="text-2xl md:text-4xl font-black tracking-[-0.02em] leading-[1.1] text-foreground">“{E.quote}”</blockquote>
      <p className="mt-5 text-sm text-muted-foreground"><b className="text-foreground">{E.vetName}</b> · {E.credentials}</p>
    </div>
  </section>
);

export default VetEndorsement;

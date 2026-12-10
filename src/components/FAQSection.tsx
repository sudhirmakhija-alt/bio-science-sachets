import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Can I use BioLogica with my dog's current food?",
    a: "Yes. Tear a sachet and stir it through a normal meal, whether that is kibble, home-cooked food or a mix. BioLogica is a supplement. It does not replace a complete and balanced diet.",
  },
  {
    q: "Are these suitable for puppies?",
    a: "Please ask your vet first. Puppies, pregnant or nursing dogs, and dogs on medication or with a medical condition need tailored advice. The doses on this site are for adult dogs unless your vet says otherwise.",
  },
  {
    q: "How many sachets does my dog need?",
    a: "It depends on weight. Joint Balance+: 1 sachet up to 10 kg, 2 up to 25 kg, 3 up to 40 kg, 4 above that. Gut Balance+ and Vital Balance+: 1, 2 and 3 for the same bands, with a maximum of 3 sachets a day. For dogs over 40 kg on Gut or Vital, ask your vet.",
  },
  {
    q: "How long before I will see a difference?",
    a: "We do not know yet, and we would rather say so. Our field evaluation with veterinarians has not started. Supplements generally need several weeks of daily use, and not every dog responds. If you do not see a change after about eight weeks, talk to your vet.",
  },
  {
    q: "Who makes BioLogica?",
    a: "LivLong Nutraceuticals Limited makes it in an ISO 22000:2018-certified facility (Bureau Veritas, UKAS-accredited, certificate IND.24.10579/FM/U) and has been assessed against Codex good manufacturing practice (attestation IND.26.1013/BA-GMP). It is also halal certified. Those certify the manufacturer's facility and systems, not our formulas.",
  },
  {
    q: "Is BioLogica regulated?",
    a: "We are still confirming the regulatory position for dog supplements in India and will state it here when it is settled. Until then, treat BioLogica as a supplement that complements, and does not replace, veterinary care.",
  },
  {
    q: "What does the evaluation involve?",
    a: "BJFE-01 is a small field evaluation in which veterinarians give BioLogica to their own patients and record how the dogs get on. It is not a clinical trial and has no placebo group. We will publish the protocol before it starts and the results in full afterwards.",
  },
  {
    q: "What is UC-II and how does it help joints?",
    a: "UC-II is undenatured type II collagen. It works through a different mechanism from standard joint ingredients, which is why only a small amount is used. Joint Balance+ has about 3.3 mg of undenatured collagen per sachet, from 60 mg of the UC-II material.",
  },
  {
    q: "Can I give my dog more than one BioLogica product?",
    a: "The three products cover different areas: joints, digestion and everyday vitality. Ask your vet before combining them, especially for small dogs or dogs with a medical condition.",
  },
  {
    q: "Are there allergens?",
    a: "Gut Balance+ contains milk. Joint Balance+ contains fish and chicken-derived collagen. Vital Balance+ contains chicken and egg. If your dog is allergic to any of these, do not use that product.",
  },
  {
    q: "Where can I buy BioLogica?",
    a: "We are not selling yet. Sign up to follow the evaluation and we will tell you when we are.",
  },
];

const FAQSection = () => {
  return (
    <section id="faq" className="section-padding backdrop-blur-sm" style={{ backgroundColor: '#f5f7f2' }}>
      <div className="max-w-[900px] mx-auto">
        <motion.div
          initial={{ opacity: 0, transform: "translateY(16px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0px)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground/50 block mb-4">
            Reassurance
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-foreground">
            Frequently asked questions
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, transform: "translateY(12px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0px)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <Accordion type="single" collapsible className="space-y-0">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="border-b border-border group/faq rounded-sm transition-colors duration-150 hover:bg-gut/[0.04]"
              >
                <AccordionTrigger className="py-6 px-3 text-sm md:text-base font-semibold text-foreground text-left hover:no-underline group-hover/faq:text-gut transition-colors duration-150">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-6 px-3">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;

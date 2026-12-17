import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Can I use BioLogica toppers with my dog's current food?",
    a: "Yes. BioLogica toppers are designed to mix easily with common feeding patterns in India, including kibble, home-cooked diets or a combination of both. They do not replace a complete and balanced diet but provide additional functional support on top of regular food.",
  },
  {
    q: "Are these suitable for puppies or only adult dogs?",
    a: "Most formulations are suitable for adult dogs. Use in puppies, pregnant or lactating dogs, or dogs with medical conditions should always be discussed with your veterinarian first, as growth and special conditions require tailored nutrient intakes.",
  },
  {
    q: "How long should I use a topper before expecting results?",
    a: "Digestive support products often show stool and comfort changes within 1 to 3 weeks. Joint and mobility support can take several weeks of consistent use. We recommend using the product daily for at least 6 to 8 weeks, alongside appropriate diet and exercise, before evaluating long-term impact.",
  },
  {
    q: "Are BioLogica products regulated or tested?",
    a: "Our formulations are developed with reference to AAFCO and FEDIAF guidelines and manufactured in WHO-GMP+ and FAMI-QS compliant facilities with documented quality systems. We follow labelling and safety practices aligned with global pet nutrition norms and continuously review emerging research in pet nutraceuticals.",
  },
  {
    q: "Where can I buy BioLogica?",
    a: "You can buy directly from this website, or find us at select veterinary clinics in Bengaluru.",
  },
  {
    q: "What is a dog food topper?",
    a: "A topper is a nutrient-dense addition mixed into your dog's regular food. It fills nutritional gaps without replacing their main meal — think of it as a daily vitamin in real-food form.",
  },
  {
    q: "Why did you remove Green-Lipped Mussel from Joint Balance+?",
    a: "Green-Lipped Mussel (GLM) is a good ingredient, but a 2 g sachet cannot carry enough of it to matter. Boswellia standardised to 30% AKBA covers two inflammatory pathways GLM does not reach, at a dose that fits in a sachet. We paired it with undenatured type II collagen, which is used in small daily amounts, and kept the marine omega-3. We would rather use ingredients that work at the amount a sachet can hold than one that cannot.",
  },
  {
    q: "What is undenatured type II collagen and how does it help joints?",
    a: "Undenatured type II collagen comes from chicken sternum cartilage. It is processed gently so the collagen keeps its natural structure. Unlike regular collagen, it is not used as a building block. It is given in small amounts and is thought to work through the immune tissue of the gut, helping to maintain healthy joint cartilage. Each Joint Balance+ sachet has 60 mg, alongside Boswellia and marine omega-3.",
  },
  {
    q: "Can I give my dog multiple BioLogica products at the same time?",
    a: "Yes. The three products target different systems — joints and coat, immunity and energy, and gut health — and are designed to complement each other. Many dog parents use all three in rotation.",
  },
  {
    q: "Is Gut Balance+ safe for dogs with sensitive stomachs?",
    a: "Yes — it's 100% vegetarian and specifically formulated for dogs with nausea, loose stools, or gut lining issues. The ingredients soothe rather than stress the digestive system.",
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

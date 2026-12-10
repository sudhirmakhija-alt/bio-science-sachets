import { motion, useReducedMotion } from "framer-motion";

const ease = [0.16, 1, 0.3, 1] as const;

const problems = [
  {
    number: "01",
    title: "Boswellia without standardisation",
    body: "Products claiming ‘Boswellia extract’ average 7.4 mg/g AKBA. Standardised products average 98.2 mg/g. Thirteen times more of the fraction that actually works. Labels that look identical.",
  },
  {
    number: "02",
    title: "Doses that don’t scale",
    body: "One capsule for dogs under 20 kg, two for dogs over. A 10 kg dog gets the trial dose. A 19 kg dog on the same capsule gets half. Nobody shows you the arithmetic.",
  },
  {
    number: "03",
    title: "Bottles that oxidise",
    body: "Omega-3 oils degrade every time the bottle opens. A pump dispenser delivers less potency with every use. By week three, what’s left is not what the label says.",
  },
];

const ProblemSection = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="the-problem" className="section-padding" style={{ backgroundColor: "#ffffff" }}>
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
            The problem
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-foreground max-w-3xl">
            Most dog supplements contain the right ingredients at the wrong dose.
          </h2>
        </motion.div>

        {/* Problem cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {problems.map((p, i) => (
            <motion.div
              key={p.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                ease,
                delay: prefersReducedMotion ? 0 : i * 0.1,
              }}
              className="border border-border p-8 flex flex-col"
            >
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground/40 block mb-4">
                {p.number}
              </span>
              <h3 className="text-lg font-bold text-foreground mb-3">
                {p.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {p.body}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom line */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease }}
          className="border-t border-border pt-10"
        >
          <p className="text-base text-foreground leading-relaxed max-w-3xl">
            We publish milligrams per kilogram of dog, against the doses used in published canine trials. Then we tested it on real dogs in real homes and published that too.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ProblemSection;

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
    <section id="the-problem" className="section-padding" style={{ backgroundColor: "#FBFAF8" }}>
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
            The problem
          </span>
          <h2 className="t-h2 text-foreground max-w-3xl">
            Most dog supplements contain the right ingredients at the wrong dose.
          </h2>
        </motion.div>

        {/* Problem cards */}
        <div className="grid md:grid-cols-3 gap-4 lg:gap-6 mb-14">
          {problems.map((p, i) => (
            <motion.div
              key={p.number}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                ease,
                delay: prefersReducedMotion ? 0 : i * 0.1,
              }}
              className="border border-border rounded-lg bg-background p-6 lg:p-8 flex flex-col"
            >
              <span className="t-label block mb-3">
                {p.number}
              </span>
              <h3 className="t-h3 text-foreground mb-3">
                {p.title}
              </h3>
              <p className="t-body text-muted-foreground">
                {p.body}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom line */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.3, ease }}
          className="border-t border-border pt-10"
        >
          <p className="t-body text-foreground max-w-3xl">
            We publish milligrams per kilogram of dog, against the doses used in published canine trials. Then we tested it on real dogs in real homes and published that too.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ProblemSection;

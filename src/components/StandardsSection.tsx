import { motion } from "framer-motion";

// AAFCO and FEDIAF publish nutrient standards; they do not certify. WHO-GMP+ and FAMI-QS are audited certifications.
// Keep that distinction in the copy: "formulated to" the first two, "certified" for the last two.
const PILLARS = [
  { title: "Evidence-based", text: "Ingredients chosen from canine trials, not human supplement trends." },
  { title: "Science-backed", text: "Each active is used at the dose the studies used. Not less." },
  { title: "Precise-dosed", text: "Whole sachets by body weight. No scoops, no guessing." },
  { title: "Vet-approved", text: "Formulated and reviewed with veterinarians before it reached a dog." },
];

const STANDARDS = [
  {
    abbr: "AAFCO",
    name: "Association of American Feed Control Officials",
    what: "Sets the nutrient profiles every complete dog food in the United States must meet: minimums for adequacy, maximums for safety.",
    means: "Every vitamin and mineral in a sachet is dosed inside AAFCO's safe range for dogs.",
    color: "text-joint",
  },
  {
    abbr: "FEDIAF",
    name: "European Pet Food Industry Federation",
    what: "Publishes Europe's nutritional guidelines for dogs, built on the same science and reviewed by an independent scientific advisory board.",
    means: "The same sachet also sits inside Europe's limits. Two frameworks, one formulation.",
    color: "text-gut",
  },
];

const reveal = { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const StandardsSection = () => (
  <section id="standards" className="section-padding bg-brand text-background">
    <div className="max-w-[1400px] mx-auto">
      <motion.div {...reveal} className="mb-12 max-w-[1100px]">
        <span className="text-background/50 block mb-4 t-label-dark">How we formulate</span>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.03em] leading-[1.05]">
          Every ingredient has a role. Dosed to genuinely make a difference to your dog.
        </h2>
        <p className="mt-5 text-background/65 max-w-[900px] t-body">
          Nothing goes into a sachet because it sounds good on a label. It goes in because a canine study showed it works, at the amount that study used, and because a 2g sachet can actually carry that amount.
        </p>
      </motion.div>

      {/* Four pillars */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-background/15 rounded-lg overflow-hidden mb-14">
        {PILLARS.map((p, i) => (
          <motion.div key={p.title} {...reveal} transition={{ delay: i * 0.06 }} className="bg-brand p-6">
            <div className="mb-1.5">{p.title}</div>
            <p className="text-background/60 t-body">{p.text}</p>
          </motion.div>
        ))}
      </div>

      {/* Proof line */}
      <motion.p {...reveal} className="text-lg md:text-xl font-semibold leading-snug mb-14">
        We left Green-Lipped Mussel out of Joint Balance+: a 2g sachet cannot carry a therapeutic dose of it.{" "}
        <span className="text-background/60 font-normal">An ingredient that cannot do its job is decoration. Boswellia and undenatured type II collagen do that job instead.</span>
      </motion.p>

      {/* Two standards */}
      <motion.div {...reveal} className="mb-6">
        <span className="text-background/50 block t-label-dark">The two standards we formulate to</span>
      </motion.div>
      <div className="grid md:grid-cols-2 gap-6">
        {STANDARDS.map((s, i) => (
          <motion.div key={s.abbr} {...reveal} transition={{ delay: i * 0.08 }} className="border border-background/15 rounded-lg p-7 md:p-8">
            <div className={`${s.color}`}>{s.abbr}</div>
            <div className="text-background/50 mt-1.5 mb-5 t-label-dark">{s.name}</div>
            <p className="text-background/65 mb-5 t-body">{s.what}</p>
            <div className="border-t border-background/15 pt-4">
              <div className="text-background/50 mb-1.5 t-label-dark">What it means for your dog</div>
              <p className="font-semibold t-body">{s.means}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div {...reveal} className="mt-10">
        <p className="text-xl md:text-2xl font-black leading-tight">
          Formulated to both. <span className="text-background/60 font-semibold">Manufactured in WHO-GMP+ and FAMI-QS certified facilities.</span>
        </p>
        <p className="mt-3 text-background/60 t-body">
          Most supplements sold in India reference neither. We publish which standards we follow so your vet can check.
        </p>
      </motion.div>
    </div>
  </section>
);

export default StandardsSection;

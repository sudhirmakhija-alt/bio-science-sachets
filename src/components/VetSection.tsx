import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  FileText,
  FlaskConical,
  Table2,
  ShieldCheck,
  Send,
} from "lucide-react";

type ProductColor = "joint" | "vital" | "gut";

interface Ingredient {
  name: string;
  amount: string;
}

interface FormulationProduct {
  name: string;
  system: string;
  color: ProductColor;
  ingredients: Ingredient[];
}

const formulations: FormulationProduct[] = [
  {
    name: "Joint Balance+",
    system: "JOINT",
    color: "joint",
    ingredients: [
      { name: "Sardine/anchovy hydrolysate", amount: "298 mg" },
      { name: "Fish oil powder (170 mg EPA+DHA)", amount: "1,000 mg" },
      { name: "Marine collagen peptide", amount: "300 mg" },
      { name: "Boswellia Serrata NLT 30% AKBA", amount: "260 mg" },
      { name: "Undenatured Type II Collagen", amount: "60 mg" },
      { name: "Astaxanthin (10% extract)", amount: "10 mg" },
    ],
  },
  {
    name: "Gut Balance+",
    system: "GUT",
    color: "gut",
    ingredients: [
      { name: "L-Glutamine", amount: "408 mg" },
      { name: "Whey protein", amount: "360 mg" },
      { name: "Inulin", amount: "260 mg" },
      { name: "Postbiotic yeast", amount: "260 mg" },
      { name: "Nutritional yeast", amount: "220 mg" },
      { name: "Psyllium husk", amount: "200 mg" },
      { name: "Sunflower lecithin", amount: "160 mg" },
      { name: "Ginger extract", amount: "20 mg" },
      { name: "Zinc bisglycinate", amount: "5 mg" },
    ],
  },
  {
    name: "Vital Balance+",
    system: "VITAL",
    color: "vital",
    ingredients: [
      { name: "Chicken liver dehydrated", amount: "1,370 mg" },
      { name: "Turmeric BCM-95", amount: "220 mg" },
      { name: "Pumpkin seed", amount: "110 mg" },
      { name: "Taurine", amount: "100 mg" },
      { name: "Egg yolk", amount: "50 mg" },
      { name: "Nutritional yeast", amount: "50 mg" },
      { name: "CoQ10", amount: "15 mg" },
      { name: "Black pepper oleoresin", amount: "5 mg" },
      { name: "Zinc bisglycinate", amount: "4 mg" },
    ],
  },
];

const accentHsl: Record<ProductColor, string> = {
  joint: "hsl(var(--joint))",
  vital: "hsl(var(--vital))",
  gut: "hsl(var(--gut))",
};

const accentHex: Record<ProductColor, string> = {
  joint: "#A8D8F0",
  vital: "#F0A8B8",
  gut: "#A0E0B0",
};

const VetSection = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeFormulation, setActiveFormulation] =
    useState<ProductColor>("joint");
  const [formData, setFormData] = useState({
    name: "",
    clinic: "",
    email: "",
    message: "",
  });

  const currentFormulation = formulations.find(
    (f) => f.color === activeFormulation
  )!;

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fadeIn = (delay = 0) => ({
    initial: prefersReducedMotion ? false : ({ opacity: 0, y: 20 } as const),
    whileInView: prefersReducedMotion
      ? undefined
      : ({ opacity: 1, y: 0 } as const),
    viewport: { once: true, margin: "-60px" as const },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay },
  });

  return (
    <section
      id="for-vets"
      className="relative overflow-hidden"
      style={{ background: "hsl(var(--brand))", color: "#e8eef4" }}
    >
      <div className="max-w-[1400px] mx-auto px-5 py-16 md:px-12 md:py-24 lg:px-24">
        {/* Header */}
        <motion.div {...fadeIn()} className="mb-16 max-w-2xl">
          <span className="text-[11px] font-medium tracking-[0.25em] uppercase block mb-4 text-white/30">
            Clinical
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            For veterinary professionals.
          </h2>
          <p className="text-sm leading-relaxed text-white/50">
            The consumer page is not this page. This is the clinical detail.
          </p>
        </motion.div>

        {/* Content blocks — 2-column grid */}
        <div className="grid lg:grid-cols-2 gap-x-16 gap-y-12">
          {/* Left column */}
          <div className="space-y-10">
            {/* 1. Dose table */}
            <motion.div {...fadeIn(0.05)}>
              <div className="flex items-start gap-3 mb-3">
                <Table2 className="w-5 h-5 text-white/30 mt-0.5 flex-shrink-0" />
                <h3 className="text-lg font-bold">Dose table</h3>
              </div>
              <p className="text-sm text-white/50 leading-relaxed ml-8 mb-3">
                Every active published as mg per sachet and mg per kilogram of
                body weight, against the therapeutic range used in canine
                studies.
              </p>
              <a
                href="#dosing"
                className="ml-8 inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white transition-colors"
              >
                View dose table
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </motion.div>

            {/* 2. Evaluation report */}
            <motion.div {...fadeIn(0.1)}>
              <div className="flex items-start gap-3 mb-3">
                <FileText className="w-5 h-5 text-white/30 mt-0.5 flex-shrink-0" />
                <h3 className="text-lg font-bold">Evaluation report</h3>
              </div>
              <p className="text-sm text-white/50 leading-relaxed ml-8 mb-3">
                BJFE-01. 68 dogs, four weeks, three products. Full report,
                ungated.
              </p>
              <a
                href="#"
                className="ml-8 inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white transition-colors"
              >
                Download report (PDF)
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </motion.div>

            {/* 3. Formulations */}
            <motion.div {...fadeIn(0.15)}>
              <div className="flex items-start gap-3 mb-4">
                <FlaskConical className="w-5 h-5 text-white/30 mt-0.5 flex-shrink-0" />
                <h3 className="text-lg font-bold">Formulations</h3>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 ml-8 mb-4">
                {formulations.map((f) => {
                  const active = activeFormulation === f.color;
                  return (
                    <button
                      key={f.color}
                      onClick={() => setActiveFormulation(f.color)}
                      className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wide transition-all duration-200 border"
                      style={{
                        background: active
                          ? accentHex[f.color]
                          : "transparent",
                        color: active ? "#0e1114" : "rgba(232,238,244,0.5)",
                        borderColor: active
                          ? "transparent"
                          : "rgba(255,255,255,0.12)",
                      }}
                    >
                      {f.system}
                    </button>
                  );
                })}
              </div>

              {/* Ingredient table */}
              <div
                className="ml-8 rounded-lg overflow-hidden border"
                style={{
                  borderColor: "rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <div
                  className="px-4 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] uppercase"
                  style={{ color: accentHex[activeFormulation] }}
                >
                  {currentFormulation.name} · per sachet
                </div>
                {currentFormulation.ingredients.map((ing, i) => (
                  <div
                    key={ing.name}
                    className="flex justify-between items-center px-4 py-2 text-sm"
                    style={{
                      borderTop: "1px solid rgba(255,255,255,0.06)",
                      background:
                        i % 2 === 0
                          ? "transparent"
                          : "rgba(255,255,255,0.02)",
                    }}
                  >
                    <span className="text-white/70">{ing.name}</span>
                    <span className="font-mono text-[13px] font-medium text-white/90">
                      {ing.amount}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right column */}
          <div className="space-y-10">
            {/* 4. COA policy */}
            <motion.div {...fadeIn(0.1)}>
              <div className="flex items-start gap-3 mb-3">
                <ShieldCheck className="w-5 h-5 text-white/30 mt-0.5 flex-shrink-0" />
                <h3 className="text-lg font-bold">COA policy</h3>
              </div>
              <p className="text-sm text-white/50 leading-relaxed ml-8">
                AKBA declared as a numeric percentage every batch. Heavy metals
                as individual numeric values. "Complies" without a number is
                rejected.
              </p>
            </motion.div>

            {/* 5. Trade enquiry */}
            <motion.div {...fadeIn(0.15)}>
              <div className="flex items-start gap-3 mb-4">
                <Send className="w-5 h-5 text-white/30 mt-0.5 flex-shrink-0" />
                <h3 className="text-lg font-bold">Trade enquiry</h3>
              </div>
              <div className="ml-8 space-y-3">
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm text-white/90 placeholder:text-white/25 outline-none focus:border-white/20 transition-colors"
                />
                <input
                  type="text"
                  name="clinic"
                  placeholder="Clinic name"
                  value={formData.clinic}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm text-white/90 placeholder:text-white/25 outline-none focus:border-white/20 transition-colors"
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm text-white/90 placeholder:text-white/25 outline-none focus:border-white/20 transition-colors"
                />
                <textarea
                  name="message"
                  placeholder="Message (optional)"
                  rows={3}
                  value={formData.message}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm text-white/90 placeholder:text-white/25 outline-none focus:border-white/20 transition-colors resize-none"
                />
                <button className="btn-press flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-white/10 border border-white/[0.12] text-sm font-semibold text-white hover:bg-white/[0.14] transition-colors">
                  Submit enquiry
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Disclaimer */}
        <motion.div
          {...fadeIn(0.2)}
          className="mt-16 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <p className="text-xs text-white/25 max-w-2xl leading-relaxed">
            BioLogica does not claim veterinary endorsement. The evaluation may
            not be used to imply it.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default VetSection;

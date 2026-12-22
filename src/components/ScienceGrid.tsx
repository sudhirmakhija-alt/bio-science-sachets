import { motion } from "framer-motion";
import { ShieldCheck, Award } from "lucide-react";

const tags = [
  "Formulated to AAFCO standards",
  "Formulated to FEDIAF standards",
  "WHO-GMP+ facilities",
  "FAMI-QS certified manufacturing",
];

const ScienceGrid = () => {
  return (
    <section id="science" className="section-padding" style={{ backgroundColor: '#f5f7f2' }}>
      <div className="max-w-[1280px] mx-auto">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-10 lg:mb-14"
        >
          <span className="t-label block mb-3">
            Standards
          </span>
          <h2 className="t-h2 text-foreground">
            Evidence-based and safety-first
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-16">
          {/* Left — paragraphs */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <p className="t-body text-muted-foreground">
              Our formulations are developed with reference to AAFCO and FEDIAF nutritional guidelines for dogs, which define practical minimum and some maximum nutrient levels for safety and adequacy.
            </p>
            <p className="t-body text-muted-foreground">
              We work with WHO-GMP+ and FAMI-QS compliant facilities that specialise in animal nutrition, with documented processes for ingredient sourcing, batch traceability and quality control.
            </p>
            <p className="t-body text-muted-foreground">
              Every BioLogica product is intended to complement, not replace, a balanced diet and appropriate veterinary care. We recommend discussing any new supplement with your veterinarian, especially for dogs with existing medical conditions.
            </p>
          </motion.div>

          {/* Right — certification cards + tags */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex flex-col gap-4"
          >
            {/* Certification cards */}
            <div className="border border-foreground/20 rounded-lg overflow-hidden flex">
              <div className="w-[3px] bg-gut shrink-0" />
              <div className="p-5 flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-gut shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-foreground">WHO-GMP+ Certified Manufacturing</h4>
                  <p className="t-small text-muted-foreground mt-1">Verified by UK Certification - Cert #UQ-2023041215</p>
                </div>
              </div>
            </div>

            <div className="border border-foreground/20 rounded-lg overflow-hidden flex">
              <div className="w-[3px] bg-gut shrink-0" />
              <div className="p-5 flex items-start gap-4">
                <Award className="w-6 h-6 text-gut shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-foreground">FAMI-QS Compliant Facility</h4>
                  <p className="t-small text-muted-foreground mt-1">FAMI-QS Code v5.1  - Cert #UQ-2023041217</p>
                </div>
              </div>
            </div>

            {/* Supporting tag pills */}
            <div className="flex flex-wrap gap-3 mt-4">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-2 border border-border text-[13px] font-medium text-foreground rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ScienceGrid;

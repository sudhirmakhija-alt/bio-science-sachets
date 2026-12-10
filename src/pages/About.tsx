import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import catSmile from "@/assets/cat_smile.png";

// Copy rules: no em-dashes, no emoji, state the fact and offer the papers. Cat is a female brindle boxer.
const reveal = { initial: false as const, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const CHECKS = [
  { n: "01", h: "Every raw material arrives with a numbered certificate of analysis.", b: "With the actual assay value on it. Never a vague word like \"complies\". If the number is not on the certificate, the material does not go in." },
  { n: "02", h: "Every dose is matched to a published canine trial.", b: "If a dog study did not use it at that amount, it is not in the sachet at that amount. If you would like the papers themselves, ask and they are yours." },
  { n: "03", h: "Every ingredient is specified to the assay method, not just the name.", b: "Boswellia is not \"Boswellia\". It is Boswellia serrata extract, not less than 30 percent AKBA by HPLC, heavy metals as individual numbers, moisture under 5 percent. Every line has a spec like that." },
  { n: "04", h: "Every batch is weighed and sealed to a written standard.", b: "2.00 g per sachet, plus or minus 2 percent, checked every 200 sachets. Nitrogen flushed. Foil laminate with a written oxygen limit. No substitutions without sign-off." },
  { n: "05", h: "Every full run is preceded by a test run.", b: "500 sachets minimum, certificate reviewed and approved before the production batch is made." },
  { n: "06", h: "If a batch fails a check, it does not ship.", b: "There is no second opinion on this. A failed certificate is a failed batch." },
];

const About = () => {
  useScrollReveal();
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <>
      <Navbar />
      <main className="pt-16">

        {/* Origin */}
        <section className="section-padding bg-background">
          <div className="max-w-[1400px] mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <motion.div {...reveal} className="relative max-w-[520px]">
              <img
                src={catSmile}
                alt="Cat, the dog who inspired BioLogica Pets"
                className="w-full"
                style={{ filter: "grayscale(100%) contrast(1.1)" }}
              />
              <div className="absolute bottom-6 left-6 bg-background/90 backdrop-blur-sm px-4 py-2">
                <span className="text-xs tracking-[0.2em] uppercase text-muted-foreground font-medium">WOOF WOOF! MY NAME IS CAT</span>
              </div>
            </motion.div>

            <motion.div {...reveal} transition={{ delay: 0.1 }}>
              <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground/50 block mb-6">The Origin</span>
              <h1 className="text-4xl md:text-6xl font-black tracking-[-0.03em] text-foreground mb-8 leading-[1.02]">
                It all started with<br />a dog named Cat.
              </h1>
              <div className="space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed">
                <p>
                  What started as a treat brand in 2021 pivoted to clinical discipline when our founder's dog, ironically named Cat, needed consistent, vet-grade nutrition that no Indian product on the market could deliver.
                </p>
                <p>
                  Opened bottles oxidised within weeks. Pump dispensers delivered inconsistent doses. "Natural" labels covered up industrial shortcuts. Efficacy was masked by labels with zero transparency, and dosing was nowhere close to precise.
                </p>
                <p>
                  BioLogica Pets was built from a single premise: if pharmaceutical-grade human supplements come in individually sealed doses, why don't veterinary ones? India's first sachet-based canine nutrition system was born.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* GLM */}
        <section className="section-padding bg-brand text-background">
          <div className="max-w-[1400px] mx-auto">
            <motion.div {...reveal} className="max-w-[900px]">
              <span className="text-xs font-medium tracking-[0.3em] uppercase text-background/50 block mb-4">We checked ourselves first</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] leading-[1.02]">We found something better than Green-Lipped Mussel.</h2>
              <p className="mt-6 text-base md:text-lg text-background/70 leading-relaxed">
                Our first joint formula had Green-Lipped Mussel in it, because that is what joint supplements have. It is a good ingredient. Then we did the arithmetic.
              </p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-6 mt-10 max-w-[900px]">
              {[
                { l: "What a 25 kg dog actually needs", v: "1,925 mg a day", c: "text-background" },
                { l: "What the sachet could carry", v: "600 mg a day", c: "text-vital" },
              ].map((r, i) => (
                <motion.div key={r.l} {...reveal} transition={{ delay: i * 0.08 }} className="border border-background/15 rounded-lg p-6">
                  <div className="text-[11px] tracking-[0.18em] uppercase text-background/50 mb-2">{r.l}</div>
                  <div className={`text-3xl md:text-4xl font-black tracking-[-0.03em] ${r.c}`}>{r.v}</div>
                </motion.div>
              ))}
            </div>
            <motion.p {...reveal} className="mt-8 text-lg md:text-xl font-semibold leading-snug max-w-[900px]">
              Thirty-one percent of the minimum effective dose.{" "}
              <span className="text-background/60 font-normal">At that level it is a marketing ingredient, not a working one. So we threw it out and went back to the canine trials.</span>
            </motion.p>
            <div className="mt-10 grid md:grid-cols-2 gap-6 max-w-[900px]">
              {[
                { h: "Boswellia serrata, 30 percent AKBA, 260 mg a sachet", b: "Blocks the 5-LOX inflammation pathway and the MMP-3 enzyme that breaks down cartilage. The same pathway Green-Lipped Mussel was meant to reach, at a dose that has been tested in dogs: 71 percent improved within two weeks in the Reichling trial." },
                { h: "UC-II undenatured type II collagen, 40 mg a sachet", b: "Works through the immune system rather than the joint itself, which is why it needs only milligrams. Compared head to head with a prescription anti-inflammatory in dogs and held its own. Tested together with Boswellia in a 2024 placebo-controlled crossover trial." },
              ].map((c, i) => (
                <motion.div key={c.h} {...reveal} transition={{ delay: i * 0.08 }} className="border border-background/15 rounded-lg p-6">
                  <div className="text-base font-bold leading-snug mb-2">{c.h}</div>
                  <p className="text-sm text-background/65 leading-relaxed">{c.b}</p>
                </motion.div>
              ))}
            </div>
            <motion.p {...reveal} className="mt-8 text-base md:text-lg text-background/70 leading-relaxed max-w-[900px]">
              With the omega-3 already in the sachet, that is four inflammation pathways covered and none of them overlapping. Better science, at doses that fit in 2 grams. If you would like the papers, ask and they are yours.
            </motion.p>
          </div>
        </section>

        {/* Checks and gates */}
        <section className="section-padding bg-background">
          <div className="max-w-[1400px] mx-auto">
            <motion.div {...reveal} className="mb-12 max-w-[900px]">
              <span className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground block mb-4">Sourcing and manufacturing</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-foreground leading-[1.02]">
                Obsessive is the right word.
              </h2>
              <p className="mt-6 text-base md:text-lg text-muted-foreground leading-relaxed">
                The bar is the best products in the world, not the best on the shelf in India. Six gates, every batch. Each one exists because at some point it was the difference between a product that works and one that only looks like it does.
              </p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-px bg-border rounded-lg overflow-hidden">
              {CHECKS.map((c, i) => (
                <motion.div key={c.n} {...reveal} transition={{ delay: i * 0.05 }} className="bg-background p-7 md:p-8">
                  <div className="text-[11px] font-bold tracking-[0.2em] text-vital mb-3">{c.n}</div>
                  <h3 className="text-xl md:text-2xl font-black tracking-[-0.02em] text-foreground leading-tight mb-3">{c.h}</h3>
                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{c.b}</p>
                </motion.div>
              ))}
            </div>
            <motion.p {...reveal} className="mt-10 text-base text-muted-foreground leading-relaxed max-w-[900px]">
              Manufactured in WHO-GMP+ and FAMI-QS certified facilities. Formulated to AAFCO and FEDIAF nutrient standards. Every certificate is on file and available to your vet.
            </motion.p>
          </div>
        </section>

        {/* Close */}
        <section className="section-padding" style={{ backgroundColor: "#f5f7f2" }}>
          <div className="max-w-[1400px] mx-auto">
            <motion.div {...reveal} className="max-w-[900px]">
              <h2 className="text-3xl md:text-5xl font-black tracking-[-0.03em] text-foreground leading-[1.02]">
                Every dose in every sachet is meant to give your dog a better, longer, happier and healthier life.
              </h2>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link to="/#find-your-formula" className="btn-press inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand text-background text-sm font-semibold tracking-wide rounded-lg">
                  Find your dog's formula <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/science" className="btn-press inline-flex items-center justify-center gap-2 px-6 py-3 border border-border text-sm font-semibold text-foreground rounded-lg hover:bg-muted/40">
                  Read the science
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
};

export default About;

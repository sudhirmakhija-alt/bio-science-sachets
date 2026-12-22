import { useEffect } from "react";
import { ScrollProvider } from "@/components/ScrollContext";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import MolecularNetwork from "@/components/MolecularNetwork";
import ScrollGradientOverlay from "@/components/ScrollGradientOverlay";
import Navbar from "@/components/Navbar";
import CinematicHero from "@/components/CinematicHero";
import ProblemSection from "@/components/ProblemSection";
import ProofSnapshot from "@/components/ProofSnapshot";
import ProductCatalog from "@/components/ProductCatalog";
import FinderScene from "@/components/FinderScene";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";

const Index = () => {
  useScrollReveal();

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const id = hash.slice(1);

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 40;

    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => {
          if (cancelled) return;
          const el2 = document.getElementById(id);
          if (el2) el2.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 600);
        return;
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        setTimeout(tryScroll, 100);
      }
    };

    tryScroll();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ScrollProvider>
      {/* Background pattern: desktop only (design review site) */}
      <div className="hidden md:block">
        <MolecularNetwork />
      </div>
      <ScrollGradientOverlay />
      <Navbar />
      <CinematicHero />
      <main id="hero-content" className="relative z-[2]">
        <FinderScene />
        <ProblemSection />
        <ProofSnapshot />
        <ProductCatalog />
        <FAQSection />
        <Footer />
      </main>
    </ScrollProvider>
  );
};

export default Index;

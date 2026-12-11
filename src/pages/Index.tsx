import { useEffect } from "react";
import { ScrollProvider } from "@/components/ScrollContext";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import MolecularNetwork from "@/components/MolecularNetwork";
import ScrollGradientOverlay from "@/components/ScrollGradientOverlay";
import Navbar from "@/components/Navbar";
import CinematicHero from "@/components/CinematicHero";
import ProductShowcase from "@/components/ProductShowcase";
import CredentialsMarquee from "@/components/CredentialsMarquee";
import ProblemSection from "@/components/ProblemSection";
import OriginSection from "@/components/OriginSection";
import ProofSnapshot from "@/components/ProofSnapshot";
import VetEndorsement from "@/components/VetEndorsement";
import ProductCatalog from "@/components/ProductCatalog";
import DiagnosticTool from "@/components/DiagnosticTool";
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
      <MolecularNetwork />
      <ScrollGradientOverlay />
      <Navbar />
      <CinematicHero />
      <main id="hero-content" className="relative z-[2]">
        <DiagnosticTool />
        <OriginSection />
        <CredentialsMarquee />
        <ProductShowcase />
        <ProblemSection />
        <ProofSnapshot />
        <VetEndorsement />
        <ProductCatalog />
        <FAQSection />
        <Footer />
      </main>
    </ScrollProvider>
  );
};

export default Index;

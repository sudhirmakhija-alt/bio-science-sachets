import { useEffect } from "react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import Navbar from "@/components/Navbar";
import IngredientAnatomy from "@/components/IngredientAnatomy";
import DifferentiatorSection from "@/components/DifferentiatorSection";
import WhereItWorks from "@/components/WhereItWorks";
import ScienceGrid from "@/components/ScienceGrid";
import StandardsSection from "@/components/StandardsSection";
import InsideEverySachet from "@/components/InsideEverySachet";
import JournalSection from "@/components/JournalSection";
import VetSection from "@/components/VetSection";
import Footer from "@/components/Footer";

const Science = () => {
  useScrollReveal();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <IngredientAnatomy />
        <WhereItWorks />
        <DifferentiatorSection />
        <StandardsSection />
        <ScienceGrid />
        <InsideEverySachet />
        <JournalSection />
        <VetSection />
        <Footer />
      </main>
    </>
  );
};

export default Science;

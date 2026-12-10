import { useEffect } from "react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import Navbar from "@/components/Navbar";
import EvaluationSection from "@/components/EvaluationSection";
import BeforeAfterSection from "@/components/BeforeAfterSection";
import OwnerQuotesSection from "@/components/OwnerQuotesSection";
import ComparisonSection from "@/components/ComparisonSection";
import DoseTableSection from "@/components/DoseTableSection";
import Footer from "@/components/Footer";

const Results = () => {
  useScrollReveal();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <EvaluationSection />
        <BeforeAfterSection />
        <OwnerQuotesSection />
        <DoseTableSection />
        <ComparisonSection />
        <Footer />
      </main>
    </>
  );
};

export default Results;

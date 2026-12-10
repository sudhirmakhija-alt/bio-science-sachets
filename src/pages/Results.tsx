import { useEffect } from "react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import Navbar from "@/components/Navbar";
import EvaluationInProgress from "@/components/EvaluationInProgress";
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
        <EvaluationInProgress />
        <DoseTableSection />
        <Footer />
      </main>
    </>
  );
};

export default Results;

import { MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { ProductKey } from "./data";
import Intake, { type Dog } from "./Intake";
import Result, { type BuyProps } from "./Result";
import { useFitZoom } from "./useFitZoom";
import { useMediaQuery } from "./useMediaQuery";
import "./HeroFinder.css";

/** Natural desktop heights (px) of each step; used to fit the step to the window. */
/** Site navbar (h-16) plus a little air: the section is scrolled to sit right below it. */
const NAVBAR_H = 72;
const NATURAL_H = { intake: 892, result: 892 };

export interface HeroFinderProps extends BuyProps {
  /** Starting values for the form. */
  defaultDog?: Partial<Dog>;
  /** Called when the visitor taps "Find ...'s formula". */
  onFind?: (dog: Dog) => void;
}

const DEFAULT_DOG: Dog = {
  name: "Buddy",
  age: "Senior",
  weight: 12,
  symptoms: ["Stiff joints", "Dull coat", "Low alertness", "Loose stools", "Sensitive stomach", "Poor appetite"],
};

/**
 * Hero "find my formula" tool: tell us about your dog, then see the recommended BioLogica formula.
 * <HeroFinder buyHrefs={{ joint: "/products/joint-balance" }} />
 */
export default function HeroFinder({ defaultDog, onFind, buyHrefs, onBuy }: HeroFinderProps) {
  const [dog, setDog] = useState<Dog>({ ...DEFAULT_DOG, ...defaultDog });
  const [step, setStep] = useState<"intake" | "result">("intake");
  const desktop = useMediaQuery("(min-width: 960px)");
  const zoom = useFitZoom(NATURAL_H[step], desktop, 0.5, NAVBAR_H);

  // Step switch without AnimatePresence: an exiting step that contains a shared `layoutId`
  // pill (age pill, tab pill) never reported "exit complete", so Result never mounted.
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const goTo = (next: "intake" | "result") => {
    setLeaving(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStep(next);
      setLeaving(false);
    }, 220);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="hf" aria-label="Find my formula">
        {step === "intake" ? (
          <motion.div key="intake" style={{ zoom }} initial={{ opacity: 0 }} animate={leaving ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
            <Intake
              dog={dog}
              setDog={setDog}
              onFind={() => {
                onFind?.(dog);
                goTo("result");
              }}
            />
          </motion.div>
        ) : (
          <motion.div key="result" style={{ zoom }} initial={{ opacity: 0, y: 24 }} animate={leaving ? { opacity: 0 } : { opacity: 1, y: 0 }} transition={{ duration: leaving ? 0.22 : 0.4, ease: [0.16, 1, 0.3, 1] }}>
            <Result key={dog.symptoms.join("|")} dog={dog} onEdit={() => goTo("intake")} buyHrefs={buyHrefs} onBuy={onBuy} />
          </motion.div>
        )}
      </section>
    </MotionConfig>
  );
}

export type { ProductKey };

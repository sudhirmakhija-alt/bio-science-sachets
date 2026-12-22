import { MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { ProductKey } from "./data";
import Intake, { type Dog } from "./Intake";
import Result, { type BuyProps } from "./Result";
import { useFitZoom } from "./useFitZoom";
import { useMediaQuery } from "./useMediaQuery";
import "./HeroFinder.css";

/** Natural desktop heights (px) of each step; used to fit the step to the window. */
/** Site navbar (h-16) the section is scrolled to sit flush below it. */
const NAVBAR_H = 64;
const NATURAL_H = { intake: 892, result: 892 };

export interface HeroFinderProps extends BuyProps {
  /** Starting values for the form. */
  defaultDog?: Partial<Dog>;
  /** Called when the visitor taps "Find ...'s formula". */
  onFind?: (dog: Dog) => void;
  /** Override the pack images on the intake screen. */
  packImages?: Partial<Record<ProductKey, string>>;
  /** Keep the intake pack row invisible (the host scene is still flying them in). */
  hidePacks?: boolean;
}

const DEFAULT_DOG: Dog = {
  name: "Buddy",
  age: "Senior",
  weight: 12,
  symptoms: ["Stiff joints", "Dull coat", "Low alertness", "Loose stools", "Sensitive stomach", "Poor appetite"],
};

/** Slide between the two screens: fast, with a light sweep over the top. */
const SLIDE = { duration: 0.58, ease: [0.76, 0, 0.24, 1] as const };

type Step = "intake" | "result";

/**
 * Hero "find my formula" tool: tell us about your dog, then see the recommended BioLogica formula.
 * <HeroFinder buyHrefs={{ joint: "/products/joint-balance" }} />
 */
export default function HeroFinder({ defaultDog, onFind, buyHrefs, onBuy, packImages, hidePacks }: HeroFinderProps) {
  const [dog, setDog] = useState<Dog>({ ...DEFAULT_DOG, ...defaultDog });
  const desktop = useMediaQuery("(min-width: 960px)");
  const zoom = useFitZoom(NATURAL_H.intake, desktop, 0.5, NAVBAR_H);
  const rootRef = useRef<HTMLElement>(null);

  // Both screens stay mounted while they slide past each other, so shared-layout pills never get stuck exiting.
  const [view, setView] = useState<{ cur: Step; prev: Step | null; dir: 1 | -1; id: number }>({ cur: "intake", prev: null, dir: 1, id: 0 });
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const goTo = (next: Step) => {
    if (view.prev || next === view.cur) return;
    if (!desktop && rootRef.current) window.scrollTo({ top: rootRef.current.getBoundingClientRect().top + window.scrollY - NAVBAR_H });
    setView({ cur: next, prev: view.cur, dir: next === "result" ? 1 : -1, id: view.id + 1 });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setView((v) => ({ ...v, prev: null })), SLIDE.duration * 1000 + 60);
  };

  const layers: Step[] = view.prev ? [view.prev, view.cur] : [view.cur];
  const enterX = view.dir > 0 ? "100%" : "-100%";
  const exitX = view.dir > 0 ? "-100%" : "100%";

  return (
    <MotionConfig reducedMotion="user">
      <section ref={rootRef} className={`hf${hidePacks ? " hf-hide-packs" : ""}`} aria-label="Find my formula">
        <div className="hf-slider">
          {layers.map((step) => {
            const isPrev = step === view.prev;
            return (
              <motion.div
                key={step}
                className="hf-layer"
                style={{ zoom }}
                initial={view.prev && !isPrev ? { x: enterX } : false}
                animate={{ x: isPrev ? exitX : "0%" }}
                transition={SLIDE}
                aria-hidden={isPrev || undefined}
              >
                {step === "intake" ? (
                  <Intake
                    dog={dog}
                    setDog={setDog}
                    packImages={packImages}
                    packsRise={!desktop}
                    onFind={() => {
                      onFind?.(dog);
                      goTo("result");
                    }}
                  />
                ) : (
                  <Result key={dog.symptoms.join("|")} dog={dog} onEdit={() => goTo("intake")} buyHrefs={buyHrefs} onBuy={onBuy} />
                )}
              </motion.div>
            );
          })}
          {view.prev && (
            <>
              <motion.div
                key={`sh-${view.id}`}
                className="hf-shimmer"
                initial={{ x: view.dir > 0 ? "-110%" : "110%" }}
                animate={{ x: view.dir > 0 ? "110%" : "-110%" }}
                transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
              />
              <motion.div
                key={`shb-${view.id}`}
                className="hf-shimmer hf-shimmer-b"
                initial={{ x: view.dir > 0 ? "-110%" : "110%" }}
                animate={{ x: view.dir > 0 ? "110%" : "-110%" }}
                transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
              />
            </>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}

export type { ProductKey };

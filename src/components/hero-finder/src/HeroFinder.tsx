import { MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { doseFor, rank, type ProductKey } from "./data";
import Intake, { type Dog } from "./Intake";
import Result, { type BuyProps } from "./Result";
import { useFitZoom } from "./useFitZoom";
import { useMediaQuery } from "./useMediaQuery";
import "./HeroFinder.css";

/** Natural desktop heights (px) of each step; used to fit the step to the window. */
/** Site navbar (h-16) the section is scrolled to sit flush below it. */
const NAVBAR_H = 64;
const NATURAL_H = { intake: 892, result: 892 };
/** The result screen is laid out for up to 3 symptom lines; each extra line adds about this much height. */
const RESULT_LINE_H = 76;
/** Extra height of the dose box when its pack line wraps. */
const DOSE_WRAP_H = 48;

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
const SLIDE = { duration: 0.85, ease: [0.76, 0, 0.24, 1] as const };
/** The incoming screen trails the curtain slightly. */
const ENTER_DELAY = 0.1;

type Step = "intake" | "result";

/**
 * Hero "find my formula" tool: tell us about your dog, then see the recommended BioLogica formula.
 * <HeroFinder buyHrefs={{ joint: "/products/joint-balance" }} />
 */
export default function HeroFinder({ defaultDog, onFind, buyHrefs, onBuy, packImages, hidePacks }: HeroFinderProps) {
  const [dog, setDog] = useState<Dog>({ ...DEFAULT_DOG, ...defaultDog });
  const desktop = useMediaQuery("(min-width: 960px)");
  const zoom = useFitZoom(NATURAL_H.intake, desktop, 0.5, NAVBAR_H);
  // Scale the result by its real height, so the bottom band stays on screen however many symptom lines a card lists.
  const ranked = rank(dog.symptoms, dog.age);
  const maxLines = Math.max(3, ...ranked.map((r) => r.matched.length));
  // At 3 sachets a day the dose box's pack line wraps to two lines and the box grows.
  const doseWraps = ranked.some((r) => doseFor(dog.weight, r.product.key).sachetsPerDay === 3);
  const resultZoom = useFitZoom(NATURAL_H.result + (maxLines - 3) * RESULT_LINE_H + (doseWraps ? DOSE_WRAP_H : 0), desktop, 0.5, NAVBAR_H);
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
    timer.current = window.setTimeout(() => setView((v) => ({ ...v, prev: null })), (SLIDE.duration + ENTER_DELAY) * 1000 + 80);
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
                className={`hf-layer${step === "result" && view.dir > 0 && view.id > 0 ? " hf-reveal" : ""}`}
                style={{ zoom: step === "result" ? resultZoom : zoom }}
                initial={view.prev && !isPrev ? { x: enterX } : false}
                animate={isPrev ? { x: exitX, scale: 0.92, opacity: 0.3 } : { x: "0%", scale: 1, opacity: 1 }}
                transition={isPrev ? SLIDE : { ...SLIDE, delay: view.prev ? ENTER_DELAY : 0 }}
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
              {/* Curtain in the winning formula's colour leads the slide. */}
              <motion.div
                key={`ct-${view.id}`}
                className="hf-curtain"
                style={{ background: view.dir > 0 ? rank(dog.symptoms, dog.age)[0]?.product.bg ?? "#1c1a17" : "#1c1a17" }}
                initial={{ x: view.dir > 0 ? "73%" : "-108%" }}
                animate={{ x: view.dir > 0 ? "-108%" : "73%" }}
                transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
              />
              <motion.div
                key={`sh-${view.id}`}
                className="hf-shimmer"
                initial={{ x: view.dir > 0 ? "-110%" : "110%" }}
                animate={{ x: view.dir > 0 ? "110%" : "-110%" }}
                transition={{ duration: 0.9, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
              />
            </>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}

export type { ProductKey };

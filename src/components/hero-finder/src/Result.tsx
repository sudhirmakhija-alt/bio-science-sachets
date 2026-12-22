import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { BADGES, DISCLAIMER, LEADS, cap, costPerDay, doseFor, onsetFor, packsPerMonthParts, rank, SYMPTOM_LINES, sachetsPerMonth, whyLines, word, type ProductKey } from "./data";
import type { Dog } from "./Intake";
import { useMediaQuery } from "./useMediaQuery";

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;
const ease = [0.16, 1, 0.3, 1] as const;

export interface BuyProps {
  buyHrefs?: Partial<Record<ProductKey, string>>;
  onBuy?: (product: ProductKey) => void;
}

export default function Result({ dog, onEdit, buyHrefs, onBuy }: { dog: Dog; onEdit: () => void } & BuyProps) {
  const dogName = dog.name.trim() || "your dog";
  const total = dog.symptoms.length;
  const ranked = useMemo(() => rank(dog.symptoms, dog.age), [dog.symptoms, dog.age]);
  const [active, setActive] = useState(0);
  /** Desktop: switching formulas replays the colour sweep from the symptoms-to-result change, in the new formula's colour. */
  const [sweep, setSweep] = useState<{ id: number; dir: number; bg: string } | null>(null);
  const mobile = useMediaQuery("(max-width: 959px)");
  const r = ranked[Math.min(active, ranked.length - 1)];
  const p = r.product;
  const [whyA, whyB] = whyLines(r, active, dogName, total);
  const dose = doseFor(dog.weight, p.key);
  const onset = onsetFor(p.key, dog.age);
  const buyHref = buyHrefs?.[p.key];

  const tabs = (
    <div className={`hf-tabs${ranked.length >= 3 ? " hf-tabs-3" : ""}`} role="group" aria-label="Recommended formulas">
      {ranked.length >= 2 && (
        <p className="hf-together">
          Together, these cover {ranked.reduce((n, x) => n + x.matched.length, 0)} of{" "}
          {dogName === "your dog" ? "your dog's" : `${cap(dogName)}'s`} {total} {total === 1 ? "symptom" : "symptoms"}.
        </p>
      )}
      {ranked.map((x, i) => {
        const on = i === active;
        return (
          <motion.button
            key={x.product.key}
            type="button"
            className={`hf-tab${on ? " is-on" : ""}`}
            aria-pressed={on}
            onClick={() => {
              if (i !== active && !mobile) setSweep((s) => ({ id: (s?.id ?? 0) + 1, dir: i > active ? 1 : -1, bg: x.product.bg }));
              setActive(i);
            }}
            whileTap={{ scale: 0.97 }}
          >
            {on && <motion.span layoutId="hf-tab-pill" className="hf-tab-bg" style={{ background: x.product.bg }} transition={spring} />}
            <span className="hf-tab-pack hf-tub" aria-hidden="true">
              <img src={x.product.pack} alt="" />
            </span>
            <span className="hf-tab-text">
              <small>{BADGES[i]}</small>
              <b>{mobile ? x.product.short : x.product.name}</b>
              <small className="hf-tab-cover">
                Covers {x.matched.length} of {total} {total === 1 ? "symptom" : "symptoms"}
              </small>
            </span>
          </motion.button>
        );
      })}
    </div>
  );

  const buy = (
    <div className="hf-buy">
      {buyHref ? (
        <motion.a className="hf-btn hf-btn-primary" href={buyHref} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
          Buy {p.name} <span aria-hidden="true">→</span>
        </motion.a>
      ) : (
        <motion.button type="button" className="hf-btn hf-btn-primary" onClick={() => onBuy?.(p.key)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
          Buy {p.name} <span aria-hidden="true">→</span>
        </motion.button>
      )}
    </div>
  );

  return (
    <div className="hf-result">
      <motion.div className="hf-stage" animate={{ backgroundColor: p.bg }} initial={false} transition={{ duration: 0.5, ease }}>
        {sweep && (
          <div className="hf-sweep-clip" aria-hidden="true">
            <motion.div
              key={sweep.id}
              className="hf-curtain"
              style={{ background: sweep.bg }}
              initial={{ x: sweep.dir > 0 ? "73%" : "-108%" }}
              animate={{ x: sweep.dir > 0 ? "-108%" : "73%" }}
              transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            />
          </div>
        )}
        <div className="hf-stage-in">

          <div className="hf-area-intro">
            <span className="hf-micro">BioLogica recommends</span>
            <motion.div key={p.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
              <div className="hf-lead">
                {cap(dogName)} {LEADS[active] ?? LEADS[2]}
              </div>
              <h2 className="hf-h-res">
                {p.short}
                <br />
                Balance+
              </h2>
              <p className="hf-why">
                {whyA}
                <br />
                {whyB}
              </p>
            </motion.div>
          </div>

          <div className="hf-area-pack">
            <div className="hf-floor" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={p.key}
                className="hf-tub hf-tub-hero"
                role="img"
                aria-label={`${p.name} pack`}
                initial={{ opacity: 0, y: 28, scale: 0.94, rotate: -2 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, y: -14, scale: 0.97, transition: { duration: 0.18 } }}
                transition={{ type: "spring", stiffness: 180, damping: 22 }}
              >
                <img src={p.pack} alt="" />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hf-area-buy">{buy}</div>

          <div className="hf-area-dose hf-card hf-dose">
            <span className="hf-micro">Dose for {dogName === "your dog" ? "your dog's" : `${cap(dogName)}'s`} weight</span>
            <div className="hf-dose-line">
              <span>{dog.weight} kg</span>
              <span aria-hidden="true" className="hf-arrow">
                →
              </span>
              <span>{dose ? `${dose.sachetsPerDay} ${dose.sachetsPerDay === 1 ? "sachet" : "sachets"} a day` : "Dose set by weight"}</span>
            </div>
            <p className="hf-dose-small">
              {dose ? (
                <>
                  <span className="hf-dose-row">Mix the {dose.sachetsPerDay === 1 ? "sachet" : `${dose.sachetsPerDay} sachets`} into a single{"\u00a0daily\u00a0meal."}</span>
                  <span className="hf-dose-row">
                    That's{" "}
                    {packsPerMonthParts(dose.sachetsPerDay).map((pk, i, all) => (
                      <span key={pk.size}>
                        {i > 0 && (
                          <>
                            <br />
                            and{" "}
                          </>
                        )}
                        <b>{pk.count}</b> {pk.size} {all.length === 1 && pk.count !== "one" ? "packs" : "pack"}
                        {i === all.length - 1 && "\u00a0a\u00a0month."}
                      </span>
                    ))}
                  </span>
                </>
              ) : (
                "Check the dose for this weight on the pack label."
              )}
            </p>
            {dose && <p className="hf-cost">Cost per day ₹{costPerDay(dose.sachetsPerDay, p.key)}</p>}
          </div>

          <section className="hf-area-ing hf-card hf-ing-card" aria-label="Why this formula">
            <div className="hf-cover">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={p.key + r.matched.length}
                  className="hf-cover-fig"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                >
                  {r.matched.length}
                </motion.span>
              </AnimatePresence>
              <span className="hf-cover-of">
                of {total} {total === 1 ? "symptom" : "symptoms"}
                <br />
                matched
              </span>
              <motion.button type="button" className="hf-edit-btn" onClick={onEdit} whileTap={{ scale: 0.96 }}>
                Edit symptoms
              </motion.button>
            </div>
            <div className={`hf-ings${r.matched.length > 3 ? " hf-ings-dense" : ""}`}>
              {(r.matched.length
                ? r.matched.map((sym) => ({ name: SYMPTOM_LINES[sym] ?? sym, sub: sym }))
                : p.ingredients
              ).map((ing, i) => (
                <motion.div
                  key={p.key + ing.sub + ing.name}
                  className="hf-ing"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease, delay: 0.08 + i * 0.07 }}
                >
                  <h3>{ing.name}</h3>
                  <span>{ing.sub}</span>
                </motion.div>
              ))}
            </div>
          </section>

          {onset && (
            <section className="hf-area-onset hf-onset" aria-label="Expected onset">
              <div className="hf-onset-head">
                <span className="hf-micro">When to expect results</span>
                <span className="hf-onset-age">{dog.age} dog</span>
              </div>
              <div className="hf-onset-labels">
                <div style={{ left: `${(((onset.first[0] + onset.first[1]) / 2) / onset.scaleMax) * 100}%` }} className="hf-onset-l hf-onset-l-mid">
                  <b>
                    {onset.first[0]}-{onset.first[1]} wk
                  </b>
                  <span>First changes</span>
                </div>
                <div className="hf-onset-l hf-onset-l-end">
                  <b>
                    {onset.full[0]}-{onset.full[1]} wk
                  </b>
                  <span>Full effect</span>
                </div>
              </div>
              <div className="hf-bar" role="img" aria-label={`First changes at ${onset.first[0]} to ${onset.first[1]} weeks, full effect at ${onset.full[0]} to ${onset.full[1]} weeks`}>
                <motion.i
                  className="hf-bar-first"
                  style={{ left: `${(onset.first[0] / onset.scaleMax) * 100}%`, width: `${((onset.first[1] - onset.first[0]) / onset.scaleMax) * 100}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, ease, delay: 0.35 }}
                />
                <motion.i
                  className="hf-bar-full"
                  style={{ left: `${(onset.full[0] / onset.scaleMax) * 100}%`, width: `${((onset.full[1] - onset.full[0]) / onset.scaleMax) * 100}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, ease, delay: 0.55 }}
                />
              </div>
              <div className="hf-ticks" aria-hidden="true">
                {[0, 2, 4, 6, 8].map((t) => (
                  <span key={t} style={{ left: `${(t / onset.scaleMax) * 100}%` }} className={t === 0 ? "is-first" : ""}>
                    {t}
                  </span>
                ))}
                <span className="is-last">{onset.scaleMax} wk</span>
              </div>
              <p className="hf-onset-note">{onset.note}</p>
            </section>
          )}
        </div>
      </motion.div>

      {/* On phones the black band holds only the formula pills and stays stuck to the bottom of the screen. */}
      <div className="hf-dock hf-dock-result">
        <div className="hf-dock-in">
          {!mobile && (
            <div className="hf-dog">
              <span className="hf-micro">Your dog</span>
              <div className="hf-dog-line">
                {dogName === "your dog" ? "Your dog" : dogName} · {dog.age} · {dog.weight} kg
              </div>
            </div>
          )}
          {tabs}
          {!mobile && (
            <p className="hf-disclaimer">
              {DISCLAIMER[0]}
              <br />
              {DISCLAIMER[1]}
            </p>
          )}
        </div>
      </div>
      {mobile && (
        <p className="hf-disclaimer hf-disclaimer-m">
          {DISCLAIMER[0]}
          <br />
          {DISCLAIMER[1]}
        </p>
      )}
    </div>
  );
}

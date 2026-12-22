import { motion } from "framer-motion";
import { AGES, NEUTRAL, PRODUCTS, PRODUCT_ORDER, SYMPTOMS, WEIGHT_MAX, WEIGHT_MIN, WEIGHT_STEPS, type AgeGroup, type ProductKey } from "./data";

export interface Dog {
  name: string;
  age: AgeGroup;
  weight: number;
  symptoms: string[];
}

const spring = { type: "spring", stiffness: 500, damping: 32 } as const;

export default function Intake({
  dog,
  setDog,
  onFind,
  packImages,
  packsRise,
}: {
  dog: Dog;
  setDog: (d: Dog) => void;
  onFind: () => void;
  /** Override the pack images (the site passes its showcase packs). */
  packImages?: Partial<Record<ProductKey, string>>;
  /** Phones: packs fade up into place as they scroll into view. */
  packsRise?: boolean;
}) {
  const dogName = dog.name.trim() || "your dog";
  const toggle = (label: string) =>
    setDog({ ...dog, symptoms: dog.symptoms.includes(label) ? dog.symptoms.filter((x) => x !== label) : [...dog.symptoms, label] });
  const n = dog.symptoms.length;

  return (
    <div className="hf-intake">
      <div className="hf-intake-main">
        <div className="hf-intake-left">
          <span className="hf-lab">Find my formula</span>
          <h2 className="hf-h-intake">
            Tell us about
            <br />
            your dog.
          </h2>

          <div className="hf-field">
            <label className="hf-lab" htmlFor="hf-name">
              Your dog's name
            </label>
            <input id="hf-name" className="hf-name" value={dog.name} onChange={(e) => setDog({ ...dog, name: e.target.value })} />
          </div>

          <div className="hf-field">
            <div className="hf-lab" id="hf-age-lab">
              Age group
            </div>
            <div className="hf-ages" role="radiogroup" aria-labelledby="hf-age-lab">
              {AGES.map((a) => {
                const on = dog.age === a.label;
                return (
                  <motion.button
                    key={a.label}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`hf-age${on ? " is-on" : ""}`}
                    onClick={() => setDog({ ...dog, age: a.label })}
                    whileTap={{ scale: 0.97 }}
                  >
                    {on && <motion.span layoutId="hf-age-pill" className="hf-age-bg" transition={spring} />}
                    <b>{a.label}</b>
                    <span>{a.def}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="hf-field">
            <div className="hf-weight-head">
              <label className="hf-lab" htmlFor="hf-weight">
                Body weight
              </label>
              <span className="hf-weight-num">
                {dog.weight}
                <small>kg</small>
              </span>
            </div>
            <input
              id="hf-weight"
              type="range"
              className="hf-range"
              min={WEIGHT_MIN}
              max={WEIGHT_MAX}
              value={dog.weight}
              onChange={(e) => setDog({ ...dog, weight: Number(e.target.value) })}
              aria-label="Body weight in kilograms"
            />
            <div className="hf-weight-steps" aria-hidden="true">
              {WEIGHT_STEPS.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </div>

        <section className="hf-intake-right" aria-label="Presenting symptoms">
          <div className="hf-sym-head">
            <span className="hf-lab">Select symptoms</span>
            <button type="button" className="hf-clear" onClick={() => setDog({ ...dog, symptoms: [] })}>
              Clear
            </button>
          </div>
          <h2 className="hf-h-sym">What's bothering {dogName}?</h2>
          <div className="hf-syms">
            {SYMPTOMS.map((s) => {
              const on = dog.symptoms.includes(s.label);
              const tint = s.accent === "neutral" ? NEUTRAL.tint : PRODUCTS[s.accent].tint;
              const dot = s.accent === "neutral" ? NEUTRAL.dot : PRODUCTS[s.accent].color;
              return (
                <motion.button
                  key={s.label}
                  type="button"
                  className={`hf-sy${on ? " is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() => toggle(s.label)}
                  animate={{ backgroundColor: on ? tint : "#F4F3F0", color: on ? "#3A3732" : "#6B665E" }}
                  transition={{ duration: 0.2 }}
                  whileTap={{ scale: 0.96 }}
                >
                  <motion.i animate={{ backgroundColor: on ? dot : "#CFCAC3", scale: on ? [1, 1.7, 1] : 1 }} transition={{ duration: 0.3 }} />
                  {s.label}
                </motion.button>
              );
            })}
          </div>
          {/* Phones: the row as a whole triggers the fly-in. Each pack starts off to the side, so it must not
              wait to be "in view" itself, or the side packs never appear. */}
          <motion.div
            className="hf-packs"
            {...(packsRise ? { initial: "away", whileInView: "home", viewport: { once: true, margin: "0px 0px -60px 0px" } } : {})}
          >
            {PRODUCT_ORDER.map((k, i) => (
              <motion.div
                key={k}
                className="hf-pack-mini"
                whileHover={{ y: -6 }}
                transition={spring}
                {...(packsRise
                  ? {
                      // Left pack from the left, middle from below, right from the right; all three settle in one row.
                      variants: {
                        away: { opacity: 0, x: [-90, 0, 90][i], y: [40, 80, 40][i], rotate: [-12, 0, 12][i], scale: 0.85 },
                        home: {
                          opacity: 1, x: 0, y: 0, rotate: 0, scale: 1,
                          transition: { type: "spring", stiffness: 140, damping: 16, delay: i * 0.08 },
                        },
                      },
                    }
                  : {})}
              >
                <div className="hf-tub">
                  <img src={packImages?.[k] ?? PRODUCTS[k].pack} alt="" />
                </div>
                <div>{PRODUCTS[k].name}</div>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </div>

      <div className="hf-dock hf-dock-intake">
        <div className="hf-dock-in">
          <div className="hf-dog">
            <span className="hf-micro">Your dog</span>
            <div className="hf-dog-line">
              {dogName === "your dog" ? "Your dog" : dogName} · {dog.age} · {dog.weight} kg
            </div>
            <div className="hf-dog-sub">
              {n} {n === 1 ? "symptom" : "symptoms"} selected · {dog.age.toLowerCase()}
            </div>
          </div>
          <motion.button type="button" className="hf-btn hf-btn-xl hf-btn-product" onClick={onFind} disabled={n === 0} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            Find {dogName}'s formula <span aria-hidden="true">→</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

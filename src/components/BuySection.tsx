import { PACK_PRICES, perSachet } from "@/data/pricing";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShieldCheck, MapPin, ShoppingBag } from "lucide-react";

type ProductColor = "joint" | "vital" | "gut";

interface PackOption {
  sachets: number;
  price: number;
  perSachet: number;
  recommended?: boolean;
}

interface BuyProduct {
  name: string;
  system: string;
  color: ProductColor;
  packs: PackOption[];
}

const products: BuyProduct[] = [
  {
    name: "Joint Balance+",
    system: "JOINT SYSTEM",
    color: "joint",
    packs: [
      { sachets: 60, price: PACK_PRICES.joint[60], perSachet: perSachet(PACK_PRICES.joint[60], 60), recommended: true },
      { sachets: 30, price: PACK_PRICES.joint[30], perSachet: perSachet(PACK_PRICES.joint[30], 30) },
    ],
  },
  {
    name: "Gut Balance+",
    system: "GUT SYSTEM",
    color: "gut",
    packs: [
      { sachets: 60, price: PACK_PRICES.gut[60], perSachet: perSachet(PACK_PRICES.gut[60], 60), recommended: true },
      { sachets: 30, price: PACK_PRICES.gut[30], perSachet: perSachet(PACK_PRICES.gut[30], 30) },
    ],
  },
  {
    name: "Vital Balance+",
    system: "VITAL SYSTEM",
    color: "vital",
    packs: [
      { sachets: 60, price: PACK_PRICES.vital[60], perSachet: perSachet(PACK_PRICES.vital[60], 60), recommended: true },
      { sachets: 30, price: PACK_PRICES.vital[30], perSachet: perSachet(PACK_PRICES.vital[30], 30) },
    ],
  },
];

const accentHsl: Record<ProductColor, string> = {
  joint: "hsl(var(--joint))",
  vital: "hsl(var(--vital))",
  gut: "hsl(var(--gut))",
};

const accentRgb: Record<ProductColor, string> = {
  joint: "91,168,212",
  vital: "212,104,120",
  gut: "92,184,117",
};

const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-IN").format(n);

const BuyCard = ({
  product,
  idx,
  prefersReducedMotion,
}: {
  product: BuyProduct;
  idx: number;
  prefersReducedMotion: boolean | null;
}) => {
  const [selectedPack, setSelectedPack] = useState(0); // 0 = 60-sachet (recommended)
  const [subscribe, setSubscribe] = useState(false);

  const pack = product.packs[selectedPack];
  const displayPrice = subscribe
    ? Math.round(pack.price * 0.95)
    : pack.price;
  const displayPerSachet = subscribe
    ? +(pack.perSachet * 0.95).toFixed(2)
    : pack.perSachet;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        delay: prefersReducedMotion ? 0 : idx * 0.1,
      }}
      className="flex flex-col bg-background border border-border/40 rounded-2xl overflow-hidden card-lift"
      style={{ boxShadow: "0 4px 32px rgba(0,0,0,0.06)" }}
    >
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <span
          className="text-[10px] font-semibold tracking-[0.2em] uppercase block mb-2"
          style={{ color: accentHsl[product.color] }}
        >
          {product.system}
        </span>
        <h3 className="text-2xl font-black text-foreground leading-tight">
          {product.name}
        </h3>
      </div>

      {/* Pack selector */}
      <div className="px-6 pb-4">
        <div className="flex gap-2">
          {product.packs.map((p, i) => {
            const active = selectedPack === i;
            return (
              <button
                key={p.sachets}
                onClick={() => setSelectedPack(i)}
                className="flex-1 relative rounded-lg border-2 p-3.5 text-left transition-all duration-200"
                style={{
                  borderColor: active
                    ? accentHsl[product.color]
                    : "hsl(var(--border))",
                  background: active
                    ? `rgba(${accentRgb[product.color]}, 0.06)`
                    : "transparent",
                }}
              >
                {p.recommended && (
                  <span
                    className="absolute -top-2.5 left-3 text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full text-white"
                    style={{ background: accentHsl[product.color] }}
                  >
                    Best value
                  </span>
                )}
                <span className="text-lg font-black text-foreground block leading-tight">
                  {p.sachets} sachets
                </span>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  {formatPrice(p.perSachet)}/sachet
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price display */}
      <div className="px-6 pb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-foreground">
            {formatPrice(displayPrice)}
          </span>
          {subscribe && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(pack.price)}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {formatPrice(displayPerSachet)} per sachet
          {subscribe && (
            <span
              className="ml-1.5 font-semibold"
              style={{ color: accentHsl[product.color] }}
            >
              5% off
            </span>
          )}
        </span>
      </div>

      {/* Subscribe toggle */}
      <div className="px-6 pb-5">
        <button
          onClick={() => setSubscribe(!subscribe)}
          className="w-full flex items-center gap-3 py-3 px-4 rounded-lg border transition-all duration-200"
          style={{
            borderColor: subscribe
              ? accentHsl[product.color]
              : "hsl(var(--border))",
            background: subscribe
              ? `rgba(${accentRgb[product.color]}, 0.06)`
              : "transparent",
          }}
        >
          <div
            className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200"
            style={{
              borderColor: subscribe
                ? accentHsl[product.color]
                : "hsl(var(--muted-foreground) / 0.3)",
              background: subscribe
                ? accentHsl[product.color]
                : "transparent",
            }}
          >
            {subscribe && (
              <svg
                width="10"
                height="8"
                viewBox="0 0 10 8"
                fill="none"
                className="text-white"
              >
                <path
                  d="M1 4L3.5 6.5L9 1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
          <div className="text-left">
            <span className="text-xs font-semibold text-foreground block">
              Deliver every month
            </span>
            <span className="text-[10px] text-muted-foreground">
              5% off, cancel any time
            </span>
          </div>
        </button>
      </div>

      {/* Buy button */}
      <div className="px-6 pb-6 mt-auto">
        <button
          className="btn-press w-full flex items-center justify-center gap-2 py-3.5 rounded-lg text-sm font-semibold tracking-wide text-white transition-colors"
          style={{ background: accentHsl[product.color] }}
        >
          Buy now
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

const BuySection = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="buy" className="bg-background">
      {/* Header */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="py-16 px-6 text-center max-w-[1400px] mx-auto"
      >
        <h2 className="text-4xl md:text-5xl font-black text-foreground">
          Get started.
        </h2>
      </motion.div>

      {/* Product cards */}
      <div className="px-4 md:px-8 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {products.map((product, idx) => (
            <BuyCard
              key={product.name}
              product={product}
              idx={idx}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>

      {/* Guarantee */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1400px] mx-auto px-6 py-10 text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <ShieldCheck className="w-5 h-5 text-foreground/40" />
          <span className="text-sm font-semibold text-foreground">
            60-Day Money-Back Guarantee
          </span>
        </div>
        <p className="text-xs text-muted-foreground max-w-lg mx-auto leading-relaxed">
          Complete the course as directed. If you are not satisfied, full
          refund. No questions.
        </p>
      </motion.div>

      {/* Secondary CTAs */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1400px] mx-auto px-6 pb-20 flex flex-col sm:flex-row items-center justify-center gap-4"
      >
        <a
          href="#for-vets"
          className="btn-press flex items-center gap-2 px-6 py-3 border border-border rounded-lg text-sm font-semibold text-foreground hover:bg-muted/40 transition-colors"
        >
          <MapPin className="w-4 h-4 text-muted-foreground" />
          Find a clinic near you
        </a>
        <a
          href="https://amazon.in/biologica"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-press flex items-center gap-2 text-xs font-medium text-muted-foreground/60 hover:text-muted-foreground transition-colors"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Also available on Amazon
        </a>
      </motion.div>
    </section>
  );
};

export default BuySection;

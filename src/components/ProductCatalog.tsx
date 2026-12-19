import { useState, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import vitalProduct from "@/assets/BLP_Vital_Balance_Catalog.png";
import gutProduct from "@/assets/BLP_Gut_Balance_Catalog.png";
import jointProduct from "@/assets/BLP_Joint_Balance_Catalog.png";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { TIERS, OVER_40_NOTE } from "@/data/formulation";
import { PACKS, SUBSCRIBE_DISCOUNT, PRICING_PROVISIONAL, perSachet as perSachetOf, costPerDay, inr } from "@/data/pricing";
import { useCart } from "@/components/CartContext";
import type { PackSize, ProductHandle } from "@/lib/shopify";

const fmtSachets = (n: number) => (n === 0.5 ? "½" : String(n));

type ProductColor = "joint" | "vital" | "gut";

interface PackOption {
  sachets: number;
  price: number;
  perSachet: number;
  recommended?: boolean;
}

interface Product {
  name: string;
  handle: ProductHandle;
  badgeLabel: string;
  descriptor: string;
  image: string;
  imageAlt: string;
  color: ProductColor;
  benefits: string[];
  packs: PackOption[];
}

const PACK_OPTIONS: PackOption[] = PACKS.map((p) => ({ sachets: p.sachets, price: p.price, perSachet: +perSachetOf(p.price, p.sachets).toFixed(2), recommended: p.recommended }));

const products: Product[] = [
  {
    name: "Joint Balance+",
    handle: "joint-balance",
    badgeLabel: "JOINT SYSTEM",
    descriptor: "Joint supplement with fish oil omega-3 (EPA+DHA), Boswellia and undenatured type II collagen",
    image: jointProduct,
    imageAlt: "BioLogica Joint Balance+",
    color: "joint",
    benefits: ["Joint support", "Omega-3 (EPA+DHA)", "Boswellia + undenatured type II collagen"],
    packs: PACK_OPTIONS,
  },
  {
    name: "Gut Balance+",
    handle: "gut-balance",
    badgeLabel: "GUT SYSTEM",
    descriptor: "Gut supplement with L-glutamine, prebiotic fibre and postbiotic yeast. Contains milk",
    image: gutProduct,
    imageAlt: "BioLogica Gut Balance+",
    color: "gut",
    benefits: ["Digestive support", "Prebiotic + postbiotic", "L-glutamine"],
    packs: PACK_OPTIONS,
  },
  {
    name: "Vital Balance+",
    handle: "vital-balance",
    badgeLabel: "VITAL SYSTEM",
    descriptor: "Chicken liver based daily supplement with curcumin, taurine and CoQ10. Contains chicken and egg",
    image: vitalProduct,
    imageAlt: "BioLogica Vital Balance+",
    color: "vital",
    benefits: ["Daily vitality support", "Organ-based nutrition", "Curcumin + CoQ10"],
    packs: PACK_OPTIONS,
  },
];

const imageAreaBg: Record<ProductColor, string> = {
  joint: "hsl(var(--joint))",
  vital: "hsl(var(--vital))",
  gut:   "hsl(var(--gut))",
};

const accentHsl: Record<ProductColor, string> = {
  joint: "hsl(var(--joint))",
  vital: "hsl(var(--vital))",
  gut: "hsl(var(--gut))",
};

const accentHex: Record<ProductColor, string> = {
  joint: "#A8D8F0",
  vital: "#F0A8B8",
  gut:   "#A0E0B0",
};

const accentRgb: Record<ProductColor, string> = {
  joint: "91,168,212",
  vital: "212,104,120",
  gut: "92,184,117",
};

const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-IN").format(n);

const ProductCard = ({
  product,
  idx,
  prefersReducedMotion,
}: {
  product: Product;
  idx: number;
  prefersReducedMotion: boolean | null;
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const { scrollYProgress } = useScroll({
    target: imgRef,
    offset: ["start end", "end end"],
  });
  const tinScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  const [selectedPack, setSelectedPack] = useState(0);
  const [subscribe, setSubscribe] = useState(false);
  const { add, busy } = useCart();

  const pack = product.packs[selectedPack];
  const displayPrice = subscribe ? Math.round(pack.price * (1 - SUBSCRIBE_DISCOUNT)) : pack.price;
  const displayPerSachet = subscribe ? +(pack.perSachet * (1 - SUBSCRIBE_DISCOUNT)).toFixed(2) : pack.perSachet;

  return (
    <motion.div
      id={product.color}
      data-product={product.color}
      initial={prefersReducedMotion ? false : { opacity: 0, transform: "translateY(28px)" }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        delay: prefersReducedMotion ? 0 : idx * 0.1,
      }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/20 card-lift"
      style={{ boxShadow: "0 4px 32px rgba(0,0,0,0.07)" }}
    >
      {/* Image area */}
      <div
        className="relative flex items-end justify-center overflow-hidden"
        style={{
          background: imageAreaBg[product.color],
          minHeight: "320px",
          paddingTop: "24px",
        }}
      >
        <motion.img
          ref={imgRef}
          src={product.image}
          alt={product.imageAlt}
          className="relative z-10 object-contain"
          style={{
            height: "280px",
            filter: "drop-shadow(0 24px 32px rgba(0,0,0,0.35)) drop-shadow(0 8px 12px rgba(0,0,0,0.2))",
            scale: prefersReducedMotion ? 1 : tinScale,
          }}
        />
      </div>

      {/* Content area */}
      <div className="flex flex-col flex-1 p-6 bg-background">
        <span
          className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-2 block"
          style={{ color: accentHsl[product.color] }}
        >
          {product.badgeLabel}
        </span>

        <h3 className="text-2xl font-black text-foreground mb-1.5 leading-tight">
          {product.name}
        </h3>

        <p className="text-xs text-muted-foreground leading-relaxed mb-4">
          {product.descriptor}
        </p>

        <div className="flex flex-col gap-2 mb-5">
          {product.benefits.map((b) => (
            <div key={b} className="flex items-center gap-2.5">
              <span
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: accentHsl[product.color] }}
              />
              <span className="text-xs font-medium text-foreground/75">{b}</span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-border/40 mb-5" />

        {/* Pack selector */}
        <div className="flex gap-2 mb-4">
          {product.packs.map((p, i) => {
            const active = selectedPack === i;
            return (
              <button
                key={p.sachets}
                onClick={() => setSelectedPack(i)}
                className="flex-1 relative rounded-lg border-2 p-3 text-left transition-all duration-200"
                style={{
                  borderColor: active ? accentHsl[product.color] : "hsl(var(--border))",
                  background: active ? `rgba(${accentRgb[product.color]}, 0.06)` : "transparent",
                }}
              >
                {p.recommended && (
                  <span
                    className="absolute -top-2.5 left-3 text-[8px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full text-white"
                    style={{ background: accentHsl[product.color] }}
                  >
                    Best value
                  </span>
                )}
                <span className="text-sm font-black text-foreground block leading-tight">
                  {p.sachets} sachets
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5 block">
                  {formatPrice(p.perSachet)}/sachet
                </span>
              </button>
            );
          })}
        </div>

        {/* Price */}
        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-foreground">
              {formatPrice(displayPrice)}
            </span>
            {subscribe && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(pack.price)}
              </span>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground">
            {formatPrice(displayPerSachet)} per sachet
            {subscribe && (
              <span className="ml-1 font-semibold" style={{ color: accentHsl[product.color] }}>
                5% off
              </span>
            )}
            <span className="mx-1.5">·</span>
            <Popover>
              <PopoverTrigger asChild>
                <button type="button" className="font-semibold underline underline-offset-2 hover:text-foreground transition-colors">
                  Check dose by weight
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" sideOffset={8} className="w-60 p-3">
                <div className="text-[9px] font-semibold tracking-[0.2em] uppercase text-muted-foreground mb-2">Sachets per day · with food</div>
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="text-[9px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left font-medium pb-1">Dog weight</th>
                      <th className="text-right font-medium pb-1">Per day</th>
                      <th className="text-right font-medium pb-1">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TIERS[product.color].map((r, i, arr) => (
                      <tr key={r.min} className="border-t border-border/60">
                        <td className="py-1 text-foreground">{i === arr.length - 1 && r.sachets === 3 ? `${r.min}+ kg*` : i === arr.length - 1 ? `${r.min}+ kg` : `${r.min}–${r.max} kg`}</td>
                        <td className="py-1 text-right font-bold" style={{ color: accentHsl[product.color] }}>{fmtSachets(r.sachets)}</td>
                        <td className="py-1 text-right text-muted-foreground">{inr(costPerDay(r.sachets, pack))}/day</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {product.color !== "joint" && <p className="text-[9px] text-muted-foreground mt-1.5">* {OVER_40_NOTE}</p>}
                {PRICING_PROVISIONAL && <p className="text-[9px] text-muted-foreground mt-1">Launch prices are provisional.</p>}
                <a href="#find-your-formula" className="mt-2.5 block text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors">
                  Not sure which formula? Choose by symptom →
                </a>
              </PopoverContent>
            </Popover>
          </span>
        </div>

        {/* Subscribe toggle */}
        <button
          onClick={() => setSubscribe(!subscribe)}
          className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg border mb-4 transition-all duration-200"
          style={{
            borderColor: subscribe ? accentHsl[product.color] : "hsl(var(--border))",
            background: subscribe ? `rgba(${accentRgb[product.color]}, 0.06)` : "transparent",
          }}
        >
          <div
            className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200"
            style={{
              borderColor: subscribe ? accentHsl[product.color] : "hsl(var(--muted-foreground) / 0.3)",
              background: subscribe ? accentHsl[product.color] : "transparent",
            }}
          >
            {subscribe && (
              <svg width="8" height="6" viewBox="0 0 10 8" fill="none" className="text-white">
                <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <div className="text-left">
            <span className="text-[11px] font-semibold text-foreground block">Deliver every month</span>
            <span className="text-[9px] text-muted-foreground">5% off, cancel any time</span>
          </div>
        </button>

        {/* Buy CTA — product colored */}
        <button
          disabled={busy}
          onClick={() => add(product.handle, pack.sachets as PackSize, { subscribe })}
          className="btn-press w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold tracking-wide text-white transition-colors mt-auto disabled:opacity-60"
          style={{ background: accentHsl[product.color] }}
        >
          Buy now
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

const ProductCatalog = () => {
  const prefersReducedMotion = useReducedMotion();
  const [loadedCount, setLoadedCount] = useState(0);
  const allLoaded = loadedCount >= products.length;

  return (
    <section id="buy" className="bg-background">
      {/* Hidden preloaders */}
      <div className="sr-only" aria-hidden>
        {products.map((p) => (
          <img
            key={`preload-${p.name}`}
            src={p.image}
            alt=""
            onLoad={() => setLoadedCount((c) => c + 1)}
            onError={() => setLoadedCount((c) => c + 1)}
          />
        ))}
      </div>

      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, transform: "translateY(20px)" }}
        whileInView={{ opacity: 1, transform: "translateY(0px)" }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="py-16 px-6 text-center max-w-[1400px] mx-auto"
      >
        <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground/50 block">
          The Range
        </span>
        <h2 className="text-3xl md:text-4xl font-black text-foreground mt-3">
          Three formulas. Dosed by your dog's weight.
        </h2>
        <p className="text-sm text-muted-foreground mt-3 max-w-md mx-auto leading-relaxed">
          Each one targets a specific area. Use one, or ask your vet about combining.
        </p>
      </motion.div>

      {/* Cards grid */}
      <div className="px-4 md:px-8 max-w-[1400px] mx-auto">
        {!allLoaded ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true" aria-live="polite">
            {products.map((p) => (
              <div key={`skeleton-${p.name}`} className="rounded-2xl border border-border/20 overflow-hidden animate-pulse">
                <div className="h-[320px] bg-muted" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-24 bg-muted rounded" />
                  <div className="h-6 w-40 bg-muted rounded" />
                  <div className="h-3 w-full bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {products.map((product, idx) => (
              <ProductCard
                key={product.name}
                product={product}
                idx={idx}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        )}
      </div>

    </section>
  );
};

export default ProductCatalog;

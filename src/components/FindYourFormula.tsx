import { useRef } from "react";
import HeroFinder, { type ProductKey } from "@/components/hero-finder/src";
import { doseFor } from "@/components/hero-finder/src/data";
import type { Dog } from "@/components/hero-finder/src/Intake";
import { useCart } from "@/components/CartContext";
import type { ProductHandle, PackSize } from "@/lib/shopify";

const HANDLES: Record<ProductKey, ProductHandle> = {
  joint: "joint-balance",
  gut: "gut-balance",
  vital: "vital-balance",
};

/** "Find my formula" section: redesigned UI (hero-finder) wired to the site cart. */
interface Props {
  /** Id for the section anchor; the desktop scene puts the anchor on its own marker instead. */
  anchorId?: string | null;
  packImages?: Partial<Record<ProductKey, string>>;
  hidePacks?: boolean;
}

const FindYourFormula = ({ anchorId = "find-your-formula", packImages, hidePacks }: Props) => {
  const { add } = useCart();
  const dogRef = useRef<Dog | null>(null);

  const onBuy = (product: ProductKey) => {
    const dog = dogRef.current;
    const perDay = dog ? doseFor(dog.weight, product).sachetsPerDay : 1;
    // Same rule as the previous tool: 30 pack up to 2 sachets a day, otherwise 60.
    const pack: PackSize = perDay <= 2 ? 30 : 60;
    const note = dog
      ? `${dog.name.trim() ? dog.name.trim() + " · " : ""}${dog.weight}kg · ${perDay} sachet${perDay === 1 ? "" : "s"}/day`
      : undefined;
    add(HANDLES[product], pack, note ? { note } : undefined).catch(() => {}); // CartContext already shows the error toast
  };

  return (
    <section id={anchorId ?? undefined} style={{ scrollMarginTop: "64px" }}>
      <HeroFinder
        defaultDog={{ name: "", age: "Adult", symptoms: [] }}
        onFind={(dog) => {
          dogRef.current = dog;
        }}
        onBuy={onBuy}
        packImages={packImages}
        hidePacks={hidePacks}
      />
    </section>
  );
};

export default FindYourFormula;

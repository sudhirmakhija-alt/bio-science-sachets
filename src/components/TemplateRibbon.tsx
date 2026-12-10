import { IS_TEMPLATE } from "@/data/evaluation";

// Shown on every section that displays evaluation data while the numbers are placeholders.
const TemplateRibbon = () =>
  IS_TEMPLATE ? (
    <div className="inline-block mb-4 px-3 py-1 border border-dashed border-vital text-vital text-[10px] font-bold tracking-[0.2em] uppercase">
      Template data · placeholder numbers · replace in src/data/evaluation.ts
    </div>
  ) : null;

export default TemplateRibbon;

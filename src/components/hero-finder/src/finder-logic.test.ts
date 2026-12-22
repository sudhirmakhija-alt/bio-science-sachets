import { describe, it, expect } from "vitest";
import { rank, SYMPTOM_LINES, SYMPTOMS } from "./data";

describe("symptom finder logic", () => {
  it("counts each picked symptom once and lists only picked symptoms", () => {
    const picked = ["Stiff joints", "Dull coat", "Low alertness", "Low energy", "Weak immunity"];
    const r = rank(picked, "Adult");
    expect(r.map((x) => [x.product.key, x.matched])).toEqual([
      ["joint", ["Stiff joints", "Dull coat", "Low alertness"]],
      ["vital", ["Low energy", "Weak immunity"]],
    ]);
    const all = SYMPTOMS.map((s) => s.label);
    const total = rank(all, "Adult").reduce((n, x) => n + x.matched.length, 0);
    expect(total).toBe(all.length);
  });
  it("has an ingredient line for every symptom", () => {
    for (const s of SYMPTOMS) expect(SYMPTOM_LINES[s.label]).toBeTruthy();
  });
});

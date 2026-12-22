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

import { packsPerMonth } from "./data";
describe("dose box pack line", () => {
  it("names the packs for a month", () => {
    expect(packsPerMonth(1)).toBe("one 30-sachet pack");
    expect(packsPerMonth(2)).toBe("one 60-sachet pack");
    expect(packsPerMonth(3)).toBe("one 60-sachet and one 30-sachet pack");
    expect(packsPerMonth(4)).toBe("two 60-sachet packs");
  });
});

import { whyLines } from "./data";
describe("intro line and pills use the same counts", () => {
  it("matches the card", () => {
    const picked = ["Stiff joints", "Dull coat", "Low alertness", "Low energy", "Weak immunity"];
    const r = rank(picked, "Adult");
    expect(whyLines(r[1], 1, "Cat", 5)).toEqual(["Two more symptoms point here:", "low energy and weak immunity."]);
    expect(whyLines(r[0], 0, "Cat", 5)[0]).toBe("Three of Cat's five symptoms point here:");
  });
});

import { packsPerMonthParts } from "./data";
describe("pack parts", () => {
  it("splits counts", () => {
    expect(packsPerMonthParts(3)).toEqual([{ count: "one", size: "60-sachet" }, { count: "one", size: "30-sachet" }]);
    expect(packsPerMonthParts(4)).toEqual([{ count: "two", size: "60-sachet" }]);
  });
});

import { costPerDay } from "./data";
describe("cost per day uses the packs we tell them to buy", () => {
  it("adds up", () => {
    expect(costPerDay(3, "joint")).toBe(177); // 3199 + 2099
    expect(costPerDay(1, "gut")).toBe(67); // 1999
    expect(costPerDay(2, "vital")).toBe(100); // 2999
    expect(costPerDay(4, "joint")).toBe(213); // 2 x 3199
  });
});

import { readFileSync } from "node:fs";
import { STAGE_H } from "./HeroFinder";
import { PRODUCT_ORDER } from "./data";

describe("fixed stage size (Mak's rule, 22 Dec 2026)", () => {
  const src = readFileSync(`${process.cwd()}/src/components/hero-finder/src/HeroFinder.tsx`, "utf8");
  it("scales the finder and every result panel by one fixed height", () => {
    expect(STAGE_H).toBe(960);
    const css = readFileSync(`${process.cwd()}/src/components/hero-finder/src/HeroFinder.css`, "utf8");
    // Intake and result panels use the same fixed height as the zoom.
    expect(css).toContain("min-height: 960px; /* = STAGE_H");
    expect(css).toContain("height: 960px; /* fixed, = STAGE_H");
    expect(src.match(/useFitZoom\(/g)).toHaveLength(1);
    expect(src).toContain("useFitZoom(STAGE_H,");
    expect(src).toContain("style={{ zoom }}");
  });
  it("never ties the scale to the product or symptom count", () => {
    expect(src).not.toMatch(/matched\.length|resultZoom|maxLines/);
    expect(PRODUCT_ORDER.length).toBe(3);
  });
  it("gives the longest card (4 symptom lines) the compact list instead of a bigger stage", () => {
    const all = SYMPTOMS.map((s) => s.label);
    const longest = Math.max(...rank(all, "Adult").map((x) => x.matched.length));
    expect(longest).toBeLessThanOrEqual(4);
    const res = readFileSync(`${process.cwd()}/src/components/hero-finder/src/Result.tsx`, "utf8");
    expect(res).toContain('r.matched.length > 3 ? " hf-ings-dense"');
  });
});

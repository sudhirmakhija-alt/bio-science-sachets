import { useSyncExternalStore } from "react";

// The Science page has two product pickers (pack anatomy, "Where it works"). They share one choice,
// so whatever Mak/a visitor picks at the top is already selected further down (Mak, 2026-11-08).
let index = 0;
const listeners = new Set<() => void>();

export const useScienceProduct = (): [number, (i: number) => void] => {
  const i = useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => index,
    () => 0,
  );
  return [i, (n) => { if (n !== index) { index = n; listeners.forEach((l) => l()); } }];
};

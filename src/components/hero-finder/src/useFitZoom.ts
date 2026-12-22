import { useEffect, useState } from "react";

/**
 * Scales a desktop view down (never up) so its full natural height fits in the browser window.
 * `offset` is the height taken by a fixed header above the section (the site navbar).
 * Keeps the bottom bar (the formula tabs, or the Find button) visible without scrolling.
 */
export function useFitZoom(naturalHeight: number, enabled: boolean, min = 0.5, offset = 0): number {
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    if (!enabled) {
      setZoom(1);
      return;
    }
    const fit = () => setZoom(Math.min(1, Math.max(min, Math.floor(((window.innerHeight - offset) / naturalHeight) * 1000) / 1000)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [naturalHeight, enabled, min, offset]);
  return zoom;
}

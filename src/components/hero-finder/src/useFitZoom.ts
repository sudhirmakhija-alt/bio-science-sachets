import { useEffect, useState } from "react";

/**
 * Scales a desktop view down (never up) so its full natural height fits in the browser window.
 * Keeps the bottom bar (the formula tabs, or the Find button) visible without scrolling.
 */
export function useFitZoom(naturalHeight: number, enabled: boolean, min = 0.66): number {
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    if (!enabled) {
      setZoom(1);
      return;
    }
    const fit = () => setZoom(Math.min(1, Math.max(min, Math.floor((window.innerHeight / naturalHeight) * 100) / 100)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [naturalHeight, enabled, min]);
  return zoom;
}

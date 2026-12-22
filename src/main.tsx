import { createRoot } from "react-dom/client";
import App from "./App.tsx";
// Self-hosted fonts (Fontsource): served from our own origin, no Google Fonts hop.
import "@fontsource/onest/300.css";
import "@fontsource/onest/400.css";
import "@fontsource/onest/500.css";
import "@fontsource/onest/600.css";
import "@fontsource/onest/700.css";
import "@fontsource/onest/800.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource/barlow/800.css";
import "@fontsource/barlow/900.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./index.css";

// A refresh always starts at the top of the page (unless the link points to a section), so the
// pack and finder scroll sequence plays from the beginning. The browser must not restore the old position.
if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
// A refresh drops any #section left in the address bar (e.g. #buy from an older menu click),
// because the home page scrolls to that section on load. Links from other pages keep their #section.
const navEntry = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
if (navEntry?.type === "reload" && window.location.hash) {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
if (!window.location.hash) window.scrollTo(0, 0);

// In-page links (#buy, /#faq ...) scroll to their section without writing the #section into the
// address bar, so the next refresh still starts at the top.
document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || a.target === "_blank") return;
  const href = a.getAttribute("href") ?? "";
  const m = href.match(/^\/?#(.+)$/);
  if (!m || (href.startsWith("/") && window.location.pathname !== "/")) return;
  const el = document.getElementById(decodeURIComponent(m[1]));
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth", block: "start" });
});

createRoot(document.getElementById("root")!).render(<App />);

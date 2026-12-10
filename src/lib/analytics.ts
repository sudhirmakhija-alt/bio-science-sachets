// Provider-agnostic analytics. Both providers are no-ops unless their env IDs are set:
//   VITE_GA4_ID=G-XXXXXXX   VITE_META_PIXEL_ID=123456789
type Params = Record<string, string | number | boolean | undefined>;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; _fbq?: unknown }
}

const GA = import.meta.env.VITE_GA4_ID as string | undefined;
const PIXEL = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

export function initAnalytics() {
  if (typeof document === "undefined") return;
  if (GA) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    // gtag requires the real `arguments` object, not an array
    // eslint-disable-next-line prefer-rest-params
    window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA);
  }
  if (PIXEL) {
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    const q: unknown[][] = [];
    const fbq = function (...a: unknown[]) { q.push(a); } as unknown as Window["fbq"] & { queue: unknown[][] };
    fbq.queue = q;
    window.fbq = fbq;
    window.fbq!("init", PIXEL);
    window.fbq!("track", "PageView");
  }
}

// Event names: finder_started, finder_completed, pack_selected, add_to_cart, waitlist_signup
const META_MAP: Record<string, string> = { add_to_cart: "AddToCart", waitlist_signup: "Lead", finder_completed: "ViewContent" };

export function track(event: string, params: Params = {}) {
  try {
    window.gtag?.("event", event, params);
    const m = META_MAP[event];
    if (m) window.fbq?.("track", m, params);
    else window.fbq?.("trackCustom", event, params);
    if (import.meta.env.DEV) console.debug("[track]", event, params);
  } catch { /* analytics must never break the page */ }
}

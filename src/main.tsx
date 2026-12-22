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
if (!window.location.hash) window.scrollTo(0, 0);

createRoot(document.getElementById("root")!).render(<App />);

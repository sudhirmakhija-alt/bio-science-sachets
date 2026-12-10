import { useState } from "react";
import { track } from "@/lib/analytics";

// Provider-agnostic email capture. POSTs {email, whatsapp?, source} as JSON to VITE_WAITLIST_ENDPOINT
// (e.g. a Make/Zapier webhook, Klaviyo/Bird proxy, or Netlify function). If unset, the form is
// shown with an error in dev, and as "opens at launch" in prod (it never pretends to save).
const ENDPOINT = import.meta.env.VITE_WAITLIST_ENDPOINT as string | undefined;

interface Props { source: string; heading?: string; blurb?: string }

const WaitlistCapture = ({ source, heading = "Get weeks 1 to 8, in your inbox", blurb = "What to expect, week by week, and when to talk to your vet. No spam." }: Props) => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  if (!ENDPOINT && !import.meta.env.DEV) {
    return (
      <div className="border border-border p-6 bg-background">
        <h3 className="text-xl font-black tracking-[-0.02em] text-foreground mb-1">{heading}</h3>
        <p className="text-sm text-muted-foreground">Sign-up opens when the site launches.</p>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ENDPOINT) { setState("error"); return; }
    setState("sending");
    try {
      const r = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, whatsapp: phone || undefined, source, ts: new Date().toISOString() }),
      });
      if (!r.ok) throw new Error(String(r.status));
      track("waitlist_signup", { source });
      setState("done");
    } catch { setState("error"); }
  };

  return (
    <div className="border border-border p-6 md:p-8 bg-background">
      <h3 className="text-xl font-black tracking-[-0.02em] text-foreground mb-1">{heading}</h3>
      <p className="text-sm text-muted-foreground mb-5">{blurb}</p>
      {state === "done" ? (
        <p className="text-sm font-semibold text-foreground">Thank you. You're on the list.</p>
      ) : (
        <form onSubmit={submit} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" className="border border-border px-3 py-2.5 text-sm bg-background" />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp (optional)" aria-label="WhatsApp number (optional)" className="border border-border px-3 py-2.5 text-sm bg-background" />
          <button disabled={state === "sending"} className="btn-press bg-foreground text-background font-semibold text-sm px-5 py-2.5 disabled:opacity-60">
            {state === "sending" ? "Sending…" : "Sign me up"}
          </button>
        </form>
      )}
      {state === "error" && <p className="text-xs text-vital mt-3">{ENDPOINT ? "Couldn't save that. Please try again." : "Dev only: set VITE_WAITLIST_ENDPOINT to enable sign-ups."}</p>}
    </div>
  );
};

export default WaitlistCapture;

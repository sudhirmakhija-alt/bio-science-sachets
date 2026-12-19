// Fails the build if banned claims reappear. Run automatically via `prebuild`.
// Edit the list when the real position changes (e.g. a named vet endorses in writing), not to silence a hit.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const BANNED = [
  [/vet[- ]formulated|developed by vet|vet[- ]approved|veterinary[- ]grade|vet[- ]grade|clinical[- ]grade/i, "unsupported vet/clinical claim"],
  [/WHO-GMP|FAMI-QS|FDA[- ]registered/i, "certification we do not hold"],
  [/green[- ]lipped|mussel|\bGLM\b/i, "GLM is not in v8.5"],
  [/india.s first/i, "'India's first' is unverified"],
  [/anti-inflammatory/i, "disease-type claim"],
  [/\btoppers?\b/i, "category is supplement, not topper"],
  [/0% oxid|zero oxid|nitrogen[- ]flush/i, "oxidation/flush claim not supported (no flushing; shelf life untested)"],
  [/AAFCO|FEDIAF/i, "standards claim not verified for these products"],
  [/\bUC-?II\b/i, "UC-II is Lonza's trademark: write 'undenatured type II collagen'"],
  [/240 ?mg (of )?EPA|EPA ?\+ ?DHA[^.]{0,20}240/i, "Joint Balance+ claim is at least 170 mg EPA+DHA"],
];
const ROOTS = ["src", "index.html", "public"];
const SKIP = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".woff", ".woff2", ".ttf", ".glb", ".css"]);
const hits = [];
const walk = (p) => {
  const st = statSync(p);
  if (st.isDirectory()) return readdirSync(p).forEach((f) => walk(join(p, f)));
  if (SKIP.has(extname(p).toLowerCase())) return;
  const txt = readFileSync(p, "utf8");
  txt.split("\n").forEach((line, i) => {
    for (const [re, why] of BANNED) if (re.test(line)) hits.push(`${p}:${i + 1}  [${why}]  ${line.trim().slice(0, 110)}`);
  });
};
ROOTS.forEach(walk);
// Free-text "vet recommended" outside the endorsement data/component is still banned.
const walkRec = (p) => { const st = statSync(p); if (st.isDirectory()) return readdirSync(p).forEach((f) => walkRec(join(p, f)));
  if (SKIP.has(extname(p).toLowerCase()) || p.endsWith("endorsement.ts") || p.endsWith("VetEndorsement.tsx")) return;
  readFileSync(p, "utf8").split("\n").forEach((l, i) => { if (/vet[- ]recommended/i.test(l)) hits.push(`${p}:${i + 1}  [use src/data/endorsement.ts]  ${l.trim().slice(0, 100)}`); }); };
ROOTS.forEach(walkRec);

// Endorsement gate: "vet recommended" wording is allowed only via src/data/endorsement.ts.
const en = readFileSync("src/data/endorsement.ts", "utf8");
if (/status:\s*"template"/.test(en)) {
  const m = "src/data/endorsement.ts  [vet endorsement is a template: no signed letter entered]";
  if (process.env.LAUNCH === "1") hits.push(m); else console.warn("\nWARNING: " + m + "\n");
}

// Launch gate: the site is a TEMPLATE until real BJFE-01 numbers are entered.
// Normal builds only warn. Set LAUNCH=1 (production deploy) to make it a hard failure.
const ev = readFileSync("src/data/evaluation.ts", "utf8");
if (/status:\s*"template"/.test(ev)) {
  const msg = "src/data/evaluation.ts  [status is 'template': evaluation numbers are placeholders]";
  if (process.env.LAUNCH === "1") hits.push(msg);
  else console.warn("\nWARNING: " + msg + "\n  Template build: fine for review, blocked when LAUNCH=1.\n");
}

if (hits.length) {
  console.error("\nClaims check failed:\n" + hits.map((h) => "  " + h).join("\n") + "\n");
  process.exit(1);
}
console.log("Claims check passed.");

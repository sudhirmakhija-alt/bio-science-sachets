// Fails the build if banned claims reappear. Run automatically via `prebuild`.
// Edit the list when the real position changes (e.g. a named vet endorses in writing), not to silence a hit.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const BANNED = [
  [/vet[- ]formulated|developed by vet|vet[- ]recommended|vet[- ]approved|veterinary[- ]grade|vet[- ]grade|clinical[- ]grade/i, "unsupported vet/clinical claim"],
  [/WHO-GMP|FAMI-QS|FDA[- ]registered/i, "certification we do not hold"],
  [/green[- ]lipped|mussel|\bGLM\b/i, "GLM is not in v8.5"],
  [/india.s first/i, "'India's first' is unverified"],
  [/anti-inflammatory/i, "disease-type claim"],
  [/\btoppers?\b/i, "category is supplement, not topper"],
  [/0% oxid|zero oxid|nitrogen[- ]flush/i, "oxidation/flush claim not supported (no flushing; shelf life untested)"],
  [/68[- ]dog|27\/32|27 of 32|BJFE-01.{0,40}(improved|completed|enrolled)/i, "placeholder evaluation numbers"],
  [/AAFCO|FEDIAF/i, "standards claim not verified for these products"],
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

// Evaluation gate
const ev = readFileSync("src/data/evaluation.ts", "utf8");
const pending = /status:\s*"pending"/.test(ev);
const hasResults = !/results:\s*\[\s*\]/.test(ev.replace(/as string\[\]/, ""));
if (pending && hasResults) hits.push("src/data/evaluation.ts  [status is pending but results are present]");

if (hits.length) {
  console.error("\nClaims check failed:\n" + hits.map((h) => "  " + h).join("\n") + "\n");
  process.exit(1);
}
console.log("Claims check passed.");

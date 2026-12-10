// One-shot: upload product images to Shopify and attach as the product's media.
// Run: node scripts/shopify-images.mjs   (reads .env: VITE_SHOPIFY_DOMAIN + SHOPIFY_CLIENT_ID/SECRET)
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }),
);
const DOMAIN = env.VITE_SHOPIFY_DOMAIN;
const grant = await fetch(`https://${DOMAIN}/admin/oauth/access_token`, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET, grant_type: "client_credentials" }),
}).then((r) => r.json());
if (!grant.access_token) throw new Error("Token grant failed: " + JSON.stringify(grant));
const TOKEN = grant.access_token;

const gql = async (query, variables) => {
  const j = await fetch(`https://${DOMAIN}/admin/api/2025-01/graphql.json`, {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": TOKEN },
    body: JSON.stringify({ query, variables }),
  }).then((r) => r.json());
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
};

const IMG_DIR = "/private/tmp/claude-501/-Users-sudhirmakhija-Documents-Claude-Projects-Code/b9916d7e-204b-44af-96ed-306f6bee6f56/scratchpad/shopify-img/";
const ITEMS = [
  { handle: "joint-balance", file: "joint-balance.jpg", alt: "BioLogica Joint Balance+ sachet pack" },
  { handle: "vital-balance", file: "vital-balance.jpg", alt: "BioLogica Vital Balance+ sachet pack" },
  { handle: "gut-balance",   file: "gut-balance.jpg",   alt: "BioLogica Gut Balance+ sachet pack" },
];

for (const it of ITEMS) {
  const bytes = readFileSync(IMG_DIR + it.file);
  const { products } = await gql(`query($q:String){ products(first:1, query:$q){ nodes { id media(first:5){ nodes { id } } } } }`, { q: `handle:${it.handle}` });
  const p = products.nodes[0]; if (!p) { console.warn("missing", it.handle); continue; }
  if (p.media.nodes.length) { console.log(`= ${it.handle} already has media, skipping`); continue; }

  const staged = await gql(`mutation($input: [StagedUploadInput!]!) {
    stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { message } }
  }`, { input: [{ resource: "IMAGE", filename: basename(it.file), mimeType: "image/jpeg", httpMethod: "POST", fileSize: String(bytes.length) }] });
  const t = staged.stagedUploadsCreate.stagedTargets[0];
  const form = new FormData();
  for (const { name, value } of t.parameters) form.append(name, value);
  form.append("file", new Blob([bytes], { type: "image/jpeg" }), basename(it.file));
  const up = await fetch(t.url, { method: "POST", body: form });
  if (!up.ok) throw new Error(`upload failed ${up.status}`);

  const m = await gql(`mutation($productId: ID!, $media: [CreateMediaInput!]!) {
    productCreateMedia(productId: $productId, media: $media) { media { id status } mediaUserErrors { message } }
  }`, { productId: p.id, media: [{ originalSource: t.resourceUrl, alt: it.alt, mediaContentType: "IMAGE" }] });
  if (m.productCreateMedia.mediaUserErrors.length) throw new Error(JSON.stringify(m.productCreateMedia.mediaUserErrors));
  console.log(`+ ${it.handle}: media ${m.productCreateMedia.media[0].status}`);
}
console.log("Done.");

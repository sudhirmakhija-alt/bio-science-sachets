// One-shot: create the 3 products × 2 pack variants and publish them to every sales channel.
// Run: node scripts/shopify-seed.mjs   (reads .env: VITE_SHOPIFY_DOMAIN, SHOPIFY_ADMIN_TOKEN)
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }),
);
const DOMAIN = env.VITE_SHOPIFY_DOMAIN;
if (!DOMAIN) throw new Error("Set VITE_SHOPIFY_DOMAIN in .env");

// Dev Dashboard apps have no static admin token: mint a 24h one via client-credentials grant.
let TOKEN = env.SHOPIFY_ADMIN_TOKEN;
if (!TOKEN) {
  const { SHOPIFY_CLIENT_ID: id, SHOPIFY_CLIENT_SECRET: secret } = env;
  if (!id || !secret) throw new Error("Set SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET in .env (app must be installed on the store)");
  const r = await fetch(`https://${DOMAIN}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: id, client_secret: secret, grant_type: "client_credentials" }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Token grant failed: ${JSON.stringify(j)}`);
  TOKEN = j.access_token;
  console.log("Minted admin token, scopes:", j.scope);
}

const gql = async (query, variables) => {
  const r = await fetch(`https://${DOMAIN}/admin/api/2025-01/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
};

const PRODUCTS = [
  { title: "Joint Balance+", handle: "joint-balance", sku: "BLP-JOINT", desc: "Joint supplement with fish oil omega-3 (EPA+DHA), Boswellia and undenatured type II collagen. 2 g sachets, dosed by body weight." },
  { title: "Gut Balance+",   handle: "gut-balance",   sku: "BLP-GUT",   desc: "100% vegetarian gut support and digestion topper. 2g sachets, dosed by body weight." },
  { title: "Vital Balance+", handle: "vital-balance", sku: "BLP-VITAL", desc: "Dehydrated organ-based daily vitality topper. 2g sachets, dosed by body weight." },
];
const PACKS = [
  { name: "30 sachets", price: "1899.00", suffix: "30" },
  { name: "60 sachets", price: "2999.00", suffix: "60" },
];

const { publications } = await gql(`{ publications(first: 20) { nodes { id name } } }`);
console.log("Publishing to:", publications.nodes.map((p) => p.name).join(", "));

for (const p of PRODUCTS) {
  const existing = await gql(`query($q:String){ products(first:1, query:$q){ nodes { id handle } } }`, { q: `handle:${p.handle}` });
  let productId = existing.products.nodes[0]?.id;

  if (productId) {
    console.log(`= ${p.title} exists (${productId}), skipping create`);
  } else {
    const c = await gql(`mutation($input: ProductInput!) {
      productCreate(input: $input) { product { id } userErrors { field message } }
    }`, { input: {
      title: p.title, handle: p.handle, descriptionHtml: `<p>${p.desc}</p>`,
      vendor: "BioLogica Pets", productType: "Pet Supplement", status: "ACTIVE",
      productOptions: [{ name: "Pack size", values: PACKS.map((k) => ({ name: k.name })) }],
    }});
    if (c.productCreate.userErrors.length) throw new Error(JSON.stringify(c.productCreate.userErrors));
    productId = c.productCreate.product.id;

    const v = await gql(`mutation($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkCreate(productId: $productId, variants: $variants, strategy: REMOVE_STANDALONE_VARIANT) {
        productVariants { id title price } userErrors { field message }
      }
    }`, { productId, variants: PACKS.map((k) => ({
      optionValues: [{ optionName: "Pack size", name: k.name }],
      price: k.price,
      inventoryItem: { sku: `${p.sku}-${k.suffix}`, tracked: false },
    }))});
    if (v.productVariantsBulkCreate.userErrors.length) throw new Error(JSON.stringify(v.productVariantsBulkCreate.userErrors));
    console.log(`+ ${p.title}:`, v.productVariantsBulkCreate.productVariants.map((x) => `${x.title} ₹${x.price}`).join(" / "));
  }

  const pub = await gql(`mutation($id: ID!, $input: [PublicationInput!]!) {
    publishablePublish(id: $id, input: $input) { userErrors { field message } }
  }`, { id: productId, input: publications.nodes.map((n) => ({ publicationId: n.id })) });
  if (pub.publishablePublish.userErrors.length) console.warn("  publish warnings:", pub.publishablePublish.userErrors);
}
console.log("Done.");

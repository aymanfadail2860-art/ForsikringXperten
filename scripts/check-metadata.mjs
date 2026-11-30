#!/usr/bin/env node
/**
 * Launch check: reads the metadata a deployed site ACTUALLY serves for the ad
 * landing pages (title, description, Open Graph and Twitter tags — what
 * Facebook and Instagram show in a link preview) and flags promises that need
 * the owner's documentation: percentages, "gratis", savings, response times,
 * certification, ratings.
 *
 *   node scripts/check-metadata.mjs https://<domæne>
 *
 * Exits 1 if any flagged wording is served, or if a page has no preview image.
 */
const base = (process.argv[2] ?? "").replace(/\/$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Brug: node scripts/check-metadata.mjs https://<domæne>");
  process.exit(2);
}
const PAGES = ["/erhverv", "/privat"];
const CLAIM = /(\d[\d.,]*\s?%|gratis|\bspar(e|er)?\b|besparelse|\bkr\.|24 timer|certificer|\d,\d\s?\/\s?5|uvildig)/gi;
const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

let problems = 0;
for (const path of PAGES) {
  const res = await fetch(base + path, { redirect: "follow" });
  const html = await res.text();
  console.log(`\n${path}  (HTTP ${res.status})`);
  const tags = {};
  const title = html.match(/<title>([\s\S]*?)<\/title>/);
  if (title) tags.title = decode(title[1]);
  for (const m of html.matchAll(/<meta\s+(?:property|name)="([^"]+)"\s+content="([^"]*)"/g)) {
    if (/^(og:|twitter:|description$)/.test(m[1]) && !(m[1] in tags)) tags[m[1]] = decode(m[2]);
  }
  for (const [k, v] of Object.entries(tags)) {
    const hits = [...new Set((v.match(CLAIM) ?? []).map((h) => h.toLowerCase()))];
    if (hits.length) problems++;
    console.log(`  ${k.padEnd(20)} ${v}${hits.length ? `   <-- ${hits.join(", ")}` : ""}`);
  }
  if (!tags["og:image"]) {
    problems++;
    console.log("  og:image mangler");
  } else {
    const served = new URL(tags["og:image"]);
    if (served.origin !== new URL(base).origin) {
      problems++;
      console.log(`  <-- billedets adresse peger på ${served.origin}, ikke ${base} (sæt NEXT_PUBLIC_SITE_URL)`);
    }
    // The image itself, fetched from the site being checked.
    try {
      const img = await fetch(base + served.pathname + served.search);
      console.log(`  billede via ${base}: HTTP ${img.status} ${img.headers.get("content-type")}`);
      if (!img.ok) problems++;
    } catch (e) {
      problems++;
      console.log(`  billede kunne ikke hentes: ${e.cause?.code ?? e.message}`);
    }
  }
}
console.log(problems ? `\n${problems} fund kræver stillingtagen.` : "\nIngen løfter i metadata.");
process.exit(problems ? 1 : 0);

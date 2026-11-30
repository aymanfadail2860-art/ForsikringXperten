// ForsikringsXperten — Meta-annoncer (6 koncepter × feed 1080×1350 + stories 1080×1920).
// Tegner hvert motiv i HTML/CSS/SVG med brandets skrift, farver og originale logo,
// renderer til PNG med Playwright og kontrollerer skrift, tegn, beskæring og sikre zoner.
//
//   node marketing/meta-annoncer/kilde/generate.mjs
//
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..");
const HTML_DIR = join(HERE, "html");
mkdirSync(HTML_DIR, { recursive: true });

const C = {
  navy: "#011831",
  navySoft: "#0b2846",
  green: "#3aac3e",
  green700: "#287a2b",
  canvas: "#fbfcfd",
  ink: "#1d2733",
  pencil: "#3c3f44",
};

// Formats. Stories/Reels: tekst og logo holdes inden for top 270 px og bund 670 px
// (Metas brugerflade i Reels dækker mest) og 64 px fra siderne.
const FORMATS = {
  feed: { w: 1080, h: 1350, safe: { top: 64, bottom: 64, side: 64 } },
  stories: { w: 1080, h: 1920, safe: { top: 270, bottom: 670, side: 64 } },
};

/* ------------------------------------------------------------------ */
/* Shared building blocks                                              */
/* ------------------------------------------------------------------ */

const fontFaces = `
@font-face{font-family:Jakarta;font-weight:500;src:url(../fonts/plus-jakarta-sans-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:Jakarta;font-weight:600;src:url(../fonts/plus-jakarta-sans-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:Jakarta;font-weight:700;src:url(../fonts/plus-jakarta-sans-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:Jakarta;font-weight:800;src:url(../fonts/plus-jakarta-sans-latin-800-normal.woff2) format("woff2")}
@font-face{font-family:Caveat;font-weight:500;src:url(../fonts/caveat-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:Caveat;font-weight:700;src:url(../fonts/caveat-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:Plex;font-weight:400;src:url(../fonts/ibm-plex-mono-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:Plex;font-weight:600;src:url(../fonts/ibm-plex-mono-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:Plex;font-weight:700;src:url(../fonts/ibm-plex-mono-latin-700-normal.woff2) format("woff2")}
`;

const baseCss = (f) => `
${fontFaces}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${f.w}px;height:${f.h}px;overflow:hidden;background:${C.canvas}}
body{position:relative;font-family:Jakarta,sans-serif;color:${C.navy};-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.abs{position:absolute}
.hook{font-weight:800;letter-spacing:-0.03em;line-height:1.04}
.logo{position:absolute;display:flex;align-items:center;gap:14px;background:#fff;border-radius:18px;padding:16px 22px;box-shadow:0 10px 30px -12px rgba(1,24,49,.45)}
.logo img.s{height:58px;width:auto}
.logo img.w{height:26px;width:auto}
.paper{background:#fffdf8;box-shadow:0 2px 0 rgba(0,0,0,.04),0 30px 60px -25px rgba(0,0,0,.55),0 8px 18px -8px rgba(0,0,0,.35)}
.pencil{font-family:Caveat,cursive;font-weight:700;color:${C.pencil}}
.blank{display:inline-block;vertical-align:baseline;border-bottom-style:solid}
`;

const logo = (style) =>
  `<div class="logo" data-check="logo" style="${style}"><img class="s" src="../brand/forsikringsxperten-skjold.png" alt=""><img class="w" src="../brand/forsikringsxperten-ordmaerke.png" alt=""></div>`;

/** Full-bleed texture as inline SVG. */
const texture = (id, w, h, { base, freq, oct = 4, seed = 3, opacity = 0.55, blend = "multiply", stretch }) => `
<svg class="abs" style="left:0;top:0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" ${stretch ? `stitchTiles="stitch"` : ""}/>
    <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"/>
  </filter></defs>
  <rect width="${w}" height="${h}" fill="${base}"/>
  <rect width="${w}" height="${h}" filter="url(#${id})" opacity="${opacity}" style="mix-blend-mode:${blend}"/>
</svg>`;

const wood = (w, h, tone = "#b98a5c", seed = 5) =>
  texture(`wood${seed}`, w, h, { base: tone, freq: "0.0025 0.11", oct: 5, seed, opacity: 0.62 }) +
  // planks
  `<svg class="abs" style="left:0;top:0" width="${w}" height="${h}">${Array.from({ length: 6 }, (_, i) => `<rect x="0" y="${Math.round((h / 5.2) * (i + 1))}" width="${w}" height="3" fill="rgba(60,35,15,.28)"/>`).join("")}</svg>` +
  `<div class="abs" style="inset:0;background:radial-gradient(120% 90% at 50% 40%,rgba(255,255,255,.10),rgba(0,0,0,.22))"></div>`;

const concrete = (w, h) =>
  texture("conc", w, h, { base: "#77797b", freq: "0.85", oct: 3, seed: 11, opacity: 0.45 }) +
  texture("conc2", w, h, { base: "transparent", freq: "0.006", oct: 3, seed: 4, opacity: 0.35, blend: "soft-light" }) +
  `<div class="abs" style="inset:0;background:radial-gradient(110% 80% at 50% 45%,rgba(255,255,255,.08),rgba(0,0,0,.30))"></div>`;

/** Yellow folding ruler (tommestok): 20 cm segments, mm/cm ticks, a number every 10 cm. */
function ruler({ x, y, len, rot }) {
  const cm = 14, seg = 20 * cm;
  const n = Math.ceil(len / seg);
  let parts = "";
  for (let s = 0; s < n; s++) {
    const sx = s * seg;
    parts += `<rect x="${sx + 1}" y="0" width="${seg - 2}" height="62" rx="3" fill="#f2c230" stroke="#c99a12" stroke-width="2"/>`;
    for (let i = 0; i < 20; i++) {
      const c = s * 20 + i;
      const big = c % 10 === 0, mid = c % 5 === 0;
      parts += `<rect x="${sx + i * cm}" y="0" width="${big ? 3 : 2}" height="${big ? 30 : mid ? 22 : 14}" fill="#1b1b1b"/>`;
      if (big && c > 0) parts += `<text x="${sx + i * cm + 6}" y="54" font-family="Jakarta" font-weight="800" font-size="22" fill="#1b1b1b">${c}</text>`;
    }
    parts += `<circle cx="${sx + seg - 9}" cy="31" r="6" fill="#d1d1d1" stroke="#8a8a8a"/>`;
  }
  return `<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);transform-origin:0 0;filter:drop-shadow(0 12px 10px rgba(0,0,0,.45))" width="${n * seg}" height="64">${parts}</svg>`;
}

/* ------------------------------------------------------------------ */
/* The six concepts                                                    */
/* ------------------------------------------------------------------ */

const ADS = [];

/* E1 — Regneeksempel (Lars-casen er ikke dokumenteret) ---------------- */
ADS.push({
  id: "e1-regneeksempel",
  render(fmt) {
    const f = FORMATS[fmt];
    const story = fmt === "stories";
    const cardW = 900, cardX = (f.w - cardW) / 2;
    const cardY = story ? 400 : 120;
    const cardH = story ? 830 : 930;
    return `
${wood(f.w, f.h, "#bf8f5f", 5)}
${ruler({ x: story ? -40 : -60, y: story ? 1330 : 1150, len: 1400, rot: -9 })}
<div class="abs" style="left:${story ? 700 : 760}px;top:${story ? 1255 : 1060}px;width:300px;height:22px;border-radius:4px;background:linear-gradient(#d8402f,#a72c20);transform:rotate(-24deg);box-shadow:0 10px 14px -6px rgba(0,0,0,.5)"><div style="position:absolute;right:-26px;top:5px;border-left:30px solid #e6c9a0;border-top:6px solid transparent;border-bottom:6px solid transparent"></div></div>
<div class="abs paper" style="left:${cardX}px;top:${cardY}px;width:${cardW}px;height:${cardH}px;transform:rotate(-1.6deg);border-radius:6px;padding:56px 64px 0">
  <div style="background:repeating-linear-gradient(transparent 0 61px,rgba(1,24,49,.07) 61px 63px);position:absolute;inset:0;border-radius:6px"></div>
  <div data-check="text" style="position:relative;display:inline-block;border:5px solid ${C.green700};color:${C.green700};border-radius:12px;padding:8px 20px 6px;font-weight:800;font-size:40px;letter-spacing:.06em;transform:rotate(-3deg)">REGNEEKSEMPEL</div>
  <div data-check="text" class="pencil" style="position:relative;font-size:56px;margin-top:26px;line-height:1;white-space:nowrap">1.000 kr. mindre om måneden × 12 =</div>
  <div data-check="text" class="hook" style="position:relative;font-size:160px;margin-top:10px;white-space:nowrap;letter-spacing:-0.04em">12.000 kr.</div>
  <div data-check="text" style="position:relative;font-weight:700;font-size:54px;margin-top:4px;color:${C.navySoft}">om året</div>
  <div style="position:relative;height:5px;width:160px;background:${C.green};margin:${story ? 34 : 44}px 0 ${story ? 30 : 36}px;border-radius:3px"></div>
  <div data-check="text" class="hook" style="position:relative;font-size:${story ? 58 : 62}px">Hvad ville 1.000 kr. mindre om måneden betyde for dit firma?</div>
</div>
${logo(story ? `left:${f.safe.side}px;top:${f.safe.top}px` : `right:64px;bottom:72px`)}
`;
  },
});

/* E2 — Du tjekker prisen på materialer ------------------------------ */
const quoteRows = [
  ["Konstruktionstræ 45×95 mm", "8.450", "7.920"],
  ["Gipsplader 13 mm, 60 stk.", "3.980", "3.640"],
  ["Isolering 95 mm, 12 pk.", "5.670", "5.190"],
  ["Skruer og beslag", "1.215", null],
  ["Fragt", "650", "0"],
];
ADS.push({
  id: "e2-materialepriser",
  render(fmt) {
    const f = FORMATS[fmt];
    const story = fmt === "stories";
    const bandTop = story ? f.safe.top : 0;
    const bandH = story ? 440 : 360;
    const deskTop = story ? 0 : 0;
    const docY = story ? 770 : 410;
    const rows = quoteRows
      .map(
        ([t, old, nu]) => `<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #ece6da;padding:13px 0;font-size:25px;font-weight:600;color:${C.ink}">
          <span>${t}</span><span style="position:relative;font-variant-numeric:tabular-nums">${old}${nu !== null ? `<span style="position:absolute;left:-6px;right:-6px;top:52%;height:3px;background:${C.pencil};transform:rotate(-4deg);opacity:.85"></span><span class="pencil" style="position:absolute;right:-6px;top:-34px;font-size:40px;white-space:nowrap">${nu}</span>` : `<span class="pencil" style="position:absolute;right:-34px;top:-14px;font-size:40px">✓</span>`}</span></div>`,
      )
      .join("");
    return `
${wood(f.w, f.h, "#a87a4d", 9)}
<div class="abs" style="left:0;top:${story ? 0 : 0};width:${f.w}px;height:${bandTop + bandH}px;background:${C.navy}"></div>
<div class="abs" style="left:${f.safe.side}px;top:${bandTop + (story ? 130 : 74)}px;width:${f.w - 2 * f.safe.side}px">
  <div data-check="text" class="hook" style="font-size:${story ? 64 : 66}px;color:#fff">Du tjekker prisen på materialer.</div>
  <div data-check="text" class="hook" style="font-size:${story ? 64 : 66}px;color:${C.green};margin-top:14px">Hvornår tjekkede du sidst firmaets forsikringer?</div>
</div>
<div class="abs paper" style="left:${story ? 40 : 60}px;top:${docY}px;width:${story ? 640 : 620}px;padding:40px 52px 44px;border-radius:4px;transform:rotate(-3deg)${story ? " scale(.82)" : ""};transform-origin:0 0">
  <div style="font-weight:800;font-size:34px;color:${C.ink}">Tilbud · byggematerialer</div>
  <div style="font-weight:500;font-size:21px;color:#6b7280;margin:6px 0 16px">Tømmerhandel · gælder 14 dage</div>
  ${rows}
  <div style="display:flex;justify-content:space-between;padding-top:16px;font-weight:800;font-size:28px;color:${C.ink}"><span>I alt ekskl. moms</span><span style="position:relative">19.965<span style="position:absolute;inset:-14px -22px;border:3px solid ${C.pencil};border-radius:50%;transform:rotate(-6deg);opacity:.8"></span></span></div>
  <div class="pencil" style="font-size:44px;margin-top:22px;transform:rotate(-2deg)">Ringet og forhandlet – 18.600 kr.</div>
</div>
<div class="abs" style="left:${story ? 640 : 700}px;top:${story ? 990 : 860}px;width:340px;height:240px;transform:rotate(7deg);filter:drop-shadow(0 26px 22px rgba(0,0,0,.5))">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,#fdfcf8 0 49.5%,#ecebe5 50.5% 100%);border-radius:3px"></div>
  <div style="position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(0,0,0,.12)"></div>
  <div style="position:absolute;left:28px;top:24px;width:120px;height:20px;background:#d9dde3;border-radius:3px"></div>
  <div style="position:absolute;left:28px;top:54px;font-weight:800;font-size:27px;color:${C.ink};line-height:1.15">Forsikrings-<br>opkrævning</div>
  <div style="position:absolute;left:28px;top:160px;font-weight:600;font-size:19px;color:#6b7280">Erhverv · årlig præmie</div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(rgba(0,0,0,.10),rgba(0,0,0,0) 30%),#e6e4dd;border-top:1px solid rgba(0,0,0,.18)"></div>
</div>
<div class="abs" style="left:${story ? 150 : 110}px;top:${story ? 1340 : 1215}px;width:520px;height:30px;border-radius:5px;background:linear-gradient(#e0a24a,#b9772a);transform:rotate(-8deg);box-shadow:0 12px 12px -6px rgba(0,0,0,.5)"><div style="position:absolute;left:-40px;top:3px;border-right:44px solid #e9cfa7;border-top:12px solid transparent;border-bottom:12px solid transparent"></div><div style="position:absolute;left:-46px;top:12px;border-right:10px solid #3b3b3b;border-top:3px solid transparent;border-bottom:3px solid transparent"></div></div>
${logo(story ? `left:${f.safe.side}px;top:${f.safe.top}px` : `right:64px;bottom:72px`)}
`;
  },
});

/* E3 — Maskinen er solgt --------------------------------------------- */
ADS.push({
  id: "e3-maskinen-er-solgt",
  render(fmt) {
    const f = FORMATS[fmt];
    const story = fmt === "stories";
    const fpW = story ? 720 : 760, fpH = story ? 470 : 470;
    const fpX = (f.w - fpW) / 2, fpY = story ? 840 : 560;
    const bolts = [[60, 60], [fpW - 60, 60], [60, fpH - 60], [fpW - 60, fpH - 60]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#2b2c2e"/><circle cx="${x}" cy="${y}" r="9" fill="#9a9b9d"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#d7d7d7"/>`)
      .join("");
    return `
${concrete(f.w, f.h)}
<svg class="abs" style="left:0;top:0" width="${f.w}" height="${f.h}">
  <defs>
    <filter id="dust" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="8"/><feColorMatrix type="matrix" values="0 0 0 0 0.88  0 0 0 0 0.85  0 0 0 0 0.78  0 0 0 3.2 -1.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <!-- yellow floor marking around the old machine -->
  <rect x="${fpX - 70}" y="${fpY - 70}" width="${fpW + 140}" height="${fpH + 140}" fill="none" stroke="#e8b923" stroke-width="22" stroke-dasharray="120 30" opacity=".85"/>
  <!-- sawdust and grime everywhere the machine did not stand -->
  <rect x="0" y="0" width="${f.w}" height="${f.h}" fill="#fff" filter="url(#dust)" opacity=".5"/>
  <rect x="${fpX - 18}" y="${fpY - 18}" width="${fpW + 36}" height="${fpH + 36}" fill="none" stroke="#efe9da" stroke-width="26" filter="url(#soft)" opacity=".95"/>
  <!-- the cleaner, darker footprint where the machine stood, with an old oil stain -->
  <rect x="${fpX}" y="${fpY}" width="${fpW}" height="${fpH}" fill="#56585b"/>
  <ellipse cx="${fpX + fpW * 0.62}" cy="${fpY + fpH * 0.55}" rx="${fpW * 0.16}" ry="${fpH * 0.13}" fill="#3d3f42" filter="url(#soft)" opacity=".8"/>
  <rect x="${fpX}" y="${fpY}" width="${fpW}" height="${fpH}" fill="none" stroke="#e2dccb" stroke-width="4" opacity=".9"/>
  <g transform="translate(${fpX},${fpY})">${bolts}</g>
  <!-- power socket and loose cable end at the wall side -->
  <path d="M ${fpX + fpW - 120} ${fpY - 6} C ${fpX + fpW - 80} ${fpY - 120}, ${fpX + fpW + 60} ${fpY - 60}, ${fpX + fpW + 40} ${fpY - 190}" stroke="#151515" stroke-width="14" fill="none" stroke-linecap="round"/>
  <rect x="${fpX + fpW + 22}" y="${fpY - 236}" width="40" height="54" rx="6" fill="#202020"/>
</svg>
<div class="abs" style="left:${f.safe.side}px;top:${story ? f.safe.top + 130 : 84}px;width:${f.w - 2 * f.safe.side}px">
  <div data-check="text" class="hook" style="font-size:${story ? 96 : 100}px;color:#fff;text-shadow:0 3px 18px rgba(0,0,0,.35)">Maskinen er solgt.</div>
  <div data-check="text" class="hook" style="font-size:${story ? 70 : 72}px;color:#fff;margin-top:18px;text-shadow:0 3px 18px rgba(0,0,0,.35)">Er forsikringen<br>fulgt med?</div>
  <div style="height:8px;width:180px;background:${C.green};border-radius:4px;margin-top:26px"></div>
</div>
${logo(story ? `left:${f.safe.side}px;top:${f.safe.top}px` : `left:64px;bottom:72px`)}
`;
  },
});

/* P1 — Betaler du for meget for din bilforsikring? -------------------- */
// Front view of an ordinary car parked in a Danish driveway (yellow brick,
// white garage door, grey pavers). The price tag hangs from the rear-view
// mirror inside the windscreen.
const CAR_W = 940, CAR_H = 700; // viewBox
function car(scale) {
  return `<svg width="${CAR_W * scale}" height="${CAR_H * scale}" viewBox="0 0 ${CAR_W} ${CAR_H}" style="display:block;filter:drop-shadow(0 26px 22px rgba(0,0,0,.35))">
  <defs>
    <linearGradient id="paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa6b2"/><stop offset=".55" stop-color="#6f7c89"/><stop offset="1" stop-color="#55616d"/></linearGradient>
    <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b4bf"/><stop offset="1" stop-color="#7d8995"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2c38"/><stop offset="1" stop-color="#3d5163"/></linearGradient>
  </defs>
  <ellipse cx="470" cy="676" rx="450" ry="22" fill="rgba(0,0,0,.38)"/>
  <rect x="88" y="560" width="132" height="120" rx="20" fill="#1c1e21"/>
  <rect x="720" y="560" width="132" height="120" rx="20" fill="#1c1e21"/>
  <path d="M250 22 Q470 0 690 22 L800 334 L140 334 Z" fill="url(#paint)"/>
  <path d="M272 48 Q470 30 668 48 L768 318 L172 318 Z" fill="url(#glass)"/>
  <path d="M300 60 L400 54 L300 312 L196 314 Z" fill="rgba(255,255,255,.07)"/>
  <rect x="44" y="300" width="104" height="58" rx="18" fill="#6f7c89"/>
  <rect x="792" y="300" width="104" height="58" rx="18" fill="#6f7c89"/>
  <path d="M140 334 L800 334 L900 430 L40 430 Z" fill="url(#hood)"/>
  <rect x="30" y="420" width="880" height="200" rx="56" fill="url(#paint)"/>
  <path d="M70 452 L262 446 L250 506 L78 506 Z" fill="#eef2f5" stroke="#8d98a3" stroke-width="5"/>
  <path d="M870 452 L678 446 L690 506 L862 506 Z" fill="#eef2f5" stroke="#8d98a3" stroke-width="5"/>
  <rect x="320" y="462" width="300" height="58" rx="16" fill="#262b31"/>
  <g stroke="#3c434b" stroke-width="5">${[0, 1, 2].map((i) => `<line x1="338" y1="${478 + i * 13}" x2="602" y2="${478 + i * 13}"/>`).join("")}</g>
  <rect x="345" y="540" width="250" height="58" rx="6" fill="#fff" stroke="#c8102e" stroke-width="5"/>
  <rect x="348" y="543" width="34" height="52" fill="#003399"/>
  <text x="365" y="586" text-anchor="middle" font-family="Jakarta" font-weight="700" font-size="16" fill="#ffd700">DK</text>
  <text x="490" y="582" text-anchor="middle" font-family="Jakarta" font-weight="800" font-size="36" fill="#1b1b1b" letter-spacing="2">AB 12 345</text>
  <rect x="425" y="58" width="90" height="28" rx="9" fill="#0d0f12"/>
  <rect x="466" y="86" width="8" height="14" fill="#0d0f12"/>
</svg>`;
}
function driveway(f, groundY) {
  const W = f.w, H = f.h;
  const brick = [];
  for (let y = 0; y < groundY; y += 34) {
    brick.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(120,92,40,.35)" stroke-width="3"/>`);
    for (let c = 0; c < 12; c++) { const x = c * 110 + ((y / 34) % 2 ? 55 : 0); brick.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 34}" stroke="rgba(120,92,40,.35)" stroke-width="3"/>`); }
  }
  const pav = [];
  for (let r = 0; r < 30; r++) {
    const y = groundY + r * 48;
    if (y > H) break;
    pav.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(55,55,55,.28)" stroke-width="3"/>`);
    for (let c = 0; c < 10; c++) { const x = c * 140 + (r % 2 ? 70 : 0); pav.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 48}" stroke="rgba(55,55,55,.24)" stroke-width="3"/>`); }
  }
  return `
<div class="abs" style="left:0;top:0;width:${W}px;height:${groundY}px;background:#d8b468"></div>
${texture("brick", W, groundY, { base: "transparent", freq: "0.6", oct: 2, seed: 2, opacity: 0.3 })}
<svg class="abs" style="left:0;top:0" width="${W}" height="${groundY}">${brick.join("")}</svg>
<div class="abs" style="left:${W / 2 - 450}px;top:${groundY - 640}px;width:900px;height:640px;background:repeating-linear-gradient(#f3f2ee 0 60px,#d6d5cf 60px 64px);box-shadow:inset 0 0 0 16px #e9e8e2"></div>
<div class="abs" style="left:0;top:${groundY}px;width:${W}px;height:${H - groundY}px;background:#a7a6a2"></div>
${texture("pav", W, H, { base: "transparent", freq: "0.9", oct: 2, seed: 6, opacity: 0.22 })}
<svg class="abs" style="left:0;top:0" width="${W}" height="${H}">${pav.join("")}</svg>`;
}
ADS.push({
  id: "p1-bilforsikring",
  render(fmt) {
    const f = FORMATS[fmt];
    const story = fmt === "stories";
    const scale = 1.06;
    const carX = (f.w - CAR_W * scale) / 2;
    const carY = story ? 640 : 330;
    const groundY = carY + 640 * scale;
    // mirror stem bottom in page coordinates
    const mx = carX + 470 * scale, my = carY + 100 * scale;
    const tagW = 390, tagH = 214;
    const tagX = mx - tagW / 2, tagY = carY + 112 * scale;
    return `
${driveway(f, groundY)}
<div class="abs" style="left:${carX}px;top:${carY}px">${car(scale)}</div>
<svg class="abs" style="left:0;top:0" width="${f.w}" height="${f.h}"><path d="M ${mx} ${my} L ${mx - 60} ${tagY + 14} M ${mx} ${my} L ${mx + 60} ${tagY + 14}" stroke="#e9e9e9" stroke-width="3"/></svg>
<div class="abs" style="left:${tagX}px;top:${tagY}px;width:${tagW}px;height:${tagH}px;transform:rotate(-3deg);transform-origin:50% 0;filter:drop-shadow(0 14px 12px rgba(0,0,0,.5))">
  <div style="position:absolute;inset:0;background:#fff;border-radius:18px;clip-path:polygon(12% 0,88% 0,100% 20%,100% 100%,0 100%,0 20%)"></div>
  <div style="position:absolute;left:50%;top:14px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#c5ccd3;box-shadow:inset 0 0 0 5px #e6e9ec"></div>
  <div data-check="text" style="position:absolute;left:0;right:0;top:42px;text-align:center;font-weight:800;font-size:30px;color:${C.green700}">Bilforsikring</div>
  <div data-check="text" style="position:absolute;left:0;right:0;top:80px;text-align:center;font-weight:800;font-size:74px;color:${C.navy};letter-spacing:-.03em;line-height:1;white-space:nowrap"><span class="blank" style="width:160px;border-bottom-width:8px;border-color:${C.navy};margin-right:14px"></span>kr.</div>
  <div data-check="text" style="position:absolute;left:0;right:0;top:160px;text-align:center;font-weight:700;font-size:32px;color:${C.navySoft}">om året</div>
</div>
<div class="abs" style="left:0;top:0;width:${f.w}px;height:${story ? 640 : 330}px;background:linear-gradient(${C.canvas} 0 ${story ? 90 : 84}%,rgba(251,252,253,0))"></div>
<div class="abs" style="left:${f.safe.side}px;top:${story ? f.safe.top + 120 : 74}px;width:${f.w - 2 * f.safe.side}px">
  <div data-check="text" class="hook" style="font-size:${story ? 84 : 82}px">Betaler du for meget for din bilforsikring?</div>
</div>
${logo(story ? `left:${f.safe.side}px;top:${f.safe.top}px` : `left:64px;bottom:72px`)}
`;
  },
});

/* P2 — Ti år i samme selskab ----------------------------------------- */
ADS.push({
  id: "p2-ti-aar-samme-selskab",
  render(fmt) {
    const f = FORMATS[fmt];
    const story = fmt === "stories";
    const baseX = story ? 150 : 150, baseY = story ? 664 : 470;
    const years = Array.from({ length: 10 }, (_, i) => 2016 + i);
    const stack = years
      .map((y, i) => {
        const off = (9 - i) * (story ? 30 : 36);
        return `<div class="abs paper" style="left:${baseX + 40}px;top:${baseY + off}px;width:620px;height:430px;border-radius:3px;transform:rotate(${(i % 3) - 1.2}deg);box-shadow:0 2px 4px rgba(0,0,0,.18)">
          <div style="position:absolute;right:-118px;top:10px;width:118px;height:${story ? 30 : 32}px;background:#fffdf8;border-radius:0 6px 6px 0;box-shadow:2px 2px 4px rgba(0,0,0,.15);font-family:Plex;font-weight:600;font-size:${story ? 21 : 22}px;line-height:${story ? 30 : 32}px;padding-left:14px;color:${C.ink}">${y}</div></div>`;
      })
      .reverse()
      .join("");
    const openY = baseY + 10 * (story ? 30 : 36) + (story ? 0 : 30);
    return `
${wood(f.w, f.h, "#d8b48a", 13)}
<div class="abs" style="left:${story ? 800 : 800}px;top:${story ? 1300 : 220}px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#4a2c17 0 52%,#f3f0ea 53% 66%,#e2ddd3 67% 70%,transparent 71%);filter:drop-shadow(0 16px 14px rgba(0,0,0,.35))"></div>
${stack}
<div class="abs paper" style="left:${baseX - 40}px;top:${openY}px;width:700px;height:${story ? 300 : 370}px;border-radius:3px;transform:rotate(-2.5deg);padding:${story ? "26px 40px" : "34px 44px"}">
  <div style="display:flex;justify-content:space-between;font-weight:800;font-size:31px;color:${C.ink}"><span>Forsikringsopkrævning</span><span style="font-family:Plex;font-weight:600">2026</span></div>
  <div style="font-weight:500;font-size:21px;color:#6b7280;margin-top:4px">Kundenummer 0000 · betales senest 1. februar</div>
  <div style="margin-top:${story ? 10 : 20}px;font-weight:600;font-size:23px;color:${C.ink};line-height:1.7">Bil · Hus · Indbo · Ulykke</div>
  <div data-check="text" style="margin-top:${story ? 8 : 14}px;display:flex;justify-content:space-between;align-items:baseline;border-top:3px solid ${C.ink};padding-top:${story ? 8 : 14}px">
    <span style="font-weight:800;font-size:30px;color:${C.ink}">Årlig pris</span>
    <span class="pencil" style="font-size:58px"><span class="blank" style="width:170px;border-bottom-width:4px;border-color:${C.pencil};margin-right:12px"></span>kr.</span>
  </div>
  ${story ? "" : `<div class="pencil" style="font-size:40px;margin-top:6px;text-align:right;transform:rotate(-2deg)">Er det stadig en god pris?</div>`}
</div>
<div class="abs" style="left:0;top:0;width:${f.w}px;height:${story ? 690 : 400}px;background:linear-gradient(${C.navy} 0 ${story ? 88 : 80}%,rgba(1,24,49,0))"></div>
<div class="abs" style="left:${f.safe.side}px;top:${story ? f.safe.top + 120 : 66}px;width:${f.w - 2 * f.safe.side}px">
  <div data-check="text" class="hook" style="font-size:${story ? 64 : 68}px;color:#fff">Samme forsikringsselskab<br>i ti år.</div>
  <div data-check="text" class="hook" style="font-size:${story ? 64 : 68}px;color:${C.green};margin-top:12px">Hvornår tjekkede du sidst prisen?</div>
</div>
${logo(story ? `left:${f.safe.side}px;top:${f.safe.top}px` : `right:64px;bottom:72px`)}
`;
  },
});

/* P3 — Kassebon: hvad koster dine forsikringer tilsammen? ------------ */
ADS.push({
  id: "p3-samlet-aarspris",
  render(fmt) {
    const f = FORMATS[fmt];
    const story = fmt === "stories";
    const rW = 640, rX = (f.w - rW) / 2 + (story ? 0 : 60);
    const rY = story ? 560 : 340;
    const line = (t) => `<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:38px;padding:9px 0"><span>${t}</span><span style="color:#555"><span class="blank" style="width:150px;border-bottom-width:3px;border-color:#777;margin-right:12px"></span>kr.</span></div>`;
    const zig = (pos) => `<div style="position:absolute;left:0;right:0;${pos}:-18px;height:20px;background:linear-gradient(135deg,transparent 50%,#fbfaf6 50%) 0 0/24px 20px,linear-gradient(225deg,transparent 50%,#fbfaf6 50%) 0 0/24px 20px;${pos === "top" ? "transform:scaleY(-1)" : ""}"></div>`;
    return `
<div class="abs" style="inset:0;background:#dfe3e6"></div>
${texture("stone", f.w, f.h, { base: "transparent", freq: "0.012", oct: 4, seed: 21, opacity: 0.35, blend: "multiply" })}
${texture("stone2", f.w, f.h, { base: "transparent", freq: "0.9", oct: 1, seed: 3, opacity: 0.12, blend: "multiply" })}
<div class="abs" style="left:${rX}px;top:${rY}px;width:${rW}px;transform:rotate(${story ? -1.5 : -3}deg);filter:drop-shadow(0 30px 26px rgba(0,0,0,.35))">
  <div style="position:relative;background:#fbfaf6;padding:44px 50px 50px;font-family:Plex;color:#222">
    ${zig("top")}${zig("bottom")}
    <div style="text-align:center;font-weight:700;font-size:34px;letter-spacing:.12em">FORSIKRINGER</div>
    <div style="text-align:center;font-size:24px;color:#666;margin-top:4px">ÅRSOVERSIGT · DIN HUSSTAND</div>
    <div style="border-top:3px dashed #999;margin:22px 0 12px"></div>
    <div data-check="text">${line("Bil")}${line("Hus")}${line("Indbo")}${line("Ulykke")}</div>
    <div style="border-top:3px dashed #999;margin:16px 0 18px"></div>
    <div data-check="text" style="font-weight:700;font-size:44px">I alt pr. år:</div>
    <div data-check="text" style="font-family:Jakarta;font-weight:800;font-size:${story ? 128 : 122}px;letter-spacing:-.03em;line-height:1.05;color:${C.navy};margin-top:8px;white-space:nowrap"><span class="blank" style="width:${story ? 300 : 290}px;border-bottom-width:10px;border-color:${C.navy};margin-right:22px"></span>kr.</div>
    <div style="border-top:3px dashed #999;margin:18px 0 14px"></div>
    <div style="text-align:center;font-size:22px;color:#666">TAK FORDI DU BETALER HVERT ÅR</div>
  </div>
</div>
<div class="abs" style="left:${f.safe.side}px;top:${story ? f.safe.top + 120 : 70}px;width:${f.w - 2 * f.safe.side}px">
  <div data-check="text" class="hook" style="font-size:${story ? 68 : 72}px">Hvad koster dine forsikringer<br><span style="color:${C.green700}">tilsammen</span> om året?</div>
</div>
${logo(story ? `left:${f.safe.side}px;top:${f.safe.top}px` : `left:64px;bottom:72px`)}
`;
  },
});

/* ------------------------------------------------------------------ */
/* Render + checks                                                     */
/* ------------------------------------------------------------------ */

const { chromium } = require("/home/user/ForsikringXperten/crm/node_modules/playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
const report = [];
for (const ad of ADS) {
  for (const fmt of ["feed", "stories"]) {
    const f = FORMATS[fmt];
    const html = `<!doctype html><html lang="da"><head><meta charset="utf-8"><style>${baseCss(f)}</style></head><body>${ad.render(fmt)}</body></html>`;
    const file = join(HTML_DIR, `${ad.id}-${fmt}.html`);
    writeFileSync(file, html);
    const page = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 1 });
    await page.goto("file://" + file);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const check = await page.evaluate(({ f }) => {
      const fonts = [];
      for (const el of document.querySelectorAll("body *")) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(el);
        const fam = cs.fontFamily.split(",")[0].replace(/"/g, "").trim();
        const spec = `${cs.fontWeight} 40px ${fam}`;
        if (!fonts.some(([s]) => s === spec)) fonts.push([spec, document.fonts.check(spec, "æøåÆØÅ 12.000 kr.")]);
      }
      const imgs = [...document.images].map((i) => [i.getAttribute("src"), i.complete && i.naturalWidth > 0]);
      const issues = [];
      for (const el of document.querySelectorAll("[data-check]")) {
        const r = el.getBoundingClientRect();
        const label = (el.textContent || el.dataset.check).trim().slice(0, 40);
        if (r.left < f.safe.side - 1 || r.right > f.w - f.safe.side + 1 || r.top < f.safe.top - 1 || r.bottom > f.h - f.safe.bottom + 1)
          issues.push(`uden for sikker zone: "${label}" [${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}]`);
        if (el.scrollWidth > el.clientWidth + 1) issues.push(`tekst for bred: "${label}"`);
      }
      return { fonts, imgs, issues };
    }, { f });
    const png = join(OUT, fmt, `${ad.id}-${fmt}-${f.w}x${f.h}.png`);
    await page.screenshot({ path: png, clip: { x: 0, y: 0, width: f.w, height: f.h } });
    await page.close();
    report.push({ ad: ad.id, fmt, png, ...check });
  }
}
await browser.close();
writeFileSync(join(HTML_DIR, "kontrol.json"), JSON.stringify(report, null, 1));
for (const r of report) {
  const fontOk = r.fonts.every(([, ok]) => ok), imgOk = r.imgs.every(([, ok]) => ok);
  console.log(`${r.ad.padEnd(26)} ${r.fmt.padEnd(8)} skrift:${fontOk ? "ok" : "FEJL"} logo:${imgOk ? "ok" : "FEJL"} ${r.issues.length ? "\n   - " + r.issues.join("\n   - ") : "zoner:ok"}`);
}

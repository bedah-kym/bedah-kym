// Builds the brand SVGs in ../assets: the retro CRT header, the section
// rule (dark + light) and the >ai lessons mark. All text is converted to paths,
// because GitHub shows SVGs as <img>, where web fonts don't load.
// Colours and geometry follow BRAND.md in bedah-kym/devportfolio.
import opentype from "opentype.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "assets");
mkdirSync(out, { recursive: true });

const F = (pkg, file) => opentype.loadSync(join(here, "node_modules/@fontsource", pkg, "files", file));
const jakarta800 = F("plus-jakarta-sans", "plus-jakarta-sans-latin-800-normal.woff");
const jakarta400 = F("plus-jakarta-sans", "plus-jakarta-sans-latin-400-normal.woff");
const fraunces300 = F("fraunces", "fraunces-latin-300-normal.woff");
const dmMono = F("dm-mono", "dm-mono-latin-400-normal.woff");
const spaceMono700 = F("space-mono", "space-mono-latin-700-normal.woff");

const p = (font, text, x, y, size, opts = {}) => {
  const path = font.getPath(text, x, y, size, { kerning: true, letterSpacing: opts.ls || 0 });
  return path.toPathData(2);
};
const width = (font, text, size, ls = 0) =>
  font.getAdvanceWidth(text, size, { kerning: true, letterSpacing: ls });

// Brand tokens (BRAND.md §04)
const THEMES = {
  dark: { bg: "#080808", bg2: "#161616", gold: "#C8A96E", bone: "#E5DFD5", text: "#D4CEC4", muted: "#6B6560", border: "#242424" },
  light: { bg: "#d6cebc", bg2: "#ccc4b1", gold: "#8f6f3a", bone: "#080808", text: "#1a1a18", muted: "#5e584c", border: "#ada591" },
};

// The /bedah.dev wordmark, geometry from src/components/BrandWordmark.tsx
// (viewBox 0 0 360 100), placed at (x,y) with scale s.
function wordmark(t, x, y, s, id) {
  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    <defs>
      <mask id="${id}" maskUnits="userSpaceOnUse" x="90" y="34" width="56" height="52">
        <rect x="90" y="34" width="56" height="52" fill="#fff"/>
        <rect x="121" y="51.25" width="17" height="12" fill="#000"/>
      </mask>
    </defs>
    <path d="${p(dmMono, "/", 8, 76, 72)}" fill="${t.gold}"/>
    <path d="${p(jakarta800, "b", 48, 76, 70)}" fill="${t.bone}"/>
    <g mask="url(#${id})"><circle cx="116" cy="57.25" r="14" fill="none" stroke="${t.gold}" stroke-width="11"/></g>
    <circle cx="116" cy="57.25" r="3" fill="${t.gold}"/>
    <path d="${p(jakarta800, "dah", 138, 76, 70)}" fill="${t.bone}"/>
    <path d="${p(jakarta400, ".dev", 275, 76, 30)}" fill="${t.bone}" fill-opacity=".35"/>
  </g>`;
}

// Section rule: hairline with the Notch mark in the middle.
function rule(name) {
  const t = THEMES[name];
  const W = 1280, H = 44, c = W / 2, r = 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
  <defs><mask id="m-${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#fff"/><rect x="${c + r - 8}" y="${H / 2 - 4.5}" width="13" height="9" fill="#000"/>
  </mask></defs>
  <path d="M0 ${H / 2}H${c - 24}M${c + 24} ${H / 2}H${W}" stroke="${t.border}" stroke-width="1.5"/>
  <g mask="url(#m-${name})"><circle cx="${c}" cy="${H / 2}" r="${r}" fill="none" stroke="${t.gold}" stroke-width="3.5"/></g>
  <circle cx="${c}" cy="${H / 2}" r="2" fill="${t.gold}"/>
</svg>`;
}

// The lessons door: the >ai mark (BRAND.md §08, fixed colours, never flips).
function aiMark() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" role="img" aria-label="engineering with ai &amp; stuff">
  <g transform="rotate(-4 50 50)">
    <rect x="11" y="11" width="80" height="80" rx="20" fill="#2bb3f0"/>
    <rect x="6" y="6" width="80" height="80" rx="20" fill="#111111"/>
    <path d="M20 35 L36 47 L20 59" fill="none" stroke="#ff2e88" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="miter"/>
    <path d="${p(spaceMono700, "ai", 40, 56, 30)}" fill="#f3ede0"/>
    <rect x="41" y="61" width="16" height="5" fill="#c6f432"/>
  </g>
</svg>`;
}

// The old README's ANSI Shadow banner, drawn as geometry (no font has to
// carry the box-drawing glyphs). █ cells are solid gold; the ═║╔╗╚╝ shadow
// strokes are darker bronze, so the letters read as raised.
const BANNER = [
  "██████╗ ███████╗██████╗  █████╗ ███╗   ██╗    ███╗   ███╗██╗   ██╗███╗   ██╗ ██████╗  █████╗ ██╗",
  "██╔══██╗██╔════╝██╔══██╗██╔══██╗████╗  ██║    ████╗ ████║██║   ██║████╗  ██║██╔════╝ ██╔══██╗██║",
  "██████╔╝█████╗  ██║  ██║███████║██╔██╗ ██║    ██╔████╔██║██║   ██║██╔██╗ ██║██║  ███╗███████║██║",
  "██╔══██╗██╔══╝  ██║  ██║██╔══██║██║╚██╗██║    ██║╚██╔╝██║██║   ██║██║╚██╗██║██║   ██║██╔══██║██║",
  "██████╔╝███████╗██████╔╝██║  ██║██║ ╚████║    ██║ ╚═╝ ██║╚██████╔╝██║ ╚████║╚██████╔╝██║  ██║██║",
  "╚═════╝ ╚══════╝╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝    ╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═╝  ╚═╝╚═╝",
];
function banner(x0, y0, cw, ch) {
  const d = cw * 0.2, f = n => n.toFixed(1);
  let blocks = "", lines = "";
  BANNER.forEach((row, r) => [...row].forEach((g, c) => {
    const x = x0 + c * cw, y = y0 + r * ch, cx = x + cw / 2, cy = y + ch / 2, R = x + cw, B = y + ch;
    const H = (yy, a, b) => `M${f(a)} ${f(yy)}H${f(b)}`, V = (xx, a, b) => `M${f(xx)} ${f(a)}V${f(b)}`;
    if (g === "█") blocks += `M${f(x)} ${f(y)}h${f(cw + 0.4)}v${f(ch + 0.4)}h${f(-cw - 0.4)}z`;
    else if (g === "═") lines += H(cy - d, x, R) + H(cy + d, x, R);
    else if (g === "║") lines += V(cx - d, y, B) + V(cx + d, y, B);
    else if (g === "╔") lines += H(cy - d, cx - d, R) + V(cx - d, cy - d, B) + H(cy + d, cx + d, R) + V(cx + d, cy + d, B);
    else if (g === "╗") lines += H(cy - d, x, cx + d) + V(cx + d, cy - d, B) + H(cy + d, x, cx - d) + V(cx - d, cy + d, B);
    else if (g === "╚") lines += V(cx - d, y, cy + d) + H(cy + d, cx - d, R) + V(cx + d, y, cy - d) + H(cy - d, cx + d, R);
    else if (g === "╝") lines += V(cx + d, y, cy + d) + H(cy + d, x, cx + d) + V(cx - d, y, cy - d) + H(cy - d, x, cx - d);
  }));
  return { blocks, lines, w: BANNER[0].length * cw, h: BANNER.length * ch };
}

// Retro header: a CRT "boot screen" with the block-letter name. Always dark,
// like the terminal: a screen is dark in daylight too.
function retroHeader() {
  const t = THEMES.dark, W = 1280, H = 476, BAR = 52;
  const cw = 12.6, ch = 25, bn = banner((W - 96 * cw) / 2, BAR + 54, cw, ch);
  const tag = "I SPEC IT // AGENTS BUILD IT // GATES PROVE IT";
  const ts = 21, tw = width(dmMono, tag, ts), tx = (W - tw) / 2, ty = BAR + 54 + bn.h + 62;
  const hs = 46, hy = ty + 92;
  const l = ["I build systems that handle money, trust", ",", " and identity"];
  const lw = l.map(s => width(fraunces300, s, hs, -0.02)), hx = (W - lw[0] - lw[1] - lw[2]) / 2;
  const right = "SESSION ACTIVE // NAIROBI NODE";
  const art = `<path d="${bn.blocks}" fill="${t.gold}"/><path d="${bn.lines}" fill="none" stroke="#6E5A36" stroke-width="2.2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="BEDAN MUNGAI. I spec it, agents build it, gates prove it. I build systems that handle money, trust, and identity.">
<style>
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
.cur{animation:blink 1.1s steps(1) infinite}
@media (prefers-reduced-motion: reduce){.cur{animation:none}}
</style>
<defs>
  <clipPath id="scr"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" fill-opacity=".38"/></pattern>
  <radialGradient id="phos" cx="${W / 2}" cy="${BAR + 54 + bn.h / 2}" r="620" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${t.gold}" stop-opacity=".16"/><stop offset="1" stop-color="${t.gold}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vig" cx="${W / 2}" cy="${H / 2}" r="${W * 0.62}" gradientUnits="userSpaceOnUse">
    <stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/>
  </radialGradient>
  <filter id="glow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<g clip-path="url(#scr)">
  <rect width="${W}" height="${H}" fill="${t.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#phos)"/>
  <g filter="url(#glow)" opacity=".55">${art}</g>
  ${art}
  <path d="${p(dmMono, tag, tx, ty, ts)}" fill="${t.bone}" fill-opacity=".82"/>
  <rect class="cur" x="${f1(tx + tw + 8)}" y="${ty - ts + 3}" width="${f1(ts * 0.6)}" height="${ts + 3}" fill="${t.gold}"/>
  <path d="${p(fraunces300, l[0], hx, hy, hs, { ls: -0.02 })}" fill="${t.bone}"/>
  <path d="${p(fraunces300, l[1], hx + lw[0], hy, hs, { ls: -0.02 })}" fill="${t.gold}"/>
  <path d="${p(fraunces300, l[2], hx + lw[0] + lw[1], hy, hs, { ls: -0.02 })}" fill="${t.bone}"/>
  <rect width="${W}" height="${H}" fill="url(#scan)"/>
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <rect width="${W}" height="${BAR}" fill="${t.bg2}"/>
  <path d="M0 ${BAR}H${W}" stroke="${t.border}" stroke-width="2"/>
  ${wordmark(t, 18, 1, 0.5, "wm-retro")}
  <path d="${p(dmMono, right, W - 28 - width(dmMono, right, 16), 32, 16)}" fill="${t.muted}"/>
  <circle cx="${f1(W - 44 - width(dmMono, right, 16))}" cy="26.5" r="5" fill="#4E9A74"/>
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="none" stroke="${t.border}" stroke-width="2"/>
</svg>`;
}
const f1 = n => n.toFixed(1);

for (const n of ["dark", "light"]) {
  writeFileSync(join(out, `rule-${n}.svg`), rule(n));
}
writeFileSync(join(out, "ai-mark.svg"), aiMark());
writeFileSync(join(out, "header-retro.svg"), retroHeader());
console.log("wrote", out);

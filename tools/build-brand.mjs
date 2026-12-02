// Builds the brand SVGs in ../assets: header (dark + light), section rule
// (dark + light) and the >ai lessons mark. All text is converted to paths,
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

// Seeded random (Park–Miller) so the traces are identical every build.
let seed = 20211;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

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

// Etched circuit traces: horizontal runs with 45° jogs, ending in pads.
function traces(t, x0, x1, y0, y1) {
  seed = 20211;
  let d = "", pads = "";
  const rows = 15;
  for (let i = 0; i < rows; i++) {
    let x = x0 + rnd() * 120, y = y0 + ((y1 - y0) * (i + 0.5)) / rows;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
    pads += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="none" stroke="${t.gold}" stroke-width="1.5"/>`;
    while (x < x1) {
      const run = 40 + rnd() * 140;
      x = Math.min(x1, x + run);
      d += `H${x.toFixed(1)}`;
      if (x >= x1) break;
      const jog = (rnd() < 0.5 ? -1 : 1) * ((y1 - y0) / rows) * (rnd() < 0.5 ? 1 : 0);
      if (jog && y + jog > y0 && y + jog < y1) { x += Math.abs(jog); y += jog; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
      if (rnd() < 0.18) { pads += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="${t.gold}"/>`; }
    }
  }
  return `<path d="${d}" fill="none" stroke="${t.gold}" stroke-width="1.25" stroke-linejoin="round"/>${pads}`;
}

function header(name) {
  const t = THEMES[name];
  const W = 1280, H = 440;
  // Headline: the site's own hero line (src/components/Hero.tsx), Fraunces 300.
  const hs = 66, hx = 72;
  const l1 = "I build systems that handle";
  const l2a = "money, trust", l2b = ",", l2c = " and identity";
  const l1y = 268, l2y = l1y + hs * 1.08;
  const wA = width(fraunces300, l2a, hs, -0.025);
  const wB = width(fraunces300, l2b, hs, -0.025);
  const etch = [
    ["/srv/kazi-core", 900, 110], ["agent runtime · owned, not rented", 900, 134],
    ["-1.2921°S 36.8219°E", 1000, 222], ["nairobi · UTC+3", 1000, 246],
    ["uptime: since 2021", 880, 352], ["the work was always here.", 880, 376],
  ];
  const labels = etch.map(([s, x, y]) => `<path d="${p(dmMono, s, x, y, 17)}" fill="${t.gold}"/>`).join("");
  const holes = etch.map(([s, x, y]) =>
    `<rect x="${x - 10}" y="${y - 19}" width="${(width(dmMono, s, 17) + 20).toFixed(1)}" height="28" fill="#000"/>`
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="bedah.dev — I build systems that handle money, trust and identity">
  <defs>
    <clipPath id="frame-${name}"><rect width="${W}" height="${H}" rx="14"/></clipPath>
    <radialGradient id="spot-${name}" cx="1010" cy="230" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="reveal-${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="url(#spot-${name})"/>
    </mask>
    <mask id="cut-${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="#fff"/>${holes}
    </mask>
    <radialGradient id="glow-${name}" cx="1010" cy="230" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${t.gold}" stop-opacity="${name === "dark" ? ".10" : ".14"}"/><stop offset="1" stop-color="${t.gold}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#frame-${name})">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#glow-${name})"/>
    <g mask="url(#reveal-${name})" opacity="${name === "dark" ? ".55" : ".6"}">
      <g mask="url(#cut-${name})">${traces(t, 700, W + 10, 40, H - 30)}</g>
      ${labels}
    </g>
    ${wordmark(t, hx - 10, 52, 0.95, `notch-${name}`)}
    <path d="${p(fraunces300, l1, hx, l1y, hs, { ls: -0.025 })}" fill="${t.bone}"/>
    <path d="${p(fraunces300, l2a, hx, l2y, hs, { ls: -0.025 })}" fill="${t.bone}"/>
    <path d="${p(fraunces300, l2b, hx + wA, l2y, hs, { ls: -0.025 })}" fill="${t.gold}"/>
    <path d="${p(fraunces300, l2c, hx + wA + wB, l2y, hs, { ls: -0.025 })}" fill="${t.bone}"/>
    <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>
  </g>
</svg>`;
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

for (const n of ["dark", "light"]) {
  writeFileSync(join(out, `header-${n}.svg`), header(n));
  writeFileSync(join(out, `rule-${n}.svg`), rule(n));
}
writeFileSync(join(out, "ai-mark.svg"), aiMark());
console.log("wrote", out);

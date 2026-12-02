// Builds ../assets/terminal.svg: an animated terminal session in the
// bedah.dev brand (BRAND.md §04 colours, DM Mono), text converted to paths.
//
// To change what it says, edit KAZI_VERSION or the `lines` script below,
// then run `npm run build` and commit the regenerated SVG.
// Plays once: commands type out, output appears line by line, cursor blinks.
// Reduced motion: shows the finished session with no animation.
import opentype from "opentype.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "assets");

// Keep in step with the kazi-core row in ../README.md.
const KAZI_VERSION = "v0.4.2";
mkdirSync(out, { recursive: true });
const F = f => opentype.loadSync(join(here, "node_modules/@fontsource/dm-mono/files", f));
const reg = F("dm-mono-latin-400-normal.woff");
const bold = F("dm-mono-latin-500-normal.woff");

const C = { bg: "#080808", gold: "#C8A96E", bone: "#E5DFD5", text: "#D4CEC4", dim: "#8A847C", forest: "#4E9A74", line: "#242424" };
const FS = 28, ADV = reg.getAdvanceWidth("M", FS), LH = 44, X0 = 40, Y0 = 72;
const path = (font, s, x, y, size = FS) => font.getPath(s, x, y, size).toPathData(2);

// Session script. k: "cmd" types out after the prompt; "out" fades in.
// A line is a list of [text, colour, bold?] runs, or {dot} for a status dot.
const P = [["bedah", C.gold, 1], ["@", C.dim], ["nairobi", C.bone, 1], [":~$ ", C.dim]];
const lines = [
  { k: "cmd", runs: P, cmd: "cat approach" },
  { k: "out", runs: [["securing systems by understanding", C.text]] },
  { k: "out", runs: [["how they break.", C.text]] },
  { k: "gap" },
  { k: "cmd", runs: P, cmd: "ps --mine" },
  { k: "out", dot: C.forest, runs: [["kazi-core ", C.bone, 1], [("  " + KAZI_VERSION).padEnd(10), C.gold], ["agent runtime", C.dim]] },
  { k: "out", dot: C.gold, runs: [["neuroa2a  ", C.bone, 1], ["  build   ", C.gold], ["agent market", C.dim]] },
  { k: "out", dot: C.forest, runs: [["lessons   ", C.bone, 1], ["  weekly  ", C.gold], ["ai & stuff", C.dim]] },
  { k: "out", dot: C.dim, hollow: 1, runs: [["signet    ", C.bone, 1], ["  lab     ", C.dim], ["private", C.dim]] },
  { k: "gap" },
  { k: "end", runs: P },
];

let t = 0.5, y = Y0, body = "", css = "";
lines.forEach((ln, i) => {
  if (ln.k === "gap") { y += LH * 0.45; return; }
  let x = X0, g = "";
  if (ln.dot) {
    g += ln.hollow
      ? `<circle cx="${x + 9}" cy="${y - 9}" r="7" fill="none" stroke="${ln.dot}" stroke-width="2.5"/>`
      : `<circle cx="${x + 9}" cy="${y - 9}" r="8" fill="${ln.dot}"/>`;
    x += ADV * 1.5;
  }
  for (const [s, col, b] of ln.runs) { g += `<path d="${path(b ? bold : reg, s, x, y)}" fill="${col}"/>`; x += ADV * s.length; }
  if (ln.k === "cmd") {
    const w = ADV * ln.cmd.length, n = ln.cmd.length, dur = n * 0.07;
    g += `<path d="${path(reg, ln.cmd, x, y)}" fill="${C.text}"/>`;
    // A cover in the background colour slides off the command, one character per step.
    body += `<g>${g}<rect class="c${i}" x="${x}" y="${y - FS}" width="${w + 2}" height="${LH}" fill="${C.bg}"/></g>`;
    css += `.c${i}{transform:translateX(${(w + 2).toFixed(1)}px);animation:type${i} ${dur.toFixed(2)}s steps(${n}) ${t.toFixed(2)}s both}
@keyframes type${i}{from{transform:translateX(0)}to{transform:translateX(${(w + 2).toFixed(1)}px)}}\n`;
    t += dur + 0.35;
  } else if (ln.k === "out") {
    body += `<g class="o o${i}">${g}</g>`;
    css += `.o${i}{animation:show .01s linear ${t.toFixed(2)}s both}\n`;
    t += 0.12;
  } else if (ln.k === "end") {
    body += `<g class="o o${i}">${g}<rect class="cur" x="${x}" y="${y - FS + 2}" width="${ADV.toFixed(1)}" height="${FS + 6}" fill="${C.gold}"/></g>`;
    css += `.o${i}{animation:show .01s linear ${(t + 0.2).toFixed(2)}s both}\n`;
  }
  if (ln.k === "out" && lines[i + 1]?.k !== "out") t += 0.3;
  y += LH;
});

const W = 960, BAR = 44, H = Math.ceil(y - LH + 36 + BAR);
// tmux-style status bar along the bottom
const by = H - BAR, ty = by + 30;
const status = `
  <rect x="0" y="${by}" width="${W}" height="${BAR}" fill="${C.gold}"/>
  <path d="${path(bold, "[0] bedah", 20, ty, 22)}" fill="${C.bg}"/>
  <path d="${path(reg, "1:zsh*", 200, ty, 22)}" fill="${C.bg}"/>
  <path d="${path(reg, "nairobi · utc+3", W - 20 - reg.getAdvanceWidth("nairobi · utc+3", 22), ty, 22)}" fill="${C.bg}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Terminal: securing systems by understanding how they break. ps lists kazi-core ${KAZI_VERSION}, neuroa2a in build, the weekly lessons, and signet in the lab.">
<style>
@keyframes show{from{opacity:0}to{opacity:1}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
.cur{animation:blink 1.1s steps(1) 5s infinite}
${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
<defs><clipPath id="r"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs>
<g clip-path="url(#r)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  ${body}
  ${status}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="none" stroke="${C.line}" stroke-width="2"/>
</svg>`;
writeFileSync(join(out, "terminal.svg"), svg);
console.log("terminal.svg", W, "x", H, "plays", t.toFixed(1), "s");

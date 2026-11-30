'use strict';
// Generează ascension-emblem-tiers.svg (schiță de documentație, nu grafică de joc).
// Rulare: node docs/identity/generate-emblem.js > docs/identity/ascension-emblem-tiers.svg
const C = { bg: '#0b0b0e', lit: '#8a6a3e', unlit: '#2a2724', nulkar: '#4a5a62', cold: '#a9d6e5', stone: '#6f6a64' };
// Latura i unește nodurile i și i+1 (1 = sus, în sensul acelor de ceasornic). Latura 4 = NUL'KAR, ruptă.
const EDGE_TIER = { 1: 0, 2: 1, 3: 2, 5: 3, 6: 4, 7: 5 }; // latura -> treapta la care se aprinde
const TIERS = ['MARKED', 'AWAKENED', 'RESONANT', 'TRANSCENDENT', 'ABYSSWROUGHT', 'UNBOUND'];
const R = 70, f = n => n.toFixed(2);
const node = (cx, cy, i) => { const a = (-90 + i * 360 / 7) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
const line = (a, b, s, w, extra = '') => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${s}" stroke-width="${f(w)}" stroke-linecap="round"${extra}/>`;
const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1220 320" role="img" aria-label="Emblema Ascension pe trepte">`, `<rect width="1220" height="320" fill="${C.bg}"/>`];
TIERS.forEach((name, t) => {
  const cx = 110 + 200 * t, cy = 125, N = [...Array(7)].map((_, i) => node(cx, cy, i));
  const litNode = new Set();
  for (let e = 1; e <= 7; e++) {
    const a = N[e - 1], b = N[e % 7];
    if (e === 4) { // NUL'KAR: două capete subțiri, punctate, în gri-albastru rece; nu se aprinde niciodată
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = .7;
      const pa = [a[0] + (m[0] - a[0]) * k, a[1] + (m[1] - a[1]) * k], pb = [b[0] + (m[0] - b[0]) * k, b[1] + (m[1] - b[1]) * k];
      out.push(line(a, pa, C.nulkar, 3.5, ' stroke-dasharray="0.5 5"'), line(b, pb, C.nulkar, 3.5, ' stroke-dasharray="0.5 5"'));
      out.push(line([m[0], m[1] + 8], [m[0], m[1] + 34], C.cold, 3, ' stroke-dasharray="2.1 6"'), `<circle cx="${f(m[0])}" cy="${f(m[1] + 42)}" r="6.3" fill="${C.cold}"/>`);
      continue;
    }
    const on = EDGE_TIER[e] <= t; if (on) { litNode.add(e - 1); litNode.add(e % 7); }
    out.push(line(a, b, on ? C.lit : C.unlit, 6));
  }
  N.forEach((p, i) => out.push(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="10.8" fill="${C.bg}" stroke="${litNode.has(i) ? C.lit : C.unlit}" stroke-width="4.8"/>`));
  out.push(`<text x="${cx}" y="268" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="20" letter-spacing="4" fill="${C.stone}">R${t}</text>`);
  out.push(`<text x="${cx}" y="296" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="18" letter-spacing="3" fill="${C.lit}">${name}</text>`);
});
out.push('</svg>');
process.stdout.write(out.join('') + '\n');

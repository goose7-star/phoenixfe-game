'use strict';
// Faza 1, P1.2: încarcă STR (strings.ro.js) și tabelul de redenumiri (renames.ro.js), aplică tabelul în memorie
// și oferă verificările folosite de client/test/unit/renames.test.js și generatorul docs/RENAMES.md.
// Nu modifică niciun fișier al jocului.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CLIENT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(CLIENT, f), 'utf8');

// loadSTR = textele DINAINTE de aplicarea tabelului (copia înghețată de la P1.1); loadCurrentSTR = client/strings.ro.js.
function loadSTR() { const c = {}; c.window = c; vm.createContext(c); vm.runInContext(read('test/fixtures/strings/strings-p1.1.ro.js'), c); return c.STR; }
function loadCurrentSTR() { const c = {}; c.window = c; vm.createContext(c); vm.runInContext(read('strings.ro.js'), c); return c.STR; }
function loadRenames() { const c = {}; c.window = c; vm.createContext(c); vm.runInContext(read('renames.ro.js'), c); return c.RENAMES; }
function loadDATA(STR) { const c = { STR }; c.window = c; vm.createContext(c); vm.runInContext(read('data.js'), c); return c.DATA; }

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
// Toate căile frunză din overlay (fără `add`), cu valorile lor.
function leaves(o, p = [], out = []) {
  for (const k of Object.keys(o)) {
    if (!p.length && k === 'add') continue;
    const v = o[k];
    if (isObj(v)) leaves(v, [...p, k], out); else out.push([[...p, k], v]);
  }
  return out;
}
const get = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);

// Aplică overlay-ul pe o copie a STR (funcțiile se păstrează prin referință).
function apply(STR, R) {
  const clone = v => (isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clone(x)])) : Array.isArray(v) ? v.slice() : v);
  const S = clone(STR);
  for (const [p, v] of leaves(R)) { const parent = get(S, p.slice(0, -1)); parent[p[p.length - 1]] = v; }
  for (const [k, v] of Object.entries(R.add || {})) S[k] = v;
  return S;
}

// Argumente de probă pentru funcțiile de text: acoperă toate treptele (număr și cifră romană).
const SAMPLE = [[0], [1], [2], [3], [4], [5], ['I'], ['II'], ['III'], ['IV'], ['V'], ['X'], [3, 'Y']];
function texts(S) {
  const out = [];
  const walk = (o, p) => {
    if (typeof o === 'string') out.push([p, o]);
    else if (typeof o === 'function') for (const a of SAMPLE) { let v; try { v = o(...a, 'Z'); } catch (e) { v = ''; } if (typeof v === 'string') out.push([p + '(' + a.join(',') + ')', v]); }
    else if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${p}[${i}]`));
    else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], p ? `${p}.${k}` : k);
  };
  walk(S, '');
  return out;
}

// Interzise după aplicare (A1): Phoenix/Morvan și simbolistica vechiului set; vechiul sistem „Renaștere”.
const FORBIDDEN = /phoenix|fenix|morvan|\bpan[ăa]\b|\bpene\b|penel|arip|renașt|renast/i;
// Motivul „cenușă” e permis doar în numele generice ale obiectelor rare (decizia D-1).
const MOTIF = /cenuș/i;
const MOTIF_ALLOWED = p => /^gen\.rb\[/.test(p);
// Nume vechi care nu mai au voie să apară după aplicare (negustori, sisteme).
const STALE = /\bIorga\b|\bZaharia\b|\bSanda\b|\bCremen|Pulbere de Felinar|Lacrimă de Sare|Pecete(a)? de Ocrotire|Potcoava Norocului|Fiertura/;
const SET_WORD = /(^|[\s(])set(ul|uri|urile|ului)?(?=[\s.,:;!)]|$)/i;

module.exports = { loadSTR, loadCurrentSTR, loadRenames, loadDATA, leaves, get, apply, texts, FORBIDDEN, MOTIF, MOTIF_ALLOWED, STALE, SET_WORD, SAMPLE };

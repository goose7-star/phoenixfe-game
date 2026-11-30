'use strict';
// Verificare (doar citire): ce texte de obiect pot ajunge în salvări și dacă fiecare obiect
// poate fi identificat în catalog după identificatori. Nu modifică niciun fișier al jocului.
// Rulare: node docs/verification/item-texts-audit.js > /tmp/out.json
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..', '..'), C = f => path.join(ROOT, 'client', f);
const FORBIDDEN = /phoenix|morvan|pan[ăa] |pene|penelor|arip|renaștere|renasterii|renașterii/i; // Phoenix/Morvan direct
const MOTIF = /cenuș|\bjar(ul|ului)?\b/i;                                                     // motive înrudite (cenușă, jar)

// Încarcă data.js + game.js într-un context nou. Pentru generare directă, textul game.js primește
// în memorie (nu pe disc) o singură linie care expune genItem și genSetPiece.
function load(seed) {
  const store = {};
  const sb = { console, Math: Object.create(Math), localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
  sb.window = sb; const ctx = vm.createContext(sb);
  vm.runInContext(fs.readFileSync(C('strings.ro.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(C('data.js'), 'utf8'), ctx);
  let src = fs.readFileSync(C('game.js'), 'utf8');
  const end = src.lastIndexOf('})();'); if (end < 0) throw new Error('structura game.js s-a schimbat');
  src = src.slice(0, end) + 'Game.__audit={genItem,genSetPiece,SUF,RA,RB};' + src.slice(end);
  vm.runInContext(src, ctx);
  const Game = sb.Game; Game.seed(seed); Game.init(); Game.newGame(); return { Game, D: sb.DATA };
}

const { Game, D } = load(1); const A = Game.__audit;
// 1. Universul static al textelor salvate, pe categorii
const weapNames = Object.values(D.WEAP).flatMap(w => w.names), armNames = Object.values(D.ARM).flatMap(a => a.names);
const universe = {
  starter: ['Sabie ruginită'],
  common: [...weapNames, ...armNames],
  magicSuffix: A.SUF,
  rareA: A.RA, rareB: A.RB,
  legendaryNames: D.LEG.map(l => l.n),
  legendaryPowerTexts: D.LEG.flatMap(l => l.powers.map(p => p.d)),
  setPieceNames: D.SETS.flatMap(s => Object.values(s.pieces).map(p => p.n)),
  setLore: D.SETS.map(s => s.lore),
};
const hits = (re) => Object.fromEntries(Object.entries(universe).map(([k, v]) => [k, v.filter(t => re.test(t))]).filter(([, v]) => v.length));

// 2. Chei de catalog: unicitate
const legKey = l => `${l.slot}/${l.wtype || '-'}/${l.powers.map(p => p.power).join('+')}`;
const legKeys = D.LEG.map(legKey), legShort = D.LEG.map(l => `${l.slot}/${l.wtype || '-'}`);
const setKeys = D.SETS.flatMap(s => Object.keys(s.pieces).map(sl => `${s.id}/${sl}`));

// Funcția de referință pentru Faza 1 (specificație, nu cod de joc): cum se identifică un obiect salvat.
const setById = Object.fromEntries(D.SETS.map(s => [s.id, s]));
const legByKey = Object.fromEntries(D.LEG.map(l => [legKey(l), l]));
function resolve(it) {
  if (!it || typeof it !== 'object' || !D.SLOTS.includes(it.slot)) return { kind: 'fallback', reason: 'slot necunoscut' };
  if (it.rarity === 'set') {
    const s = setById[it.set]; if (!s) return { kind: 'fallback', reason: `set necunoscut: ${it.set}` };
    if (!s.pieces[it.slot]) return { kind: 'fallback', reason: `piesă lipsă: ${it.set}/${it.slot}` };
    return { kind: 'set', key: `${it.set}/${it.slot}` };
  }
  if (it.rarity === 'legendary') {
    const k = `${it.slot}/${it.wtype || '-'}/${(it.powers || []).map(p => p && p.power).join('+')}`;
    return legByKey[k] ? { kind: 'legendary', key: k } : { kind: 'fallback', reason: `legendar necunoscut: ${k}` };
  }
  if (['common', 'magic', 'rare'].includes(it.rarity)) {
    return FORBIDDEN.test(it.name || '') ? { kind: 'fallback', reason: 'nume salvat cu termen interzis' } : { kind: 'saved-name' };
  }
  return { kind: 'fallback', reason: `raritate necunoscută: ${it.rarity}` };
}

// 3. Generare efectivă: toate raritățile, toate treptele 1–12, plus fiecare piesă de set
const gen = { common: 0, magic: 0, rare: 0, legendary: 0, set: 0 }, outside = [], unresolved = [];
const inUniverse = it => {
  if (it.rarity === 'legendary') return universe.legendaryNames.includes(it.name) && it.powers.every(p => universe.legendaryPowerTexts.includes(p.d));
  if (it.rarity === 'set') return universe.setPieceNames.includes(it.name) && universe.setLore.includes(it.lore);
  if (it.rarity === 'rare') { const [a, ...b] = it.name.split(' '); return A.RA.includes(a) && A.RB.includes(b.join(' ')); }
  if (it.rarity === 'magic') return universe.common.some(n => A.SUF.some(s => it.name === n + ' ' + s));
  return universe.common.includes(it.name);
};
for (let seed = 1; seed <= 50; seed++) {
  const { Game: g } = load(seed); const a = g.__audit;
  for (let T = 1; T <= 12; T++) for (const r of ['common', 'magic', 'rare', 'legendary']) for (let i = 0; i < 10; i++) {
    const it = a.genItem(g.G, T, r); gen[r]++;
    if (!inUniverse(it)) outside.push(it.name);
    if (resolve(it).kind === 'fallback') unresolved.push(it.name);
  }
}
for (const s of D.SETS) for (const sl of Object.keys(s.pieces)) {
  const it = A.genSetPiece(Game.G, s.id, sl); gen.set++;
  if (!inUniverse(it)) outside.push(it.name); if (resolve(it).kind !== 'set') unresolved.push(it.name);
}

// 4. Fixture-urile reale v3
const fixtures = {};
for (const f of fs.readdirSync(C('test/fixtures/saves')).sort()) {
  const j = JSON.parse(fs.readFileSync(C('test/fixtures/saves/' + f), 'utf8'));
  const items = [...(j.bag || []), ...Object.values(j.equip || {}).filter(Boolean)];
  fixtures[f] = items.map(it => ({ rarity: it.rarity, resolved: resolve(it) }));
}

// 5. Cazuri de rezervă (obiecte inventate, doar în memorie)
const fallbackCases = [
  { it: { slot: 'helm', rarity: 'set', set: 'necunoscut', name: 'x' } },
  { it: { slot: 'boots', rarity: 'set', set: 'jar', name: 'x' } },
  { it: { slot: 'weapon', wtype: 'sword', rarity: 'legendary', powers: [{ power: 'altceva' }], name: 'x' } },
  { it: { slot: 'cape', rarity: 'rare', name: 'x' } },
  { it: { slot: 'ring', rarity: 'mitic', name: 'x' } },
  { it: { slot: 'ring', rarity: 'rare', name: 'Ochiul Phoenixului' } },
].map(c => ({ input: c.it, result: resolve(c.it) }));

console.log(JSON.stringify({
  universeSizes: Object.fromEntries(Object.entries(universe).map(([k, v]) => [k, v.length])),
  rareCombinations: A.RA.length * A.RB.length,
  forbiddenHits: hits(FORBIDDEN), motifHits: hits(MOTIF),
  catalogKeys: { legendary: legKeys.length, legendaryUnique: new Set(legKeys).size, legendarySlotWtypeUnique: new Set(legShort).size, setPieces: setKeys.length, setPiecesUnique: new Set(setKeys).size },
  generated: gen, outsideUniverse: outside, unresolved,
  fixtures, fallbackCases,
}, null, 2));

'use strict';
// Faza 1, P1.3: catalogul. Obiectele salvate (piese de relicvă, legendare) se afișează după identificatori, nu după
// textul vechi salvat în ele; ID-urile necunoscute primesc un nume neutru, iar obiectul nu se șterge și nu se modifică.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { loadGame } = require('../helpers/load.js');

const CLIENT = path.resolve(__dirname, '..', '..');
const DIR = path.join(CLIENT, 'test', 'fixtures', 'saves');
const FILES = ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json'];
const fileSha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex');
const BEFORE = Object.fromEntries(FILES.map(f => [f, fileSha(f)]));
const OLD = /phoenix|fenix|morvan|\bpan[ăa]\b|pene|arip|renașt/i;
const J = o => JSON.parse(JSON.stringify(o));
const items = G => [...G.G.bag, ...Object.values(G.G.equip).filter(Boolean)];
const shown = (G, it) => [G.itemName(it), G.itemLore(it), ...G.itemLines(it).map(l => l.text)];

for (const f of FILES) test(`fixture ${f}: fiecare obiect e identificat; nimic vechi afișat; obiectele și salvarea neschimbate`, () => {
  const save = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
  const { Game } = loadGame({ save }); Game.init();
  const before = J(items(Game));
  for (const it of items(Game)) for (const t of shown(Game, it)) assert.doesNotMatch(t, OLD, `${f}: ${t}`);
  assert.equal(JSON.stringify(Game.catalogIssues), '[]', 'niciun obiect neidentificat');
  assert.deepEqual(J(items(Game)), before, 'afișarea nu modifică obiectele');
});

test('o piesă de relicvă salvată cu numele vechi se afișează cu numele VELTHARIS; textul vechi rămâne doar în salvare', () => {
  const save = JSON.parse(fs.readFileSync(path.join(DIR, 'r0-set-plus7.json'), 'utf8'));
  const { Game, store } = loadGame({ save }); Game.init();
  const helm = Game.G.equip.helm; assert.equal(helm.name, 'Coiful de Cenușă', 'textul vechi e în salvare');
  assert.equal(Game.itemName(helm), 'Helm of Cooling Slag');
  assert.equal(Game.itemLore(helm), Game.itemLore({ rarity: 'set', set: 'jar', slot: 'helm' }));
  Game.save(); assert.equal(JSON.parse(store['morvan-save-v3']).equip.helm.name, 'Coiful de Cenușă', 'salvarea nu se rescrie cu numele nou');
});

test('obiecte vechi din setul Phoenix (id intern morvan) și legendarul vechi: afișate integral cu identitatea nouă', () => {
  const { Game } = loadGame({}); Game.init();
  const pieces = { weapon: ['Sceptrul Renașterii', 'staff'], helm: ['Coroana de Jar'], armor: ['Pieptarul Penelor'], ring: ['Inelul Cenușii'], amulet: ['Ochiul Phoenixului'] };
  const expected = { weapon: "Varkhen's Scepter of Command", helm: 'Crown of Dominion', armor: 'Dominion Plate', ring: 'Seal of Will', amulet: 'Eye of Varkhen' };
  for (const [slot, [name, wtype]] of Object.entries(pieces)) {
    const it = { uid: 900, slot, wtype, T: 12, rarity: 'set', set: 'morvan', name, lore: 'Țesute din penele pe care Phoenixul le-a primit înapoi.', base: {}, aff: { cdr: 10 }, plus: 0, stars: 0, fail: 0, setStats: true };
    assert.equal(Game.itemName(it), expected[slot]);
    for (const t of shown(Game, it)) assert.doesNotMatch(t, OLD, t);
  }
  const leg = { uid: 901, slot: 'weapon', wtype: 'sword', T: 5, rarity: 'legendary', name: 'Ecoul lui Morvan', base: { min: 10, max: 20, aps: 1.5 }, aff: {}, plus: 0, stars: 0, fail: 0,
    powers: [{ power: 'procFireball', value: 20, d: 'Atacurile de bază au 20% șansă să lanseze gratuit o Sferă de foc.' }] };
  assert.equal(Game.itemName(leg), 'Echo of the First Silence');
  assert.ok(Game.itemLines(leg).some(l => /Fire Orb/.test(l.text)));
  for (const t of shown(Game, leg)) assert.doesNotMatch(t, OLD, t);
  const crown = { uid: 902, slot: 'helm', T: 5, rarity: 'legendary', name: 'Coroana Jarului', base: { armor: 5 }, aff: {}, plus: 0, stars: 0, fail: 0, powers: [{ power: 'fbRadius', value: 60, d: 'x' }] };
  assert.equal(Game.itemName(crown), 'Kilnhelm');
  assert.equal(JSON.stringify(Game.catalogIssues), '[]');
});

test('fiecare piesă de relicvă și fiecare legendar din date are o intrare în catalog', () => {
  const { Game, sandbox } = loadGame({}); Game.init(); const D = sandbox.DATA;
  for (const s of D.SETS) for (const [slot, pc] of Object.entries(s.pieces)) {
    const it = { uid: 1, slot, wtype: pc.wtype, rarity: 'set', set: s.id, base: {}, aff: {}, plus: 0, stars: 0, fail: 0 };
    assert.equal(Game.itemName(it), pc.n);
  }
  for (const L of D.LEG) assert.equal(Game.itemName({ uid: 2, slot: L.slot, wtype: L.wtype, rarity: 'legendary', powers: L.powers.map(p => ({ ...p })), base: {}, aff: {} }), L.n);
  assert.equal(JSON.stringify(Game.catalogIssues), '[]');
});

test('identificator necunoscut: nume neutru, obiectul nu se șterge și nu se modifică, problema e notată pentru QA, jocul nu se oprește', () => {
  const { Game } = loadGame({}); Game.init(); Game.newGame();
  const odd = [
    { uid: 501, slot: 'helm', rarity: 'set', set: 'necunoscut', name: 'Ochiul Phoenixului', base: { armor: 3 }, aff: { maxHp: 5 }, plus: 2, stars: 1, fail: 0 },
    { uid: 502, slot: 'boots', rarity: 'set', set: 'jar', name: 'x', base: {}, aff: {}, plus: 0, stars: 0, fail: 0 },
    { uid: 503, slot: 'weapon', wtype: 'sword', rarity: 'legendary', name: 'Ecoul lui Morvan', powers: [{ power: 'altceva', value: 1, d: 'Phoenix' }], base: { min: 1, max: 2, aps: 1 }, aff: {}, plus: 0, stars: 0, fail: 0 },
    { uid: 504, slot: 'cape', rarity: 'rare', name: 'Mantia', base: {}, aff: {}, plus: 0, stars: 0, fail: 0 },
    { uid: 505, slot: 'ring', rarity: 'mitic', name: 'Inelul', base: {}, aff: {}, plus: 0, stars: 0, fail: 0 },
    { uid: 506, slot: 'ring', rarity: 'rare', name: 'Ochiul Phoenixului', base: {}, aff: {}, plus: 0, stars: 0, fail: 0 },
  ];
  Game.G.bag.push(...J(odd)); const before = J(Game.G.bag);
  for (const it of Game.G.bag.filter(i => i.uid >= 501)) {
    const name = Game.itemName(it); assert.match(name, /necunoscut/, `${it.uid}: ${name}`);
    for (const t of [name, Game.itemLore(it), ...Game.itemLines(it).map(l => l.text)]) assert.doesNotMatch(t, OLD, t);
  }
  assert.deepEqual(J(Game.G.bag), before, 'nimic șters sau modificat');
  assert.ok(Game.catalogIssues.length >= 6);
  // o piesă dintr-un set necunoscut purtată: calculul nu se oprește, nu evoluează, salvarea o păstrează
  Game.G.bag = Game.G.bag.filter(i => i.uid !== 501); Game.G.equip.helm = J(odd[0]); Game.recalc();
  assert.equal(Game.evolve(501).ok, false);
  assert.ok(Game.statsList().length > 5);
  Game.save();
});

test('interfața și randarea afișează numele obiectelor doar prin catalog', () => {
  for (const f of ['ui.js', 'render.js']) {
    const src = fs.readFileSync(path.join(CLIENT, f), 'utf8');
    assert.doesNotMatch(src, /\b(it|item|d\.item)\.name\b/, f);
    assert.doesNotMatch(src, /\bit\.lore\b|\bp\.d\b/, f);
  }
});

test('fixture-urile sunt neschimbate', () => { for (const f of FILES) assert.equal(fileSha(f), BEFORE[f]); });

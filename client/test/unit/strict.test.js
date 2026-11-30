'use strict';
// Faza 1, P1.4 (revizia 4): MOD STRICT. Fără lacăt de scriere sigur (Web Locks absent, eroare, timeout) jocul nu
// scrie nimic: nici morvan-save-v3, nici veltharis-save, nici copii, nici conversie, nici joc nou, și nu pornește
// sesiunea. Cu lacăt obținut: comportament normal; cu lacăt deținut de altă filă: doar citire (neschimbat).
// Calea veche și v4. Pe copii în memorie ale fixture-urilor.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const VSAVE = require('../../save.js');
const { FaultStore } = require('../helpers/fault-store.js');
const { loadGame } = require('../helpers/load.js');

const DIR = path.join(__dirname, '..', 'fixtures', 'saves');
const FILES = ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json'];
const fileSha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex');
const BEFORE = Object.fromEntries(FILES.map(f => [f, fileSha(f)]));
const V3 = Object.fromEntries(FILES.map(f => { const r = fs.readFileSync(path.join(DIR, f), 'utf8'); return [f, f === 'browser-d1-run.json' ? r.replace(/\n$/, '') : JSON.stringify(JSON.parse(r))]; }));
const K = VSAVE.KEYS;

// Variante ale API-ului de lacăt
class Locks { constructor() { this.held = new Map(); }
  tab() { const owner = {}, self = this; return {
    request(name, o, cb) { if (self.held.has(name)) return Promise.resolve(cb(null)); self.held.set(name, owner); return Promise.resolve(cb({ name })).then(() => self.held.delete(name)); },
    close() { for (const [n, o] of self.held) if (o === owner) self.held.delete(n); } }; } }
const otherTab = () => { const l = new Locks(); VSAVE.acquireWriter(l.tab(), 50, 0); return l.tab(); };
const VARIANTS = {
  'navigator.locks absent': () => undefined,
  'eroare la cerere': () => ({ request() { throw new Error('SecurityError'); } }),
  'promisiune respinsă': () => ({ request: () => Promise.reject(new Error('InvalidStateError')) }),
  'timeout (niciun răspuns)': () => ({ request: () => new Promise(() => {}) }),
  'lacăt obținut': () => new Locks().tab(),
  'lacăt deținut de altă filă': otherTab,
};
const EXPECT = { 'navigator.locks absent': 'unsupported', 'eroare la cerere': 'unsupported', 'promisiune respinsă': 'unsupported', 'timeout (niciun răspuns)': 'unsupported', 'lacăt obținut': true, 'lacăt deținut de altă filă': false };

async function tab(storage, v4, variant) {
  const writer = await VSAVE.acquireWriter(VARIANTS[variant](), 60, 0);
  const { Game } = loadGame({ storage, v4, seed: 1 }); Game.init({ writer }); return Game;
}
// O sesiune VELTHARIS normală anterioară (cu lacăt): conversie, progres, revenire și restaurare → v4 + copii existente
async function priorV4(f) {
  const st = new FaultStore({ [K.v3]: V3[f] });
  const G = await tab(st, true, 'lacăt obținut'); G.G.gold += 50000; G.buy('negustor', 'gearMagic'); G.save();
  const m = VSAVE.create(st, { log: false }); m.boot(); m.rollback(); const m2 = VSAVE.create(st, { log: false }); m2.boot(); m2.restore();
  return st.restart();
}
// Încearcă tot ce ar putea scrie
function tryEverything(G) {
  const out = {};
  out.save = (G.G.gold += 7, G.save(), true);
  out.buy = G.buy('negustor', 'pot').ok; G.save();
  out.newGame = G.newGame().ok;
  out.startRun = G.startRun('d1').ok;
  if (G.saves) { out.rollback = G.saves.rollback().ok; out.restore = G.saves.restore().ok; out.useV3 = G.saves.useV3().ok;
    const s = G.saves.list()[0]; out.deleteSnapshot = s ? G.saves.deleteSnapshot(s.id).ok : null; }
  return out;
}
const mutations = (st, from) => st.ops.slice(from).filter(([o]) => o !== 'get');

test('acquireWriter: rezultatul pentru fiecare variantă a API-ului', async () => {
  for (const [v, exp] of Object.entries(EXPECT)) assert.equal(await VSAVE.acquireWriter(VARIANTS[v](), 60, 0), exp, v);
});

for (const v4 of [false, true]) for (const variant of Object.keys(VARIANTS).filter(v => EXPECT[v] !== true)) {
  const label = `${v4 ? 'v4' : 'calea veche'} · ${variant}`;
  test(`${label}: zero scrieri, zero conversie, copii neatinse, v3 și v4 intacte`, async () => {
    for (const f of FILES) {
      // (a) doar v3: nu se convertește nimic
      const s1 = new FaultStore({ [K.v3]: V3[f] }); const ops1 = s1.ops.length;
      const G1 = await tab(s1, v4, variant);
      assert.equal(G1.writer(), EXPECT[variant]);
      const r1 = tryEverything(G1);
      assert.deepEqual(mutations(s1, ops1), [], `${f}: zero scrieri/ștergeri`);
      assert.equal(s1.data.get(K.v3), V3[f], `${f}: v3 identic`); assert.equal(s1.data.has(K.v4), false, `${f}: nicio conversie`);
      assert.equal(r1.newGame, false, 'joc nou refuzat');
      if (EXPECT[variant] === 'unsupported') { assert.equal(G1.sessionAllowed(), false, 'sesiunea nu pornește'); assert.equal(r1.startRun, false); assert.equal(G1.saveBlocked(), 'no-safe-save'); }
      else assert.equal(G1.saveBlocked(), 'other-tab-open');
      // (b) v4 și copii deja existente: rămân identice
      if (v4) {
        const s2 = await priorV4(f); const before = s2.snapshot(); const ops2 = s2.ops.length;
        assert.ok(Object.keys(before).some(k => k.startsWith(K.snapPrefix)), 'există copii');
        const G2 = await tab(s2, true, variant); const r2 = tryEverything(G2);
        assert.deepEqual(mutations(s2, ops2), [], `${f}: zero scrieri cu v4 existent`);
        assert.deepEqual(s2.snapshot(), before, `${f}: v3, v4 și toate copiile identice`);
        assert.equal(r2.rollback, false); assert.equal(r2.restore, false); assert.equal(r2.useV3, false); assert.equal(r2.deleteSnapshot, false);
      }
    }
  });
}

for (const v4 of [false, true]) test(`${v4 ? 'v4' : 'calea veche'} · lacăt obținut: comportament normal (conversie și salvare)`, async () => {
  const f = 'r0-set-plus7.json'; const st = new FaultStore({ [K.v3]: V3[f] });
  const G = await tab(st, v4, 'lacăt obținut');
  assert.equal(G.writer(), true); assert.equal(G.sessionAllowed(), true); assert.equal(G.saveBlocked(), null);
  G.G.gold = 4242; G.save();
  const s = st.data.get(v4 ? K.v4 : K.v3); assert.equal(JSON.parse(v4 ? JSON.parse(s).data : s).gold, 4242);
  if (v4) assert.equal(st.data.get(K.v3), V3[f], 'v3 neatins');
  assert.equal(G.startRun('d1').ok, true);
});

test('Game.init fără rezultatul lacătului (implicit) e tot modul strict', () => {
  const st = new FaultStore({ [K.v3]: V3['fresh.json'] });
  const { Game } = loadGame({ storage: st, writer: 'unsupported' }); Game.init();
  assert.equal(Game.writer(), 'unsupported'); Game.save(); assert.deepEqual(st.ops.filter(([o]) => o !== 'get'), []);
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'game.js'), 'utf8');
  assert.match(src, /let writer='unsupported';/, 'valoarea implicită din cod e modul strict');
});

test('salvările v4 rămân dezactivate implicit (indicatorul lipsește în pagină)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  assert.doesNotMatch(src, /VELTHARIS_SAVE_V4/);
  const st = new FaultStore({ [K.v3]: V3['fresh.json'] }); const { Game } = loadGame({ storage: st }); Game.init();
  assert.equal(Game.saves, null);
});

test('cele patru fixture-uri sunt neschimbate', () => { for (const f of FILES) assert.equal(fileSha(f), BEFORE[f]); });

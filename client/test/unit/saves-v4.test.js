'use strict';
// Faza 1, P1.4: salvări v4, copii multiple, revenire și restaurare reversibile, B-5.
// Totul pe COPII în memorie ale celor patru fixture-uri reale; hash-ul fișierelor e verificat la final.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const VSAVE = require('../../save.js');
const { FaultStore } = require('../helpers/fault-store.js');
const { loadGame } = require('../helpers/load.js');

const K = VSAVE.KEYS;
const DIR = path.join(__dirname, '..', 'fixtures', 'saves');
const FILES = ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json'];
const fileSha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex');
const BEFORE = Object.fromEntries(FILES.map(f => [f, fileSha(f)]));
const nodeSha = s => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const V3 = Object.fromEntries(FILES.map(f => {
  const raw = fs.readFileSync(path.join(DIR, f), 'utf8');
  return [f, f === 'browser-d1-run.json' ? raw.replace(/\n$/, '') : JSON.stringify(JSON.parse(raw))];
}));
let clock = 0; const now = () => new Date(Date.UTC(2026, 11, 1) + (clock++) * 1000).toISOString();
const mgr = st => VSAVE.create(st, { log: false, now });
const J = o => JSON.parse(JSON.stringify(o));
const writesTo = (st, k) => st.ops.filter(([op, key]) => key === k && op !== 'get');
// Joc cu salvările v4 activate / joc pe calea veche, pe o stocare dată
const game = (st, seed = 1) => { const { Game } = loadGame({ storage: st, v4: true, seed }); Game.init(); return Game; };
const legacy = (st, seed = 1) => { const { Game } = loadGame({ storage: st, seed }); Game.init(); return Game; };
// Progres prin acțiuni reale de economie (aurul adăugat doar în test, ca să poată cumpăra)
function play(G, gold = 50000) { G.G.gold += gold; G.buy('negustor', 'gearMagic'); G.buy('fierar', 'stone10'); G.save(); }
// Toate copiile valide: id -> conținut
function snaps(st) { const m = mgr(st); return Object.fromEntries(m.list().filter(s => s.ok).map(s => [s.id, VSAVE.checkSnapshot(st.data.get(s.key), s.key).snap])); }
const payloads = st => Object.values(snaps(st)).map(s => s.payload);
// Fiecare progres din `must` există exact în v4, v3 sau într-o copie validă
function preserved(st, must, label) {
  const all = [st.data.get(K.v4), st.data.get(K.v3), ...payloads(st)];
  for (const [name, p] of Object.entries(must)) assert.ok(all.includes(p), `${label}: progres pierdut (${name})`);
}

/* =================== SHA-256 =================== */
test('SHA-256: vectorii oficiali (FIPS 180-4 / NIST)', () => {
  const V = [
    ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
    ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
    ['abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq', '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1'],
    ['abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu', 'cf5b16a778af8380036ce59e7b0492370b249b11e8f07a51afac45037afee9d1'],
    ['a'.repeat(1000000), 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0'],
  ];
  for (const [m, h] of V) assert.equal(VSAVE.sha256(m), h, `vector de lungime ${m.length}`);
});

test('SHA-256 = node:crypto pe octeții UTF-8 (diacritice, emoji, surogate izolate, lungimi 0–300, fixture-uri)', () => {
  const alphabet = ['a', 'ă', 'â', 'î', 'ș', 'ț', 'Ș', '★', '–', '€', '😀', '\uD800', '\uDC00', '\n', '"', '\\', '{', '0', ' '];
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
  const cases = [...Object.values(V3)];
  for (let n = 0; n <= 300; n++) cases.push('x'.repeat(n));
  for (let i = 0; i < 500; i++) { let s = ''; const n = Math.floor(rnd() * 200); for (let j = 0; j < n; j++) s += alphabet[Math.floor(rnd() * alphabet.length)]; cases.push(s); }
  for (const s of cases) { assert.equal(VSAVE.sha256(s), nodeSha(s)); assert.deepEqual(Buffer.from(VSAVE.utf8(s)), Buffer.from(s, 'utf8')); }
});

/* =================== migrare =================== */
for (const f of FILES) {
  test(`migrare v3 → v4 (${f}): șirul v3 copiat octet cu octet, hash-uri = node:crypto, v3 neatins`, () => {
    const st = new FaultStore({ [K.v3]: V3[f] });
    const b = mgr(st).boot(); assert.equal(b.state, 'active'); assert.equal(b.migrated, true);
    const env = JSON.parse(st.data.get(K.v4));
    assert.equal(env.schema, 4); assert.equal(env.migratedFrom, 3); assert.equal(env.data, V3[f]);
    assert.equal(env.source.sha256, nodeSha(V3[f])); assert.equal(env.source.bytes, Buffer.byteLength(V3[f])); assert.equal(env.dataSha256, nodeSha(V3[f]));
    assert.equal(st.data.get(K.v3), V3[f]); assert.deepEqual(writesTo(st, K.v3), []);
  });

  test(`jocul cu v4 (${f}): aceeași stare și statistici ca vechiul cod; salvează doar în v4`, () => {
    const st = new FaultStore({ [K.v3]: V3[f] });
    const G4 = game(st), old = legacy(new FaultStore({ [K.v3]: V3[f] }));
    assert.deepEqual(J(G4.G), J(old.G)); assert.deepEqual(J(G4.statsList()), J(old.statsList()));
    G4.save(); assert.deepEqual(JSON.parse(JSON.parse(st.data.get(K.v4)).data), J(G4.G)); assert.deepEqual(writesTo(st, K.v3), []);
  });

  test(`migrare întreruptă în orice punct (${f}): se reia și se termină corect`, () => {
    const probe = new FaultStore({ [K.v3]: V3[f] }); mgr(probe).boot(); const N = probe.mut; assert.ok(N >= 1);
    for (let n = 0; n < N; n++) for (const when of ['before', 'after']) {
      const st = new FaultStore({ [K.v3]: V3[f] }); st.crashAt = { n, when }; mgr(st).boot();
      const st2 = st.restart(); assert.equal(mgr(st2).boot().state, 'active');
      assert.equal(JSON.parse(st2.data.get(K.v4)).data, V3[f]); assert.equal(st2.data.get(K.v3), V3[f]);
    }
  });
}

test('hash verificat la citire: v4 alterat e respins, copiat în carantină (copie proprie) și refăcut din v3', () => {
  const f = 'r0-set-plus7.json';
  const st = new FaultStore({ [K.v3]: V3[f] }); mgr(st).boot();
  const good = st.data.get(K.v4); const env = JSON.parse(good);
  const variants = [JSON.stringify({ ...env, data: env.data.replace('"gold":', '"gold":1') }), JSON.stringify({ ...env, dataSha256: '0'.repeat(64) }),
    JSON.stringify({ ...env, source: { key: K.v3 } }), good.slice(0, good.length - 10), 'nu e JSON'];
  for (const bad of variants) {
    const s2 = new FaultStore({ [K.v3]: V3[f], [K.v4]: bad });
    const m = mgr(s2); assert.equal(m.boot().state, 'active');
    const q = m.list().filter(s => s.ok && s.reason === 'quarantine');
    assert.equal(q.length, 1); assert.equal(VSAVE.checkSnapshot(s2.data.get(q[0].key), q[0].key).snap.payload, bad);
    assert.equal(JSON.parse(s2.data.get(K.v4)).data, V3[f]); assert.deepEqual(writesTo(s2, K.v3), []);
  }
});

/* =================== salvare nouă, invalidă, file =================== */
test('joc nou fără nicio salvare: v4 fără cheia v3', () => {
  const st = new FaultStore(); const G = game(st); assert.equal(G.saves.state, 'new'); G.save();
  const env = JSON.parse(st.data.get(K.v4));
  assert.equal(env.schema, 4); assert.equal(env.migratedFrom, undefined); assert.equal(env.dataSha256, nodeSha(env.data)); assert.equal(st.data.has(K.v3), false);
});

test('fila pornită fără salvare nu scrie un joc nou peste o salvare v3 apărută între timp', () => {
  const st = new FaultStore(); const G = game(st);
  st.data.set(K.v3, V3['r0-set-plus7.json']); G.save();
  assert.equal(st.data.has(K.v4), false); assert.equal(G.saves.blocked, 'other-tab');
  assert.equal(game(st.restart()).G.level, JSON.parse(V3['r0-set-plus7.json']).level);
});

test('singura salvare e un v4 invalid: copiat în carantină înainte de orice scriere', () => {
  const bad = '{"schema":4,"data":"stricat"}';
  const st = new FaultStore({ [K.v4]: bad }); const G = game(st); assert.equal(G.saves.state, 'new');
  assert.ok(payloads(st).includes(bad)); G.save(); assert.ok(payloads(st).includes(bad));
});

test('v3 invalid: nimic nu se scrie; migrare refuzată la scriere: jocul rulează din v3 fără să salveze', () => {
  const st = new FaultStore({ [K.v3]: '{"v":3,"level":"x"}' }); assert.equal(mgr(st).boot().state, 'blocked');
  assert.deepEqual(st.ops.filter(([o]) => o !== 'get'), []);
  const f = 'r1-materials.json'; const s2 = new FaultStore({ [K.v3]: V3[f] }); s2.fail[K.v4] = true;
  const G = game(s2); assert.equal(G.saves.state, 'readonly'); G.save();
  assert.equal(s2.data.has(K.v4), false); assert.equal(s2.data.get(K.v3), V3[f]);
});

test('file: o filă veche modifică v3 după migrare (detectat, nimic combinat); a doua filă nouă e oprită', () => {
  const f = 'r0-set-plus7.json';
  const st = new FaultStore({ [K.v3]: V3[f] }); mgr(st).boot(); const v4 = st.data.get(K.v4);
  st.data.set(K.v3, V3[f].replace('"gold":', '"gold":9'));
  const m = mgr(st); assert.equal(m.boot().state, 'active'); assert.equal(m.info.v3Changed, true); assert.equal(st.data.get(K.v4), v4);
  const A = mgr(st); A.boot(); const B = mgr(st); B.boot();
  assert.equal(A.write(JSON.stringify({ ...JSON.parse(V3[f]), gold: 1 })).ok, true); const afterA = st.data.get(K.v4);
  assert.equal(B.write(JSON.stringify({ ...JSON.parse(V3[f]), gold: 2 })).code, 'other-tab'); assert.equal(st.data.get(K.v4), afterA);
});

/* =================== revenire și restaurare =================== */
function started(f) { const st = new FaultStore({ [K.v3]: V3[f] }); const G = game(st); play(G); return { st, V1: st.data.get(K.v4), G1: J(G.G) }; }

for (const f of FILES) {
  test(`1. revenire VELTHARIS → versiunea veche (${f}): copie verificată, v4 păstrat, versiunea veche încarcă progresul original`, () => {
    const { st, V1 } = started(f);
    const m = mgr(st); m.boot(); const r = m.rollback(); assert.equal(r.ok, true);
    const snap = snaps(st)[r.snapshotId];
    assert.equal(snap.payload, V1); assert.equal(snap.sha256, nodeSha(V1)); assert.equal(snap.bytes, Buffer.byteLength(V1));
    assert.equal(snap.source, 'v4'); assert.equal(snap.reason, 'before-rollback'); assert.ok(snap.createdAt); assert.equal(snap.id, r.snapshotId);
    assert.equal(st.data.get(K.v4), V1, 'v4 păstrat');
    assert.equal(JSON.parse(st.data.get(K.marker)).snapshotId, r.snapshotId);
    assert.deepEqual(J(legacy(st.restart()).G), J(legacy(new FaultStore({ [K.v3]: V3[f] })).G), 'versiunea veche: progresul original');
    const st2 = st.restart(); const G2 = game(st2); assert.equal(G2.saves.state, 'choice'); G2.save();
    assert.deepEqual(st2.ops.filter(([o]) => o !== 'get'), [], 'în starea de alegere nu se scrie nimic');
    assert.deepEqual(writesTo(st, K.v3), []);
  });

  test(`2–4. progres vechi, joc, apoi restaurarea VELTHARIS (${f}): exactă; progresul vechi păstrat înainte`, () => {
    const { st, V1, G1 } = started(f);
    const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
    const m2 = mgr(st); m2.boot(); assert.equal(m2.useV3().ok, true);                           // 2. continuă cu progresul vechi
    assert.equal(JSON.parse(st.data.get(K.v4)).data, V3[f]); assert.equal(st.data.has(K.marker), false);
    const Gx = game(st); play(Gx, 70000); const Vderived = st.data.get(K.v4);                      // joc în VELTHARIS pe progresul vechi
    const Gold = legacy(st); Gold.G.gold += 1234; Gold.buy('negustor', 'pot'); Gold.save(); const V3new = st.data.get(K.v3); // joc în versiunea veche
    assert.notEqual(V3new, V3[f]);
    const m3 = mgr(st); m3.boot(); const r = m3.restore(S1);                                      // 3–4. restaurare explicită
    assert.equal(r.ok, true); assert.equal(r.sha256, nodeSha(V1));
    assert.equal(st.data.get(K.v4), V1, 'VELTHARIS restaurat octet cu octet');
    assert.deepEqual(J(game(st.restart()).G), G1, 'obiecte, aur, nivel identice');
    const all = payloads(st);
    assert.ok(all.includes(Vderived), 'progresul VELTHARIS derivat păstrat înainte de restaurare');
    assert.ok(all.includes(V3new), 'progresul din versiunea veche păstrat într-o copie');
    assert.equal(st.data.get(K.v3), V3new, 'v3 nu e atins de restaurare');
    for (const [id, s] of Object.entries(snaps(st))) {                                            // fiecare copie se recuperează exact
      const t = st.restart(); const mm = mgr(t); mm.boot(); assert.equal(mm.restore(id).ok, true, id);
      if (s.source === 'v4') assert.equal(t.data.get(K.v4), s.payload); else assert.equal(JSON.parse(t.data.get(K.v4)).data, s.payload);
    }
  });
}

test('5. revenire repetată: prima copie VELTHARIS nu e înlocuită de salvarea derivată din progresul vechi', () => {
  const f = 'r0-set-plus7.json';
  const { st, V1 } = started(f);
  const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
  const m2 = mgr(st); m2.boot(); m2.useV3();
  const Gx = game(st); play(Gx, 90000); const V2 = st.data.get(K.v4); assert.notEqual(V2, V1);
  const m3 = mgr(st); m3.boot(); const r2 = m3.rollback(); assert.equal(r2.ok, true); assert.notEqual(r2.snapshotId, S1);
  const all = snaps(st);
  assert.equal(all[S1].payload, V1, 'prima copie intactă'); assert.equal(all[S1].sha256, nodeSha(V1));
  assert.equal(all[r2.snapshotId].payload, V2, 'a doua copie separată');
  const before = st.mut; for (let i = 0; i < 3; i++) { const mm = mgr(st); mm.boot(); assert.equal(mm.rollback().already, true); }
  assert.equal(st.mut, before, 'cererile repetate nu scriu nimic');
  for (const [id, p] of [[S1, V1], [r2.snapshotId, V2]]) { const t = st.restart(); const mm = mgr(t); mm.boot(); assert.equal(mm.restore(id).ok, true); assert.equal(t.data.get(K.v4), p); }
});

test('5. copia se refolosește doar la potrivire exactă (șir + hash); orice diferență creează o copie nouă', () => {
  const { st } = started('fresh.json');
  const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
  const m2 = mgr(st); m2.boot(); assert.equal(m2.restore(S1).ok, true);
  const m3 = mgr(st); m3.boot(); assert.equal(m3.rollback().snapshotId, S1, 'același conținut exact → aceeași copie');
  const m4 = mgr(st); m4.boot(); m4.restore(S1);
  const G = game(st); G.G.gold += 1; G.save();                                                   // un singur caracter diferit
  const m5 = mgr(st); m5.boot(); const r = m5.rollback(); assert.notEqual(r.snapshotId, S1);
  assert.equal(snaps(st)[S1].payload !== snaps(st)[r.snapshotId].payload, true);
});

test('după o restaurare sau „progres vechi” din Setări, fila nu mai scrie peste rezultat (jocul vechi din memorie)', () => {
  const f = 'r0-set-plus7.json';
  const { st, V1 } = started(f);
  const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
  const m2 = mgr(st); m2.boot(); m2.useV3();
  const G = game(st); play(G, 1000);                       // fila activă, cu jocul derivat în memorie
  assert.equal(G.saves.restore(S1).ok, true);
  G.save(); G.G.gold += 5; G.save();                      // salvarea la ascunderea/reîncărcarea paginii
  assert.equal(st.data.get(K.v4), V1, 'restaurarea rămâne');
  assert.equal(G.saves.blocked, 'reload-required');
  const G2 = game(st); play(G2, 1000); const Vd2 = st.data.get(K.v4);
  assert.equal(G2.saves.useV3().ok, true); G2.save();
  assert.equal(JSON.parse(st.data.get(K.v4)).data, V3[f], 'progresul vechi rămâne');
  assert.ok(payloads(st).includes(Vd2));
});

test('6. restaurare repetată: nu schimbă salvarea și nu creează copii noi', () => {
  const { st, V1 } = started('r1-materials.json');
  const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
  const m2 = mgr(st); m2.boot(); assert.equal(m2.restore(S1).ok, true);
  const n1 = Object.keys(snaps(st)).length; const snapBefore = st.snapshot();
  for (let i = 0; i < 3; i++) { const mm = mgr(st); mm.boot(); assert.equal(mm.restore(S1).ok, true); }
  assert.equal(Object.keys(snaps(st)).length, n1); assert.deepEqual(st.snapshot(), snapBefore); assert.equal(st.data.get(K.v4), V1);
});

/* =================== 7. întreruperi în fiecare punct de scriere =================== */
function crashAll(label, setup, op, must, finish, expect) {
  const probe = setup(); const m0 = probe.mut; op(probe); const N = probe.mut - m0; assert.ok(N >= 1, label + ': are scrieri');
  let pts = 0;
  for (let k = 0; k < N; k++) for (const when of ['before', 'after']) {
    const st = setup(); st.crashAt = { n: st.mut + k, when }; op(st);
    const st2 = st.restart(); const l = `${label} ${k}/${when}`;
    preserved(st2, must, l); finish(st2); expect(st2, l); pts++;
  }
  return pts;
}
for (const f of FILES) {
  test(`7. întrerupere în fiecare punct de scriere (${f}): revenire, restaurare din alegere, restaurare din Setări, progres vechi, joc nou`, () => {
    const base = started(f);
    const bm = mgr(base.st); bm.boot(); const S1 = bm.rollback().snapshotId; const afterRollback = base.st.snapshot();
    const u = new FaultStore(afterRollback); { const mm = mgr(u); mm.boot(); mm.useV3(); } const G = game(u); play(G, 30000);
    const activeDerived = u.snapshot(); const Vd = activeDerived[K.v4];
    let total = 0;
    total += crashAll('revenire', () => new FaultStore({ [K.v3]: V3[f], [K.v4]: base.V1 }), st => { const m = mgr(st); m.boot(); m.rollback(); }, { V1: base.V1 },
      st => { const m = mgr(st); if (m.boot().state === 'choice') assert.equal(m.restore().ok, true); }, (st, l) => assert.equal(st.data.get(K.v4), base.V1, l));
    total += crashAll('restaurare din alegere', () => { const s = new FaultStore(afterRollback); s.data.set(K.v4, 'deteriorat'); return s; },
      st => { const m = mgr(st); m.boot(); m.restore(); }, { V1: base.V1 },
      st => { const m = mgr(st); if (m.boot().state !== 'active') assert.equal(m.restore().ok, true); }, (st, l) => assert.equal(st.data.get(K.v4), base.V1, l));
    total += crashAll('restaurare din Setări peste progres derivat', () => new FaultStore(activeDerived),
      st => { const m = mgr(st); m.boot(); m.restore(S1); }, { V1: base.V1, derivat: Vd, v3: V3[f] },
      st => { const m = mgr(st); m.boot(); assert.equal(m.restore(S1).ok, true); }, (st, l) => assert.equal(st.data.get(K.v4), base.V1, l));
    total += crashAll('progres vechi', () => new FaultStore(afterRollback), st => { const m = mgr(st); m.boot(); m.useV3(); }, { V1: base.V1 },
      st => { const m = mgr(st); if (m.boot().state === 'choice') assert.equal(m.useV3().ok, true); }, (st, l) => assert.equal(JSON.parse(st.data.get(K.v4)).data, V3[f], l));
    total += crashAll('joc nou peste VELTHARIS', () => new FaultStore(activeDerived), st => { game(st).newGame(); }, { derivat: Vd }, () => {}, () => {});
    assert.ok(total >= 20, 'puncte testate: ' + total);
  });
}

/* =================== 8. copie invalidă sau imposibil de scris =================== */
test('8. copia nu poate fi scrisă (spațiu plin): revenirea se oprește; restaurarea nu suprascrie fără copie', () => {
  const { st, V1 } = started('r1-materials.json');
  st.failPrefix.push(K.snapPrefix);
  const m = mgr(st); m.boot(); const r = m.rollback(); assert.equal(r.ok, false); assert.equal(r.code, 'snapshot-write-failed');
  assert.equal(st.data.get(K.v4), V1); assert.equal(st.data.has(K.marker), false); assert.equal(mgr(st).boot().state, 'active');
  st.failPrefix.length = 0;
  const m2 = mgr(st); m2.boot(); const S1 = m2.rollback().snapshotId; const m3 = mgr(st); m3.boot(); m3.useV3();
  const Gx = game(st); play(Gx); const Vd = st.data.get(K.v4);
  st.failPrefix.push(K.snapPrefix);
  const m4 = mgr(st); m4.boot(); const rr = m4.restore(S1);
  assert.equal(rr.ok, false); assert.equal(rr.code, 'protect-failed'); assert.equal(st.data.get(K.v4), Vd, 'progresul derivat nu e suprascris fără copie');
});

test('8. copie incompletă: respinsă, nimic schimbat; copie cu hash greșit: nerestaurabilă, se folosește v4 cu același hash', () => {
  const { st, V1 } = started('fresh.json');
  st.truncPrefix.push(K.snapPrefix);
  const m = mgr(st); m.boot(); assert.equal(m.rollback().ok, false); assert.equal(st.data.has(K.marker), false); assert.equal(st.data.get(K.v4), V1);
  st.truncPrefix.length = 0;
  const m2 = mgr(st); m2.boot(); const r = m2.rollback(); assert.equal(r.ok, true);
  const key = K.snapPrefix + r.snapshotId; const x = JSON.parse(st.data.get(key));
  st.data.set(key, JSON.stringify({ ...x, sha256: 'f'.repeat(64) }));
  assert.equal(VSAVE.checkSnapshot(st.data.get(key), key).ok, false);
  const m3 = mgr(st); m3.boot(); assert.equal(m3.restore(r.snapshotId).ok, true, 'restaurare din v4 păstrat (hash-ul din marcaj)'); assert.equal(st.data.get(K.v4), V1);
  const t = started('fresh.json').st; const mt = mgr(t); mt.boot(); const rt = mt.rollback();
  t.data.set(K.snapPrefix + rt.snapshotId, 'x'); t.data.set(K.v4, 'y');
  const m4 = mgr(t); m4.boot(); const rr = m4.restore(); assert.equal(rr.ok, false); assert.equal(rr.code, 'no-verified-copy');
  assert.equal(t.data.get(K.v3), V3['fresh.json']);
});

/* =================== 9, 10. mai multe copii valide, recuperare prin hash și identitate =================== */
test('9–10. mai multe copii valide simultan: id, dată, hash, lungime; fiecare se recuperează exact', () => {
  const f = 'r0-set-plus7.json';
  const st = new FaultStore({ [K.v3]: V3[f] }); const versions = [];
  for (let i = 0; i < 4; i++) {
    const G = game(st); play(G, 10000 * (i + 1)); versions.push(st.data.get(K.v4));
    const m = mgr(st); m.boot(); assert.equal(m.rollback().ok, true);
    const m2 = mgr(st); m2.boot(); assert.equal(m2.restore().ok, true);
  }
  const all = snaps(st); const v4s = Object.values(all).filter(s => s.source === 'v4');
  for (const v of versions) assert.ok(v4s.some(s => s.payload === v), 'fiecare versiune are copia ei');
  assert.ok(Object.keys(all).length >= 4);
  for (const s of Object.values(all)) {
    assert.equal(s.sha256, nodeSha(s.payload)); assert.equal(s.bytes, Buffer.byteLength(s.payload)); assert.ok(s.createdAt); assert.ok(s.reason);
    if (s.source === 'raw') continue;
    const t = st.restart(); const mm = mgr(t); mm.boot(); assert.equal(mm.restore(s.id).ok, true);
    if (s.source === 'v4') assert.equal(nodeSha(t.data.get(K.v4)), s.sha256); else assert.equal(JSON.parse(t.data.get(K.v4)).data, s.payload);
  }
});

test('file simultane în timpul revenirii: o filă nouă nu mai scrie după; o scriere între copie și marcaj anulează revenirea fără pierdere', () => {
  const f = 'r0-set-plus7.json';
  const { st, V1 } = started(f);
  const tabB = mgr(st); tabB.boot();
  const A = mgr(st); A.boot(); assert.equal(A.rollback().ok, true);
  const r = tabB.write(JSON.stringify({ ...JSON.parse(JSON.parse(V1).data), gold: 3 }));
  assert.equal(r.ok, false); assert.equal(r.code, 'rolled-back-elsewhere'); assert.equal(st.data.get(K.v4), V1);
  // scriere concurentă exact după copie (înainte de marcaj)
  const s2 = started(f).st; const A2 = mgr(s2); A2.boot(); const B2 = mgr(s2); B2.boot();
  s2.hooks.push((kind, key) => { if (key.startsWith(K.snapPrefix)) B2.write(JSON.stringify({ ...JSON.parse(JSON.parse(s2.data.get(K.v4)).data), gold: 4 })); });
  const r2 = A2.rollback();
  assert.equal(r2.ok, false); assert.equal(r2.code, 'concurrent-write'); assert.equal(s2.data.has(K.marker), false);
  assert.equal(JSON.parse(JSON.parse(s2.data.get(K.v4)).data).gold, 4, 'progresul filei B nu se pierde');
  // scriere concurentă exact după marcaj
  const s3 = started(f).st; const A3 = mgr(s3); A3.boot();
  s3.hooks.push(() => {}); // prima scriere (copia) trece
  const origSet = s3.setItem.bind(s3); let n = 0;
  s3.setItem = (k, v) => { origSet(k, v); if (k === K.marker && n++ === 0) s3.data.set(K.v4, JSON.stringify({ ...JSON.parse(s3.data.get(K.v4)), dataSha256: JSON.parse(s3.data.get(K.v4)).dataSha256 }) + ' '); };
  const r3 = A3.rollback(); assert.equal(r3.ok, false); assert.equal(r3.code, 'concurrent-write'); assert.equal(s3.data.has(K.marker), false);
});

test('filă veche (v3) deschisă în timpul revenirii: modificările ei rămân în v3; copia VELTHARIS neafectată; restaurarea o păstrează', () => {
  const f = 'fresh.json';
  const { st, V1 } = started(f);
  const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
  const changed = V3[f].replace('"gold":', '"gold":5'); st.data.set(K.v3, changed);
  assert.equal(snaps(st)[S1].payload, V1);
  const m2 = mgr(st); m2.boot(); assert.equal(m2.restore().ok, true); assert.equal(st.data.get(K.v4), V1);
  assert.ok(payloads(st).includes(changed), 'progresul filei vechi păstrat într-o copie'); assert.equal(st.data.get(K.v3), changed);
});

test('ștergerea unei copii: doar explicit; copia la care trimite revenirea nu se poate șterge', () => {
  const { st } = started('fresh.json'); const m = mgr(st); m.boot(); const S1 = m.rollback().snapshotId;
  assert.equal(mgr(st).deleteSnapshot(S1).code, 'backup-needed');
  const m2 = mgr(st); m2.boot(); m2.restore(S1); assert.equal(mgr(st).deleteSnapshot(S1).ok, true);
});

test('joc nou peste VELTHARIS: salvarea curentă e copiată întâi; fără copie posibilă, jocul nou e refuzat', () => {
  const { st, V1 } = started('r1-materials.json');
  const G = game(st); assert.equal(G.newGame().ok, true); assert.ok(payloads(st).includes(V1));
  const { st: s2, V1: W } = started('r1-materials.json'); s2.failPrefix.push(K.snapPrefix);
  const G2 = game(s2); assert.equal(G2.newGame().ok, false); assert.equal(s2.data.get(K.v4), W);
});

/* =================== 11. B-5: calea veche (salvările v4 dezactivate) =================== */
test('B-5: o filă veche pornită fără salvare nu suprascrie salvarea creată între timp de altă filă', () => {
  const st = new FaultStore();
  const A = legacy(st);                                                       // fila 1: pornită fără salvare
  const B = legacy(st); assert.equal(B.newGame().ok, true); play(B); const saved = st.data.get(K.v3);
  A.save();                                                                   // ascunderea / reîncărcarea primei file
  assert.equal(st.data.get(K.v3), saved, 'salvarea filei 2 rămâne'); assert.equal(A.saveBlocked(), 'other-tab');
  assert.equal(A.newGame().ok, false, 'nici „Începe coborârea” nu o suprascrie'); assert.equal(st.data.get(K.v3), saved);
  const A2 = legacy(st); assert.equal(A2.G.gold, JSON.parse(saved).gold, 'reîncărcată, fila 1 vede salvarea filei 2');
  assert.equal(JSON.stringify(legacy(st.restart()).G), JSON.stringify(A2.G), 'închidere și redeschidere: intact');
});

test('B-5: două file vechi cu aceeași salvare salvează pe rând: a doua nu o suprascrie pe prima', () => {
  const f = 'r0-set-plus7.json'; const st = new FaultStore({ [K.v3]: V3[f] });
  const A = legacy(st), B = legacy(st);
  play(A); const afterA = st.data.get(K.v3);
  play(B); assert.equal(st.data.get(K.v3), afterA, 'progresul filei A rămâne'); assert.equal(B.saveBlocked(), 'other-tab');
  play(A); assert.notEqual(st.data.get(K.v3), afterA, 'fila A continuă să salveze');
});

test('B-5: compatibilitate: pe o singură filă, calea veche salvează exact ca înainte (format, conținut, cheie)', () => {
  for (const f of FILES) {
    const st = new FaultStore({ [K.v3]: V3[f] }); const G = legacy(st); G.save();
    assert.deepEqual(JSON.parse(st.data.get(K.v3)), J(G.G));
    assert.deepEqual(st.ops.filter(([o]) => o !== 'get').map(([, k]) => k), [K.v3]);
    assert.equal(G.newGame().ok, true); assert.equal(JSON.parse(st.data.get(K.v3)).level, 1, '„Joc nou” confirmat funcționează ca înainte');
  }
});

/* =================== diverse și 12 =================== */
test('modulul refuză prin construcție scrierea/ștergerea cheii v3 și rescrierea unei copii existente', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'save.js'), 'utf8');
  assert.match(src, /if\(k===KEYS\.v3\)throw/);
  assert.ok(![...src.matchAll(/(put|del)\(KEYS\.(\w+)/g)].map(m => m[2]).includes('v3'));
  assert.match(src, /if\(isNew&&get\(k\)!=null\)/);
});

test('salvările v4 sunt DEZACTIVATE implicit: fără indicator, jocul folosește doar morvan-save-v3', () => {
  const st = new FaultStore({ [K.v3]: V3['r0-set-plus7.json'] }); const G = legacy(st);
  assert.equal(G.saves, null); G.save(); assert.deepEqual(st.ops.filter(([o]) => o !== 'get').map(([, k]) => k), [K.v3]);
});

test('12. cele patru fixture-uri reale sunt identice înainte și după toate testele', () => {
  for (const f of FILES) assert.equal(fileSha(f), BEFORE[f], f);
});

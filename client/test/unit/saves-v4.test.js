'use strict';
// Faza 1, P1.4: salvări v4, migrare, revenire reversibilă. Toate testele lucrează pe COPII în memorie ale celor
// patru fixture-uri reale (fișierele nu se deschid decât pentru citire; hash-ul lor e verificat la final).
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
// Șirul v3 exact, cum îl scrie jocul: fixture-ul capturat din browser e chiar șirul; celelalte, JSON compact.
const V3 = Object.fromEntries(FILES.map(f => {
  const raw = fs.readFileSync(path.join(DIR, f), 'utf8');
  return [f, f === 'browser-d1-run.json' ? raw.replace(/\n$/, '') : JSON.stringify(JSON.parse(raw))];
}));
const quiet = { log: false };
const mgr = st => VSAVE.create(st, quiet);
const v3Untouched = (st, f) => {
  assert.equal(st.data.get(K.v3), V3[f], 'v3 identic octet cu octet');
  assert.deepEqual(st.touched(K.v3), [], 'nicio scriere/ștergere pe morvan-save-v3');
};
// Joc încărcat cu salvările v4 activate, pe o stocare dată
const game = (st, seed = 1) => { const { Game } = loadGame({ storage: st, v4: true, seed }); Game.init(); return Game; };
const legacy = (st) => { const { Game } = loadGame({ storage: st }); Game.init(); return Game; };
const J = o => JSON.parse(JSON.stringify(o));
// Progres nou în VELTHARIS: acțiuni reale de economie, salvate
function playSome(G) {
  Object.assign(G.G, {}); G.G.gold += 50000; // doar în test: resurse ca să cumpere
  G.buy('negustor', 'pot'); G.buy('negustor', 'gearMagic'); G.buy('fierar', 'stone10');
  G.save();
}

/* ---------- 3. SHA-256 ---------- */
test('3. SHA-256: vectorii oficiali (FIPS 180-4 / NIST)', () => {
  const V = [
    ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
    ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
    ['abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq', '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1'],
    ['abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu', 'cf5b16a778af8380036ce59e7b0492370b249b11e8f07a51afac45037afee9d1'],
    ['a'.repeat(1000000), 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0'],
  ];
  for (const [m, h] of V) assert.equal(VSAVE.sha256(m), h, `vector de lungime ${m.length}`);
});

test('3. SHA-256 = node:crypto pe octeții UTF-8: diacritice, emoji, surogate izolate, toate lungimile 0–300, fixture-urile', () => {
  const alphabet = ['a', 'ă', 'â', 'î', 'ș', 'ț', 'Ș', '★', '–', '€', '😀', '\uD800', '\uDC00', '\n', '"', '\\', '{', '0', ' '];
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
  const cases = [...Object.values(V3)];
  for (let n = 0; n <= 300; n++) cases.push('x'.repeat(n));
  for (let i = 0; i < 500; i++) { let s = ''; const n = Math.floor(rnd() * 200); for (let j = 0; j < n; j++) s += alphabet[Math.floor(rnd() * alphabet.length)]; cases.push(s); }
  for (const s of cases) {
    assert.equal(VSAVE.sha256(s), nodeSha(s));
    assert.deepEqual(Buffer.from(VSAVE.utf8(s)), Buffer.from(s, 'utf8'), 'codificarea UTF-8 identică cu Buffer/TextEncoder');
  }
});

/* ---------- 1, 2. Migrarea normală și identitatea șirului ---------- */
for (const f of FILES) {
  test(`1+2. migrare v3 → v4 (${f}): plic corect, șirul v3 copiat octet cu octet, v3 neatins`, () => {
    const st = new FaultStore({ [K.v3]: V3[f] });
    const b = mgr(st).boot();
    assert.equal(b.state, 'active'); assert.equal(b.migrated, true);
    const env = JSON.parse(st.data.get(K.v4));
    assert.equal(env.schema, 4); assert.equal(env.migratedFrom, 3);
    assert.equal(env.data, V3[f], 'data === șirul v3 original');
    assert.equal(env.source.key, K.v3);
    assert.equal(env.source.sha256, nodeSha(V3[f]));
    assert.equal(env.source.bytes, Buffer.byteLength(V3[f], 'utf8'));
    assert.equal(env.dataSha256, nodeSha(V3[f]));
    v3Untouched(st, f);
  });

  test(`1. jocul (${f}): după migrare încarcă exact aceeași stare ca vechiul cod; salvează doar în v4`, () => {
    const st = new FaultStore({ [K.v3]: V3[f] });
    const G4 = game(st);
    const old = legacy(new FaultStore({ [K.v3]: V3[f] }));
    assert.deepEqual(J(G4.G), J(old.G), 'starea jocului');
    assert.deepEqual(J(G4.statsList()), J(old.statsList()), 'statisticile');
    G4.save();
    const env = JSON.parse(st.data.get(K.v4));
    assert.deepEqual(JSON.parse(env.data), J(G4.G));
    assert.equal(env.source.sha256, nodeSha(V3[f]), 'originea rămâne cea de la migrare');
    v3Untouched(st, f);
  });
}

/* ---------- 4. Hash-ul verificat la citire ---------- */
test('4. o salvare v4 alterată (date sau hash) e respinsă la citire, pusă în carantină și refăcută din v3', () => {
  const f = 'r0-set-plus7.json';
  const st = new FaultStore({ [K.v3]: V3[f] }); mgr(st).boot();
  const good = st.data.get(K.v4); const env = JSON.parse(good);
  const variants = [
    JSON.stringify({ ...env, data: env.data.replace('"gold":', '"gold":1') }), // date schimbate, hash vechi
    JSON.stringify({ ...env, dataSha256: '0'.repeat(64) }),                     // hash greșit
    JSON.stringify({ ...env, source: { key: K.v3 } }),                         // sursă incompletă
    good.slice(0, good.length - 10),                                           // trunchiat
    'nu e JSON',
  ];
  for (const bad of variants) {
    const s2 = new FaultStore({ [K.v3]: V3[f], [K.v4]: bad });
    const m = mgr(s2); const b = m.boot();
    assert.equal(b.state, 'active');
    assert.equal(s2.data.get(K.quarantine), bad, 'copia alterată păstrată în carantină');
    assert.equal(JSON.parse(s2.data.get(K.v4)).data, V3[f]);
    assert.ok(m.issues.some(i => i.code === 'v4-invalid'));
    v3Untouched(s2, f);
  }
});

/* ---------- 5, 7. Fiecare punct de întrerupere la migrare + reluarea ---------- */
for (const f of FILES) {
  test(`5+7. migrare întreruptă în orice punct (${f}): la repornire se reia și se termină corect`, () => {
    const probe = new FaultStore({ [K.v3]: V3[f] }); mgr(probe).boot();
    const N = probe.mut; assert.ok(N >= 1);
    let points = 0;
    for (let n = 0; n < N; n++) for (const when of ['before', 'after']) {
      const st = new FaultStore({ [K.v3]: V3[f] }); st.crashAt = { n, when };
      mgr(st).boot();
      const st2 = st.restart(); const m2 = mgr(st2); const b = m2.boot();
      assert.equal(b.state, 'active', `punct ${n}/${when}`);
      assert.equal(JSON.parse(st2.data.get(K.v4)).data, V3[f]);
      assert.equal(st2.data.get(K.v3), V3[f]); assert.deepEqual([...st.touched(K.v3), ...st2.touched(K.v3)], []);
      points++;
    }
    assert.equal(points, 2 * N);
  });
}

/* ---------- 6. Salvare nouă, plic invalid ---------- */
test('6. fără nicio salvare: joc nou scris direct ca v4, fără cheia v3', () => {
  const st = new FaultStore();
  const G = game(st); assert.equal(G.saves.state, 'new');
  G.save();
  const env = JSON.parse(st.data.get(K.v4));
  assert.equal(env.schema, 4); assert.equal(env.migratedFrom, undefined); assert.ok(env.createdAt);
  assert.equal(env.dataSha256, nodeSha(env.data));
  assert.equal(st.data.has(K.v3), false);
  assert.deepEqual(st.touched(K.v3), []);
});

test('6. o filă pornită fără salvare nu scrie un joc nou dacă între timp a apărut o salvare v3 (altă filă/versiune veche)', () => {
  const f = 'r0-set-plus7.json';
  const st = new FaultStore();
  const G = game(st); assert.equal(G.saves.state, 'new');
  st.data.set(K.v3, V3[f]); // scrisă de o altă filă după pornire
  G.save();
  assert.equal(st.data.has(K.v4), false, 'nu s-a scris un joc nou');
  assert.equal(G.saves.blocked, 'other-tab');
  const G2 = game(st.restart());
  assert.equal(G2.G.level, JSON.parse(V3[f]).level, 'la repornire se migrează salvarea v3');
});

test('6. singura salvare e un v4 invalid: nu e suprascrisă fără o copie în carantină', () => {
  const bad = '{"schema":4,"data":"stricat"}';
  const st = new FaultStore({ [K.v4]: bad });
  const G = game(st); assert.equal(G.saves.state, 'new');
  assert.equal(st.data.get(K.quarantine), bad);
  G.save();
  assert.equal(st.data.get(K.quarantine), bad, 'copia rămâne');
});

test('6. v3 invalid: nimic nu se scrie, jocul nu pornește peste el', () => {
  const st = new FaultStore({ [K.v3]: '{"v":3,"level":"x"}' });
  const m = mgr(st); const b = m.boot();
  assert.equal(b.state, 'blocked');
  assert.deepEqual(st.ops.filter(([o]) => o !== 'get'), []);
});

test('migrare eșuată (scrierea v4 refuzată): jocul rulează din v3 fără să scrie nimic', () => {
  const f = 'r1-materials.json';
  const st = new FaultStore({ [K.v3]: V3[f] }); st.fail[K.v4] = true;
  const G = game(st);
  assert.equal(G.saves.state, 'readonly');
  assert.equal(G.G.level, JSON.parse(V3[f]).level);
  G.save();
  assert.equal(st.data.has(K.v4), false); v3Untouched(st, f);
});

/* ---------- 8. File vechi și file paralele ---------- */
test('8. o filă veche (versiunea v3) modifică v3 după migrare: detectat, nimic suprascris automat', () => {
  const f = 'r0-set-plus7.json';
  const st = new FaultStore({ [K.v3]: V3[f] }); mgr(st).boot();
  const v4Before = st.data.get(K.v4);
  const changed = V3[f].replace('"gold":', '"gold":9');
  st.data.set(K.v3, changed); // scrierea făcută de vechea versiune (în afara modulului)
  const m = mgr(st); const b = m.boot();
  assert.equal(b.state, 'active'); assert.equal(m.info.v3Changed, true);
  assert.ok(m.issues.some(i => i.code === 'v3-changed-after-migration'));
  assert.equal(st.data.get(K.v4), v4Before);
  assert.equal(st.data.get(K.v3), changed, 'modulul nu a atins v3');
});

test('8. două file noi: a doua care scrie peste o salvare schimbată de prima e oprită', () => {
  const f = 'fresh.json';
  const st = new FaultStore({ [K.v3]: V3[f] });
  const A = mgr(st); A.boot(); const B = mgr(st); B.boot();
  assert.equal(A.write(JSON.stringify({ ...JSON.parse(V3[f]), gold: 1 })).ok, true);
  const afterA = st.data.get(K.v4);
  const r = B.write(JSON.stringify({ ...JSON.parse(V3[f]), gold: 2 }));
  assert.equal(r.ok, false); assert.equal(r.code, 'other-tab');
  assert.equal(st.data.get(K.v4), afterA, 'progresul filei A rămâne');
});

/* ---------- 9, 10. Revenirea și restaurarea ---------- */
function migratedWithProgress(f) {
  const st = new FaultStore({ [K.v3]: V3[f] });
  const G = game(st); playSome(G);
  return { st, G, v4: st.data.get(K.v4), state: J(G.G) };
}

for (const f of FILES) {
  test(`9+10. revenire și întoarcere (${f}): copie verificată, v3 original pentru versiunea veche, restaurare exactă`, () => {
    const { st, v4, state } = migratedWithProgress(f);
    assert.notEqual(JSON.parse(v4).data, V3[f], 'există progres nou în VELTHARIS');
    const m = mgr(st); m.boot();
    const r = m.rollback();
    assert.equal(r.ok, true);
    // 9. copia: validă, identică cu v4, hash corect
    const bk = JSON.parse(st.data.get(K.backup));
    assert.equal(bk.envelope, v4); assert.equal(bk.sha256, nodeSha(v4)); assert.equal(bk.bytes, Buffer.byteLength(v4));
    assert.equal(st.data.get(K.v4), v4, 'v4 nu e șters la revenire');
    // versiunea veche (calea veche a codului) încarcă progresul original din v3
    const old = legacy(st.restart());
    assert.deepEqual(J(old.G), J(legacy(new FaultStore({ [K.v3]: V3[f] })).G));
    // versiunea nouă, după revenire: ecran de alegere, nu scrie nimic
    const st2 = st.restart(); const G2 = game(st2);
    assert.equal(G2.saves.state, 'choice'); G2.save();
    assert.deepEqual(st2.ops.filter(([o]) => o !== 'get'), []);
    // 10. întoarcerea la VELTHARIS: exact plicul dinaintea revenirii
    const m3 = mgr(st2); m3.boot(); const rr = m3.restore();
    assert.equal(rr.ok, true); assert.equal(rr.sha256, nodeSha(v4));
    assert.equal(st2.data.get(K.v4), v4, 'octet cu octet');
    const G3 = game(st2.restart());
    assert.equal(G3.saves.state, 'active');
    assert.deepEqual(J(G3.G), state, 'obiecte, statistici, nivel, aur: identice');
    assert.ok(st2.data.has(K.backup), 'copia rămâne după întoarcere');
    v3Untouched(st, f); v3Untouched(st2, f);
  });
}

test('10. după revenire, „continuă cu progresul vechi” migrează v3 din nou; copia VELTHARIS rămâne validă', () => {
  const f = 'r0-set-plus7.json';
  const { st, v4 } = migratedWithProgress(f);
  const m = mgr(st); m.boot(); m.rollback();
  const m2 = mgr(st); m2.boot(); assert.equal(m2.useV3().ok, true);
  assert.equal(JSON.parse(st.data.get(K.v4)).data, V3[f]);
  assert.equal(st.data.has(K.marker), false);
  assert.equal(JSON.parse(st.data.get(K.backup)).envelope, v4, 'progresul VELTHARIS păstrat în copie');
  assert.equal(VSAVE.checkBackup(st.data.get(K.backup)).ok, true);
});

/* ---------- scenariile cerute pentru revenire ---------- */
test('revenire: copia nu poate fi scrisă → revenirea se oprește, nimic schimbat', () => {
  const { st, v4 } = migratedWithProgress('r1-materials.json');
  st.fail[K.backup] = true;
  const m = mgr(st); m.boot(); const r = m.rollback();
  assert.equal(r.ok, false); assert.equal(r.code, 'backup-write-failed');
  assert.equal(st.data.get(K.v4), v4); assert.equal(st.data.has(K.marker), false);
  assert.equal(mgr(st).boot().state, 'active');
});

test('revenire: copia scrisă incomplet → respinsă la verificare, revenirea se oprește', () => {
  const { st, v4 } = migratedWithProgress('r1-materials.json');
  st.trunc[K.backup] = true;
  const m = mgr(st); m.boot(); const r = m.rollback();
  assert.equal(r.ok, false);
  assert.equal(st.data.get(K.v4), v4); assert.equal(st.data.has(K.marker), false);
  delete st.trunc[K.backup];
  const m2 = mgr(st); m2.boot(); assert.equal(m2.rollback().ok, true, 'reîncercarea reușește');
  assert.equal(JSON.parse(st.data.get(K.backup)).envelope, v4);
});

test('revenire: hash-ul copiei nu corespunde → întoarcerea folosește v4 păstrat (același hash); altfel refuză', () => {
  const { st, v4 } = migratedWithProgress('fresh.json');
  const m = mgr(st); m.boot(); m.rollback();
  const bk = JSON.parse(st.data.get(K.backup));
  st.data.set(K.backup, JSON.stringify({ ...bk, sha256: 'f'.repeat(64) }));
  assert.equal(VSAVE.checkBackup(st.data.get(K.backup)).ok, false, 'copia cu hash greșit e respinsă');
  const m2 = mgr(st); m2.boot(); assert.equal(m2.info.restoreFrom, 'v4');
  assert.equal(m2.restore().ok, true); assert.equal(st.data.get(K.v4), v4);
  // ambele copii alterate: refuză, nu inventează o salvare
  const { st: s3 } = migratedWithProgress('fresh.json');
  const m3 = mgr(s3); m3.boot(); m3.rollback();
  s3.data.set(K.backup, 'x'); s3.data.set(K.v4, 'y');
  const m4 = mgr(s3); m4.boot(); const r = m4.restore();
  assert.equal(r.ok, false); assert.equal(r.code, 'no-verified-copy');
  assert.equal(s3.data.get(K.v3), V3['fresh.json'], 'v3 rămâne o copie validă');
});

for (const f of FILES) {
  test(`revenire întreruptă în orice punct (${f}): există mereu o copie validă a progresului; întoarcerea e exactă`, () => {
    const base = migratedWithProgress(f);
    const probe = base.st.restart(); const pm = mgr(probe); pm.boot(); const m0 = probe.mut; pm.rollback();
    const N = probe.mut - m0;
    for (let k = 0; k < N; k++) for (const when of ['before', 'after']) {
      const st = base.st.restart(); const m = mgr(st); m.boot();
      st.crashAt = { n: st.mut + k, when }; m.rollback();
      const st2 = st.restart();
      const copies = [st2.data.get(K.v4), (VSAVE.checkBackup(st2.data.get(K.backup)).backup || {}).envelope];
      assert.ok(copies.includes(base.v4), `punct ${k}/${when}: progresul există într-o copie validă`);
      const m2 = mgr(st2); const b = m2.boot();
      if (b.state === 'choice') assert.equal(m2.restore().ok, true);
      else assert.equal(b.state, 'active');
      assert.equal(st2.data.get(K.v4), base.v4, `punct ${k}/${when}: restaurare exactă`);
      assert.equal(st2.data.get(K.v3), V3[f]);
    }
  });

  test(`întoarcere (restaurare) întreruptă în orice punct (${f}): reluată, rezultat exact`, () => {
    const base = migratedWithProgress(f);
    const r0 = base.st.restart(); const mr = mgr(r0); mr.boot(); mr.rollback();
    // stricăm v4 ca restaurarea să aibă de scris (cazul cel mai greu); copia e validă
    r0.data.set(K.v4, 'deteriorat');
    const probe = r0.restart(); const pm = mgr(probe); pm.boot(); const m0 = probe.mut; pm.restore();
    const N = probe.mut - m0; assert.ok(N >= 2);
    for (let k = 0; k < N; k++) for (const when of ['before', 'after']) {
      const st = r0.restart(); const m = mgr(st); m.boot();
      st.crashAt = { n: st.mut + k, when }; m.restore();
      const st2 = st.restart(); const m2 = mgr(st2); const b = m2.boot();
      if (b.state !== 'active') assert.equal(m2.restore().ok, true, `punct ${k}/${when}`);
      assert.equal(st2.data.get(K.v4), base.v4, `punct ${k}/${when}: exact`);
      assert.equal(VSAVE.checkBackup(st2.data.get(K.backup)).ok, true, 'copia rămâne');
    }
  });
}

test('revenire cu o altă filă nouă deschisă: fila veche nu mai poate scrie; o scriere între copie și marcaj anulează revenirea', () => {
  const f = 'r0-set-plus7.json';
  const { st, v4 } = migratedWithProgress(f);
  const tabB = mgr(st); tabB.boot();
  const A = mgr(st); A.boot(); assert.equal(A.rollback().ok, true);
  const r = tabB.write(JSON.stringify({ ...JSON.parse(JSON.parse(v4).data), gold: 3 }));
  assert.equal(r.ok, false); assert.equal(r.code, 'rolled-back-elsewhere');
  assert.equal(st.data.get(K.v4), v4);
  // scriere concurentă exact între copie și marcaj
  const s2 = migratedWithProgress(f).st; const A2 = mgr(s2); A2.boot(); const B2 = mgr(s2); B2.boot();
  s2.hooks.push((kind, key) => { if (key === K.backup) B2.write(JSON.stringify({ ...JSON.parse(JSON.parse(s2.data.get(K.v4)).data), gold: 4 })); });
  const r2 = A2.rollback();
  assert.equal(r2.ok, false); assert.ok(['backup-unverified', 'concurrent-write'].includes(r2.code), r2.code);
  assert.equal(s2.data.has(K.marker), false);
  assert.equal(JSON.parse(JSON.parse(s2.data.get(K.v4)).data).gold, 4, 'progresul filei B nu se pierde');
});

test('revenire cu o filă veche (v3) deschisă: modificările ei rămân în v3; copia VELTHARIS nu e afectată', () => {
  const f = 'fresh.json';
  const { st, v4 } = migratedWithProgress(f);
  const m = mgr(st); m.boot(); m.rollback();
  const changed = V3[f].replace('"gold":', '"gold":5');
  st.data.set(K.v3, changed);
  assert.equal(JSON.parse(st.data.get(K.backup)).envelope, v4);
  const m2 = mgr(st); m2.boot(); assert.equal(m2.restore().ok, true); assert.equal(st.data.get(K.v4), v4);
});

test('revenire repetată: a doua cerere nu schimbă nimic; copia nu se șterge și nu se înlocuiește', () => {
  const { st } = migratedWithProgress('r1-materials.json');
  const m = mgr(st); m.boot(); assert.equal(m.rollback().ok, true);
  const snap = st.snapshot(); const before = st.mut;
  for (let i = 0; i < 3; i++) { const mm = mgr(st); mm.boot(); const r = mm.rollback(); assert.equal(r.ok, true); assert.equal(r.already, true); }
  assert.equal(st.mut, before, 'nicio scriere'); assert.deepEqual(st.snapshot(), snap);
  assert.equal(mgr(st).deleteBackup().code, 'backup-needed', 'copia nu se poate șterge cât revenirea e activă');
});

test('revenire refuzată fără o salvare v3 validă (jucător început direct în VELTHARIS)', () => {
  const st = new FaultStore(); const G = game(st); G.save();
  const m = mgr(st); m.boot(); const r = m.rollback();
  assert.equal(r.ok, false); assert.equal(r.code, 'no-v3');
  assert.equal(st.data.has(K.backup), false);
});

/* ---------- 11, 12. Cheia v3 și fixture-urile ---------- */
test('11. modulul refuză prin construcție orice scriere/ștergere a cheii v3', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'save.js'), 'utf8');
  assert.match(src, /if\(k===KEYS\.v3\)throw/);
  const calls = [...src.matchAll(/(put|del)\(KEYS\.(\w+)/g)].map(m => m[2]);
  assert.ok(calls.length > 5); assert.ok(!calls.includes('v3'));
});

test('salvările v4 sunt DEZACTIVATE implicit: fără indicator, jocul folosește doar morvan-save-v3', () => {
  const st = new FaultStore({ [K.v3]: V3['r0-set-plus7.json'] });
  const { Game } = loadGame({ storage: st }); Game.init();
  assert.equal(Game.saves, null);
  Game.save();
  assert.deepEqual(st.ops.filter(([o]) => o !== 'get').map(([, k]) => k), [K.v3]);
  assert.equal(st.data.has(K.v4), false);
});

test('12. cele patru fixture-uri reale sunt identice înainte și după toate testele', () => {
  for (const f of FILES) assert.equal(fileSha(f), BEFORE[f], f);
});

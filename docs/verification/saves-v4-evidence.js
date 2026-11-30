'use strict';
// Dovezi P1.4 (doar citire, pe copii în memorie ale fixture-urilor). Rulare din rădăcina repo-ului:
//   node docs/verification/saves-v4-evidence.js <director cu codul de pe main, ex. un `git archive origin/main`>
// Pentru fiecare fixture: migrare; revenire; continuarea cu progresul vechi; joc în ambele versiuni; restaurarea
// copiei VELTHARIS; a doua revenire; recuperarea fiecărei copii; toate punctele de întrerupere. Hash-urile sunt
// calculate de node:crypto. „Versiunea veche” = codul real de pe main. B-5: același scenariu pe codul de pe main
// (cu defectul) și pe calea veche din ramură (reparată).
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..', '..');
const VSAVE = require(path.join(ROOT, 'client', 'save.js'));
const { FaultStore } = require(path.join(ROOT, 'client', 'test', 'helpers', 'fault-store.js'));
const { loadGame } = require(path.join(ROOT, 'client', 'test', 'helpers', 'load.js'));
const K = VSAVE.KEYS, sha = s => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const DIR = path.join(ROOT, 'client', 'test', 'fixtures', 'saves');
const FILES = ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json'];
const fileSha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex');
const before = Object.fromEntries(FILES.map(f => [f, fileSha(f)]));
const V3 = Object.fromEntries(FILES.map(f => { const r = fs.readFileSync(path.join(DIR, f), 'utf8'); return [f, f === 'browser-d1-run.json' ? r.replace(/\n$/, '') : JSON.stringify(JSON.parse(r))]; }));
const OLD = process.argv[2] ? path.resolve(process.argv[2]) : null;
let clock = 0; const now = () => new Date(Date.UTC(2026, 11, 1) + (clock++) * 1000).toISOString();
const mgr = s => VSAVE.create(s, { log: false, now });

function mainGame(store) { // codul real de pe main (data.js + game.js)
  const sb = { console, Math: Object.create(Math), localStorage: store }; sb.window = sb; vm.createContext(sb);
  for (const f of ['data.js', 'game.js']) vm.runInContext(fs.readFileSync(path.join(OLD, 'client', f), 'utf8'), sb);
  sb.Game.init(); return sb.Game;
}
const v4game = st => { const { Game } = loadGame({ storage: st, v4: true, seed: 1 }); Game.init(); return Game; };
const branchLegacy = st => { const { Game } = loadGame({ storage: st, seed: 1 }); Game.init(); return Game; };
const play = (G, gold) => { G.G.gold += gold; G.buy('negustor', 'gearMagic'); G.buy('fierar', 'stone10'); G.save(); };
const snaps = st => Object.fromEntries(mgr(st).list().filter(s => s.ok).map(s => [s.id, VSAVE.checkSnapshot(st.data.get(s.key), s.key).snap]));

const report = { generated: 'P1.4 (copii multiple)', oldVersion: OLD ? 'cod real de pe main' : 'nedisponibil', fixtures: {} };
for (const f of FILES) {
  const r = report.fixtures[f] = { v3: { sha256: sha(V3[f]), bytes: Buffer.byteLength(V3[f]) } };
  const st = new FaultStore({ [K.v3]: V3[f] });
  const G = v4game(st); const env0 = JSON.parse(st.data.get(K.v4));
  r.migration = { dataIdentical: env0.data === V3[f], sourceShaMatchesNode: env0.source.sha256 === sha(V3[f]) };
  play(G, 50000); const V1 = st.data.get(K.v4), G1 = JSON.stringify(G.G);
  // 1. revenire
  const m1 = mgr(st); m1.boot(); const rb1 = m1.rollback(); const S1 = snaps(st)[rb1.snapshotId];
  r.rollback1 = { ok: rb1.ok, snapshotId: rb1.snapshotId, payloadIdentical: S1.payload === V1, sha256: S1.sha256, shaMatchesNode: S1.sha256 === sha(V1), bytesOk: S1.bytes === Buffer.byteLength(V1), v4Kept: st.data.get(K.v4) === V1 };
  r.oldVersionLoadsOriginal = OLD ? JSON.stringify(mainGame(st.restart()).G) === JSON.stringify(mainGame(new FaultStore({ [K.v3]: V3[f] })).G) : null;
  // 2. progresul vechi; joc în VELTHARIS și în versiunea veche (cod real de pe main)
  const m2 = mgr(st); m2.boot(); const u = m2.useV3();
  const Gx = v4game(st); play(Gx, 70000); const Vd = st.data.get(K.v4);
  let V3new = null;
  if (OLD) { const Gm = mainGame(st); Gm.G.gold += 1234; Gm.buy('negustor', 'pot'); Gm.save(); V3new = st.data.get(K.v3); }
  // 3–4. restaurarea copiei VELTHARIS
  const m3 = mgr(st); m3.boot(); const rs = m3.restore(rb1.snapshotId);
  const all = Object.values(snaps(st)).map(s => s.payload);
  r.restoreAfterOldProgress = { useV3: u.ok, restore: rs.ok, v4ByteIdentical: st.data.get(K.v4) === V1, sha256: sha(st.data.get(K.v4)), gameStateIdentical: JSON.stringify(v4game(st.restart()).G) === G1,
    derivedVelPreserved: all.includes(Vd), oldVersionProgressPreserved: V3new == null ? null : all.includes(V3new) };
  // 5. a doua revenire nu înlocuiește prima copie
  const Gy = v4game(st); play(Gy, 5000); const V2 = st.data.get(K.v4);
  const m4 = mgr(st); m4.boot(); const rb2 = m4.rollback(); const S = snaps(st);
  r.secondRollback = { ok: rb2.ok, newId: rb2.snapshotId !== rb1.snapshotId, firstCopyIntact: S[rb1.snapshotId].payload === V1 && S[rb1.snapshotId].sha256 === sha(V1), secondCopyIsV2: S[rb2.snapshotId].payload === V2 };
  // fiecare copie se recuperează exact
  r.everyCopyRecoverable = Object.values(S).filter(s => s.source !== 'raw').every(s => { const t = st.restart(); const mm = mgr(t); mm.boot(); if (!mm.restore(s.id).ok) return false;
    return s.source === 'v4' ? sha(t.data.get(K.v4)) === s.sha256 : JSON.parse(t.data.get(K.v4)).data === s.payload; });
  r.copies = Object.values(S).map(s => ({ id: s.id, reason: s.reason, source: s.source, sha256: s.sha256, bytes: s.bytes, createdAt: s.createdAt }));
  // întreruperi
  const crash = (setup, action, check) => {
    const probe = setup(); const m0 = probe.mut; action(probe); const N = probe.mut - m0; let ok = N > 0;
    for (let k = 0; k < N; k++) for (const when of ['before', 'after']) { const s = setup(); s.crashAt = { n: s.mut + k, when }; action(s); ok = ok && check(s.restart()); }
    return { writes: N, points: 2 * N, allOk: ok };
  };
  const has = (s, p) => [s.data.get(K.v4), s.data.get(K.v3), ...Object.values(snaps(s)).map(x => x.payload)].includes(p);
  const afterRb = (() => { const s = new FaultStore({ [K.v3]: V3[f], [K.v4]: V1 }); const mm = mgr(s); mm.boot(); const id = mm.rollback().snapshotId; return { s: s.snapshot(), id }; })();
  const derived = (() => { const s = new FaultStore(afterRb.s); const mm = mgr(s); mm.boot(); mm.useV3(); const g = v4game(s); play(g, 30000); return s.snapshot(); })();
  r.crash = {
    rollback: crash(() => new FaultStore({ [K.v3]: V3[f], [K.v4]: V1 }), s => { const mm = mgr(s); mm.boot(); mm.rollback(); },
      s => { if (!has(s, V1)) return false; const mm = mgr(s); if (mm.boot().state === 'choice') mm.restore(); return s.data.get(K.v4) === V1; }),
    restoreFromChoice: crash(() => { const s = new FaultStore(afterRb.s); s.data.set(K.v4, 'deteriorat'); return s; }, s => { const mm = mgr(s); mm.boot(); mm.restore(); },
      s => { const mm = mgr(s); if (mm.boot().state !== 'active') mm.restore(); return s.data.get(K.v4) === V1; }),
    restoreOverDerived: crash(() => new FaultStore(derived), s => { const mm = mgr(s); mm.boot(); mm.restore(afterRb.id); },
      s => { if (!has(s, derived[K.v4]) || !has(s, V1)) return false; const mm = mgr(s); mm.boot(); mm.restore(afterRb.id); return s.data.get(K.v4) === V1; }),
    useOldProgress: crash(() => new FaultStore(afterRb.s), s => { const mm = mgr(s); mm.boot(); mm.useV3(); },
      s => { if (!has(s, V1)) return false; const mm = mgr(s); if (mm.boot().state === 'choice') mm.useV3(); return JSON.parse(s.data.get(K.v4)).data === V3[f]; }),
  };
}
// B-5: aceeași secvență pe codul de pe main și pe calea veche din ramură
function b5(make) {
  const st = new FaultStore(); const A = make(st); const B = make(st); B.newGame(); play(B, 40000); const saved = st.data.get(K.v3);
  A.save(); const afterHide = st.data.get(K.v3); A.newGame(); const afterNew = st.data.get(K.v3);
  const s2 = new FaultStore({ [K.v3]: V3['r0-set-plus7.json'] }); const X = make(s2), Y = make(s2); play(X, 1000); const ax = s2.data.get(K.v3); play(Y, 2000);
  return { tabWithoutSaveKeepsOtherSave: afterHide === saved && afterNew === saved, twoOldTabsKeepFirst: s2.data.get(K.v3) === ax };
}
report.b5 = { main: OLD ? b5(mainGame) : null, branchLegacyPath: b5(branchLegacy) };
report.fixturesUnchanged = FILES.every(f => fileSha(f) === before[f]);
report.fixtureSha256Before = before;
report.fixtureSha256After = Object.fromEntries(FILES.map(f => [f, fileSha(f)]));
process.stdout.write(JSON.stringify(report, null, 2) + '\n');

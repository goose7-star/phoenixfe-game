'use strict';
// Dovezi P1.4 (doar citire, pe copii în memorie ale fixture-urilor). Rulare din rădăcina repo-ului:
//   node docs/verification/saves-v4-evidence.js [director cu codul vechi, ex. un `git archive origin/main`]
// Pentru fiecare fixture: migrare, revenire, întoarcere, plus toate punctele de întrerupere (înainte/după fiecare
// scriere), cu hash-urile calculate de node:crypto. „Versiunea veche” = codul real din directorul dat
// (client/data.js + client/game.js de pe main), rulat pe stocarea rămasă după revenire.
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
const q = { log: false }, mgr = s => VSAVE.create(s, q);

function oldVersionLoad(store) {
  if (!OLD) return null;
  const sb = { console, Math: Object.create(Math), localStorage: store }; sb.window = sb; vm.createContext(sb);
  for (const f of ['data.js', 'game.js']) vm.runInContext(fs.readFileSync(path.join(OLD, 'client', f), 'utf8'), sb);
  sb.Game.init(); return JSON.stringify(sb.Game.G);
}
function newGameV4(st) { const { Game } = loadGame({ storage: st, v4: true, seed: 1 }); Game.init(); return Game; }

const report = { generated: 'P1.4', oldVersion: OLD ? 'cod real din ' + path.basename(OLD) : 'nedisponibil', fixtures: {} };
for (const f of FILES) {
  const r = report.fixtures[f] = {};
  r.v3 = { sha256: sha(V3[f]), bytes: Buffer.byteLength(V3[f]) };
  // migrare
  const st = new FaultStore({ [K.v3]: V3[f] }); const G = newGameV4(st);
  const env = JSON.parse(st.data.get(K.v4));
  r.migration = { dataIdentical: env.data === V3[f], sourceSha256: env.source.sha256, sourceMatchesNode: env.source.sha256 === sha(V3[f]), v3Writes: st.touched(K.v3).length };
  // progres nou + revenire
  G.G.gold += 50000; G.buy('negustor', 'gearMagic'); G.buy('fierar', 'stone10'); G.save();
  const v4 = st.data.get(K.v4); const stateJSON = JSON.stringify(G.G);
  const m = mgr(st); m.boot(); const rb = m.rollback();
  const bk = JSON.parse(st.data.get(K.backup));
  r.rollback = { ok: rb.ok, backupIdentical: bk.envelope === v4, backupSha256: bk.sha256, backupShaMatchesNode: bk.sha256 === sha(v4), v4Kept: st.data.get(K.v4) === v4 };
  // versiunea veche, cod real
  const oldAfter = oldVersionLoad(st.restart()), oldPristine = oldVersionLoad(new FaultStore({ [K.v3]: V3[f] }));
  r.oldVersion = oldAfter == null ? 'nerulat' : { loadsOriginalProgress: oldAfter === oldPristine };
  // întoarcere
  const st2 = st.restart(); const m2 = mgr(st2); m2.boot(); const rs = m2.restore();
  const G2 = newGameV4(st2.restart());
  r.restore = { ok: rs.ok, v4ByteIdentical: st2.data.get(K.v4) === v4, sha256: sha(st2.data.get(K.v4)), gameStateIdentical: JSON.stringify(G2.G) === stateJSON, backupKept: VSAVE.checkBackup(st2.data.get(K.backup)).ok };
  // puncte de întrerupere
  // action(store) face totul pe o stocare (inclusiv pornirea); întreruperea e simulată la fiecare scriere a acțiunii.
  const crash = (setup, action, check) => {
    const probe = setup(); const m0 = probe.mut; action(probe); const N = probe.mut - m0; const out = [];
    for (let k = 0; k < N; k++) for (const when of ['before', 'after']) {
      const s = setup(); s.crashAt = { n: s.mut + k, when }; action(s);
      out.push({ point: `${k}/${when}`, ok: check(s.restart()) });
    }
    return { writes: N, points: out.length, allOk: N > 0 && out.every(x => x.ok), detail: out };
  };
  const boot = s => { const mm = mgr(s); mm.boot(); return mm; };
  r.crash = {
    migration: crash(() => new FaultStore({ [K.v3]: V3[f] }), s => boot(s),
      s => { boot(s); return JSON.parse(s.data.get(K.v4)).data === V3[f] && s.data.get(K.v3) === V3[f]; }),
    rollback: crash(() => new FaultStore({ [K.v3]: V3[f], [K.v4]: v4 }), s => boot(s).rollback(),
      s => { const mm = mgr(s); const b = mm.boot(); if (b.state === 'choice') mm.restore(); return s.data.get(K.v4) === v4 && s.data.get(K.v3) === V3[f]; }),
    restore: crash(() => { const s = new FaultStore({ [K.v3]: V3[f], [K.v4]: v4 }); boot(s).rollback(); s.data.set(K.v4, 'deteriorat'); return s.restart(); },
      s => boot(s).restore(),
      s => { const mm = mgr(s); const b = mm.boot(); if (b.state !== 'active') mm.restore(); return s.data.get(K.v4) === v4 && VSAVE.checkBackup(s.data.get(K.backup)).ok; }),
  };
  for (const c of Object.values(r.crash)) delete c.detail;
}
report.fixturesUnchanged = FILES.every(f => fileSha(f) === before[f]);
report.fixtureSha256 = before;
process.stdout.write(JSON.stringify(report, null, 2) + '\n');

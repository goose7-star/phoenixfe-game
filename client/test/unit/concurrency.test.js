'use strict';
// Faza 1, P1.4: concurență reală între file. Reproducere controlată (deterministă) a intercalărilor, pe calea veche
// (B-5) și pe salvările v4, ÎNAINTE (fără lacăt: limitare documentată) și DUPĂ corecție (o singură filă scrie,
// coordonată prin Web Locks). Pe copii în memorie ale fixture-urilor.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const VSAVE = require('../../save.js');
const { FaultStore } = require('../helpers/fault-store.js');
const { loadGame } = require('../helpers/load.js');

const DIR = path.join(__dirname, '..', 'fixtures', 'saves');
const F = 'r0-set-plus7.json';
const fileSha = () => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, F))).digest('hex');
const BEFORE = fileSha();
const V3 = JSON.stringify(JSON.parse(fs.readFileSync(path.join(DIR, F), 'utf8')));
const KEY = v4 => (v4 ? 'veltharis-save' : 'morvan-save-v3');
const goldOnDisk = (st, v4) => { const s = st.data.get(KEY(v4)); return JSON.parse(v4 ? JSON.parse(s).data : s).gold; };

// Manager de lacăte cu semantica Web Locks: exclusiv, ifAvailable, eliberat la închiderea filei.
class Locks {
  constructor() { this.held = new Map(); }
  tab() {
    const owner = {}, self = this;
    return {
      request(name, opts, cb) {
        if (self.held.has(name)) return Promise.resolve(cb(null));
        self.held.set(name, owner); return Promise.resolve(cb({ name })).then(() => self.held.delete(name));
      },
      close() { for (const [n, o] of self.held) if (o === owner) self.held.delete(n); },
    };
  }
}
// O filă: obține (sau nu) lacătul de scriere, apoi pornește jocul. storage = stocarea comună sau o vedere cu cache.
async function openTab(storage, v4, locks) {
  const lk = locks ? locks.tab() : null;
  const writer = await VSAVE.acquireWriter(lk, 200, 0);
  const { Game } = loadGame({ storage, v4, seed: 1 }); Game.init({ writer });
  Game.__close = () => lk && lk.close();
  return Game;
}
const fresh = async v4 => { const st = new FaultStore({ 'morvan-save-v3': V3 }); if (v4) await openTab(st, true, null); return st; };

for (const v4 of [false, true]) {
  const label = v4 ? 'v4' : 'calea veche (B-5)';

  test(`ÎNAINTE (${label}, fără lacăt): verificări simultane — fila B salvează între verificarea și scrierea filei A`, async () => {
    const st = await fresh(v4);
    const A = await openTab(st, v4, null), B = await openTab(st, v4, null);
    assert.equal(A.writer(), 'unsupported');
    A.G.gold = 111111; B.G.gold = 222222;
    let n = 0; st.afterGet = { key: KEY(v4), when: () => ++n === (v4 ? 2 : 1), fn: () => B.save() };
    A.save();
    assert.equal(goldOnDisk(st, v4), 111111, 'reprodus: progresul filei B e suprascris (limitarea modului fără lacăt)');
  });

  test(`ÎNAINTE (${label}, fără lacăt): cache întârziat — fila scrie exact după ce cealaltă tocmai a salvat`, async () => {
    const st = await fresh(v4); const va = st.view(), vb = st.view();
    const A = await openTab(va, v4, null), B = await openTab(vb, v4, null);
    A.G.gold = 111111; B.G.gold = 222222;
    A.save(); B.save();
    assert.equal(goldOnDisk(st, v4), 222222, 'reprodus: progresul filei A e suprascris (limitarea modului fără lacăt)');
  });

  test(`DUPĂ (${label}, cu lacăt): verificări simultane — fila fără lacăt nu scrie niciodată`, async () => {
    const st = await fresh(v4); const locks = new Locks();
    const A = await openTab(st, v4, locks), B = await openTab(st, v4, locks);
    assert.equal(A.writer(), true); assert.equal(B.writer(), false);
    assert.equal(B.saveBlocked(), 'other-tab-open');
    A.G.gold = 111111; B.G.gold = 222222;
    let n = 0; st.afterGet = { key: KEY(v4), when: () => ++n === 1, fn: () => B.save() };
    const opsBefore = st.ops.length;
    A.save();
    assert.equal(goldOnDisk(st, v4), 111111, 'progresul filei care scrie e pe disc');
    B.save(); B.G.gold = 333333; B.save();
    assert.equal(goldOnDisk(st, v4), 111111, 'fila B nu a suprascris nimic');
    assert.equal(st.ops.slice(opsBefore).filter(([o, k]) => o === 'set' && k === KEY(v4)).length, 1, 'o singură scriere: a filei A');
  });

  test(`DUPĂ (${label}, cu lacăt): cache întârziat și scriere exact când cealaltă filă termină — nicio suprascriere`, async () => {
    const st = await fresh(v4); const va = st.view(), vb = st.view(); const locks = new Locks();
    const A = await openTab(va, v4, locks), B = await openTab(vb, v4, locks);
    A.G.gold = 111111; B.G.gold = 222222;
    // B încearcă să scrie exact în momentul în care A își termină salvarea
    st.hooks.push((kind, key) => { if (key === KEY(v4)) B.save(); });
    A.save(); B.save(); B.newGame();
    assert.equal(goldOnDisk(st, v4), 111111);
    for (let i = 0; i < 20; i++) { A.G.gold = 1000 + i; A.save(); B.G.gold = 5000 + i; B.save(); }
    assert.equal(goldOnDisk(st, v4), 1019, 'doar fila cu lacăt scrie, la fiecare pas');
  });

  test(`DUPĂ (${label}): închiderea filei care scrie nu blochează salvarea și nu pierde progres`, async () => {
    const st = await fresh(v4); const locks = new Locks();
    const A = await openTab(st, v4, locks), B = await openTab(st, v4, locks);
    A.G.gold = 777777; A.save();
    A.__close();                                                  // browserul eliberează lacătul la închidere
    B.G.gold = 1; B.save();
    assert.equal(goldOnDisk(st, v4), 777777, 'fila B rămâne fără scriere până la reîncărcare (jocul ei din memorie e vechi)');
    const B2 = await openTab(st, v4, locks);                     // reîncărcarea filei B
    assert.equal(B2.writer(), true, 'după reîncărcare, fila B scrie');
    assert.equal(B2.G.gold, 777777, 'și pornește de la ultimul progres salvat de A');
    B2.G.gold = 888888; B2.save(); assert.equal(goldOnDisk(st, v4), 888888);
  });
}

test('DUPĂ (v4): o filă fără lacăt nu scrie nici la pornire (conversie, carantină), nici prin acțiunile de salvare', async () => {
  const st = new FaultStore({ 'morvan-save-v3': V3 }); const locks = new Locks();
  const A = await openTab(st, true, locks);                     // A deține lacătul (conversia a fost făcută de A)
  const st2 = new FaultStore({ 'morvan-save-v3': V3 });          // altă situație: nimic convertit încă
  const lockOther = new Locks(); await VSAVE.acquireWriter(lockOther.tab(), 100, 0);
  const opsBefore = st2.ops.length;
  const B = await openTab(st2, true, lockOther);
  assert.equal(B.writer(), false); assert.equal(B.saves.state, 'readonly');
  assert.equal(B.G.gold, JSON.parse(V3).gold, 'joacă din v3 în memorie');
  assert.deepEqual(st2.ops.slice(opsBefore).filter(([o]) => o !== 'get'), [], 'zero scrieri');
  assert.equal(B.saves.rollback().ok, false); assert.equal(B.newGame().ok, false);
  assert.deepEqual(st2.ops.slice(opsBefore).filter(([o]) => o !== 'get'), [], 'tot zero scrieri');
  assert.equal(A.writer(), true);
});

test('acquireWriter: fără Web Locks → „unsupported”; fără răspuns în timp util → „unsupported” și lacătul primit târziu e eliberat imediat', async () => {
  assert.equal(await VSAVE.acquireWriter(undefined, 50), 'unsupported');
  assert.equal(await VSAVE.acquireWriter({ request: () => { throw new Error('SecurityError'); } }, 50), 'unsupported');
  let late = null; const slow = { request: (n, o, cb) => new Promise(r => { late = () => r(cb({ name: n })); }) };
  assert.equal(await VSAVE.acquireWriter(slow, 30), 'unsupported');
  assert.equal(late(), undefined); // callback-ul întârziat nu mai ține lacătul (nu întoarce o promisiune nesfârșită)
});

test('acquireWriter: lacăt ocupat scurt (pagina veche încă îl eliberează) → reîncearcă și îl obține; ocupat permanent → false', async () => {
  const locks = new Locks(); const old = locks.tab();
  assert.equal(await VSAVE.acquireWriter(old, 100, 0), true);
  setTimeout(() => old.close(), 200);                              // eliberat după 200 ms
  assert.equal(await VSAVE.acquireWriter(locks.tab(), 100, 1200), true);
  assert.equal(await VSAVE.acquireWriter(locks.tab(), 100, 300), false, 'ocupat de fila care scrie');
});

test('fixture-ul folosit e neschimbat', () => { assert.equal(fileSha(), BEFORE); });

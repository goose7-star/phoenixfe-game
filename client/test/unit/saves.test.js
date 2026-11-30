'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { loadGame, SAVE_KEY } = require('../helpers/load.js');

const DIR = path.join(__dirname, '..', 'fixtures', 'saves');
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort();
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex');
const HASHES = Object.fromEntries(files.map(f => [f, sha(f)])); // fixtures are read-only: verified again after all tests
const clone = o => JSON.parse(JSON.stringify(o));
const FIELDS = ['level', 'xp', 'R', 'gold', 'mats', 'potions', 'ranks', 'equip', 'bag', 'bossKills'];

test('there are the three expected fixtures', () => {
  assert.deepEqual(files, ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json']);
});

for (const f of files) {
  test(`save fixture ${f}: loads through Game.init() and Game.save() round-trips`, () => {
    const original = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    assert.equal(original.v, 3);
    const { Game, store } = loadGame({ save: original });
    Game.init();
    assert.equal(Game.G.v, 3);
    for (const k of FIELDS) assert.deepEqual(clone(Game.G[k]), original[k], `after load: ${k}`);
    Game.save();
    const saved = JSON.parse(store[SAVE_KEY]);
    for (const k of FIELDS) assert.deepEqual(saved[k], original[k], `after save: ${k}`);
    assert.equal(saved.v, 3);
    assert.deepEqual(Object.keys(saved).filter(k => !(k in original)), [], 'no new keys written');
    assert.equal(Object.keys(store).join(), SAVE_KEY, 'only the v3 key is used');
  });
}

test('fixtures contain what their names promise', () => {
  const r = n => JSON.parse(fs.readFileSync(path.join(DIR, n), 'utf8'));
  const fresh = r('fresh.json'), r0 = r('r0-set-plus7.json'), r1 = r('r1-materials.json');
  assert.equal(fresh.level, 1); assert.equal(fresh.R, 0);
  assert.equal(r0.R, 0);
  assert.ok(Object.values(r0.equip).some(i => i && i.set && i.plus === 7), 'set piece +7 equipped');
  assert.equal(r1.R, 1);
  assert.ok(Object.values(r1.mats).some(n => n > 0), 'has materials');
});

test('a loaded fixture is playable (run starts, 10 s of updates)', () => {
  const original = JSON.parse(fs.readFileSync(path.join(DIR, 'r0-set-plus7.json'), 'utf8'));
  const { Game } = loadGame({ save: original, seed: 3 });
  Game.init();
  assert.equal(Game.startRun('d1').ok, true);
  for (let i = 0; i < 600; i++) Game.update(1 / 60);
  assert.ok(['play', 'reward', 'dead'].includes(Game.state));
});

// Rollback / integrity (no migration exists in M0): snapshot -> load -> game saves -> equivalent -> restore -> byte-identical -> loads again.
for (const f of files) {
  test(`rollback ${f}: snapshot, load, save, restore => stored string byte-identical and reloadable`, () => {
    const snapshot = fs.readFileSync(path.join(DIR, f), 'utf8');
    const original = JSON.parse(snapshot);
    const { Game, store } = loadGame({ save: snapshot });
    assert.equal(store[SAVE_KEY], snapshot);
    Game.init();
    Game.save();                                        // the game overwrites the stored string
    const afterSave = JSON.parse(store[SAVE_KEY]);
    for (const k of FIELDS) assert.deepEqual(afterSave[k], original[k], `after save: ${k}`);
    store[SAVE_KEY] = snapshot;                         // rollback
    assert.equal(store[SAVE_KEY], snapshot, 'byte-identical after restore');
    assert.equal(Buffer.compare(Buffer.from(store[SAVE_KEY]), fs.readFileSync(path.join(DIR, f))), 0);
    const again = loadGame({ save: store[SAVE_KEY] });
    again.Game.init();
    for (const k of FIELDS) assert.deepEqual(clone(again.Game.G[k]), original[k], `reload after rollback: ${k}`);
  });
}

test('the browser-captured fixture is a verbatim string written by the real game', () => {
  const raw = fs.readFileSync(path.join(DIR, 'browser-d1-run.json'), 'utf8').replace(/\n$/, '');
  const o = JSON.parse(raw);
  assert.equal(raw, JSON.stringify(o), 'compact JSON.stringify output, as localStorage held it');
  assert.equal(o.v, 3); assert.ok(o.stats.runs >= 1);
});

test('fixtures were not modified by any test (sha256 unchanged)', () => {
  assert.deepEqual(Object.fromEntries(files.map(f => [f, sha(f)])), HASHES);
  assert.deepEqual(fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort(), files);
});

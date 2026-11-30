'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame, runDungeon } = require('../helpers/load.js');

function summary(seed) {
  const { Game } = loadGame({ seed });
  Game.init(); Game.newGame();
  const r = runDungeon(Game, 'd1');
  return JSON.parse(JSON.stringify({ state: r.state, t: r.t, kills: r.kills, level: r.level, gold: r.gold, potions: r.potions, bag: Game.G.bag.map(i => [i.name, i.rarity, i.T, JSON.stringify(i.aff)]), xp: Game.G.xp }));
}

test('same seed => identical d1 run summary, twice', () => {
  assert.deepEqual(summary(42), summary(42));
});

test('different seeds => different runs', () => {
  assert.notDeepEqual(summary(1), summary(2));
});

test('without seed, economy rng and combat rand both call Math.random', () => {
  let calls = 0;
  const { Game } = loadGame({ mathRandom: () => { calls++; return 0.5; } });
  Game.init(); Game.newGame();
  const before = calls;
  Game.rng();
  assert.equal(calls, before + 1, 'Game.rng uses Math.random');
  const b2 = calls;
  Game.crand();
  assert.equal(calls, b2 + 1, 'Game.crand uses Math.random');
  // a few combat ticks must also hit Math.random (world gen + spawns)
  Game.startRun('d1');
  for (let i = 0; i < 120; i++) Game.update(1 / 60);
  assert.ok(calls > b2 + 10, 'game logic draws from Math.random');
});

test('Game.seed(n) stops using Math.random; Game.seed() restores it', () => {
  let calls = 0;
  const { Game } = loadGame({ mathRandom: () => { calls++; return 0.25; } });
  Game.seed(7);
  Game.init(); Game.newGame(); Game.startRun('d1');
  for (let i = 0; i < 300; i++) Game.update(1 / 60);
  assert.equal(calls, 0, 'seeded game never touches Math.random');
  Game.seed();
  Game.rng(); Game.crand();
  assert.equal(calls, 2);
});

test('seeded generator outputs are in [0,1) and reproducible', () => {
  const a = loadGame({ seed: 5 }).Game, b = loadGame({ seed: 5 }).Game;
  for (let i = 0; i < 1000; i++) {
    const x = a.rng(), y = b.rng(), p = a.crand(), q = b.crand();
    assert.equal(x, y); assert.equal(p, q);
    assert.ok(x >= 0 && x < 1 && p >= 0 && p < 1);
  }
});

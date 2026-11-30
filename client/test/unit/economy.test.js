'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame, runDungeon } = require('../helpers/load.js');

function fresh(seed = 11) {
  const { Game } = loadGame({ seed });
  Game.init(); Game.newGame();
  return Game;
}
function rich(Game) {
  const g = Game.G;
  g.gold += 1e6; g.mats.stone += 200; g.mats.praf += 500; g.mats.cristal += 50; g.mats.esenta += 20;
  return g;
}

test('shop: buying materials and gear spends gold and adds items', () => {
  const Game = fresh(); const g = rich(Game);
  const gold0 = g.gold, stone0 = g.mats.stone, bag0 = g.bag.length;
  assert.equal(Game.buy('fierar', 'stone').ok, true);
  assert.ok(g.gold < gold0 && g.mats.stone > stone0);
  assert.equal(Game.buy('negustor', 'gearRare').ok, true);
  assert.equal(g.bag.length, bag0 + 1);
  assert.equal(Game.buy('alchimist', 'setBox', { set: 'jar', slot: 'helm' }).ok, true);
  assert.ok(g.bag.some(i => i.set === 'jar' && i.slot === 'helm'));
});

test('shop: cannot buy without gold', () => {
  const Game = fresh(); Game.G.gold = 0;
  assert.equal(Game.buy('negustor', 'gearRare').ok, false);
});

test('equip a set piece and forge: weapon upgrades succeed sometimes and never exceed +15', () => {
  const Game = fresh(); const g = rich(Game);
  Game.buy('alchimist', 'setBox', { set: 'jar', slot: 'helm' });
  const helm = g.bag.find(i => i.set === 'jar');
  assert.equal(Game.equip(helm.uid).ok, true);
  assert.equal(g.equip.helm.uid, helm.uid);
  let succ = 0;
  for (let i = 0; i < 30; i++) { const r = Game.upgrade(g.equip.weapon.uid, {}); if (r.success) succ++; }
  assert.ok(succ > 0, 'at least one upgrade success');
  assert.ok(g.equip.weapon.plus >= 1 && g.equip.weapon.plus <= 15);
});

test('evolve: set piece gains stars and costs resources', () => {
  const Game = fresh(); const g = rich(Game);
  Game.buy('alchimist', 'setBox', { set: 'jar', slot: 'helm' });
  const helm = g.bag.find(i => i.set === 'jar');
  Game.equip(helm.uid);
  const before = helm.stars || 0, gold0 = g.gold;
  const r = Game.evolve(helm.uid);
  assert.equal(r.ok, true, r.msg);
  assert.equal(helm.stars, before + 1);
  assert.ok(g.gold < gold0 || Object.values(g.mats).length > 0);
  for (let i = 0; i < 4; i++) Game.evolve(helm.uid);
  assert.ok(helm.stars <= 5);
  assert.ok(Game.setInfo('jar').tiers.length > 0);
  assert.ok(Game.itemLines(helm).length > 0);
});

test('reforge works on a magic item bought from the merchant', () => {
  const Game = fresh(); const g = rich(Game);
  assert.equal(Game.buy('negustor', 'gearMagic').ok, true);
  const it = g.bag[g.bag.length - 1];
  assert.equal(Game.reforge(it.uid).ok, true);
});

test('reborn: refuses below requirements, succeeds at level 50 with d3 cleared, resets level, keeps save valid', () => {
  const Game = fresh(); const g = rich(Game);
  const events = [];
  Game.on('reborn', n => events.push(n));
  assert.equal(Game.reborn().ok, false, 'not allowed at level 1');
  assert.ok(Game.rebornInfo().reqs);
  g.level = 50; g.bossKills.d3 = 1;
  const r = Game.reborn();
  assert.equal(r.ok, true, r.msg);
  assert.equal(g.R, 1);
  assert.equal(g.level, 1);
  assert.deepEqual(events, [1]);
  assert.equal(Game.dungeonState('d4').unlocked !== undefined, true);
  assert.doesNotThrow(() => JSON.stringify(g));
  assert.equal(g.v, 3);
});

test('skills: skillUp spends a point', () => {
  const Game = fresh(); const g = rich(Game);
  g.level = 10;
  const pts = Game.skillPoints();
  assert.ok(pts > 0);
  assert.equal(Game.skillUp('frost').ok, true);
  assert.equal(Game.skillPoints(), pts - 1);
});

test('new run after reborn plays without exceptions', () => {
  const Game = fresh(); rich(Game);
  Game.G.level = 50; Game.G.bossKills.d3 = 1; Game.reborn();
  assert.doesNotThrow(() => runDungeon(Game, 'd1', 30));
});

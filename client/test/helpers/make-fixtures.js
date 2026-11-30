'use strict';
// Regenerates client/test/fixtures/saves/*.json from the real engine (seeded). Run: node client/test/helpers/make-fixtures.js
const fs = require('node:fs');
const path = require('node:path');
const { loadGame, runDungeon, SAVE_KEY } = require('./load.js');
const outDir = path.join(__dirname, '..', 'fixtures', 'saves');
fs.mkdirSync(outDir, { recursive: true });

function write(name, Game, store) {
  Game.save();
  const json = JSON.stringify(JSON.parse(store[SAVE_KEY]), null, 2) + '\n';
  fs.writeFileSync(path.join(outDir, name + '.json'), json);
  const g = Game.G;
  console.log(name, 'v', g.v, 'lvl', g.level, 'R', g.R, 'gold', g.gold, 'bag', g.bag.length);
}

// 1) fresh
{ const { Game, store } = loadGame({ seed: 101 }); Game.init(); Game.newGame(); write('fresh', Game, store); }

// 2) R0 with a +7 set piece equipped, after a real d1 run
{
  const { Game, store } = loadGame({ seed: 102 }); Game.init(); Game.newGame();
  runDungeon(Game, 'd1');
  const g = Game.G;
  g.gold += 1e7; g.mats.stone += 2000; g.mats.praf += 5000; g.mats.cristal += 500; g.mats.esenta += 20; g.mats.protect = (g.mats.protect || 0) + 200;
  Game.buy('alchimist', 'setBox', { set: 'jar', slot: 'helm' });
  const helm = g.bag.find(i => i.set === 'jar');
  Game.equip(helm.uid);
  let guard = 0;
  while (g.equip.helm.plus < 7 && guard++ < 500) Game.upgrade(g.equip.helm.uid, {});
  if (g.equip.helm.plus < 7) throw new Error('could not reach +7');
  write('r0-set-plus7', Game, store);
}

// 3) R1 with materials
{
  const { Game, store } = loadGame({ seed: 103 }); Game.init(); Game.newGame();
  runDungeon(Game, 'd1');
  const g = Game.G;
  g.level = 50; g.bossKills.d3 = 1; g.gold += 5000; g.mats.stone += 120; g.mats.praf += 300; g.mats.cristal += 25; g.mats.esenta += 12;
  const r = Game.reborn(); if (!r.ok) throw new Error(r.msg);
  g.mats.stone += 40; g.mats.praf += 90;
  write('r1-materials', Game, store);
}

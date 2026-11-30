'use strict';
// Regenerează baseline-ul oficial M0 pentru d1 (semințele 1–200). Rulare din rădăcina repo-ului:
//   node docs/baseline/generate.js > /tmp/out.json   apoi compară cu docs/baseline/m0-d1-seeds-1-200.json
// Configurația exactă e descrisă în docs/baseline/README.md. Nu modifică nimic în joc.
const { loadGame, runDungeon, DT, MAX_T } = require('../../client/test/helpers/load.js');
const N = +process.env.RUNS || 200;
const runs = [];
for (let seed = 1; seed <= N; seed++) {
  const { Game } = loadGame({ seed });
  Game.init(); Game.newGame();
  const r = runDungeon(Game, 'd1');
  const e = r.end;
  runs.push({ seed, win: r.win, timedOut: r.timedOut, t: +r.t.toFixed(4), kills: e.kills, level: e.level, xp: e.xp, gold: e.gold,
    potions: e.potions, hp: +e.hp.toFixed(3), maxHp: e.maxHp, deaths: e.deaths, bossSpawned: e.bossSpawned });
}
const wins = runs.filter(r => r.win).length, w20 = runs.slice(0, 20).filter(r => r.win).length;
process.stdout.write(JSON.stringify({ config: { dungeon: 'd1', seeds: `1-${N}`, dt: DT, maxT: MAX_T }, summary: { wins, runs: N, winsSeeds1to20: w20 }, runs }, null, 1) + '\n');

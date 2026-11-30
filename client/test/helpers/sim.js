'use strict';
// Manual balance sim: node client/test/helpers/sim.js [clientDir]  (npm run sim)
const { loadGame, runDungeon } = require('./load.js');
const N = +process.env.RUNS || 20;
let wins = 0; const ts = [];
for (let s = 1; s <= N; s++) {
  const { Game } = loadGame({ seed: s });
  Game.init(); Game.newGame();
  const r = runDungeon(Game, 'd1');
  if (r.win) wins++; ts.push(r.t);
  console.log(`seed ${s}: ${r.win ? 'WIN ' : 'LOSS'} ${r.t.toFixed(0)}s kills ${r.kills} lvl ${r.level}`);
}
console.log(`wins ${wins}/${N}, time min ${Math.min(...ts).toFixed(0)}s max ${Math.max(...ts).toFixed(0)}s`);

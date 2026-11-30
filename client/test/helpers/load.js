'use strict';
// Loads client/data.js + client/game.js into a fresh vm context with a stubbed localStorage.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CLIENT = path.resolve(__dirname, '..', '..');
const SAVE_KEY = 'morvan-save-v3';

function loadGame({ seed, save, mathRandom } = {}) {
  const store = {};
  if (save !== undefined) store[SAVE_KEY] = typeof save === 'string' ? save : JSON.stringify(save);
  const sandbox = {
    console, Math: Object.create(Math),
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  };
  if (mathRandom) sandbox.Math.random = mathRandom;
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const f of ['data.js', 'game.js']) vm.runInContext(fs.readFileSync(path.join(CLIENT, f), 'utf8'), ctx, { filename: f });
  const Game = sandbox.Game || sandbox.window.Game;
  if (seed !== undefined) Game.seed(seed);
  return { Game, store, ctx, sandbox };
}

// Runs a dungeon headless at 60 fps until the run leaves 'play'. Returns a plain summary.
function runDungeon(Game, id, maxT = 600) {
  const events = [];
  Game.startRun(id);
  const dt = 1 / 60;
  let t = 0;
  while (Game.state === 'play' && t < maxT) { Game.update(dt); t += dt; }
  const r = Game.run;
  return { state: Game.state, win: Game.state === 'reward', t, runT: r.t, kills: r.kills, level: Game.G.level, gold: Game.G.gold, potions: Game.G.potions, bag: Game.G.bag.length, events };
}

module.exports = { loadGame, runDungeon, CLIENT, SAVE_KEY };

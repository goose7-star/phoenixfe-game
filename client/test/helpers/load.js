'use strict';
// Loads client/data.js + client/game.js into a fresh vm context with a stubbed localStorage.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CLIENT = path.resolve(__dirname, '..', '..');
const SAVE_KEY = 'morvan-save-v3';

// storage: alt obiect de stocare (de ex. FaultStore); v4: activează salvările v4 (window.VELTHARIS_SAVE_V4).
function loadGame({ seed, save, mathRandom, storage, v4, writer } = {}) {
  const store = {};
  if (save !== undefined) store[SAVE_KEY] = typeof save === 'string' ? save : JSON.stringify(save);
  const sandbox = {
    console, Math: Object.create(Math),
    localStorage: storage || { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, get length() { return Object.keys(store).length; }, key: i => Object.keys(store)[i] ?? null },
  };
  if (v4) sandbox.VELTHARIS_SAVE_V4 = true;
  if (mathRandom) sandbox.Math.random = mathRandom;
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const f of ['strings.ro.js', 'data.js', 'save.js', 'game.js']) vm.runInContext(fs.readFileSync(path.join(CLIENT, f), 'utf8'), ctx, { filename: f });
  const Game = sandbox.Game || sandbox.window.Game;
  // În teste, fila e considerată deținătoarea lacătului de scriere (în browser îl cere main.js). Testele de concurență și
  // de mod strict transmit explicit writer: false / 'unsupported' (opțiunea `writer`, sau direct Game.init({writer})).
  const init0 = Game.init; Game.init = o => init0(o || { writer: writer === undefined ? true : writer });
  if (seed !== undefined) Game.seed(seed);
  return { Game, store, ctx, sandbox };
}

// Runs a dungeon headless: Game.update(DT) is called until the run leaves 'play' or MAX_T simulated seconds pass.
// DURATION = sum of dt fed to Game.update (simulated game time). Reaching MAX_T = timeout (counts as NOT won).
// VICTORY = 'runEnd' event with win:true AND Game.state==='reward' AND bossKills[id] incremented.
const DT = 1 / 60, MAX_T = 600;
function runDungeon(Game, id, maxT = MAX_T) {
  const events = [];
  const onRunEnd = d => events.push({ n: 'runEnd', win: d.win });
  const onDeath = () => events.push({ n: 'death' });
  Game.on('runEnd', onRunEnd); Game.on('death', onDeath);
  const g = Game.G, gold0 = g.gold, xp0 = g.xp, lvl0 = g.level, bk0 = g.bossKills[id] || 0, deaths0 = g.stats.deaths;
  Game.startRun(id);
  let t = 0;
  while (Game.state === 'play' && t < maxT) { Game.update(DT); t += DT; }
  const r = Game.run;
  const timedOut = Game.state === 'play';
  const win = !timedOut && Game.state === 'reward' && events.some(e => e.n === 'runEnd' && e.win) && (g.bossKills[id] || 0) === bk0 + 1;
  return {
    win, timedOut, state: Game.state, t, events,
    end: { hp: Game.P.hp, maxHp: Game.S.maxHp, dead: !!Game.P.dead, level: g.level, levelStart: lvl0, xp: g.xp, xpStart: xp0, potions: g.potions, deaths: g.stats.deaths - deaths0, kills: r.kills, quota: r.quota, bossSpawned: r.bossSpawned, gold: g.gold, goldGained: g.gold - gold0 },
    level: g.level, kills: r.kills, gold: g.gold, potions: g.potions, bag: g.bag.length,
  };
}

module.exports = { loadGame, runDungeon, DT, MAX_T, CLIENT, SAVE_KEY };

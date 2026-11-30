'use strict';
// Instantaneu al textelor produse de logica jocului (fără DOM): toate tabelele DATA (inclusiv funcțiile de
// descriere evaluate), mesajele tuturor acțiunilor, evenimentele cu text, informațiile afișate și șirul salvării.
// Folosit la Faza 1 (P1.1) ca dovadă că mutarea textelor nu schimbă nimic. Determinist (Game.seed).
const { loadGame, runDungeon } = require('./load.js');

function evalData(D) {
  // Serializare stabilă: funcțiile se evaluează pe un domeniu fix de argumente.
  return JSON.parse(JSON.stringify(D, (k, v) => {
    if (typeof v !== 'function') return v;
    const out = {};
    for (let x = 1; x <= 12; x++) { try { out[x] = v(x); } catch (e) { out[x] = 'ERR ' + e.message; } }
    return { fn: out };
  }));
}

function legendaryItem(G, L, uid) {
  return { uid, slot: L.slot, wtype: L.wtype, T: 3, rarity: 'legendary', name: L.n,
    base: L.slot === 'weapon' ? { min: 20, max: 30, aps: 1.5 } : { armor: 10 }, aff: { dmgPct: 5 }, plus: 0, stars: 0, fail: 0,
    powers: L.powers.map(p => ({ ...p })) };
}

function snapshot() {
  const out = { data: null, log: [] };
  const { Game, store, sandbox } = loadGame({ seed: 4242 });
  const D = sandbox.DATA;
  out.data = evalData(D);
  const log = (what, v) => out.log.push([what, JSON.parse(JSON.stringify(v === undefined ? null : v))]);
  for (const ev of ['toast', 'announce', 'levelup', 'bossSpawn', 'bossDead', 'reborn', 'runEnd', 'death', 'pickup'])
    Game.on(ev, (...a) => log('event:' + ev, a.map(x => (x && typeof x === 'object') ? Object.fromEntries(Object.entries(x).filter(([, y]) => typeof y !== 'object' || Array.isArray(y)).map(([k, y]) => [k, Array.isArray(y) ? y.map(z => z && z.name ? z.name : z) : y])) : x)));
  Game.init(); Game.newGame();
  const G = () => Game.G;

  // Stare de pornire și informații
  log('stats', Game.statsList());
  for (const d of D.DUNGEONS) log('dungeonState:' + d.id, Game.dungeonState(d));
  log('rebornInfo:R0', Game.rebornInfo());
  for (const s of D.SETS) log('setInfo:' + s.id, Game.setInfo(s.id));

  // Eșecuri fără resurse
  log('buy-poor', Game.buy('negustor', 'pot'));
  log('upgrade-poor', Game.upgrade(G().equip.weapon.uid));
  log('reborn-early', Game.reborn());
  log('skillUp-nopts', Game.skillUp('frost'));
  log('refresh-poor', Game.refreshShop());

  // Resurse (doar în test)
  Object.assign(G(), { gold: 5e7, level: 50 });
  Object.assign(G().mats, { stone: 500, praf: 2000, cristal: 200, esenta: 300, protect: 20, luck: 20 });
  log('stats-rich', Game.statsList());
  for (const [shop, v] of Object.entries(D.SHOPS)) for (const it of v.items) {
    log('price:' + shop + ':' + it.id, Game.shopPrice(shop, it.id));
    const o = it.id === 'setBox' ? { set: 'jar', slot: 'helm' } : {};
    log('buy:' + shop + ':' + it.id, Game.buy(shop, it.id, o));
  }
  log('refresh', Game.refreshShop());
  log('refreshPrice', Game.refreshPrice());
  for (const id of Object.keys(D.SK)) log('skillUp:' + id, Game.skillUp(id));
  log('respec', Game.respec());

  // Obiecte: legendare create din tabel, plus ce s-a cumpărat
  let uid = 9000;
  for (const L of D.LEG) G().bag.push(legendaryItem(G(), L, uid++));
  for (const it of G().bag.slice()) {
    log('itemLines:' + it.uid, Game.itemLines(it, G().equip[it.slot]));
    log('upgradeInfo:' + it.uid, Game.upgradeInfo(it.uid));
    if (it.set) log('evolveInfo:' + it.uid, Game.evolveInfo(it.uid));
    log('reforgePrice:' + it.uid, Game.reforgePrice(it.uid));
  }
  const bag = G().bag;
  const setIt = bag.find(i => i.set);
  if (setIt) {
    log('equip-set', Game.equip(setIt.uid));
    for (let i = 0; i < 16; i++) log('upgrade-set-' + i, Game.upgrade(setIt.uid, { luck: i % 2 === 0, protect: true }));
    for (let i = 0; i < 6; i++) log('evolve-' + i, Game.evolve(setIt.uid));
    log('setInfo-after:jar', Game.setInfo('jar'));
  }
  const rare = G().bag.find(i => i.rarity === 'rare' || i.rarity === 'magic');
  if (rare) { log('reforge', Game.reforge(rare.uid)); log('salvage', Game.salvage(rare.uid)); }
  const leg = G().bag.find(i => i.rarity === 'legendary');
  log('equip-leg', Game.equip(leg.uid));
  log('unequip', Game.unequip(leg.slot));
  log('unequip-empty', Game.unequip('boots'));
  log('sell', Game.sell(G().bag[G().bag.length - 1].uid));
  log('sellJunk', Game.sellJunk());
  log('setAuto', Game.setAuto('potionAt', 50));
  log('setAutoSell', Game.setAutoSell('magic', true));
  log('setSkillAuto', Game.setSkillAuto('frost', false));
  log('setSpeed', Game.setSpeed(2));
  log('stats-geared', Game.statsList());

  // Ascension (Renaștere) pe toate treptele
  for (let r = 0; r < 6; r++) {
    G().level = Game.maxLevel(); for (const d of D.DUNGEONS) G().bossKills[d.id] = G().bossKills[d.id] || 1;
    log('rebornInfo:loop' + r, Game.rebornInfo());
    log('reborn:' + r, Game.reborn());
  }
  log('stats-R', Game.statsList());
  for (const d of D.DUNGEONS) log('dungeonState-R:' + d.id, Game.dungeonState(d));

  // O coborâre reală, deterministă, cu toate evenimentele ei
  const fresh = loadGame({ seed: 77 });
  const F = fresh.Game;
  for (const ev of ['toast', 'announce', 'levelup', 'bossSpawn', 'bossDead', 'runEnd', 'death'])
    F.on(ev, (...a) => out.log.push(['run:' + ev, JSON.parse(JSON.stringify(a.map(x => x && typeof x === 'object' ? (x.n || x.msg || x.win || null) : x)))]));
  F.init(); F.newGame();
  const r = runDungeon(F, 'd1');
  out.log.push(['run:result', { win: r.win, t: +r.t.toFixed(3) }]);
  out.save = store['morvan-save-v3'];
  out.runSave = fresh.store['morvan-save-v3'];
  return out;
}

module.exports = { snapshot };
if (require.main === module) process.stdout.write(JSON.stringify(snapshot(), null, 1) + '\n');

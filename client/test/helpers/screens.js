'use strict';
// Capturi ale ecranelor importante, pe codul curent (folosit pentru „înainte” și „după” la P1.3).
// Rulare: THREE_LOCAL=... node client/test/helpers/screens.js <director-ieșire> [/client/index.html]
// Profil de browser izolat, HTTP local, o salvare de test construită în pagină (nu se atinge nicio salvare reală).
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { launchOptions, newPage, ROOT } = require('./browser.js');
const { startServer } = require('./http-server.js');

async function shoot(outDir, url = '/client/index.html') {
  fs.mkdirSync(outDir, { recursive: true });
  const server = await startServer(ROOT);
  const browser = await chromium.launch(launchOptions());
  const { context, page, errors } = await newPage(browser, { width: 1280, height: 800 });
  const snap = async name => { await page.waitForTimeout(250); await page.screenshot({ path: path.join(outDir, name + '.jpg'), type: 'jpeg', quality: 72 }); };
  const clk = sel => page.$eval(sel, b => b.click());
  await page.goto(server.base + url); await page.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
  await page.waitForTimeout(800); await snap('01-titlu');
  await clk('#titleIn [data-act="newGame"]'); await page.waitForFunction(() => Game.state === 'play');
  // salvare de test bogată, construită doar în această pagină: nivel, aur, materiale, Ascension, relicve, legendare
  await page.evaluate(() => {
    const G = Game.G; G.level = 50; G.gold = 5e6; Object.assign(G.mats, { stone: 300, praf: 900, cristal: 80, esenta: 200, protect: 10, luck: 10 });
    for (const d of DATA.DUNGEONS) G.bossKills[d.id] = 1; G.R = 5; Game.recalc();
    for (const [set, slot] of [['morvan', 'amulet'], ['morvan', 'helm'], ['jar', 'weapon'], ['sange', 'armor']]) Game.buy('alchimist', 'setBox', { set, slot });
    for (let i = 0; i < 3; i++) Game.buy('negustor', 'gearRare');
    const leg = G.bag.find(i => i.set === 'morvan' && i.slot === 'helm'); if (leg) Game.equip(leg.uid);
    const am = G.bag.find(i => i.set === 'morvan' && i.slot === 'amulet'); if (am) Game.equip(am.uid);
    Game.save();
  });
  await page.waitForTimeout(2500); await snap('02-joc-hud');
  await clk('#menuBtn');
  for (const [i, t] of ['dung', 'hero', 'bag', 'forge', 'shop', 'skills', 'reborn', 'settings'].entries()) { await clk(`[data-tab="${t}"]`); await snap(`0${3 + i}-tab-${t}`.replace(/^0(\d\d)/, '$1')); }
  await page.evaluate(() => { window.__R = Game.G.R; Game.G.R = 2; }); await clk('[data-tab="hero"]'); await clk('[data-tab="reborn"]'); await snap('09b-tab-reborn-R2'); await page.evaluate(() => { Game.G.R = window.__R; });
  await clk('[data-tab="hero"]'); await clk('.slot[data-slot="amulet"]'); await snap('11-fisa-relicva');
  await clk('#cardWrap [data-act="closeCard"]'); await clk('[data-act="closeSheet"]');
  // boss: cota îndeplinită
  await page.evaluate(() => { Game.run.kills = Game.run.quota; });
  await page.waitForFunction(() => Game.run && Game.run.boss, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500); await snap('12-boss');
  // efectele de nivel și de Ascension
  await page.evaluate(() => { Render.playLevelUp && Render.playLevelUp(); }); await page.waitForTimeout(400); await snap('13-efect-nivel');
  await page.evaluate(() => { Render.playReborn && Render.playReborn(); }); await page.waitForTimeout(700); await snap('14-efect-ascension');
  // moarte și răsplată
  await page.evaluate(() => { const P = Game.P; for (let i = 0; i < 300 && !P.dead; i++) { P.inv = 0; Game.hazards.push({ id: Game.nid(), x: P.x, y: P.y, r: 200, t: 0, delay: 0, dmg: 1e12, c: '#fff' }); Game.update(1 / 60); } });
  await page.waitForSelector('#death:not([hidden])', { timeout: 30000 }); await snap('15-moarte');
  await page.evaluate(() => { document.getElementById('death').hidden = true; Game.startRun('d1'); let t = 0; while (Game.state === 'play' && t < 900) { Game.update(1 / 60); t += 1 / 60; } });
  await page.waitForSelector('#reward:not([hidden])', { timeout: 30000 }).catch(() => {}); await snap('16-rasplata');
  await browser.close(); server.srv.close();
  return errors;
}
module.exports = { shoot };
if (require.main === module) shoot(process.argv[2], process.argv[3]).then(e => { console.log('erori:', JSON.stringify(e)); }).catch(e => { console.error(e); process.exit(1); });

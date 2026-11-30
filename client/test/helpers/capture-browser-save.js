'use strict';
// Captures a REAL v3 save from the actual game running in headless Chromium:
// open client/index.html (fresh context), start d1 from the title screen, play until the run ends,
// then read localStorage['morvan-save-v3'] verbatim. Run: THREE_LOCAL=... node client/test/helpers/capture-browser-save.js
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { TARGETS, launchOptions, newPage } = require('./browser.js');

(async () => {
  const browser = await chromium.launch(launchOptions());
  const { page, errors } = await newPage(browser);
  await page.goto(TARGETS[0][1], { waitUntil: 'load' });
  await page.waitForSelector('#title:not([hidden]) [data-act="newGame"]');
  await page.click('#title [data-act="newGame"]');
  await page.waitForFunction(() => window.Game.state === 'play');
  await page.waitForTimeout(3000); // let the real loop run for a while
  // fast-forward the real engine inside the page until the run ends (the page's own save() writes localStorage)
  const end = await page.evaluate(() => { let t = 0; while (window.Game.state === 'play' && t < 600) { window.Game.update(1 / 60); t += 1 / 60; } return window.Game.state; });
  await page.waitForTimeout(500);
  const raw = await page.evaluate(() => localStorage.getItem('morvan-save-v3'));
  if (errors.length) console.warn('page errors:', errors);
  await browser.close();
  const obj = JSON.parse(raw);
  if (obj.v !== 3) throw new Error('not a v3 save');
  const out = path.join(__dirname, '..', 'fixtures', 'saves', 'browser-d1-run.json');
  fs.writeFileSync(out, raw + '\n'); // verbatim string as the game stored it
  console.log('run ended in state', end, '- level', obj.level, 'xp', obj.xp, 'gold', obj.gold, 'runs', obj.stats.runs, '->', out);
})();

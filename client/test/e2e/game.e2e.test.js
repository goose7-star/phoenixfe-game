'use strict';
// Runs the same scenario on the sources (file://client/index.html) and on the built single file (dist/index.html).
// Local runs without internet: THREE_LOCAL=/path/to/three.min.js (r128) serves three.js from disk; CI uses the CDN.
const test = require('node:test');
const { describe, before, after } = test;
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { TARGETS, buildDist, launchOptions, newPage } = require('../helpers/browser.js');

const TABS = ['dung', 'hero', 'bag', 'forge', 'shop', 'skills', 'reborn', 'settings'];
let browser;

before(async () => {
  await buildDist();
  browser = await chromium.launch(launchOptions());
});
after(async () => { if (browser) await browser.close(); });

for (const [label, url] of TARGETS) {
  describe(label, () => {
    let ctx, page, errors;
    before(async () => {
      ({ context: ctx, page, errors } = await newPage(browser));
      await page.goto(url, { waitUntil: 'load' });
    });
    after(async () => { if (ctx) await ctx.close(); });

    test('boots: title screen, THREE and Game present, no errors', async () => {
      await page.waitForSelector('#title:not([hidden]) [data-act="newGame"]', { timeout: 20000 });
      const st = await page.evaluate(() => ({ three: !!window.THREE, state: window.Game && window.Game.state, key: Object.keys(localStorage) }));
      assert.equal(st.three, true);
      assert.equal(st.state, 'title');
      assert.deepEqual(errors, []);
    });

    test('new game + d1: runs 10 s of game time in play state with enemies or kills', async () => {
      await page.click('#title [data-act="newGame"]');
      await page.waitForFunction(() => window.Game.state === 'play', null, { timeout: 10000 });
      // Measured in GAME time, not wall time: on slow CI runners (software WebGL) frames are
      // rare and dt is capped, so 10 s of wall time can be only ~1 s of game time.
      await page.waitForFunction(() => window.Game.run && window.Game.run.t >= 10 && (window.Game.run.kills > 0 || window.Game.enemies.length > 0), null, { timeout: 90000, polling: 250 });
      const s = await page.evaluate(() => ({ state: window.Game.state, kills: window.Game.run && window.Game.run.kills, enemies: window.Game.enemies.length, t: window.Game.run && window.Game.run.t, dung: window.Game.run && window.Game.run.d.id, v: window.Game.G.v }));
      assert.equal(s.state, 'play', JSON.stringify(s));
      assert.equal(s.dung, 'd1');
      assert.equal(s.v, 3);
      assert.ok(s.kills > 0 || s.enemies > 0, JSON.stringify(s));
      assert.ok(s.t > 1, 'game time advanced: ' + s.t);
      const key = await page.evaluate(() => Object.keys(localStorage));
      assert.deepEqual(key, ['morvan-save-v3']);
      assert.deepEqual(errors, []);
    });

    test('menu: each of the 8 tabs renders non-empty content', async () => {
      await page.dispatchEvent('#menuBtn', 'click');
      await page.waitForSelector('#sheet:not([hidden])');
      for (const t of TABS) {
        await page.dispatchEvent(`#tabbar [data-tab="${t}"]`, 'click'); // the transient #announce banner can cover the tab bar
        await page.waitForFunction(id => document.querySelector(`#tabbar [data-tab="${id}"]`).getAttribute('aria-selected') === 'true', t);
        const info = await page.evaluate(() => ({ len: document.querySelector('#sheetBody').innerText.trim().length, kids: document.querySelector('#sheetBody').children.length, title: document.querySelector('#sheetTitle').textContent.trim(), fail: !!document.querySelector('#sheetBody .empty') && /Nu am putut/.test(document.querySelector('#sheetBody').innerText) }));
        assert.ok(info.len > 10 && info.kids > 0, `tab ${t}: ${JSON.stringify(info)}`);
        assert.ok(info.title.length > 0, `tab ${t} title`);
        assert.equal(info.fail, false, `tab ${t} shows the render-failure fallback`);
      }
      assert.deepEqual(errors, []);
    });

    test('item card: opens from the hero equipment slot and can be closed', async () => {
      await page.dispatchEvent('#tabbar [data-tab="hero"]', 'click');
      await page.dispatchEvent('#sheetBody [data-act="card"][data-slot="weapon"]', 'click');
      await page.waitForSelector('#compare .card, #compare [class*="card"]', { timeout: 5000 });
      const txt = await page.evaluate(() => document.querySelector('#compare').innerText.trim());
      assert.ok(txt.length > 5, 'card text: ' + txt);
      assert.match(txt, /Sabie/);
      await page.dispatchEvent('#compare [data-act="closeCard"]', 'click');
      await page.waitForFunction(() => document.querySelector('#cardWrap').hidden);
      assert.deepEqual(errors, []);
    });
  });
}

'use strict';
// Faza 1, P1.4: salvările v4 în browser, într-un profil izolat (context Playwright nou, fără date, șters la final),
// pe COPII ale fixture-urilor reale. Indicatorul window.VELTHARIS_SAVE_V4 e pornit/oprit doar în această pagină de
// test (oprit = comportamentul versiunii vechi, care citește doar morvan-save-v3).
const test = require('node:test');
const { before, after } = test;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const { buildDist, launchOptions, newPage, ROOT } = require('../helpers/browser.js');
const { startServer } = require('../helpers/http-server.js');

const DIR = path.join(__dirname, '..', 'fixtures', 'saves');
const FILES = ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json'];
const V3 = Object.fromEntries(FILES.map(f => { const raw = fs.readFileSync(path.join(DIR, f), 'utf8'); return [f, f === 'browser-d1-run.json' ? raw.replace(/\n$/, '') : JSON.stringify(JSON.parse(raw))]; }));
const sha = s => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const K = { v3: 'morvan-save-v3', v4: 'veltharis-save', backup: 'veltharis-save-before-rollback', marker: 'veltharis-rollback' };

// Pe HTTP, ca găzduirea reală (pe file:// Chromium headless poate pierde localStorage între reîncărcări).
let browser, server;
const TARGETS = [['source (client/index.html, http)', '/client/index.html'], ['built (dist/index.html, http)', '/dist/index.html']];
before(async () => { await buildDist(); server = await startServer(ROOT); browser = await chromium.launch(launchOptions()); });
after(async () => { if (browser) await browser.close(); if (server) server.srv.close(); });

async function open(url, v3) {
  const { context, page, errors } = await newPage(browser);
  await page.addInitScript(([v3s]) => {
    // Profil nou și gol; semănăm o singură dată (chei de test separate). Nu ștergem nimic.
    if (!localStorage.getItem('test-seeded')) { localStorage.setItem('morvan-save-v3', v3s); localStorage.setItem('test-seeded', '1'); localStorage.setItem('test-v4', '1'); }
    window.VELTHARIS_SAVE_V4 = localStorage.getItem('test-v4') === '1';
  }, [v3]);
  await page.goto(server.base + url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
  return { context, page, errors };
}
const storage = page => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
const clk = (page, sel) => page.$eval(sel, b => b.click());
async function reloadWith(page, v4) {
  await page.evaluate(on => localStorage.setItem('test-v4', on ? '1' : '0'), v4);
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await page.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
}
async function clickAndReload(page, sel) {
  await Promise.all([page.waitForEvent('load', { timeout: 60000 }), clk(page, sel)]);
  await page.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
}

for (const [label, url] of TARGETS) {
  test(`${label}: migrare pentru toate cele 4 fixture-uri (copii), șir v3 identic, v3 neatins`, { timeout: 600000 }, async () => {
    for (const f of FILES) {
      const { context, page, errors } = await open(url, V3[f]);
      const s = await storage(page);
      assert.equal(s[K.v3], V3[f], f + ': v3 identic');
      const env = JSON.parse(s[K.v4]);
      assert.equal(env.data, V3[f], f + ': data identic');
      assert.equal(env.source.sha256, sha(V3[f]), f + ': hash calculat în browser = node:crypto');
      assert.deepEqual(errors, []);
      await context.close();
    }
  });

  test(`${label}: revenire în doi pași din interfață, versiunea veche încarcă progresul original, întoarcere exactă`, { timeout: 600000 }, async () => {
    const f = 'r0-set-plus7.json';
    const { context, page, errors } = await open(url, V3[f]);
    // progres nou în VELTHARIS
    await clk(page, '#titleIn [data-act="continue"]');
    await page.waitForFunction(() => Game.state === 'play');
    const G1 = await page.evaluate(() => { Game.G.gold += 50000; Game.buy('negustor', 'gearMagic'); Game.buy('fierar', 'stone10'); Game.save(); return JSON.stringify(Game.G); });
    const v4Before = (await storage(page))[K.v4];
    assert.equal(JSON.parse(v4Before).data, G1);
    // Setări → revenire, pasul 1 apoi pasul 2
    await clk(page, '#menuBtn'); await clk(page, '[data-tab="settings"]');
    await clk(page, '[data-act="saveRollback"]');
    assert.ok(await page.isVisible('[data-act="saveRollbackConfirm"]'), 'pasul 2 cere confirmare');
    assert.equal((await storage(page))[K.backup], undefined, 'după pasul 1 nu s-a schimbat nimic');
    await clickAndReload(page, '[data-act="saveRollbackConfirm"]');
    let s = await storage(page);
    const bk = JSON.parse(s[K.backup]);
    assert.equal(bk.envelope, v4Before, 'copia = salvarea v4 exactă');
    assert.equal(bk.sha256, sha(v4Before));
    assert.equal(s[K.v4], v4Before, 'v4 nu e șters');
    assert.equal(s[K.v3], V3[f], 'v3 intact');
    assert.ok(await page.isVisible('.saves-choice'), 'ecranul de alegere');
    // versiunea veche (indicator oprit): încarcă progresul original din v3
    await reloadWith(page, false);
    const old = await page.evaluate(() => JSON.stringify({ level: Game.G.level, gold: Game.G.gold, bag: Game.G.bag, equip: Game.G.equip, R: Game.G.R }));
    const o = JSON.parse(V3[f]);
    assert.deepEqual(JSON.parse(old), { level: o.level, gold: o.gold, bag: o.bag, equip: o.equip, R: o.R });
    s = await storage(page);
    assert.equal(s[K.v3], V3[f]); assert.equal(JSON.parse(s[K.backup]).envelope, v4Before);
    // înapoi la VELTHARIS: restaurare exactă
    await reloadWith(page, true);
    await clickAndReload(page, '#titleIn [data-act="saveRestore"]');
    s = await storage(page);
    assert.equal(s[K.v4], v4Before, 'restaurat octet cu octet');
    assert.equal(s[K.marker], undefined);
    assert.equal(JSON.parse(s[K.backup]).envelope, v4Before, 'copia rămâne');
    assert.equal(s[K.v3], V3[f]);
    assert.equal(await page.evaluate(() => JSON.stringify(Game.G)), G1, 'starea jocului identică (obiecte, aur, nivel)');
    assert.deepEqual(errors, []);
    await context.close();
  });
}

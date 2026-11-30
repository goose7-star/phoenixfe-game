'use strict';
// Faza 1, P1.4: două file reale în Chromium (același profil izolat, HTTP → Web Locks disponibil), care salvează
// simultan în bucle. Calea veche (B-5) și salvările v4. Pe o copie a unui fixture.
const test = require('node:test');
const { before, after } = test;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { buildDist, launchOptions, newPage, ROOT } = require('../helpers/browser.js');
const { startServer } = require('../helpers/http-server.js');

const V3 = JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'saves', 'r0-set-plus7.json'), 'utf8')));
let browser, server;
before(async () => { await buildDist(); server = await startServer(ROOT); browser = await chromium.launch(launchOptions()); });
after(async () => { if (browser) await browser.close(); if (server) server.srv.close(); });

const seed = ([v3s, flag]) => {
  if (!localStorage.getItem('test-seeded')) { localStorage.setItem('morvan-save-v3', v3s); localStorage.setItem('test-seeded', '1'); localStorage.setItem('test-v4', flag ? '1' : '0'); }
  window.VELTHARIS_SAVE_V4 = localStorage.getItem('test-v4') === '1';
  // contor al scrierilor pe cheile de salvare, pe fila asta
  const orig = Storage.prototype.setItem; window.__writes = 0;
  Storage.prototype.setItem = function (k, v) { if (/^(morvan-save-v3|veltharis-save)$/.test(k)) window.__writes++; return orig.call(this, k, v); };
};
const ready = p => p.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
const KEY = v4 => (v4 ? 'veltharis-save' : 'morvan-save-v3');
const disk = (p, v4) => p.evaluate(k => { const s = localStorage.getItem(k); return s; }, KEY(v4));
const goldOf = (s, v4) => JSON.parse(v4 ? JSON.parse(s).data : s).gold;

for (const [label, v4, url] of [['calea veche (B-5)', false, '/client/index.html'], ['v4', true, '/client/index.html'], ['v4, fișierul construit', true, '/dist/index.html']]) {
  test(`${label}: două file reale salvează simultan; doar fila cu lacăt scrie; închiderea ei nu pierde progres`, { timeout: 600000 }, async () => {
    const { context, page: A, errors } = await newPage(browser);
    await context.addInitScript(seed, [V3, v4]);
    await A.goto(server.base + url); await ready(A);
    const B = await context.newPage(); await B.goto(server.base + url); await ready(B);
    assert.equal(await A.evaluate(() => Game.writer()), true, 'prima filă scrie');
    assert.equal(await B.evaluate(() => Game.writer()), false, 'a doua filă nu scrie');
    assert.equal(await B.evaluate(() => Game.saveBlocked()), 'other-tab-open');
    assert.ok(await B.isVisible('#titleIn .warn-text'), 'jucătorul e anunțat în fila a doua');
    await B.evaluate(() => { window.__writes = 0; });
    // ambele intră în joc și salvează simultan, în bucle intercalate de browser
    for (const p of [A, B]) { await p.$eval('#titleIn [data-act="continue"]', b => b.click()); await p.waitForFunction(() => Game.state === 'play'); await p.evaluate(() => { Game.update = () => {}; }); }
    const loop = (p, base) => p.evaluate(async b => { for (let i = 0; i < 300; i++) { Game.G.gold = b + i; Game.save(); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); } return Game.G.gold; }, base);
    const [ga] = await Promise.all([loop(A, 1000000), loop(B, 5000000)]);
    assert.equal(goldOf(await disk(A, v4), v4), ga, 'pe disc e ultimul progres al filei care scrie');
    assert.equal(await B.evaluate(() => window.__writes), 0, 'fila fără lacăt nu a scris niciodată');
    assert.equal(await B.evaluate(() => Game.newGame().ok), false, '„Joc nou” refuzat în fila a doua');
    const lastA = await disk(A, v4);
    // închiderea filei care scrie: browserul eliberează lacătul
    await A.close();
    await B.waitForFunction(async () => { const q = await navigator.locks.query(); return !q.held.some(l => l.name === 'veltharis-save-writer'); }, null, { timeout: 30000 });
    await B.evaluate(() => { Game.G.gold = 42; Game.save(); });
    assert.equal(await disk(B, v4), lastA, 'fila B nu scrie cu jocul vechi din memorie');
    // reîncărcarea filei B: devine fila care scrie și pornește de la ultimul progres
    await B.reload(); await ready(B);
    assert.equal(await B.evaluate(() => Game.writer()), true);
    assert.equal(await B.evaluate(() => Game.G.gold), goldOf(lastA, v4));
    await B.evaluate(() => { Game.G.gold = 999; Game.save(); });
    assert.equal(goldOf(await disk(B, v4), v4), 999, 'salvarea nu rămâne blocată');
    assert.deepEqual(errors, []);
    await context.close();
  });
}

test('ÎNAINTE / mod de rezervă (Web Locks indisponibil): ambele file pot scrie — limitarea documentată a modului fără lacăt', { timeout: 300000 }, async () => {
  const { context, page: A, errors } = await newPage(browser);
  await context.addInitScript(() => { try { Object.defineProperty(navigator, 'locks', { value: undefined }); } catch (e) {} });
  await context.addInitScript(seed, [V3, false]);
  await A.goto(server.base + '/client/index.html'); await ready(A);
  const B = await context.newPage(); await B.goto(server.base + '/client/index.html'); await ready(B);
  assert.equal(await A.evaluate(() => Game.writer()), 'unsupported');
  assert.equal(await B.evaluate(() => Game.writer()), 'unsupported');
  await B.evaluate(() => { window.__writes = 0; });
  for (const p of [A, B]) { await p.$eval('#titleIn [data-act="continue"]', b => b.click()); await p.waitForFunction(() => Game.state === 'play'); await p.evaluate(() => { Game.update = () => {}; }); }
  await B.evaluate(() => { Game.G.gold = 7; Game.save(); });
  assert.ok(await B.evaluate(() => window.__writes) > 0, 'fără lacăt, a doua filă poate scrie (protejată doar de verificarea B-5, care nu e atomică)');
  assert.deepEqual(errors, []); await context.close();
});

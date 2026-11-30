'use strict';
// Faza 1, P1.4 (revizia 4): MOD STRICT în browser real (Chromium, HTTP, profil izolat). Pentru Web Locks absent,
// eroare la cerere și timeout: jocul nu pornește sesiunea, afișează mesajul și NU scrie nimic (v3, v4, copii).
// Calea veche și v4; surse și fișierul construit. Pe o copie a unui fixture.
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
  if (!localStorage.getItem('test-seeded')) { localStorage.setItem('morvan-save-v3', v3s); localStorage.setItem('test-seeded', '1'); }
  window.VELTHARIS_SAVE_V4 = flag;
};
const BREAK = {
  'navigator.locks absent': () => { Object.defineProperty(navigator, 'locks', { value: undefined }); },
  'eroare la cerere': () => { const l = navigator.locks; Object.defineProperty(navigator, 'locks', { value: { request() { throw new DOMException('blocat', 'SecurityError'); }, query: l.query.bind(l) } }); },
  'timeout (niciun răspuns)': () => { const l = navigator.locks; Object.defineProperty(navigator, 'locks', { value: { request: () => new Promise(() => {}), query: l.query.bind(l) } }); },
};
const storage = p => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));

for (const [tLabel, url] of [['surse', '/client/index.html'], ['fișierul construit', '/dist/index.html']]) for (const v4 of [false, true]) {
  test(`${tLabel} · ${v4 ? 'v4' : 'calea veche'}: fără lacăt sigur jocul nu pornește și nu scrie nimic`, { timeout: 600000 }, async () => {
    const { context, page: P0, errors } = await newPage(browser);
    await context.addInitScript(seed, [V3, v4]);
    // o sesiune normală anterioară (cu lacăt): pentru v4 creează conversia, o copie și marcajul/restaurarea
    await P0.goto(server.base + url); await P0.waitForSelector('#titleIn button', { timeout: 60000 });
    assert.equal(await P0.evaluate(() => Game.writer()), true);
    if (v4) await P0.evaluate(() => { Game.G.gold += 999; Game.save(); Game.saves.rollback(); });
    await P0.close();
    for (const [variant, brk] of Object.entries(BREAK)) {
      const before = await (async () => { const p = await context.newPage(); await p.goto(server.base + '/__blank'); const s = await storage(p); await p.close(); return s; })();
      const P = await context.newPage(); await P.addInitScript(brk);
      await P.goto(server.base + url);
      await P.waitForSelector('#titleIn .no-safe-save', { timeout: 60000 });
      assert.equal(await P.evaluate(() => Game.writer()), 'unsupported', variant);
      assert.equal(await P.isVisible('#titleIn [data-act="continue"]'), false, `${variant}: fără „Continuă”`);
      assert.equal(await P.isVisible('#titleIn [data-act="newGame"]'), false, `${variant}: fără „Joc nou”`);
      assert.match(await P.textContent('#titleIn'), /HTTPS/);
      const r = await P.evaluate(() => { Game.G.gold += 5; Game.save(); return { newGame: Game.newGame().ok, startRun: Game.startRun('d1').ok, state: Game.state,
        saves: Game.saves ? [Game.saves.rollback().ok, Game.saves.restore().ok, Game.saves.useV3().ok] : null }; });
      assert.equal(r.newGame, false); assert.equal(r.startRun, false); assert.equal(r.state, 'title');
      if (v4) assert.deepEqual(r.saves, [false, false, false]);
      await P.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      const after = await storage(P);
      assert.deepEqual(after, before, `${variant}: v3, v4 și copiile identice`);
      assert.equal(after['morvan-save-v3'], V3, `${variant}: v3 original intact`);
      await P.close();
    }
    assert.deepEqual(errors, []);
    await context.close();
  });
}

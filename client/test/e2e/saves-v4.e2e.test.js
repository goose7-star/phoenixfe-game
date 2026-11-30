'use strict';
// Faza 1, P1.4: salvările v4 și B-5 în browser, prin interfața reală, pe HTTP (ca găzduirea reală), în profiluri
// izolate (context Playwright nou sau un profil persistent temporar, șters la final), pe COPII ale fixture-urilor.
// Indicatorul window.VELTHARIS_SAVE_V4 e pornit/oprit doar aici (oprit = versiunea veche, doar morvan-save-v3).
const test = require('node:test');
const { before, after } = test;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const { buildDist, launchOptions, newPage, ROOT } = require('../helpers/browser.js');
const { startServer } = require('../helpers/http-server.js');

const DIR = path.join(__dirname, '..', 'fixtures', 'saves');
const FILES = ['browser-d1-run.json', 'fresh.json', 'r0-set-plus7.json', 'r1-materials.json'];
const V3 = Object.fromEntries(FILES.map(f => { const raw = fs.readFileSync(path.join(DIR, f), 'utf8'); return [f, f === 'browser-d1-run.json' ? raw.replace(/\n$/, '') : JSON.stringify(JSON.parse(raw))]; }));
const sha = s => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const K = { v3: 'morvan-save-v3', v4: 'veltharis-save', marker: 'veltharis-rollback', snap: 'veltharis-snap:' };

let browser, server;
const TARGETS = [['source (http)', '/client/index.html'], ['built (http)', '/dist/index.html']];
before(async () => { await buildDist(); server = await startServer(ROOT); browser = await chromium.launch(launchOptions()); });
after(async () => { if (browser) await browser.close(); if (server) server.srv.close(); });

const seedScript = ([v3s, flag]) => {
  if (!localStorage.getItem('test-seeded')) { if (v3s) localStorage.setItem('morvan-save-v3', v3s); localStorage.setItem('test-seeded', '1'); localStorage.setItem('test-v4', flag ? '1' : '0'); }
  window.VELTHARIS_SAVE_V4 = localStorage.getItem('test-v4') === '1';
};
async function open(url, v3, flag = true) {
  const { context, page, errors } = await newPage(browser);
  await page.addInitScript(seedScript, [v3, flag]);
  await page.goto(server.base + url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
  return { context, page, errors };
}
const storage = page => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
const snapsOf = s => Object.entries(s).filter(([k]) => k.startsWith(K.snap)).map(([k, v]) => ({ key: k, ...JSON.parse(v) }));
const clk = (page, sel) => page.$eval(sel, b => b.click());
const titleReady = page => page.waitForSelector('#title:not([hidden]) #titleIn button', { timeout: 60000 });
async function reloadWith(page, v4) { await page.evaluate(on => localStorage.setItem('test-v4', on ? '1' : '0'), v4); await page.reload({ waitUntil: 'load', timeout: 120000 }); await titleReady(page); }
async function clickAndReload(page, sel) { await Promise.all([page.waitForEvent('load', { timeout: 60000 }), clk(page, sel)]); await titleReady(page); }
// Progres prin interfață: aur adăugat doar în test, cumpărături din târg prin butoane, apoi salvare.
async function playUI(page, gold) {
  if (await page.isVisible('#titleIn [data-act="continue"]')) { await clk(page, '#titleIn [data-act="continue"]'); await page.waitForFunction(() => Game.state === 'play'); }
  // Bucla de joc oprită: starea se schimbă doar prin acțiunile din test (altfel luptele schimbă aurul între capturi).
  await page.evaluate(g => { if (!window.__paused) { window.__paused = true; Game.update = () => {}; } Game.G.gold += g; }, gold);
  if (await page.isHidden('#sheet')) await clk(page, '#menuBtn');
  await clk(page, '[data-tab="shop"]'); await clk(page, '[data-act="vendor"][data-v="negustor"]');
  await clk(page, '[data-act="buy"][data-id="gearMagic"]');
  await clk(page, '[data-act="vendor"][data-v="fierar"]'); await clk(page, '[data-act="buy"][data-id="stone10"]');
  await page.evaluate(() => Game.save());
  return page.evaluate(() => JSON.stringify(Game.G));
}
async function toSettings(page) { if (await page.isHidden('#sheet')) await clk(page, '#menuBtn'); await clk(page, '[data-tab="settings"]'); }

for (const [label, url] of TARGETS) {
  test(`${label}: migrare pentru cele 4 copii de fixture; hash calculat în browser = node:crypto; v3 neatins`, { timeout: 600000 }, async () => {
    for (const f of FILES) {
      const { context, page, errors } = await open(url, V3[f]);
      const s = await storage(page); const env = JSON.parse(s[K.v4]);
      assert.equal(s[K.v3], V3[f]); assert.equal(env.data, V3[f]); assert.equal(env.source.sha256, sha(V3[f]));
      assert.deepEqual(errors, []); await context.close();
    }
  });

  test(`${label}: flux complet prin interfață: revenire → progres vechi → joc în ambele versiuni → restaurare VELTHARIS exactă → a doua revenire fără pierderea primei copii`, { timeout: 900000 }, async () => {
    const f = 'r0-set-plus7.json';
    const { context, page, errors } = await open(url, V3[f]);
    // 1. progres VELTHARIS
    const G1 = await playUI(page, 50000); const V1 = (await storage(page))[K.v4];
    assert.equal(JSON.parse(V1).data, G1);
    // 2. revenire, doi pași
    await toSettings(page); await clk(page, '[data-act="saveRollback"]');
    assert.equal(snapsOf(await storage(page)).length, 0, 'pasul 1 nu schimbă nimic');
    await clickAndReload(page, '[data-act="saveRollbackConfirm"]');
    let s = await storage(page); let snaps = snapsOf(s);
    const S1 = snaps.find(x => x.payload === V1); assert.ok(S1, 'copia VELTHARIS'); assert.equal(S1.sha256, sha(V1)); assert.equal(S1.bytes, Buffer.byteLength(V1));
    assert.equal(s[K.v4], V1); assert.equal(s[K.v3], V3[f]); assert.ok(await page.isVisible('.saves-choice'));
    // 3. continuă cu progresul vechi, doi pași
    await clk(page, '#titleIn [data-act="saveUseV3"]');
    await clickAndReload(page, '#titleIn [data-act="saveUseV3Confirm"]');
    s = await storage(page); assert.equal(JSON.parse(s[K.v4]).data, V3[f]); assert.equal(s[K.marker], undefined);
    // joacă în VELTHARIS cu progresul vechi
    await playUI(page, 70000); const Vd = (await storage(page))[K.v4];
    // 4. joacă în versiunea veche
    await reloadWith(page, false);
    await playUI(page, 1234); const V3new = (await storage(page))[K.v3]; assert.notEqual(V3new, V3[f]);
    // 5–7. înapoi la VELTHARIS, restaurează explicit copia S1 din Setări, doi pași
    await reloadWith(page, true);
    await clk(page, '#titleIn [data-act="continue"]'); await page.waitForFunction(() => Game.state === 'play');
    await toSettings(page);
    await clk(page, `[data-act="saveRestore"][data-id="${S1.id}"]`);
    assert.ok(await page.isVisible(`[data-act="saveRestoreConfirm"][data-id="${S1.id}"]`));
    await clickAndReload(page, `[data-act="saveRestoreConfirm"][data-id="${S1.id}"]`);
    s = await storage(page); snaps = snapsOf(s);
    assert.equal(s[K.v4], V1, 'VELTHARIS restaurat octet cu octet');
    assert.equal(await page.evaluate(() => JSON.stringify(Game.G)), G1, 'stare de joc identică');
    assert.ok(snaps.some(x => x.payload === Vd), 'progresul VELTHARIS derivat păstrat');
    assert.ok(snaps.some(x => x.payload === V3new), 'progresul din versiunea veche păstrat');
    assert.equal(s[K.v3], V3new, 'v3 neatins de restaurare');
    for (const x of snaps) { assert.equal(x.sha256, sha(x.payload)); assert.equal(x.bytes, Buffer.byteLength(x.payload)); }
    // a doua revenire: prima copie rămâne neschimbată
    await playUI(page, 5000); const V2 = (await storage(page))[K.v4];
    await toSettings(page); await clk(page, '[data-act="saveRollback"]'); await clickAndReload(page, '[data-act="saveRollbackConfirm"]');
    s = await storage(page); snaps = snapsOf(s);
    assert.equal(snaps.find(x => x.id === S1.id).payload, V1, 'prima copie intactă');
    const S2 = snaps.find(x => x.payload === V2); assert.ok(S2 && S2.id !== S1.id, 'a doua copie separată');
    // din ecranul de alegere: restaurează copia progresului derivat; rezultat exact
    const Sd = snaps.find(x => x.payload === Vd);
    await clk(page, `#titleIn [data-act="saveRestore"][data-id="${Sd.id}"]`);
    await clickAndReload(page, `#titleIn [data-act="saveRestoreConfirm"][data-id="${Sd.id}"]`);
    s = await storage(page); assert.equal(s[K.v4], Vd, 'copia aleasă, exactă');
    assert.ok(snapsOf(s).some(x => x.payload === V2), 'progresul de dinainte (V2) păstrat');
    assert.deepEqual(errors, []); await context.close();
  });
}

// Cu Web Locks, a doua filă nu scrie deloc (client/test/e2e/concurrency.e2e.test.js). Aici: modul de rezervă (fără
// Web Locks), unde verificarea B-5 e protecția pentru cazurile secvențiale.
test('B-5 prin interfață, mod de rezervă fără Web Locks: fila pornită fără salvare nu suprascrie salvarea creată în altă filă; două file vechi', { timeout: 600000 }, async () => {
  const { context: c0 } = await newPage(browser); await c0.close();
  const { context, page: A, errors } = await (async () => {
    const r = await newPage(browser);
    await r.context.addInitScript(() => { try { Object.defineProperty(navigator, 'locks', { value: undefined }); } catch (e) {} });
    await r.context.addInitScript(seedScript, [null, false]);
    await r.page.goto(server.base + '/client/index.html'); await titleReady(r.page); return r;
  })();
  assert.equal(await A.evaluate(() => Game.writer()), 'unsupported');
  assert.ok(await A.isVisible('#titleIn [data-act="newGame"]'));
  const B = await context.newPage(); await B.goto(server.base + '/client/index.html'); await titleReady(B);
  await clk(B, '#titleIn [data-act="newGame"]'); await B.waitForFunction(() => Game.state === 'play');
  await playUI(B, 40000); const saved = (await storage(B))[K.v3];
  // fila A: „Începe coborârea” nu mai poate suprascrie
  await clk(A, '#titleIn [data-act="newGame"]');
  assert.equal((await storage(A))[K.v3], saved);
  assert.ok((await A.$$eval('.toast', t => t.map(x => x.textContent))).some(t => /altă filă/.test(t)), 'jucătorul e anunțat');
  // ascunderea / reîncărcarea filei A
  await A.evaluate(() => Game.save()); assert.equal((await storage(A))[K.v3], saved);
  await A.reload(); await titleReady(A);
  assert.equal((await storage(A))[K.v3], saved);
  assert.ok(await A.isVisible('#titleIn [data-act="continue"]'), 'după reîncărcare, fila A vede salvarea');
  // două file vechi cu aceeași salvare
  await clk(A, '#titleIn [data-act="continue"]'); await A.waitForFunction(() => Game.state === 'play');
  await B.reload(); await titleReady(B); await clk(B, '#titleIn [data-act="continue"]'); await B.waitForFunction(() => Game.state === 'play');
  await playUI(A, 1000); const afterA = (await storage(A))[K.v3];
  await playUI(B, 2000); assert.equal((await storage(B))[K.v3], afterA, 'a doua filă nu suprascrie progresul primei');
  assert.equal(await B.evaluate(() => Game.saveBlocked()), 'other-tab');
  assert.deepEqual(errors, []); await context.close();
});

test('închiderea și redeschiderea browserului (profil persistent temporar): salvarea, copiile și revenirea rămân; restaurarea e exactă', { timeout: 600000 }, async () => {
  const f = 'r1-materials.json';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'veltharis-profile-'));
  const launch = async () => {
    const ctx = await chromium.launchPersistentContext(dir, launchOptions());
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    if (process.env.THREE_LOCAL) await ctx.route(/cdnjs.*three/, r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
    await ctx.addInitScript(seedScript, [V3[f], true]);
    const page = ctx.pages()[0] || await ctx.newPage(); await page.goto(server.base + '/client/index.html'); await titleReady(page);
    return { ctx, page };
  };
  try {
    let { ctx, page } = await launch();
    const G1 = await playUI(page, 30000); const V1 = (await storage(page))[K.v4];
    await toSettings(page); await clk(page, '[data-act="saveRollback"]'); await clickAndReload(page, '[data-act="saveRollbackConfirm"]');
    const beforeClose = await storage(page);
    await ctx.close();                                         // browserul se închide
    ({ ctx, page } = await launch());                         // și se redeschide
    const s = await storage(page);
    for (const k of Object.keys(beforeClose)) assert.equal(s[k], beforeClose[k], 'intact după redeschidere: ' + k);
    assert.ok(await page.isVisible('.saves-choice'));
    const S1 = snapsOf(s).find(x => x.payload === V1);
    await clk(page, `#titleIn [data-act="saveRestore"][data-id="${S1.id}"]`);
    await clickAndReload(page, `#titleIn [data-act="saveRestoreConfirm"][data-id="${S1.id}"]`);
    assert.equal((await storage(page))[K.v4], V1); assert.equal(await page.evaluate(() => JSON.stringify(Game.G)), G1);
    await ctx.close();
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

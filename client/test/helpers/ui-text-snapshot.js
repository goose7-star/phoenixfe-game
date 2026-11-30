'use strict';
// Instantaneu al textelor afișate de interfață (titlu, HUD, toate tab-urile, cei trei negustori, fiecare fișă de
// obiect, forja pentru fiecare obiect, ecranul de răsplată și cel de moarte). Determinist: Game.seed înainte de
// fiecare coborâre și bucla de joc oprită în timpul capturilor. Folosit la Faza 1 (P1.1).
// Rulare: THREE_LOCAL=/cale/three.min.js node client/test/helpers/ui-text-snapshot.js [url]
const { chromium } = require('playwright');
const { TARGETS, launchOptions, newPage } = require('./browser.js');
const { snapshot } = require('./text-snapshot.js');

const TABS = ['dung', 'hero', 'bag', 'forge', 'shop', 'skills', 'reborn', 'settings'];

async function capture(page, label, only) {
  // așteaptă două cadre ca HUD-ul să fie la zi
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.evaluate(([lbl, only]) => {
    const vis = el => el && !el.closest('[hidden]');
    const ids = only || ['title', 'hud', 'sheet', 'cardWrap', 'reward', 'death'];
    const inScope = el => !only || only.some(id => document.getElementById(id).contains(el));
    const text = {};
    for (const id of ids) { const el = document.getElementById(id); if (vis(el)) text[id] = el.innerText.replace(/[ \t]+\n/g, '\n').trim(); }
    const attrs = new Set();
    for (const el of document.querySelectorAll('[aria-label],[title],[placeholder],[alt]')) {
      if (!vis(el) || !inScope(el)) continue;
      for (const a of ['aria-label', 'title', 'placeholder', 'alt']) if (el.hasAttribute(a)) attrs.add(a + '=' + el.getAttribute(a));
    }
    const opts = [...document.querySelectorAll('option')].filter(o => vis(o) && inScope(o)).map(o => o.textContent);
    return { label: lbl, docTitle: document.title, text, attrs: [...attrs].sort(), options: opts };
  }, [label, only || null]);
}

// Click prin DOM: bannerul de anunț (BACKLOG B-1) poate acoperi butoanele; aici testăm textele, nu clicurile.
const clk = (page, sel) => page.$eval(sel, b => b.click());

async function uiSnapshot(browser, url, saves) {
  const out = [];
  for (const [name, save] of saves) {
    const { context, page, errors } = await newPage(browser, { width: 1280, height: 900 });
    await page.addInitScript(s => { if (s && !sessionStorage.getItem('seeded')) { localStorage.setItem('morvan-save-v3', s); sessionStorage.setItem('seeded', '1'); } }, save);
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    await page.waitForSelector('#title:not([hidden]) [data-act="newGame"]', { timeout: 60000 });
    out.push(await capture(page, name + ':title'));
    // Oprește bucla de joc, fixează sămânța, intră în d1
    await page.evaluate(() => { window.__upd = Game.update; Game.update = () => {}; Game.seed(5); Game.setAuto('repeat', false); });
    await clk(page, save ? '#title [data-act="continue"]' : '#title [data-act="newGame"]');
    await page.waitForFunction(() => Game.state === 'play');
    await page.waitForTimeout(300);
    out.push(await capture(page, name + ':hud'));
    await clk(page, '#menuBtn');
    for (const t of TABS) {
      await clk(page, `[data-tab="${t}"]`); await page.waitForTimeout(50);
      out.push(await capture(page, name + ':tab:' + t));
      if (t === 'shop') for (const v of ['negustor', 'fierar', 'alchimist']) {
        await clk(page, `[data-act="vendor"][data-v="${v}"]`); await page.waitForTimeout(50);
        out.push(await capture(page, name + ':shop:' + v));
      }
      if (t === 'forge') {
        const uids = await page.$$eval('[data-act="fsel"]', b => b.map(x => x.dataset.uid));
        for (const u of uids) { await clk(page, `[data-act="fsel"][data-uid="${u}"]`); await page.waitForTimeout(30); out.push(await capture(page, name + ':forge:' + u)); }
      }
      if (t === 'bag' || t === 'hero') {
        const sel = t === 'bag' ? '.inv-cell[data-uid]' : '.slot[data-slot]';
        const keys = await page.$$eval(sel, b => b.map(x => x.dataset.uid || x.dataset.slot));
        for (const k of keys) {
          await clk(page, t === 'bag' ? `.inv-cell[data-uid="${k}"]` : `.slot[data-slot="${k}"]`); await page.waitForTimeout(30);
          if (await page.isVisible('#cardWrap')) { out.push(await capture(page, name + ':card:' + k)); await clk(page, '#cardWrap [data-act="closeCard"]'); }
        }
      }
    }
    await clk(page, '[data-act="closeSheet"]');
    // Moarte
    await page.evaluate(() => { const P = Game.P; for (let i = 0; i < 600 && !P.dead; i++) { P.inv = 0; Game.hazards.push({ id: Game.nid(), x: P.x, y: P.y, r: 200, t: 0, delay: 0, dmg: 1e12, c: '#fff' }); window.__upd(1 / 60); } });
    await page.waitForSelector('#death:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(100);
    out.push(await capture(page, name + ':death', ['death']));
    // Răsplată: coborâre reală, simulată cu sămânță fixă
    await page.evaluate(() => { document.getElementById('death').hidden = true; Game.seed(9); Game.startRun('d1'); });
    await page.evaluate(() => { let t = 0; while (Game.state === 'play' && t < 900) { window.__upd(1 / 60); t += 1 / 60; } return Game.state; });
    const won = await page.evaluate(() => Game.state);
    if (won === 'reward') { await page.waitForSelector('#reward:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(100); out.push(await capture(page, name + ':reward', ['reward'])); }
    else out.push({ label: name + ':reward', state: won });
    out.push({ label: name + ':errors', errors });
    await context.close();
  }
  return out;
}

function savesForSnapshot() {
  const s = snapshot();
  return [['fresh', null], ['rich', s.save], ['run', s.runSave]];
}

module.exports = { uiSnapshot, savesForSnapshot };
if (require.main === module) (async () => {
  const browser = await chromium.launch(launchOptions());
  const url = process.argv[2] || TARGETS[0][1];
  const res = await uiSnapshot(browser, url, savesForSnapshot());
  await browser.close();
  process.stdout.write(JSON.stringify(res, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });

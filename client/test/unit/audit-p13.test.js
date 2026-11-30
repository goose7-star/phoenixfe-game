'use strict';
// Faza 1, P1.3 (criteriile A1/A2/A6): auditul automat al textului vizibil și separarea previzualizării de jocul jucătorilor.
//  - textele jocului (STR) și textul RANDAT al fiecărui ecran (instantaneul ui.json, comparat în E2E cu interfața reală,
//    din surse și din fișierul construit) nu conțin Phoenix/Morvan/phoenixfe și nici cuvintele-motiv interzise;
//  - panoul MOD TEST (client/devtools.js) nu ajunge niciodată la jucători; previzualizarea se construiește dintr-un commit
//    și își declară proveniența (branch, commit complet, ora build-ului).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const H = require('../helpers/renames.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const CLIENT = path.join(ROOT, 'client');
const UI = JSON.parse(fs.readFileSync(path.join(CLIENT, 'test', 'fixtures', 'text-snapshot', 'ui.json'), 'utf8'));
const OLD = /phoenix|fenix|morvan|phoenixfe|Adâncuril/i;
const screenText = c => [c.docTitle || '', ...Object.values(c.text || {}), ...(c.attrs || []), ...(c.options || [])].join('\n');

test('A1/A6: niciun text din strings.ro.js nu conține identitatea veche sau motivele interzise', () => {
  const all = H.texts(H.loadCurrentSTR());
  assert.ok(all.length > 500, 'auditul acoperă toate textele (inclusiv cele generate de funcții)');
  assert.deepEqual(all.filter(([, t]) => OLD.test(t) || H.FORBIDDEN.test(t)).map(([p, t]) => `${p}: ${t}`), []);
  assert.deepEqual(all.filter(([p, t]) => H.MOTIF.test(t) && !H.MOTIF_ALLOWED(p)).map(([p, t]) => `${p}: ${t}`), [], 'cenușă doar în gen.rb (D-1)');
});

test('A1: textul randat al fiecărui ecran (86 de capturi: titlu, HUD, toate tab-urile, fișe, forjă, magazine, moarte, răsplată) e curat', () => {
  assert.ok(UI.length >= 80, 'instantaneul acoperă toate ecranele');
  const bad = UI.map(c => [c.label, screenText(c)]).filter(([, t]) => OLD.test(t) || H.FORBIDDEN.test(t)).map(([l, t]) => `${l}: ${(t.match(OLD) || t.match(H.FORBIDDEN))[0]}`);
  assert.deepEqual(bad, []);
  for (const c of UI.filter(c => /:title$/.test(c.label))) assert.match(c.docTitle + screenText(c), /VELTHARIS/, c.label);
  // fișele legendarelor salvate arată numele din catalog (piesele vechi ale setului `morvan`: catalog.test.js, pe fixture-uri)
  const legCards = UI.filter(c => /^rich:card:9\d{3}$/.test(c.label)).map(screenText);
  assert.equal(legCards.length, 9);
  for (const n of ['Windstring', 'Cinderstaff', 'Mountaincleaver', 'Leechheart', "Glacier's Grip", 'Thunderseal', 'Steel Maelstrom', 'Shadowstep Greaves', 'Kilnhelm'])
    assert.ok(legCards.some(t => t.includes(n)), n);
});

test('A2: fișierul pentru jucători nu trimite la phoenixfe.ro și nu conține panoul de test', () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'veltharis-audit-')), 'index.html');
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build.mjs'), CLIENT, out]);
  const built = fs.readFileSync(out, 'utf8');
  assert.doesNotMatch(built, /phoenixfe/i);
  assert.doesNotMatch(built, /devpanel|MOD TEST|VELTHARIS_BUILD|veltharis-build/);
  const html = fs.readFileSync(path.join(CLIENT, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /devtools/);
  for (const f of ['strings.ro.js', 'data.js', 'save.js', 'game.js', 'render.js', 'ui.js', 'main.js']) assert.doesNotMatch(fs.readFileSync(path.join(CLIENT, f), 'utf8'), /devtools|devpanel/, f);
});

test('previzualizarea se construiește dintr-un commit, își declară proveniența și conține jocul pentru jucători neschimbat', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'veltharis-preview-test-'));
  const res = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build-preview.mjs'), '--commit', 'HEAD', '--allow-dirty', dir], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop());
  const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  assert.equal(res.commit, head);
  assert.match(res.commit, /^[0-9a-f]{40}$/);
  assert.ok(!Number.isNaN(Date.parse(res.builtAt)));
  const h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.ok(h.includes(`<meta name="veltharis-build" content="branch=${res.branch};commit=${head};`));
  assert.ok(h.includes('window.VELTHARIS_BUILD=') && h.includes('id="devBuild"'));
  assert.ok(h.includes('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'), 'aceeași bibliotecă three r128 ca la jucători');
  // Cu copia de lucru curată, previzualizarea = fișierul pentru jucători + titlu/proveniență + panoul de test (adăugate doar la final)
  if (!execFileSync('git', ['status', '--porcelain', '--', 'client', 'tools'], { cwd: ROOT, encoding: 'utf8' }).trim()) {
    const out = path.join(dir, 'player.html');
    execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build.mjs'), CLIENT, out]);
    const player = fs.readFileSync(out, 'utf8').trimEnd();
    const stripped = h.replace(/<title>[^<]*<\/title>\n<meta name="veltharis-build"[^>]*>/, '<title></title>');
    assert.ok(stripped.startsWith(player), 'jocul din previzualizare e identic cu fișierul pentru jucători');
  }
});

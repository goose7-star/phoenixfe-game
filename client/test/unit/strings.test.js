'use strict';
// Faza 1, P1.1: toate textele vizibile stau în client/strings.ro.js; mutarea nu schimbă niciun text afișat.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { snapshot } = require('../helpers/text-snapshot.js');

const CLIENT = path.resolve(__dirname, '..', '..');
const FIX = path.join(CLIENT, 'test', 'fixtures', 'text-snapshot');
const read = f => fs.readFileSync(path.join(CLIENT, f), 'utf8');
const stripComments = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/.*$/gm, '$1');

test('textele logicii, tabelele DATA și salvările sunt identice cu instantaneul de referință', () => {
  const expected = JSON.parse(fs.readFileSync(path.join(FIX, 'logic.json'), 'utf8'));
  const got = JSON.parse(JSON.stringify(snapshot()));
  assert.deepEqual(got.data, expected.data);
  assert.deepEqual(got.log, expected.log);
  assert.equal(got.save, expected.save, 'șirul salvării după scenariul de economie');
  assert.equal(got.runSave, expected.runSave, 'șirul salvării după o coborâre');
});

test('P1.3: față de referința P1.1, s-au schimbat DOAR textele (numerele, id-urile, structura și salvările identice)', () => {
  const ref = JSON.parse(fs.readFileSync(path.join(FIX, 'logic-p1.1.json'), 'utf8'));
  const now = JSON.parse(JSON.stringify(snapshot()));
  const isId = s => /^(#[0-9a-f]{3,8}|[a-z][A-Za-z0-9]*|d\d+|[a-z]+\/[a-z-]+)$/.test(s);
  const mask = v => typeof v === 'string' ? (isId(v) ? v : '·') : Array.isArray(v) ? v.map(mask) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mask(x)])) : v;
  // culorile de afișare: singurele schimbate la P1.3 sunt cele ale identității (relicva Varkhen, Resonant Core, Abyssal Dust)
  const colors = (o, p = '', out = {}) => { if (typeof o === 'string' && /^#[0-9a-f]{3,8}$/i.test(o)) out[p] = o; else if (o && typeof o === 'object') for (const k of Object.keys(o)) colors(o[k], p + '.' + k, out); return out; };
  const c0 = colors(ref.data), c1 = colors(now.data);
  const changed = Object.keys(c1).filter(k => c0[k] !== c1[k]).sort();
  assert.deepEqual(changed, ['.MATS.esenta.c', '.MATS.praf.c', '.SETS.5.color'], 'doar culorile aprobate');
  assert.equal(c1['.SETS.5.color'], '#8e1c26'); assert.equal(c1['.MATS.esenta.c'], '#a9d6e5'); assert.equal(c1['.MATS.praf.c'], '#9aa3c7');
  const noColor = v => typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v) ? '#' : Array.isArray(v) ? v.map(noColor) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, noColor(x)])) : v;
  assert.deepEqual(noColor(mask(now.data)), noColor(mask(ref.data)), 'DATA');
  assert.deepEqual(noColor(mask(now.log)), noColor(mask(ref.log)), 'rezultatele tuturor acțiunilor (culorile mesajelor pot urma paleta)');
  assert.deepEqual(mask(JSON.parse(now.save)), mask(JSON.parse(ref.save)), 'salvarea după scenariu');
  assert.equal(now.runSave, ref.runSave, 'salvarea după o coborâre: identică complet');
});

test('niciun text în română în afara strings.ro.js (fără comentarii)', () => {
  for (const f of ['data.js', 'save.js', 'game.js', 'ui.js', 'main.js', 'render.js']) {
    const lines = stripComments(read(f)).split('\n');
    const bad = lines.map((l, i) => [i + 1, l]).filter(([, l]) => /[ăâîșțĂÂÎȘȚ]/.test(l));
    assert.deepEqual(bad.map(([n, l]) => `${f}:${n}: ${l.trim().slice(0, 80)}`), []);
  }
  const html = read('index.html');
  assert.match(html, /<title><\/title>/, 'titlul paginii vine din strings.ro.js');
  assert.doesNotMatch(html.replace(/<[^>]*>/g, ''), /[A-Za-zăâîșț]{3,}/, 'index.html nu conține text vizibil');
});

test('strings.ro.js se încarcă singur, înaintea data.js, și conține toate secțiunile', () => {
  const ctx = vm.createContext({});
  ctx.window = ctx;
  vm.runInContext(read('strings.ro.js'), ctx);
  for (const k of ['slot', 'weap', 'arm', 'stat', 'rar', 'leg', 'sets', 'dungeons', 'mats', 'elixirs', 'shops', 'sk', 'en', 'bosses', 'eliteAff', 'gen', 'game', 'ui', 'boot'])
    assert.ok(ctx.STR[k], 'lipsește STR.' + k);
  const order = [...read('index.html').matchAll(/<script src="([^"h][^"]*)"/g)].map(m => m[1]);
  assert.deepEqual(order, ['strings.ro.js', 'data.js', 'save.js', 'game.js', 'render.js', 'ui.js', 'main.js']);
});

test('afixele elitelor sunt id-uri în logică; numele afișate vin din STR.eliteAff', () => {
  const ctx = vm.createContext({}); ctx.window = ctx;
  vm.runInContext(read('strings.ro.js'), ctx); vm.runInContext(read('data.js'), ctx);
  assert.deepEqual([...ctx.DATA.ELITE_AFF], ['iute', 'ferecat', 'fumegand', 'insetat']);
  for (const id of ctx.DATA.ELITE_AFF) assert.equal(typeof ctx.STR.eliteAff[id], 'string');
});

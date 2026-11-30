'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const CLIENT = path.join(ROOT, 'client');
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'morvan-build-')), 'index.html');
execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build.mjs'), CLIENT, out]);
const built = fs.readFileSync(out, 'utf8');
const src = fs.readFileSync(path.join(CLIENT, 'index.html'), 'utf8');

test('built file is a single file: no local script/stylesheet references remain', () => {
  assert.doesNotMatch(built, /<script src="(?!http)/);
  assert.doesNotMatch(built, /<link rel="stylesheet" href="(?!http)/);
});

test('every inlined <script>/<style> is byte-identical to its source file', () => {
  const locals = [...src.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"h][^"]*)"/g)].map(m => m[1]);
  assert.ok(locals.length >= 6, 'expected data/game/render/ui/main + css');
  for (const f of locals) {
    const body = fs.readFileSync(path.join(CLIENT, f), 'utf8');
    const isCss = f.endsWith('.css');
    const expected = isCss ? `<style>\n${body}\n</style>` : `<script>\n${body.replaceAll('</script', '<\\/script')}\n</script>`;
    assert.ok(built.includes(expected), `${f} not inlined byte-identically`);
    if (!isCss) assert.ok(!body.includes('</script'), `${f} contains </script (would need escaping)`);
  }
});

test('inlined blocks keep the load order of index.html', () => {
  const order = [...built.matchAll(/<script>\n/g)].map(m => m.index);
  const names = ['strings.ro.js', 'data.js', 'save.js', 'game.js', 'render.js', 'ui.js', 'main.js'];
  const pos = names.map(n => built.indexOf(fs.readFileSync(path.join(CLIENT, n), 'utf8').slice(0, 80)));
  assert.deepEqual([...pos].sort((a, b) => a - b), pos);
  assert.equal(order.length, names.length);
});

test('external resources (three.js CDN, fonts) are left as links', () => {
  assert.match(built, /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/);
  assert.match(built, /fonts\.googleapis\.com/);
});

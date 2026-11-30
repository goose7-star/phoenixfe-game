'use strict';
// Shared Playwright helpers for e2e tests.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const TARGETS = [
  ['source (client/index.html)', pathToFileURL(path.join(ROOT, 'client', 'index.html')).href],
  ['built (dist/index.html)', pathToFileURL(path.join(ROOT, 'dist', 'index.html')).href],
];

async function buildDist() {
  const { build } = await import(pathToFileURL(path.join(ROOT, 'tools', 'build.mjs')).href);
  build(path.join(ROOT, 'client'), path.join(ROOT, 'dist', 'index.html'));
}

function launchOptions() {
  return { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
}

// A fresh context (empty localStorage) + page with network rules + error collection.
async function newPage(browser, viewport = { width: 1280, height: 800 }) {
  const context = await browser.newContext({ viewport });
  // Google Fonts: always aborted (tests must not depend on it)
  await context.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  if (process.env.THREE_LOCAL) {
    const local = process.env.THREE_LOCAL === '1' || process.env.THREE_LOCAL === 'true'
      ? path.join(ROOT, 'node_modules', 'three', 'build', 'three.min.js') : process.env.THREE_LOCAL;
    await context.route(/cdnjs.*three/, r => r.fulfill({ path: local, contentType: 'application/javascript' }));
  }
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const url = (m.location() && m.location().url) || '';
    if (/fonts\.(googleapis|gstatic)\.com/.test(url)) return; // aborted on purpose
    errors.push('console.error: ' + m.text());
  });
  return { context, page, errors };
}

module.exports = { TARGETS, buildDist, launchOptions, newPage, ROOT };

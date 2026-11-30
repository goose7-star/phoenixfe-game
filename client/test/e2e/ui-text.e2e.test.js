'use strict';
// Faza 1, P1.1: textul afișat de interfață (toate ecranele, tab-urile, fișele, forja, târgul, răsplata, moartea)
// este identic cu instantaneul de referință, pe surse și pe fișierul construit.
const test = require('node:test');
const { before, after } = test;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { TARGETS, buildDist, launchOptions } = require('../helpers/browser.js');
const { uiSnapshot, savesForSnapshot } = require('../helpers/ui-text-snapshot.js');

const expected = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'text-snapshot', 'ui.json'), 'utf8'));
let browser;
before(async () => { await buildDist(); browser = await chromium.launch(launchOptions()); });
after(async () => { if (browser) await browser.close(); });

for (const [label, url] of TARGETS) {
  test(`${label}: textul interfeței e identic cu instantaneul`, { timeout: 600000 }, async () => {
    const got = await uiSnapshot(browser, url, savesForSnapshot());
    assert.equal(got.length, expected.length);
    for (let i = 0; i < expected.length; i++) assert.deepEqual(got[i], expected[i], expected[i].label);
  });
}

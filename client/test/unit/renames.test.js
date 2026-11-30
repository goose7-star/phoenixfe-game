'use strict';
// Faza 1, P1.2: tabelul de redenumiri (client/renames.ro.js) e complet, fără ambiguități și nu atinge mecanicile.
// Tabelul NU e aplicat în joc la această etapă.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../helpers/renames.js');

const STR = H.loadSTR(), R = H.loadRenames(), D = H.loadDATA(STR);
const S2 = H.apply(STR, R);
const CLIENT = path.resolve(__dirname, '..', '..');

test('fiecare cale din tabel există în STR, cu același tip și aceleași argumente', () => {
  for (const [p, v] of H.leaves(R)) {
    const old = H.get(STR, p);
    assert.notEqual(old, undefined, 'cale inexistentă: ' + p.join('.'));
    assert.equal(typeof v, typeof old, 'tip diferit la ' + p.join('.'));
    if (typeof v === 'function') assert.equal(v.length, old.length, 'număr de argumente diferit la ' + p.join('.'));
    assert.notEqual(v, old, 'valoare identică (intrare inutilă) la ' + p.join('.'));
  }
  for (const k of Object.keys(R.add || {})) assert.equal(STR[k], undefined, '`add` nu poate suprascrie STR.' + k);
});

test('fiecare identificator are exact o asociere (seturi, piese, legendare, camere, boși, materiale, magazin, creaturi, afixe, abilități)', () => {
  const need = [];
  for (const s of D.SETS) { need.push(['sets', s.id, 'n'], ['sets', s.id, 'lore']); for (const sl of Object.keys(s.pieces)) need.push(['sets', s.id, 'pieces', sl]); }
  for (const l of D.LEG) need.push(['leg', `${l.slot}/${l.wtype || '-'}`, 'n']);
  for (const d of D.DUNGEONS) need.push(['dungeons', d.id, 'n'], ['dungeons', d.id, 'bossN'], ['dungeons', d.id, 'bossT']);
  for (const k of Object.keys(D.MATS)) need.push(['mats', k]);
  for (const k of Object.keys(D.ELIXIRS)) need.push(['elixirs', k, 'n']);
  for (const k of Object.keys(D.SHOPS)) need.push(['shops', k, 'n']);
  for (const k of Object.keys(D.EN)) need.push(['en', k]);
  for (const k of D.ELITE_AFF) need.push(['eliteAff', k]);
  for (const k of Object.keys(D.SK)) need.push(['sk', k, 'n']);
  for (const k of Object.keys(D.BOSSES)) need.push(['bosses', k, 'n']);
  const missing = need.filter(p => typeof H.get(R, p) !== 'string').map(p => p.join('.'));
  assert.deepEqual(missing, []);
  // Nicio intrare pentru un id inexistent în DATA
  const ids = { sets: D.SETS.map(s => s.id), dungeons: D.DUNGEONS.map(d => d.id), mats: Object.keys(D.MATS), elixirs: Object.keys(D.ELIXIRS), shops: Object.keys(D.SHOPS),
    en: Object.keys(D.EN), eliteAff: D.ELITE_AFF, sk: Object.keys(D.SK), bosses: Object.keys(D.BOSSES), leg: D.LEG.map(l => `${l.slot}/${l.wtype || '-'}`) };
  for (const [cat, list] of Object.entries(ids)) for (const k of Object.keys(R[cat] || {})) assert.ok(list.includes(k), `${cat}.${k} nu există în DATA`);
  for (const s of D.SETS) for (const sl of Object.keys(R.sets[s.id].pieces)) assert.ok(s.pieces[sl], `sets.${s.id}.pieces.${sl} nu există`);
  for (const [k, sh] of Object.entries(R.shops)) for (const id of Object.keys(sh.items || {})) assert.ok(D.SHOPS[k].items.some(i => i.id === id), `shops.${k}.items.${id} nu există`);
  // Puterile redenumite există la treapta respectivă
  for (const s of D.SETS) {
    const rs = R.sets[s.id];
    for (const [t, m] of Object.entries(rs.bonus || {})) for (const pw of Object.keys(m)) assert.ok((s.bonuses[t].powers || []).some(p => p.power === pw), `sets.${s.id}.bonus.${t}.${pw}`);
    for (const pw of Object.keys(rs.awaken || {})) assert.ok((s.awaken.powers || []).some(p => p.power === pw), `sets.${s.id}.awaken.${pw}`);
  }
  for (const l of D.LEG) for (const pw of Object.keys((R.leg[`${l.slot}/${l.wtype || '-'}`] || {}).p || {})) assert.ok(l.powers.some(p => p.power === pw));
});

test('numele noi sunt unice în fiecare categorie și nu se confundă între categorii', () => {
  const uniq = (label, arr) => { const dup = [...arr].filter((x, i) => arr.indexOf(x) !== i); assert.equal(dup.length, 0, 'duplicate în ' + label + ': ' + dup.join(', ')); };
  const pieces = D.SETS.flatMap(s => Object.keys(s.pieces).map(sl => S2.sets[s.id].pieces[sl]));
  const legs = Object.values(S2.leg).map(l => l.n);
  uniq('relicve', D.SETS.map(s => S2.sets[s.id].n));
  uniq('piese de relicvă', pieces);
  uniq('legendare', legs);
  uniq('piese + legendare', [...pieces, ...legs]);
  uniq('camere', D.DUNGEONS.map(d => S2.dungeons[d.id].n));
  uniq('boși', D.DUNGEONS.map(d => S2.dungeons[d.id].bossN));
  uniq('materiale', Object.values(S2.mats));
  uniq('fierturi', Object.values(S2.elixirs).map(e => e.n));
  uniq('negustori', Object.values(S2.shops).map(s => s.n));
  uniq('creaturi', Object.values(S2.en));
  uniq('afixe de elită', Object.values(S2.eliteAff));
  uniq('abilități', Object.values(S2.sk).map(s => s.n));
  uniq('trepte Ascension', S2.ascension.tiers);
  assert.deepEqual([...S2.ascension.tiers], ['MARKED', 'AWAKENED', 'RESONANT', 'TRANSCENDENT', 'ABYSSWROUGHT', 'UNBOUND']);
});

test('după aplicare: zero Phoenix/Morvan, zero „Renaștere”, nume vechi de negustori și materiale eliminate', () => {
  const all = H.texts(S2);
  const bad = all.filter(([, t]) => H.FORBIDDEN.test(t)).map(([p, t]) => `${p}: ${t}`);
  assert.deepEqual(bad, []);
  const motif = all.filter(([p, t]) => H.MOTIF.test(t) && !H.MOTIF_ALLOWED(p)).map(([p, t]) => `${p}: ${t}`);
  assert.deepEqual(motif, [], 'cenușă permisă doar în gen.rb (D-1)');
  const stale = all.filter(([, t]) => H.STALE.test(t)).map(([p, t]) => `${p}: ${t}`);
  assert.deepEqual(stale, []);
  const setWord = all.filter(([, t]) => H.SET_WORD.test(t)).map(([p, t]) => `${p}: ${t}`);
  assert.deepEqual(setWord, [], 'sistemul „set” devine „relicvă”');
});

test('decizia D-1: „Cenușii” rămâne în numele generice ale obiectelor rare', () => {
  assert.ok(S2.gen.rb.includes('Cenușii'));
  assert.equal(JSON.stringify(S2.gen), JSON.stringify(STR.gen), 'numele generice (sufixe, rare, sabia de start) nu se schimbă');
});

test('tabelul schimbă doar texte: numerele, id-urile și structura DATA rămân identice', () => {
  const D2 = H.loadDATA(S2);
  const strip = v => JSON.parse(JSON.stringify(v, (k, x) => (typeof x === 'string' && !/^(#|[a-z][A-Za-z0-9]*$|d\d+$)/.test(x) ? '·' : typeof x === 'function' ? 'ƒ' : x)));
  assert.deepEqual(strip(D2), strip(D));
  for (const k of Object.keys(D)) assert.deepEqual(Object.keys(D2[k]), Object.keys(D[k]), 'chei DATA.' + k);
});

test('P1.3: client/strings.ro.js este EXACT tabelul aprobat aplicat pe textele P1.1 (toate textele, inclusiv cele generate de funcții)', () => {
  const NOW = H.loadCurrentSTR();
  // chei noi adăugate la P1.3, în afara tabelului (catalogul pentru obiecte cu identificator necunoscut)
  const P13 = p => /^ui\.catalog\./.test(p);
  assert.equal(JSON.stringify(H.texts(NOW).filter(([p]) => !P13(p))), JSON.stringify(H.texts(S2)));
  assert.deepEqual([...NOW.ascension.tiers], ['MARKED', 'AWAKENED', 'RESONANT', 'TRANSCENDENT', 'ABYSSWROUGHT', 'UNBOUND']);
  assert.equal(NOW.leg['helm/-'].n, 'Kilnhelm');
  assert.equal(STR.ui.title, 'Adâncurile lui Morvan', 'referința P1.1 e neschimbată');
  // tabelul rămâne un document: jocul nu îl încarcă
  const html = fs.readFileSync(path.join(CLIENT, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /renames/);
  for (const f of ['data.js', 'game.js', 'ui.js', 'main.js', 'render.js', 'strings.ro.js']) assert.doesNotMatch(fs.readFileSync(path.join(CLIENT, f), 'utf8'), /RENAMES|renames\.ro/, f);
});

test('docs/RENAMES.md este generat din tabel și e la zi', () => {
  const { render } = require('../helpers/renames-table.js');
  const doc = fs.readFileSync(path.join(CLIENT, '..', 'docs', 'RENAMES.md'), 'utf8');
  assert.equal(doc, render(), 'rulează: node client/test/helpers/renames-table.js > docs/RENAMES.md');
});

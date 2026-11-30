'use strict';
// Generează docs/RENAMES.md din client/renames.ro.js (sursa unică). Rulare:
//   node client/test/helpers/renames-table.js > docs/RENAMES.md
const H = require('./renames.js');

const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
// Valoarea afișată a unei funcții: o evaluăm pe exemple reprezentative.
function show(fn, p) {
  const key = p.join('.');
  const romanArg = /^ui\./.test(key) && /reborn|rebornBadge|annSub|evSub/.test(key);
  const args = fn.length === 0 ? [] : romanArg ? ['II'] : /needReborn|reborn$|rebornAnn$/.test(key) ? [2] : fn.length === 2 ? ['X', 'Y'] : [/desc/.test(key) ? 1 : 'X'];
  let v; try { v = fn(...args); } catch (e) { v = '?'; }
  return `${v}  _(exemplu, argument: ${args.join(', ') || '–'})_`;
}

const SECTIONS = [
  ['Titlu, sisteme, interfață', p => p[0] === 'ui'],
  ['Mesajele logicii jocului', p => p[0] === 'game'],
  ['Raritatea pieselor de set', p => p[0] === 'rar'],
  ['Sovereign Relics: nume, lore, piese, texte de bonus', p => p[0] === 'sets'],
  ['Obiecte legendare', p => p[0] === 'leg'],
  ['Descent Chambers și boși', p => p[0] === 'dungeons'],
  ['Tipuri generice de boss', p => p[0] === 'bosses'],
  ['Abyssal Essences (materiale)', p => p[0] === 'mats'],
  ['Fierturi', p => p[0] === 'elixirs'],
  ['Negustori și obiecte de magazin', p => p[0] === 'shops'],
  ['Abilități', p => p[0] === 'sk'],
  ['Creaturi', p => p[0] === 'en'],
  ['Afixe de elită', p => p[0] === 'eliteAff'],
];

function render() {
  const STR = H.loadSTR(), R = H.loadRenames();
  const L = [];
  L.push('# Tabelul final de redenumiri VELTHARIS (Faza 1, P1.2)', '');
  L.push('**Generat automat** din `client/renames.ro.js` de `client/test/helpers/renames-table.js`; testul `client/test/unit/renames.test.js` verifică faptul că e la zi. Nu se editează de mână.', '');
  L.push('Statut: tabel final ca date, **neaplicat în joc**. Se aplică la P1.3, după P1.4 (salvările). Coloana „Cale” este locul din `client/strings.ro.js` (`window.STR`) care se înlocuiește; identificatorii salvați nu se schimbă (`docs/SAVES-AND-IDS.md`).', '');
  L.push('## Treptele Ascension (cheie nouă `STR.ascension.tiers`, după valoarea salvată `R`)', '');
  L.push('| R | Treaptă |', '| --- | --- |');
  R.add.ascension.tiers.forEach((t, i) => L.push(`| ${i} | ${t} |`));
  L.push('');
  const all = H.leaves(R);
  for (const [title, f] of SECTIONS) {
    const rows = all.filter(([p]) => f(p));
    if (!rows.length) continue;
    L.push(`## ${title}`, '', '| Cale | Azi | VELTHARIS |', '| --- | --- | --- |');
    for (const [p, v] of rows) {
      const old = H.get(STR, p);
      const a = typeof old === 'function' ? show(old, p) : old;
      const b = typeof v === 'function' ? show(v, p) : v;
      L.push(`| \`${p.join('.')}\` | ${esc(a)} | ${esc(b)} |`);
    }
    L.push('');
  }
  L.push('## Neschimbate (decizie)', '');
  L.push('- Numele generice ale obiectelor (`STR.gen`: sufixe magice, nume rare, sabia de start), inclusiv „Cenușii” (decizia D-1).');
  L.push('- Tipurile de arme și armuri, sloturile, raritățile (în afară de „Obiect de set”), etichetele de statistici, butoanele și restul interfeței în română.');
  L.push('- Tab-urile Erou, Rucsac, Târg, Abilități, Setări; ecranul de moarte („Felinarul a pâlpâit”).');
  L.push('- Titlurile tipurilor generice de boss (`STR.bosses.*.title`): nu apar în joc, fiindcă toate camerele au boss propriu.');
  L.push('');
  return L.join('\n');
}

module.exports = { render };
if (require.main === module) process.stdout.write(render());

# Teste (Milestone 0)

Structura oficială rămâne `client/` plat (nu există `client/src/`). Testele sunt în `client/test/{unit,e2e,fixtures,helpers}`.

| Comandă | Ce face |
| --- | --- |
| `npm run build` | `tools/build.mjs` (port Node al `tools/build.py`) -> `dist/index.html`, fișier unic |
| `npm test` | teste `node:test` pe logica din `game.js` (fără browser); necesită Node >= 22 |
| `npm run test:e2e` | Playwright/Chromium pe `client/index.html` (file://) ȘI pe `dist/index.html` (reconstruit la start) |
| `npm run sim` | simulare manuală d1 (`RUNS=200 npm run sim` pentru distribuție) |

E2E local, fără internet: `THREE_LOCAL=/cale/three.min.js` (r128) servește three.js de pe disc; în CI se încarcă de pe CDN. Fonturile Google sunt mereu blocate. CI are nevoie de `npx playwright install --with-deps chromium`.

## Aleatoriul

`Game.seed(n)` instalează un PRNG determinist (mulberry32) pentru `Game.rng` (economie) și `Game.crand` (luptă). `Game.seed()` fără argument revine la `Math.random`. Jocul nu apelează niciodată `seed`; fără el, ambele folosesc `Math.random()` (testat). Cele 3 apeluri `Math.random` din `render.js` sunt doar vizuale și rămân neschimbate.

## Definiții pentru testul de echilibru d1 (`client/test/unit/balance.test.js`)

- **Configurare:** `Game.newGame()` (nivel 1, doar sabia de start), `Game.seed(s)` cu s = 1..20, temnița `d1`.
- **VICTORIE:** simultan (1) eveniment `runEnd` cu `win:true`, (2) `Game.state === 'reward'`, (3) `G.bossKills.d1` crește cu exact 1 (bossul a murit). Eveniment `death` / starea `dead` = înfrângere.
- **DURATA:** timp de joc simulat = suma `dt` date lui `Game.update`, cu `dt = 1/60 s` (nu timp real). Plafon `MAX_T = 600 s`: o rulare încă în `play` la plafon este TIMEOUT și NU e victorie. Fiecare victorie trebuie să dureze 60-180 s.
- **Starea personajului la final:** hp/maxHp, mort sau nu, nivel (și nivel la start), xp, poțiuni rămase, morți în rulare, ucideri față de cotă, aur și aur câștigat (net, după pierderea de 50% la moarte).
- **Limite verificate:** toate valorile finite; `0 <= hp <= maxHp`; victorie => hp > 0, 0 morți, ucideri >= cotă, aur câștigat > 0, nivel >= nivel start; înfrângere => hp = 0, mort, exact 1 deces; xp >= 0; poțiuni în [0, 99].
- **Criteriu de acceptare:** >= 16/20 victorii. **Măsurat pe balansul neschimbat: 15/20** (seeds 1-20; 123/200 pe seeds 1-200). Balansul nu se reglează în M0, deci acea asertare e marcată `todo` (raportată, nu strică CI); un prag de regresie (>= 13/20 pe aceleași seed-uri deterministe) este impus.
- Distribuție măsurată (seeds 1-20): timp victorie min/mediană/max = 90.8 / 98.5 / 115.7 s; hp final (fracție din maxHp) 0.44 / 0.67 / 0.92.

## Salvări (fixtures)

`client/test/fixtures/saves/*.json` sunt salvări v3 reale (cheia `morvan-save-v3`, `v:3`):

- `fresh`, `r0-set-plus7`, `r1-materials`: generate cu motorul real, seed fix (`helpers/make-fixtures.js`).
- `browser-d1-run`: capturată din jocul real în Chromium headless (`helpers/capture-browser-save.js`): `client/index.html`, joc nou, d1 jucat până se termină rularea, șirul citit din `localStorage` neschimbat.

Testele le încarcă doar pentru citire; ultimul test verifică sha256 neschimbat. Test de rollback (fără migrare în M0): snapshot -> încărcare -> `Game.save()` -> echivalență (nivel, xp, R, aur, materiale, poțiuni, ranguri, echipament, rucsac, bossKills) -> restaurare -> șirul stocat e identic byte cu originalul și se reîncarcă cu aceleași valori.

## Clarificare: de unde vin cifrele de echilibru (verificat 2026-11-30)

Toate cifrele folosesc aceeași configurație și aceeași metodă: joc nou (nivel 1, doar sabia de start), temnița `d1`, `dt = 1/60`, plafon 600 s, aceeași definiție a victoriei (de mai sus), prin aceleași funcții `loadGame` + `runDungeon` din `client/test/helpers/load.js`. Diferă doar ce semințe se folosesc și câte rulări.

| Cifră | Semințe | Rulări | Rezultat | Rol |
| --- | --- | --- | --- | --- |
| 15/20 (75%) | 1–20, fixe | 20 | Reproductibil exact (de agentul de teste, de QA și de coordonator) | Măsurarea criteriului M0.3 |
| 123/200 (61,5%) | 1–200, fixe | 200 | Reproductibil exact; semințele 1–20 sunt incluse | Estimare mai stabilă a ratei reale |
| Prag 13/20 | 1–20 (aceeași rulare ca 15/20) | 20 | Trece, pentru că 15 ≥ 13 | Plasă de siguranță contra regresiilor, NU acceptarea echilibrului |
| ~53–67% | fără sămânță (`Math.random`) | 100 | Variază la fiecare rulare (53/100 la agent, 67/100 la verificare) | Doar orientativ, nu e folosit în criterii |

Diferența dintre 75% (20 de semințe) și 61,5% (200 de semințe) e eroare de eșantionare: la 20 de rulări, un rezultat de 15 e compatibil cu o rată reală de ~60%. Rata de referință pentru etapa de echilibru este 61,5% (semințele 1–200).

Notă: `npm run sim` afișează timpul minim și maxim pentru TOATE rulările, inclusiv înfrângerile. „53 s” din raportul QA este o înfrângere (sămânța 19 moare la 53,2 s); victoriile pe semințele 1–20 durează 90,8–115,7 s, toate în fereastra 60–180 s.

Statut: criteriul ≥ 16/20 este **ACCEPTAT CA BASELINE, NU PASS** (decizia proprietarului). Optimizarea echilibrului este o etapă separată.


## Instantanee de text (Faza 1, P1.1)

Dovada că mutarea textelor în `client/strings.ro.js` nu schimbă nimic din ce vede jucătorul și nimic din salvări.

| Test | Ce compară | Referință |
| --- | --- | --- |
| `client/test/unit/strings.test.js` | Toate tabelele `DATA` (funcțiile de descriere evaluate pe trepte 1–12), mesajele tuturor acțiunilor (cumpărare, întărire, evoluție, reforjare, topire, vânzare, abilități, Renaștere R0→R5), evenimentele cu text, informațiile afișate și șirul salvării după scenariu și după o coborâre d1 | `client/test/fixtures/text-snapshot/logic.json` |
| idem | Nicio literă cu diacritice în `data.js`, `game.js`, `ui.js`, `main.js`, `render.js` în afara comentariilor; `index.html` fără text vizibil; ordinea scripturilor | – |
| `client/test/e2e/ui-text.e2e.test.js` | Textul vizibil și atributele (`aria-label`, `title`) din: ecranul de titlu, HUD, toate cele 8 tab-uri, cei 3 negustori, fiecare fișă de obiect, forja pentru fiecare obiect, ecranul de moarte și cel de răsplată; pentru 3 salvări (nouă, bogată R5, după o coborâre); pe surse și pe `dist/index.html` | `client/test/fixtures/text-snapshot/ui.json` |

Generatoarele: `client/test/helpers/text-snapshot.js` și `client/test/helpers/ui-text-snapshot.js` (deterministe: `Game.seed`, bucla de joc oprită în timpul capturilor; verificat prin două rulări identice).

`ui.json` a fost generat pe codul din `main` (5d87c77), înainte de orice schimbare. `logic.json` e identic cu ieșirea codului din `main`, cu o singură diferență intenționată: `DATA.ELITE_AFF` conține acum id-uri (`iute`, `ferecat`, `fumegand`, `insetat`) în loc de nume afișate; numele vin din `STR.eliteAff`, iar textul afișat al elitelor e același.

La pasul P1.3 (aplicarea numelor noi), aceste instantanee se regenerează intenționat; diferența lor este chiar lista schimbărilor de text, revizuită înainte de aprobare.

## Salvări v4 (Faza 1, P1.4)

Toate testele lucrează pe **copii în memorie** ale celor patru fixture-uri reale; hash-ul fișierelor e verificat la final (neschimbat). Testele de browser rulează **pe HTTP** (ca găzduirea reală; pe `file://` Chromium headless poate pierde `localStorage` între reîncărcări), în profiluri izolate: context Playwright nou sau un profil persistent temporar, șters la final.

| Test | Ce verifică |
| --- | --- |
| `client/test/unit/saves-v4.test.js` (49) | SHA-256 (vectori oficiali, peste 800 de șiruri față de `node:crypto`); conversia și identitatea exactă a șirului v3; hash-ul la citire; salvare nouă, invalidă, v3 invalid; file; revenire; progres vechi, joc în ambele versiuni, restaurare exactă cu păstrarea progresului vechi; revenire repetată fără pierderea primei copii; refolosire doar la potrivire exactă; restaurare repetată; închiderea browserului înainte/după fiecare scriere în 5 operații; copii imposibil de scris, incomplete, cu hash greșit; mai multe copii, fiecare recuperată exact; fila care a restaurat nu mai scrie; B-5 (filă fără salvare, două file vechi, compatibilitate); nicio scriere pe `morvan-save-v3` din modul |
| `client/test/e2e/saves-v4.e2e.test.js` (6) | Prin interfața reală, pe surse și pe fișierul construit: conversia celor 4 copii; fluxul complet (revenire → progres vechi → joc în ambele versiuni → restaurare din Setări → a doua revenire → restaurare de pe ecranul de alegere); B-5 cu două file reale; închiderea și redeschiderea browserului cu profil persistent |
| `client/test/helpers/fault-store.js` | Stocarea de test: jurnal de operații, scrieri refuzate sau incomplete (pe cheie sau prefix), „închiderea browserului” înainte/după oricare scriere, scriere dintr-o „altă filă” |
| `docs/verification/saves-v4-evidence.js` | Dovezi pe fiecare fixture, cu „versiunea veche” = codul real de pe `main`, plus B-5 pe `main` față de ramură; rezultat în `docs/verification/saves-v4-evidence.result.json` |

### Concurența între file (P1.4, revizia 3)

| Test | Ce verifică |
| --- | --- |
| `client/test/unit/concurrency.test.js` (14) | Reproducere deterministă, pe calea veche (B-5) și pe v4. **Înainte**, fără lacăt: (1) verificări simultane: fila B salvează exact între verificarea și scrierea filei A; (2) cache întârziat: o filă scrie exact după ce cealaltă tocmai a salvat. Ambele suprascriu progresul; limitarea modului de rezervă e confirmată. **După**, cu lacăt (Web Locks simulat cu aceeași semantică): fila fără lacăt nu scrie niciodată, nici la pornire, nici prin acțiunile din Setări; închiderea filei care scrie nu blochează salvarea, iar după reîncărcare cealaltă filă pornește de la ultimul progres. Plus: `acquireWriter` fără API, cu eroare, cu răspuns întârziat și cu reîncercare |
| `client/test/e2e/concurrency.e2e.test.js` (4) | Două file reale în Chromium, pe HTTP: 300 de salvări simultane din fiecare filă; fila a doua face **0 scrieri**; după închiderea primei file, browserul eliberează lacătul; după reîncărcare, fila a doua continuă de la ultimul progres. Calea veche, v4 și fișierul construit; plus modul fără Web Locks (limitarea documentată) |

### Modul strict fără Web Locks (P1.4, revizia 4)

| Test | Ce verifică |
| --- | --- |
| `client/test/unit/strict.test.js` | `acquireWriter` pentru: API absent, eroare la cerere, promisiune respinsă, timeout, lacăt obținut, lacăt deținut de altă filă. Pentru fiecare variantă fără drept de scriere, pe calea veche și pe v4, pe toate cele 4 fixture-uri: zero scrieri și ștergeri, nicio conversie, v3 identic, v4 și toate copiile identice, joc nou, coborâre, revenire, restaurare, progres vechi și ștergerea copiilor refuzate, sesiune nepornită (strict). Cu lacăt obținut: comportament normal. Valoarea implicită din cod e modul strict; salvările v4 rămân dezactivate implicit |
| `client/test/e2e/strict.e2e.test.js` | Browser real (Chromium, HTTP), surse și fișierul construit, calea veche și v4. Pentru API absent, eroare la cerere și timeout: ecranul cu mesajul, fără „Continuă” și „Joc nou”; acțiunile de salvare refuzate; `localStorage` identic octet cu octet înainte și după (v3 original, v4, copiile, marcajul) |
| `client/test/e2e/concurrency.e2e.test.js` | Plus: două file fără Web Locks, ambele în mod strict, zero scrieri |
| `client/test/e2e/saves-v4.e2e.test.js` | B-5 ca a doua linie de apărare: fila care scrie nu suprascrie o salvare scrisă de o versiune fără lacăt |

În testele unitare, `client/test/helpers/load.js` pornește jocul ca filă care deține lacătul (`writer: true`). Testele de concurență și de mod strict transmit explicit `false` sau `'unsupported'`.

## Identitatea VELTHARIS și previzualizarea (Faza 1, P1.3)

- `client/test/unit/catalog.test.js`: obiectele salvate (fixture-uri) se afișează din catalog după identificatori; id necunoscut → rezervă neutră, fără ștergere, înregistrat în `Game.catalogIssues`.
- `client/test/unit/audit-p13.test.js`: auditul automat al textului vizibil (toate textele din `strings.ro.js` și textul randat al celor 86 de capturi din `fixtures/text-snapshot/ui.json`, comparat în E2E cu interfața reală) fără Phoenix/Morvan/phoenixfe și fără motivele interzise; panoul de test nu ajunge la jucători; previzualizarea își declară commit-ul.
- `fixtures/text-snapshot/ui-p1.1.json` și `logic-p1.1.json` sunt referințele dinainte de P1.3; `strings.test.js` arată că față de ele s-au schimbat doar texte și trei culori de afișare aprobate.
- Previzualizarea interactivă: `node tools/build-preview.mjs [--commit <ref>]` construiește din commit (git archive), nu din copia de lucru, și scrie branch-ul, commit-ul complet și ora build-ului în `<meta name="veltharis-build">`, în `window.VELTHARIS_BUILD` și în panoul MOD TEST. Refuză să pornească dacă `client/` sau `tools/` au modificări necomise (fără `--allow-dirty`).
- Capturile înainte/după: `node client/test/helpers/screens.js` (vezi `docs/reports/P1.3/`).

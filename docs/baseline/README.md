# Baseline oficial Milestone 0 – temnița d1

Statut: **referința oficială** pentru orice comparație viitoare (Faza 1 criteriul A3, etapa de echilibru). Mecanicile nu se modifică pentru a schimba aceste rezultate.

## Rezultat

- Semințele 1–200: **123/200 victorii (61,5%)**; semințele 1–20: **15/20**.
- Victoriile durează între 83,6 și 159,2 s de timp de joc (mediană 102,6 s).
- Rezultatele pe fiecare sămânță: `m0-d1-seeds-1-200.json` (sha256 `139c5660fede178d26e415544f2a4165b0296884dba984ec9fb568f99795b3e6`).

## Configurația exactă

| Element | Valoare |
| --- | --- |
| Codul jocului | `main` la commit `5d87c77`; `client/game.js` blob `c92b99d835988edea47a3eca4b260bc284dca464`, `client/data.js` blob `560d98064e104511bd26810daabeae5d030d38d0` |
| Mediu | Node.js 22.x (măsurat cu 22.23.5), fără browser, fără randare |
| Încărcare | `client/test/helpers/load.js`: `data.js` și `game.js` rulate într-un context `vm` nou pentru fiecare rulare, cu `localStorage` simulat (gol) |
| Sămânță | `Game.seed(s)` imediat după încărcare, înainte de `Game.init()`; două fluxuri mulberry32: economie (`s`) și luptă (`s ^ 0x9E3779B9`) |
| Personaj | `Game.init(); Game.newGame();`: nivel 1, Renaștere 0, doar sabia de start, setările automate implicite (luptă automată pornită, ținta cea mai apropiată, poțiune la 40%), viteză 1× |
| Temnița | `d1`, pornită cu `Game.startRun('d1')` |
| Pas de timp | `Game.update(1/60)` repetat; durata = suma pașilor (timp de joc, nu timp real) |
| Limită | 600 s de timp de joc; peste limită = înfrângere prin timeout |
| Victorie | toate trei: evenimentul `runEnd` cu `win: true`, `Game.state === 'reward'` și `bossKills.d1` crescut cu exact 1 |
| Ce se înregistrează | victorie, timeout, durata, ucideri, nivel, xp, aur, poțiuni rămase, viață finală, viață maximă, morți, boss apărut |

## Personajul și echipamentul (starea după `Game.newGame()`, măsurată)

| Element | Valoare |
| --- | --- |
| Nivel / Renaștere (R) | 1 / 0 |
| Aur, poțiuni, materiale | 0 aur; 5 poțiuni; toate materialele 0 |
| Fierturi (elixire) | toate 0 (`furie`, `noroc`, `minte`) |
| Echipament | doar armă: „Sabie ruginită” (`sword`, T1, comun), daune 6–9, 1,5 atacuri/s, fără afixe, +0; celelalte 6 sloturi goale; rucsac gol |
| Abilități (`ranks`) | `whirl` 1, `fireball` 1, `dash` 1; `frost`, `chain`, `vigor`, `precision` 0 |
| Statistici rezultate | viață 100, mană 50, armură 1, șansă critică 5%, daune critice +50%, regenerare 1,2 viață/s, DPS afișat 11,5 |
| Automat (`auto`) | luptă automată pornită; ținta cea mai apropiată; toate abilitățile automate pornite; poțiune automată la 40% viață; repetare pornită; vânzare automată doar pentru obiectele comune; protecție automată pornită |
| Viteză | 1× |

## Dificultatea (temnița d1, din `client/data.js` la blob-ul de mai sus)

| Element | Valoare |
| --- | --- |
| Temnița | `d1` („Fântâna Secată” în prototip), nivel minim 1, Renaștere minimă 0 |
| Cotă | 30 de ucideri, apoi apare bossul |
| Inamici | treapta 1 (`mobTier: 1`): `skeleton`, `bat`; viață de bază `36·1,55^(t−1)`, daune de bază `5·1,44^(t−1)`, înmulțite cu factorii fiecărui tip (`skeleton`: viață ×1, daune ×1; `bat`: viață ×0,45, daune ×0,6); elitele și afixele lor după regulile din `game.js` |
| Boss | tipul `bone`, viață `mobHp(1)·25 = 900`, daune `mobDmg(1)·1,6 = 8` |
| Altele | fără modificatori externi; regulile complete sunt cele din `client/game.js` și `client/data.js` la blob-urile fixate mai sus (dacă blob-ul diferă, comparația nu mai e pe aceeași configurație) |

## Rezultatele exacte

| Măsură | Valoare |
| --- | --- |
| Victorii, semințele 1–200 | **123/200** (61,5%) |
| Înfrângeri | 77, toate prin moartea eroului după apariția bossului; 0 depășiri ale limitei de 600 s |
| Victorii, semințele 1–20 | **15/20**; victorii: 1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20; înfrângeri: 6, 11, 13, 17, 19 |
| Pe grupe de 50 | 1–50: 32 · 51–100: 30 · 101–150: 33 · 151–200: 28 |
| Durata victoriilor | 83,6–159,2 s (mediană 102,6 s) |
| Durata înfrângerilor | 48,7–105,4 s |
| Fișierul complet | `m0-d1-seeds-1-200.json`, sha256 `139c5660fede178d26e415544f2a4165b0296884dba984ec9fb568f99795b3e6` |

## Regula pentru testele viitoare

Orice comparație cu acest baseline folosește **aceeași configurație**: aceleași semințe (1–200), aceeași stare inițială (`newGame`, fără salvare), aceeași temniță, același pas (1/60) și aceeași limită (600 s), cu `docs/baseline/generate.js` nemodificat. Rezultatul se compară cu `cmp` față de fișierul de mai sus. Dacă rezultatul diferă, se raportează diferența pe fiecare sămânță; baseline-ul nu se înlocuiește fără aprobarea proprietarului.

## Cum se reproduce

```
git checkout 5d87c77
node docs/baseline/generate.js > /tmp/out.json      # sau RUNS=20 pentru primele 20
cmp /tmp/out.json docs/baseline/m0-d1-seeds-1-200.json
```

Rezultatul e identic octet cu octet (verificat de două ori la generare). Pe o versiune ulterioară a codului, aceeași comandă arată exact ce s-a schimbat la fiecare sămânță.

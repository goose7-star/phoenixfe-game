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

## Cum se reproduce

```
git checkout 5d87c77
node docs/baseline/generate.js > /tmp/out.json      # sau RUNS=20 pentru primele 20
cmp /tmp/out.json docs/baseline/m0-d1-seeds-1-200.json
```

Rezultatul e identic octet cu octet (verificat de două ori la generare). Pe o versiune ulterioară a codului, aceeași comandă arată exact ce s-a schimbat la fiecare sămânță.

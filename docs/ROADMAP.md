# Roadmap

Fiecare fază necesită **aprobarea explicită a proprietarului** înainte de start. Starea curentă: Faza 0 închisă pe 2026-11-30 (cu criteriul de echilibru acceptat ca baseline); fazele 1–8 și etapa de echilibru neîncepute. Identitatea oficială este **VELTHARIS – BEYOND THE ABYSS**, independentă de PHOENIX (`docs/IDENTITY.md`). Ea intră în joc prin Faza 1; până atunci prototipul păstrează, neatins, vechiul titlu și elementele Phoenix, care sunt **eliminate din canon** și programate pentru înlocuire.

| Fază | Nume | Stare |
| --- | --- | --- |
| 0 | Bază tehnică | închisă (excepție: echilibru acceptat ca baseline) |
| E | Optimizarea echilibrului | neîncepută, cere aprobare |
| 1 | Fundația VELTHARIS | neîncepută |
| 2 | Motor izometric | neîncepută |
| 3 | Personaj | neîncepută |
| 4 | Luptă hibridă | neîncepută |
| 5 | Lume și temnițe | neîncepută |
| 6 | Endgame | neîncepută |
| 7 | Fundație online | neîncepută |
| 8 | Lansare | neîncepută |

## Faza 0 — Bază tehnică (închisă, vezi `docs/MILESTONE-0.md`)
- **Scop:** build în Node, sămânță pentru `Game.rng()`, teste node:test și Playwright, test de compatibilitate a salvărilor v3, CI, `CLAUDE.md`, agenți, roadmap; revizia branch-ului `claude/wip-echipament-3d`. Detalii: `docs/MILESTONE-0.md`.
- **Dependențe:** niciuna.
- **Agenți:** engine, qa, game-director (docs/CI).
- **Poartă de acceptare:** criteriile M0.1–M0.7 verificate prin rulare; CI verde; raport QA semnat pe copie curată.

## Faza 1 — Fundația VELTHARIS (neîncepută)
- **Scop:** identitatea VELTHARIS – BEYOND THE ABYSS în joc (nume, texte, simboluri, efecte), eliminarea completă a Phoenix și a numelui Morvan, textele într-un singur fișier pregătit pentru localizare, salvări v4 cu migrare din v3. Fără schimbări de mecanici. Plan complet: `docs/PHASE-1.md`; regula: `docs/IDENTITY.md`.
- **Dependențe:** Faza 0; aprobarea proprietarului pentru `docs/PHASE-1.md`, tabelul de redenumiri, `docs/LORE.md` și `docs/VISUAL_IDENTITY.md`.
- **Agenți:** game-director, ui-ux, engine, game-systems, qa.
- **Poartă:** criteriile A1–A9 din `docs/PHASE-1.md` verificate prin rulare și semnate de QA.

## Faza 2 — Motor izometric (neîncepută)
- **Scop:** cameră și randare izometrică. O eventuală reorganizare a fișierelor din `client/` se face doar cu aprobare separată.
- **Dependențe:** Faza 1.
- **Agenți:** rendering, engine, ui-ux, qa.
- **Poartă:** scenă izometrică stabilă pe telefon (țintă 60 fps), fără regresii de gameplay, teste e2e verzi.

## Faza 3 — Personaj (neîncepută)
- **Scop:** model, animații, echipament vizibil, personalizare.
- **Dependențe:** Faza 2.
- **Agenți:** rendering, game-systems, ui-ux, qa.
- **Poartă:** fiecare slot de echipament e vizibil pe erou; capturi înainte/după; fără erori în consolă.

## Faza 4 — Luptă hibridă (neîncepută)
- **Scop:** combinație automat + control manual, abilități active, reacție la pericole.
- **Dependențe:** Faza 2–3.
- **Agenți:** combat-ai, game-systems, ui-ux, qa.
- **Poartă:** simulări de echilibru reluate cu praguri noi aprobate; controale testate pe touch și PC.

## Faza 5 — Lume și temnițe (neîncepută)
- **Scop:** hărți noi, conținut de temnițe, boși, evenimente.
- **Dependențe:** Faza 2, 4.
- **Agenți:** world-design, combat-ai, rendering, qa.
- **Poartă:** generare deterministă cu sămânță, fiecare temniță parcursă în teste automate.

## Faza 6 — Endgame (neîncepută)
- **Scop:** progres pe termen lung, trepte superioare, provocări repetabile.
- **Dependențe:** Faza 5.
- **Agenți:** game-systems, world-design, ui-ux, qa.
- **Poartă:** economie verificată prin simulări de lungă durată, fără căi de progres blocate.

## Faza 7 — Fundație online (neîncepută)
- **Scop:** server Node.js, conturi, bază de date, decizie pe server pentru drop-uri, aur și întăriri.
- **Dependențe:** Faza 1 (save v4), Faza 6.
- **Agenți:** multiplayer, engine, qa, game-director.
- **Poartă:** revizie de securitate; clientul nu poate falsifica progresul; teste de integrare client–server.

## Faza 8 — Lansare (neîncepută)
- **Scop:** stabilizare, performanță, monitorizare, pagină de lansare pe phoenixfe.ro.
- **Dependențe:** Faza 7.
- **Agenți:** game-director, qa, engine, ui-ux.
- **Poartă:** raport QA final, aprobare scrisă a proprietarului.

## Etapa E — Optimizarea echilibrului (neîncepută)

- **Scop:** reglarea dificultății temniței d1 și a progresiei de început, pornind de la baseline-ul din `docs/TESTING.md` (15/20 pe semințele 1–20, 61,5% pe semințele 1–200).
- **Dependențe:** Faza 0. Schimbă gameplay-ul, deci cere aprobare separată.
- **Agenți:** game-systems, combat-ai; QA verifică.
- **Poartă:** ținta de victorie aprobată de proprietar, măsurată cu aceeași metodă (semințe fixe, aceeași definiție a victoriei).


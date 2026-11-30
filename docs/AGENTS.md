# Agenți și proprietatea fișierelor

Regulă: fiecare fișier are **exact un proprietar**. Definițiile agenților sunt în `.claude/agents/`. Modificările în fișierul altcuiva se cer prin `game-director`.

## Fișier → proprietar

| Fișier / cale | Proprietar | Note |
| --- | --- | --- |
| `.gitignore` | game-director | |
| `README.md` | game-director | |
| `CLAUDE.md` | game-director | |
| `.claude/**` (inclusiv `.claude/agents/*.md`) | game-director | |
| `.github/workflows/ci.yml` | game-director | CI; comenzile vin din `package.json` (engine) |
| `docs/**` (`ARCHITECTURE.md`, `MILESTONE-0.md`, `ROADMAP.md`, `AGENTS.md`) | game-director | |
| `package.json`, `package-lock.json` | engine | |
| `tools/build.py` | engine | scriptul vechi de build |
| `tools/build.mjs` | engine | build în Node (`npm run build`) |
| `client/data.js` | game-systems | |
| `client/game.js` — CORE (~10–38) | engine | rng, evenimente, `commit`, salvare |
| `client/game.js` — ECONOMY (~39–292) | game-systems | iteme, statistici, acțiuni |
| `client/game.js` — SIM (~293–sfârșit) | combat-ai | luptă, autopilot, inamici, pas principal |
| `client/game.js` — hartă, rulări, spawner din SIM | world-design | coordonat prin game-director |
| `client/render.js` | rendering | |
| `client/index.html` | ui-ux | |
| `client/ui.js` | ui-ux | |
| `client/ui.css` | ui-ux | |
| `client/main.js` | game-director | pornire + buclă |
| `client/test/mock.js` | qa | |
| `client/test/run.js` | qa | |
| `client/test/render-test.html` | qa | |
| `client/test/ui-test.html` | qa | |
| `client/test/unit/**` | qa | teste `node:test` |
| `client/test/e2e/**` | qa | teste Playwright |
| `client/test/fixtures/**` | qa | salvări v3 reale |
| `client/test/helpers/**` | qa | |
| `server/**` (viitor) | multiplayer | nu există încă |


## Colaborare

1. Înainte de modificare, citește fișierul și contractul din `docs/ARCHITECTURE.md`.
2. Lucrează doar în fișierele tale; pentru secțiuni partajate din `game.js`, respectă limitele de mai sus.
3. Schimbările de interfață între module (funcții `Game`, evenimente, câmpuri de stare) se propun prin `game-director`, care actualizează contractul.
4. Fiecare livrare raportează: fișierele atinse, testele rulate (comandă + rezultat), lacunele cunoscute.
5. `qa` verifică independent, pe o copie curată; nu verifică propria muncă.
6. Fără funcționalitate falsă: ce nu merge se raportează.

## Escaladarea modelelor

- Sonnet este implicit pentru toți agenții, cu excepțiile de mai jos.
- Haiku: verificări simple și repetitive (ex. rulări repetate de teste, liste de verificare).
- Opus: `game-director` (arhitectură, integrare) și `multiplayer` (securitate, autoritate pe server). Alți agenți escaladează la Opus doar la cerere explicită către `game-director`, pentru probleme de arhitectură sau securitate pe care Sonnet nu le poate închide.
- Fork-urile moștenesc modelul părintelui: nu se folosesc pentru muncă de rutină; se pornește agentul cu modelul propriu.

## Structura oficială

Structura oficială a proiectului este cea plată din `client/` (`data.js`, `game.js`, `render.js`, `ui.js`, `ui.css`, `index.html`, `main.js`, `test/`). Nu există `client/src/`. Orice reorganizare a fișierelor cere un milestone separat, aprobat de proprietar.

# CLAUDE.md — instrucțiuni permanente

Limba documentelor și a mesajelor de commit: **română cu diacritice**. Identificatorii, căile și codul rămân în engleză.

## Ce este proiectul

Joc ARPG 3D în browser, cu luptă automată. Identitatea oficială a jocului este **VELTHARIS – BEYOND THE ABYSS**, un IP complet independent de PHOENIX (identitatea companiei și a domeniului phoenixfe.ro). Regula permanentă: `docs/IDENTITY.md`.

**Stare de tranziție:** prototipul din `client/` poartă încă titlul „Adâncurile lui Morvan” și elemente Phoenix. Ele se înlocuiesc doar prin Faza 1 (`docs/PHASE-1.md`), după aprobarea proprietarului. Până atunci nu se modifică.

## Comenzi

```
npm ci                  # instalare dependențe
npm test                # teste node:test (simulare de echilibru, salvări, sămânță)
npm run build           # produce dist/index.html (fișier unic)
npm run test:e2e        # teste Playwright (surse + fișierul construit)
npx playwright install --with-deps chromium   # o singură dată, pentru e2e
```

Rulare locală rapidă: `cd client && python3 -m http.server 8080`. CI (`.github/workflows/ci.yml`) rulează aceleași comenzi la fiecare push.

## Arhitectură pe scurt

Fără module ES și fără bundler la rulare: globale de browser. Ordinea de încărcare în `client/index.html`:

`three r128 → data.js → game.js → render.js → ui.js → main.js`

- `DATA` (`data.js`): tabele (temnițe, seturi, materiale, magazine, abilități).
- `Game` (`game.js`): logică pură, fără DOM/THREE. Secțiuni: CORE (rng, evenimente, `commit`/salvare), ECONOMY (iteme, statistici, acțiuni), SIM (lume, luptă, AI, flux de rulare).
- `Render` (`render.js`): scena 3D. `UI` (`ui.js`, `ui.css`): interfața. `main.js`: pornire și bucla principală.
- Contractul complet: `docs/ARCHITECTURE.md`. Structura oficială este cea plată din `client/`; orice reorganizare a fișierelor cere un milestone separat, aprobat de proprietar.

## Invarianți (nu se încalcă)

0. **Identitate (permanent):** VELTHARIS nu are nicio legătură narativă sau comercială cu Phoenix. Nu se adaugă în joc Phoenix, păsări mitologice, pene, aripi de foc, renaștere din cenușă sau trimiteri la phoenixfe.ro, și nici un înlocuitor al aceluiași concept. Detalii: `docs/IDENTITY.md`.

1. Cheia de salvare `morvan-save-v3` și formatul `v:3` nu se schimbă fără un milestone dedicat de migrare (cu fixture-uri și teste).
2. Economia (aur, materiale, iteme, progres) se modifică DOAR prin acțiunile `Game` / `commit`. UI-ul și randarea nu scriu direct în `Game.G`.
3. Aleatoritatea pentru recompense/întăriri trece prin `Game.rng()` (cu `Game.seed(n)` în teste). Fără sămânță se folosește `Math.random()`.
4. Originalitate (`docs/ARCHITECTURE.md` secțiunile 0, 0b, 0c): nu se folosesc numele, termenii sau aspectul jocului de referință listat acolo (erou cu glugă și toiag, cercuri de rune aurii, nume ca Eternis/Azrath/Strigoi/Divin/Reborn etc.). Folosim „Renaștere”, Purtătorul de Felinar, denumirile canonice din 0b/0c. Dacă ai dubii, citește secțiunea înainte să adaugi un nume.
5. Nu se schimbă gameplay-ul, echilibrul, culorile sau textele pentru jucător în afara unui milestone aprobat.

## Disciplina milestone-urilor

- Lucrul se face pe un branch dedicat milestone-ului (ex. `claude/m0-fundatie`); nu se lucrează direct pe branch-ul principal.
- Un singur proprietar per fișier (vezi `docs/AGENTS.md` și `.claude/agents/`). Nu edita fișierele altui agent; cere schimbarea prin `game-director`.
- QA (`qa`) verifică rulând efectiv testele; „configurat” nu înseamnă „verificat”.
- Niciun milestone nu începe fără aprobarea explicită a proprietarului. Commit/push doar la cerere.

## Politica de modele

- **Sonnet** implicit pentru implementare, teste, documente, CI.
- **Haiku** pentru verificări simple și repetitive.
- **Opus** doar pentru arhitectură complexă sau securitate (ex. `game-director`, `multiplayer`).
- Fork-urile moștenesc modelul părintelui: nu se folosesc fork-uri pentru muncă de rutină; se pornește un agent cu modelul potrivit.

## Stil de commit

Mesaje în română, la imperativ/indicativ scurt, cu prefix de milestone, de exemplu: `M0.3: mută simularea de echilibru în teste node:test`. Un commit = o schimbare coerentă. Nu se comit secrete.

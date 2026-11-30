# Milestone 0 – Bază tehnică

Status: în lucru · Branch: `claude/m0-fundatie` (pornit din `claude/joc-v3`, commit `f0b6ed7`)
Aprobat de proprietar cu condițiile de mai jos. Milestone-ul următor nu începe fără o nouă aprobare.

## Ce NU se schimbă (garanție)

- **Gameplay:** nicio regulă, număr, drop, echilibru, abilitate, temniță sau comportament al autopilotului.
- **Identitate vizuală:** nicio culoare, font, model 3D, efect, layout sau iconiță.
- **Conținut pentru jucător:** niciun text, nume, titlu sau lore; numele Morvan și tema Phoenix rămân exact cum sunt.
- **Salvări:** cheia `morvan-save-v3` și formatul `v:3` rămân neschimbate; nu se scrie nicio cheie nouă.
- **Branding VELTHARIS, integrarea Phoenix, traducerea interfeței:** NU fac parte din M0. Merg într-un milestone separat, după aprobare.
- **Branch-ul `claude/wip-echipament-3d`:** doar revizuit, NU îmbinat.

Singura modificare în codul jocului: generatorul aleator primește opțional o sămânță, folosită doar de teste. Fără sămânță, jocul folosește `Math.random()` exact ca acum.

## Cei 7 pași și criteriile de acceptare

| Pas | Ce se livrează | Criteriu măsurabil (verificat prin rulare, nu doar configurat) |
| --- | --- | --- |
| M0.1 | `package.json`, script de build în Node (`npm run build`) care produce același fișier unic ca `tools/build.py` | Fișierul produs pornește jocul în Chromium fără erori în consolă; conținutul JS/CSS inclus e identic cu sursele (verificat prin comparație automată) |
| M0.2 | `Game.seed(n)` pentru `Game.rng()` și generatorul de luptă | Aceeași sămânță ⇒ același rezultat al unei rulări d1 de două ori; fără sămânță, comportamentul e cel de acum (test care verifică faptul că implicit se folosește `Math.random`) |
| M0.3 | Simularea de echilibru mutată în repo ca teste `node:test` (`npm test`) | d1, nivel 1, echipament de start: ≥ 16/20 rulări câștigate, fiecare în 60–180 s timp de joc; Forja, cumpărarea și Renașterea trec; 0 excepții |
| M0.3b | Compatibilitatea salvărilor: 3 salvări v3 reale ca fixture (nouă, R0 cu set +7, R1 cu materiale) | Fiecare se încarcă cu codul curent și, după salvare, conținutul JSON e echivalent cu originalul (nivel, aur, materiale, echipament, rucsac, Renaștere) |
| M0.4 | Teste Playwright (`npm run test:e2e`): pornire, d1 10 s, cele 8 tab-uri, cartonașul unui obiect, și același test pe fișierul unic construit | 0 erori în consolă; fiecare tab are conținut; aceleași rezultate pe surse și pe fișierul construit |
| M0.5 | GitHub Actions: `npm test` + `npm run test:e2e` la fiecare push | Un run verde pe `claude/m0-fundatie`, cu link; dacă permisiunea „workflow” e refuzată, blocajul B6 e raportat |
| M0.6 | `CLAUDE.md`, 9 definiții de agenți în `.claude/agents/` (model fixat), `docs/ROADMAP.md`, `docs/AGENTS.md` | Fiecare fișier existent din `client/` are exact un proprietar; modelele din definiții sunt `sonnet`, `haiku` sau `opus`, conform politicii |
| M0.7 | Revizia branch-ului `claude/wip-echipament-3d` | Raport cu: teste rulate pe el, erori găsite, capturi înainte/după, recomandare. Fără îmbinare |

## Verificare finală

Un agent QA separat rulează din nou build-ul, toate testele și verificarea salvărilor pe o copie curată a branch-ului și semnează un raport. Abia apoi se cere aprobarea pentru îmbinarea PR #1 (cu revizia completă a PR #1) și pentru milestone-ul următor.

## Alocarea modelelor în M0

- Infrastructură, teste, CI, revizia branch-ului 3D: **Sonnet**.
- Documente și definiții de agenți: **Sonnet**.
- Verificări repetitive QA: **Haiku**; raportul QA final: **Sonnet**.
- Coordonare și integrare: sesiunea principală. Niciun agent Opus în M0.

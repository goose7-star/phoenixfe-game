# Milestone 0 – Bază tehnică

Status: ÎNCHIS (aprobat de proprietar pe 2026-11-30) cu o excepție documentată: criteriul de echilibru M0.3 este ACCEPTAT CA BASELINE, nu PASS · Branch: `claude/m0-fundatie` (pornit din `claude/joc-v3`, commit `f0b6ed7`)
Aprobat de proprietar cu condițiile de mai jos. Milestone-ul următor nu începe fără o nouă aprobare.

## Ce NU se schimbă (garanție)

- **Gameplay:** nicio regulă, număr, drop, echilibru, abilitate, temniță sau comportament al autopilotului.
- **Identitate vizuală:** nicio culoare, font, model 3D, efect, layout sau iconiță.
- **Conținut pentru jucător:** niciun text, nume, titlu sau lore; numele Morvan și tema Phoenix rămân exact cum sunt.
- **Salvări:** cheia `morvan-save-v3` și formatul `v:3` rămân neschimbate; nu se scrie nicio cheie nouă.
- **Branding VELTHARIS, integrarea Phoenix, traducerea interfeței:** NU fac parte din M0. Merg într-un milestone separat, după aprobare.
- **Branch-ul `claude/wip-echipament-3d`:** doar revizuit, NU îmbinat.

Singura modificare în codul jocului: generatorul aleator primește opțional o sămânță, folosită doar de teste. Fără sămânță, jocul folosește `Math.random()` exact ca acum.

## Condiții suplimentare din a doua aprobare (obligatorii)

1. **Structură unică:** structura oficială este cea plată din `client/`; toate documentele și definițiile agenților folosesc doar aceste căi. Nu se creează `client/src/`.
2. **M0.7 = doar revizie tehnică:** testele rulate pe branch, problemele, compatibilitatea și capturile înainte/după. Nicio îmbinare în PR #1, chiar dacă testele trec.
3. **Sămânță și teste:** sămânța e controlabilă doar în teste; jocul normal păstrează `Math.random()`. Testele verifică rezultatele (aserțiuni), nu doar afișează. Pentru echilibru, `docs/TESTING.md` definește exact victoria, durata măsurată și starea personajului la final.
4. **Salvări:** fixture-uri v3 reale, capturate din prototipul existent (cel puțin una din jocul rulat în browser). Fișierele originale nu se modifică și nu se șterg (testul verifică hash-ul). Se verifică integritatea datelor și rollback-ul (restaurarea octet cu octet a salvării originale).
5. **CI:** rulează testele unitare, testele E2E și build-ul; un build reușit fără teste care verifică funcționalitatea nu e suficient.
6. **Limite:** nicio schimbare de gameplay, identitate vizuală, temă Phoenix, nume Morvan, limbă, conținut vizibil, cameră, modele, clase sau mecanici. Faza 1 nu începe.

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

## Închidere

| Pas | Rezultat final |
| --- | --- |
| M0.1 Build | PASS |
| M0.2 Sămânță | PASS |
| M0.3 Echilibru d1 (≥ 16/20) | **ACCEPTAT CA BASELINE, NU PASS**: 15/20 măsurat pe echilibrul nemodificat. Optimizarea echilibrului se mută într-o etapă separată (vezi `docs/ROADMAP.md`). Pragul de regresie 13/20 rămâne în teste. |
| M0.3 Economie | PASS |
| M0.3b Salvări | PASS |
| M0.4 E2E | PASS |
| M0.5 CI | PASS (run verde pe HEAD-ul verificat de QA) |
| M0.6 Documente și agenți | PASS |
| M0.7 Revizia echipamentului 3D | PASS ca revizie; branch-ul `claude/wip-echipament-3d` rămâne separat și NEAPROBAT pentru integrare |

Probleme rămase, mutate în `docs/BACKLOG.md`, nerezolvate în M0.


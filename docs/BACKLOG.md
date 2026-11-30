# Backlog

Probleme cunoscute, înregistrate la închiderea Milestone 0. Niciuna nu se rezolvă fără o etapă aprobată de proprietar.

| # | Problemă | Unde se vede | Detalii | Proprietar propus |
| --- | --- | --- | --- | --- |
| B-1 | Bannerul de anunț din temniță blochează temporar click-urile | Jucătorul: meniul și tab-urile nu răspund cât timp e afișat anunțul | `#announce` interceptează evenimentele de pointer; testele E2E îl ocolesc cu `dispatchEvent('click')` | ui-ux |
| B-2 | Salvări suplimentare capturate din sesiuni reale de joc, fără valori injectate | Testele de compatibilitate | Azi doar `browser-d1-run.json` e capturată din jocul jucat; `r0-set-plus7` și `r1-materials` au aur și nivel injectate | qa |
| B-3 | Investigarea performanței echipamentului 3D | Branch-ul `claude/wip-echipament-3d` | +64% timp pe cadru cu echipament complet (WebGL software); de măsurat pe GPU real. Vezi `docs/reviews/M0.7-echipament-3d.md`. Integrarea branch-ului cere o propunere tehnică nouă și aprobare | rendering |
| B-4 | Optimizarea echilibrului temniței d1 | Gameplay | Baseline: 15/20 (semințe 1–20), 61,5% (semințe 1–200). Etapă separată, schimbă gameplay-ul | game-systems, combat-ai |

## B-5: o filă fără salvare putea suprascrie o salvare v3 apărută ulterior — REZOLVAT în P1.4 (în așteptarea acceptării)

- **Ce se întâmpla pe `main`:** o filă pornea fără salvare; altă filă sau versiune scria `morvan-save-v3`; prima filă, la ascundere sau reîncărcare (ori la „Începe coborârea”), scria peste ea un joc gol. Două file vechi cu aceeași salvare se suprascriau una pe alta.
- **Reparat în calea veche din `client/game.js`.** Fila ține minte șirul citit sau scris ultima dată și nu mai scrie dacă salvarea de pe disc s-a schimbat între timp. „Joc nou” e refuzat în acest caz. Jucătorul e anunțat (evenimentul `saveBlocked`).
- **Ce nu se schimbă:** formatul, cheia și conținutul salvării sunt aceleași. Pe o singură filă, salvarea e identică cu `main` (verificat pe cele 4 fixture-uri).
- **Dovezi:**
  - teste unitare și E2E (două file reale, reîncărcare, închiderea și redeschiderea browserului);
  - `docs/verification/saves-v4-evidence.result.json` (`b5.main`: defectul reprodus pe codul real de pe `main`; `b5.branchLegacyPath`: reparat).
- **Concurență (revizia 3):** verificarea singură nu e atomică între file. Acum o singură filă scrie, coordonată prin Web Locks (`docs/SAVES-AND-IDS.md`, „Concurența între file”). Fără Web Locks (browser vechi sau HTTP simplu) rămâne doar verificarea, cu limitarea documentată.
- **Limită:** copiile deja distribuite ale versiunii de pe `main` nu pot fi reparate retroactiv. Remedierea ajunge la jucători odată cu versiunea din această ramură.

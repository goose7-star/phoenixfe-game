# Backlog

Probleme cunoscute, înregistrate la închiderea Milestone 0. Niciuna nu se rezolvă fără o etapă aprobată de proprietar.

| # | Problemă | Unde se vede | Detalii | Proprietar propus |
| --- | --- | --- | --- | --- |
| B-1 | Bannerul de anunț din temniță blochează temporar click-urile | Jucătorul: meniul și tab-urile nu răspund cât timp e afișat anunțul | `#announce` interceptează evenimentele de pointer; testele E2E îl ocolesc cu `dispatchEvent('click')` | ui-ux |
| B-2 | Salvări suplimentare capturate din sesiuni reale de joc, fără valori injectate | Testele de compatibilitate | Azi doar `browser-d1-run.json` e capturată din jocul jucat; `r0-set-plus7` și `r1-materials` au aur și nivel injectate | qa |
| B-3 | Investigarea performanței echipamentului 3D | Branch-ul `claude/wip-echipament-3d` | +64% timp pe cadru cu echipament complet (WebGL software); de măsurat pe GPU real. Vezi `docs/reviews/M0.7-echipament-3d.md`. Integrarea branch-ului cere o propunere tehnică nouă și aprobare | rendering |
| B-4 | Optimizarea echilibrului temniței d1 | Gameplay | Baseline: 15/20 (semințe 1–20), 61,5% (semințe 1–200). Etapă separată, schimbă gameplay-ul | game-systems, combat-ai |

## B-5: o filă fără salvare poate suprascrie o salvare v3 apărută ulterior (cod vechi; găsit la P1.4)

- **Ce se întâmplă:** o filă pornește fără salvare. Apoi altă filă (sau altă versiune) scrie `morvan-save-v3`. Când prima filă e ascunsă sau reîncărcată, `main.js` apelează `Game.save()` și scrie jocul nou, gol, peste salvarea celeilalte file.
- **Unde:** calea veche din `client/game.js`, folosită cât timp salvările v4 sunt dezactivate.
- **În v4:** rezolvat. O filă pornită fără salvare nu mai scrie dacă între timp a apărut o salvare (test în `saves-v4.test.js`).
- **Calea veche:** neschimbată, conform regulii; repararea ei cere aprobare. Riscul dispare când salvările v4 sunt activate.

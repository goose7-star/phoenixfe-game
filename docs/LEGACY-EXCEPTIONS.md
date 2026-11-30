# Excepții tehnice de la identitatea VELTHARIS

Statut: **inventar oficial.** Sunt singurele locuri în care numele Morvan sau Phoenix pot rămâne după Faza 1. Niciuna nu ajunge în conținutul vizibil jucătorului; testele de la criteriul A1 verifică asta. Orice excepție nouă trebuie adăugată aici și aprobată.

| # | Excepție | Unde (după Faza 1) | De ce rămâne | Cum e ținută departe de jucător |
| --- | --- | --- | --- | --- |
| E1 | Cheia de salvare `morvan-save-v3` | Codul de migrare (`client/save.js`, doar citire) și calea veche din `client/game.js` (folosită cât timp salvările v4 sunt dezactivate; cu protecția B-5), testele de salvare și migrare, fixture-urile, câmpul `source.key` din plicul v4 | E sursa migrării și salvarea de revenire; nu se modifică și nu se șterge niciodată | Folosită doar ca nume de cheie în `localStorage`; un test verifică că nu apare în textul randat |
| E2 | Id-ul intern de set `morvan` | `client/data.js` (cheia setului), câmpul `set` din obiectele salvate, testele | E identificator salvat; regula interzice redenumirea fără etapă separată | Interfața afișează numele din catalog („Relic of Varkhen – Dominion”); test pe fixture-uri |
| E3 | Texte vechi salvate în obiecte (`name`, `lore`, `powers[].d`) ale pieselor de set și legendarelor obținute înainte de Faza 1, de exemplu „Ochiul Phoenixului” | Doar în datele salvate ale jucătorilor | Migrarea copiază salvarea identic (garanția de neschimbare) | Interfața nu le afișează pentru seturi și legendare; le înlocuiește din catalog după identificatori (`docs/SAVES-AND-IDS.md` §7); ID necunoscut → rezervă neutră, fără text vechi; test pe fixture cu piese `morvan`. Numele comune, magice și rare se afișează ca salvate (verificat: fără Phoenix/Morvan; „Cenușii” conform deciziei D-1) |
| E4 | Fixture-urile de test cu texte vechi | `client/test/fixtures/saves/*.json` | Sunt salvări reale v3, păstrate neschimbate ca referință (hash verificat) | Nu sunt incluse în build |
| E5 | Numele repository-ului și al pachetului `phoenixfe-game`, domeniul phoenixfe.ro | GitHub, `package.json` (`name`), găzduire | Decizia proprietarului: repository-ul și domeniul nu se redenumesc | Nu apar în joc; un test verifică 0 apariții „phoenix” în `dist/index.html` |
| E6 | Documente istorice | `docs/MILESTONE-0.md`, `docs/TESTING.md`, `docs/reviews/`, `docs/baseline/`, acest fișier, `docs/IDENTITY.md`, `docs/PHASE-1.md`, `docs/NAMES-ORIGINALITY.md`, `docs/SAVES-AND-IDS.md`, `docs/verification/` (scriptul și rezultatul enumeră textele vechi ca să le verifice) | Arhivă și documentarea deciziei | Nu fac parte din joc |
| E7 | Branch-ul `claude/wip-echipament-3d` | GitHub | Arhivă neîmbinată (conține aripi de foc la setul trezit) | Nu se integrează; orice reluare cere o propunere nouă, fără elemente Phoenix |

Identificatorii care nu se salvează (funcții, constante, comentarii precum `startPhoenix`, `PHOENIX_C`, antetele „Adâncurile lui Morvan”) **nu** sunt excepții: se redenumesc în Faza 1 (pasul P1.6).

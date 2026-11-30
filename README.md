# phoenixfe-game

Repository-ul jocului **VELTHARIS – BEYOND THE ABYSS**, un ARPG 3D în browser. VELTHARIS este un IP independent; PHOENIX este identitatea companiei și a domeniului phoenixfe.ro (`docs/IDENTITY.md`).

Luptele și deplasarea sunt automate; jucătorul își alege camerele de coborâre, echipamentul, întăririle, relicvele și momentul Ascension.

> **Stare de tranziție:** prototipul jucabil din `client/` poartă încă vechiul titlu „Adâncurile lui Morvan” și elemente Phoenix. Ele se înlocuiesc prin Faza 1 (`docs/PHASE-1.md`), după aprobare.

## Ce conține acum

- 12 temnițe cu boși proprii: omori un număr de creaturi, apoi apare bossul.
- Nivele, 6 trepte de Renaștere și un set diferit la fiecare treaptă (bonusuri la 2/3/5 piese, evoluție ★0–5, trezire).
- Forja: întărire +0…+15 cu șanse, protecție și noroc; reforjare și topire.
- Târg cu trei negustori, materiale, fierturi (elixire).
- Grafică 3D stilizată (Three.js r128), interfață pentru telefon și PC.

## Structură

```
client/            jocul (rulează direct în browser)
  index.html       pagina; încarcă scripturile în ordine
  data.js          tabele: temnițe, seturi, materiale, magazine, abilități
  game.js          logica jocului (fără DOM): luptă, autopilot, economie
  render.js        scena 3D
  ui.js, ui.css    interfața
  main.js          pornire + bucla principală
  test/            pagini de test cu date simulate
tools/build.py     împachetează clientul într-un singur fișier HTML
docs/ARCHITECTURE.md  contractul dintre module și regulile de originalitate
```

## Rulare locală

Orice server static, de exemplu:

```
cd client && python3 -m http.server 8080
```

apoi deschide http://localhost:8080.

Fișier unic (pentru găzduire simplă): `python3 tools/build.py client dist/index.html`.

## Drumul spre online

`game.js` e scris ca să poată fi mutat pe server: toate schimbările de progres trec prin acțiuni numite (`commit`), starea salvată (`Game.G`) e JSON simplu, iar toată aleatoritatea pentru recompense trece prin `Game.rng()`. Pasul următor: server Node.js cu conturi, bază de date și decizie pe server pentru drop-uri, aur și întăriri.

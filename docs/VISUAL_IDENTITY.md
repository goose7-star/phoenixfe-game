# VELTHARIS – Identitate vizuală și simboluri (propunere)

Statut: **simbol aprobat (direcția A); implementat în joc la P1.3** (mutat din P1.5 la decizia proprietarului; verificările P1.5/A7 rămân obligatorii). Implementarea: tokenurile de mai jos în `client/ui.css` (numele vechi `--ember`, `--iron-*` rămân ca alias până la P1.6), semnul și emblemele Ascension în `client/ui.js` (`sigilSVG`), lumina rece și efectul Ascension în `client/render.js`, faviconul din `docs/identity/icon-32.svg`. Raport: `docs/reports/P1.3.md`. Respectă `docs/IDENTITY.md` și regulile de originalitate din `docs/ARCHITECTURE.md` (fără glugă și robă cu toiag pentru erou, fără cercuri de rune aurii sub personaje, fără doi ochi luminoși, fără Cinzel, fără buton roșu rotunjit tip „Joacă gratis”).

## Paletă

| Token | Culoare | Folosire |
| --- | --- | --- |
| `--obsidian` | #0b0b0e | fundal |
| `--metal` | #1c1f24 | plăci, panouri |
| `--stone` | #6f6a64 | text secundar, chenare |
| `--bronze` | #8a6a3e | ornamente, chenare importante |
| `--crimson` | #8e1c26 | acțiunea principală, pericol, boss |
| `--abyss-light` | #a9d6e5 | lumina rece a Abisului: fragmentul, Ascension, Resonance |

Ember-ul (portocaliu-foc) folosit azi ca accent principal se retrage; focul rămâne doar ca element al unor abilități și relicve (Draevor), nu ca simbol al identității.

## Simboluri

- **Semnul VELTHARIS: cele Șapte Ancore.** Un heptagon de șapte puncte legate, cu o latură ruptă: Sfâșierea. Apare în logo, pe ecranul de titlu și pe documentele jocului. Nu se desenează pe sol sub personaje.
- **Semnul Ascension:** heptagonul cu segmente umplute, câte unul pe treaptă (R0–R5). Al șaptelea segment, al lui NUL'KAR, rămâne mereu gol.
- **Fragmentul Abisului:** o lumină rece, crăpată, în felinarul personajului. Nu flacără, nu pană, nu pasăre.

## Trei direcții pentru simbolul VELTHARIS (de ales una)

Schițele sunt în `docs/identity/` (SVG). Toate pornesc de la cele Șapte Ancore, folosesc bronz, crimson și lumină rece, fără litere, fără auriu și fără cerc de rune.

| Direcție | Fișier | Ce arată | Ce spune | Riscuri |
| --- | --- | --- | --- | --- |
| A · Ancora ruptă | `sigil-a-ancora-rupta.svg` | Heptagon de 7 noduri legate; latura de jos ruptă; din ruptură coboară o linie punctată de lumină rece spre un punct | Sfâșierea și „ceva a rămas dedesubt” | Cel mai simplu și mai ușor de recunoscut la dimensiuni mici; trebuie evitat să pară un simbol tehnic (hartă, rețea) |
| B · Cele șapte lanțuri | `sigil-b-cele-sapte-lanturi.svg` | Șapte lanțuri/ancore care coboară și converg într-un singur punct de lumină; unul e rupt și decolorat | Suveranii au legat Abisul; unul dintre ei (NUL'KAR) a cedat | Cea mai puternică senzație de „coborâre”; mai greu de citit ca iconiță mică |
| C · Sigiliul gol | `sigil-c-sigiliul-gol.svg` | Șapte ancore stilizate în jurul unui heptagon gol, negru, cu chenar crimson; o ancoră e întoarsă și stinsă | Abisul viu în centru, Suveranii în jur; unul a trădat | Cel mai „heraldic”; dispunerea circulară trebuie să rămână heptagonală și fără glife pe sol, ca să nu amintească de cercurile de rune ale jocului de referință |

**Decizie (2026-11-30):** direcția **A – Ancora ruptă** este simbolul principal al universului. Direcția **B** poate fi dezvoltată doar ca motiv de fundal pentru ecranul principal, cu contrast scăzut, fără să concureze cu simbolul principal. Direcția C nu se folosește. Specificația completă: `docs/identity/SYMBOL-SPEC.md`.

## Tipografie

- Wordmark: **VELTHARIS** în Grenze 700, majuscule, spațiere largă; sub el **BEYOND THE ABYSS**, mai mic.
- Titluri și etichete: Grenze; text: Alegreya Sans (familiile actuale, deja originale în raport cu jocul de referință).

## Efecte (de înlocuit)

| Azi în prototip | Propunere VELTHARIS |
| --- | --- |
| Renaștere: stâlp de foc, cenușă, aripi de flăcări | Ascension: fisuri de lumină rece în sol, particule întunecate care urcă, un puls al Abisului |
| Insignă Renaștere: siluetă de Phoenix colorată pe treaptă | Semnul Ascension: heptagon cu segmente |
| Lumina felinarului: caldă, cu motiv de pene | Lumină rece, cu model de fisuri |
| Aripi de foc la setul trezit (branch-ul 3D neaprobat) | Fără aripi; un halou de fragmente care orbitează |

## Ecranul de titlu

Wordmark-ul și tagline-ul **THE WORLD ENDED. SOMETHING REMAINED BELOW.**, peste scena 3D întunecată, fără nicio mențiune Phoenix sau phoenixfe.ro.

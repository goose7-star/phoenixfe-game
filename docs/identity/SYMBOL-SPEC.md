# Simbolul VELTHARIS – specificație

Statut: **direcția A aprobată (2026-11-30).** Fișierele de aici sunt schițe de referință în SVG; nu sunt încă în joc.

## Construcție

- **Formă:** heptagon regulat cu 7 noduri (cele Șapte Ancore). Primul nod e sus (−90°); nodurile urmează în sensul acelor de ceasornic la 360°/7.
- **Ruptura:** latura de jos (între nodurile 4 și 5, numărând de la 1 sus, în sensul acelor de ceasornic) este întreruptă la mijloc; fiecare capăt acoperă ~70% din jumătatea lui. Ruptura = Sfâșierea și Suveranul NUL'KAR.
- **Coborârea:** din mijlocul rupturii coboară o linie punctată de lumină rece, lungă cât ~0,55 din rază, terminată cu un punct. Înseamnă „ceva a rămas dedesubt”.
- **Grosimi (la rază R):** laturi 0,05·R; noduri: cerc cu raza 0,09·R, contur 0,04·R, interior în culoarea fundalului.
- **Spațiu liber în jur:** minimum 0,35·R pe fiecare latură.

## Culori

| Element | Culoare |
| --- | --- |
| Laturi și noduri | bronz `#8a6a3e` |
| Linia și punctul de coborâre | lumină rece `#a9d6e5` |
| Fundal | obsidian `#0b0b0e` |
| Accent (doar pe emblema Ascension la treapta curentă, opțional) | crimson `#8e1c26` |

Fără auriu strălucitor, fără portocaliu de foc, fără litere sau rune pe simbol.

## Variante

| Variantă | Fișier | Reguli |
| --- | --- | --- |
| Logo vertical | `logo-stacked.svg` | Simbol deasupra; VELTHARIS în Grenze 700, spațiere largă; BEYOND THE ABYSS mai mic, în piatră `#6f6a64` |
| Logo orizontal | `logo-horizontal.svg` | Simbol la stânga, la înălțimea a ~2 rânduri de text |
| Icon de joc | `icon-512.svg` | Pătrat 512 px cu colțuri rotunjite (raza 96), fundal `#14141a`, doar simbolul, fără text; sursă pentru 192/180/48 px |
| Dimensiuni mici | `icon-32.svg`, `icon-16.svg` | Fără noduri, laturi groase, ruptură mai largă; la 32 px punctul de coborâre devine un cerc plin; la 16 px un pătrat de 2×2 px. Sub 24 px nu se folosește linia punctată |
| Monocrom | `mono-dark.svg`, `mono-light.svg` | O singură culoare (deschis pe negru, negru pe alb); linia de coborâre în aceeași culoare |
| Emblema Ascension | `ascension-emblem-tiers.svg` | Fiecare latură aparține unui Suveran. La fiecare treaptă se aprinde latura Suveranului a cărui relicvă se deschide; latura ruptă (NUL'KAR) rămâne mereu goală |
| Simbolurile segmentelor | `sovereign-glyphs.svg` | Câte un semn pe Suveran, pentru iconițe de relicvă și tooltip-uri |
| Motivul B | `motif-b-title-background.svg` | Doar fundal pentru ecranul principal, contrast scăzut (laturi `#2a2724`); nu apare niciodată lângă simbolul principal la aceeași intensitate |

## Laturile emblemei Ascension

Ordinea în sensul acelor de ceasornic, pornind de la latura dintre nodul de sus și următorul:

| Latură | Suveran | Se aprinde la | Treaptă | Semn (`sovereign-glyphs.svg`) |
| --- | --- | --- | --- | --- |
| 1 | DRAEVOR | R0 | MARKED | pătrat tăiat în diagonală (materia) |
| 2 | ITHRAEL | R1 | AWAKENED | trei arce suprapuse (straturi de memorie) |
| 3 | AURETH | R2 | RESONANT | clepsidră |
| 4 (ruptă) | NUL'KAR | niciodată | – | cerc deschis, punctat (golul) |
| 5 | MALTHERON | R3 | TRANSCENDENT | linie care se încheie într-o bară |
| 6 | SYRELATH | R4 | ABYSSWROUGHT | sămânță deschisă |
| 7 | VARKHEN | R5 | UNBOUND | două chevroane în jos (comanda) |

Ordinea aprinderii urmează treapta la care se deschide relicva fiecărui Suveran.

## Interdicții

- Simbolul nu se desenează pe sol sub personaje (risc de asemănare cu cercurile de rune ale jocului de referință).
- Nu se combină cu păsări, pene, aripi, flăcări ca renaștere sau cu orice element Phoenix.
- Nu se rotește, nu se deformează, nu i se adaugă text în interior.

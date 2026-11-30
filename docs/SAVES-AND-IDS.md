# Salvări și identificatori

Statut: plan pentru Faza 1 (neimplementat). Regulă: **niciun identificator salvat nu se redenumește fără o etapă separată, aprobată și testată.**

## 1. Identificatorii interni ai seturilor

| Id intern (salvat în `item.set`) | Nume afișat azi | Nume afișat după Faza 1 | Id după Faza 1 |
| --- | --- | --- | --- |
| `jar` | Jarul Pustnicului | Relic of Draevor – Kindled Matter | `jar` (neschimbat) |
| `ger` | Bastionul Ghețarului | Relic of Ithrael – Frozen Memory | `ger` (neschimbat) |
| `furtuna` | Cântecul Vijeliei | Relic of Aureth – Stolen Hours | `furtuna` (neschimbat) |
| `umbra` | Pașii Amurgului | Relic of Maltheron – Last Breath | `umbra` (neschimbat) |
| `sange` | Răsuflarea Roșie | Relic of Syrelath – Living Wound | `sange` (neschimbat) |
| `morvan` | Aripile Phoenixului | Relic of Varkhen – Dominion | `morvan` (neschimbat; excepție tehnică inventariată) |

## 2. Ce se salvează efectiv (cheia `morvan-save-v3`, verificat pe fixture-uri reale)

| Câmp | Conține identificatori | Exemple |
| --- | --- | --- |
| `v` | versiunea formatului | `3` |
| `level`, `xp`, `R`, `gold`, `potions`, `pity`, `speed`, `nextUid` | numere | `R` = treapta (0–5) |
| `mats` | chei de materiale | `stone`, `praf`, `cristal`, `esenta`, `protect`, `luck` |
| `ranks` | chei de abilități | `whirl`, `fireball`, `frost`, `chain`, `dash`, `vigor`, `precision` |
| `equip` | chei de sloturi | `weapon`, `helm`, `armor`, `gloves`, `boots`, `ring`, `amulet` |
| `bag[]`, `equip.*` (obiecte) | `slot`, `wtype` (`sword`, `axe`, `bow`, `staff`), `rarity`, `set`, chei de afixe în `aff`, puteri în `powers[].power` | `set: "jar"`, `powers: [{power: "procFireball"}]` |
| `bossKills`, `cur` | id-uri de temnițe | `d1` … `d12` |
| `auto` | setări și chei de abilități | `targetPriority: "nearest"`, `skills.whirl` |
| `elix`, `shop` | chei de fierturi și de stoc | `furie`, `noroc`, `minte`; `gearMagic`, `gearRare`, `praf` |
| `stats` | contoare | `kills`, `runs`, `deaths` |

**Texte salvate (nu identificatori):** fiecare obiect păstrează `name`; piesele de set păstrează și `lore`; legendarele păstrează descrierea puterii (`powers[].d`). De exemplu, o piesă din setul `morvan` deja obținută are salvat numele „Ochiul Phoenixului” și lore-ul despre pene.

## 3. Ce rămâne neschimbat

Toți identificatorii de mai sus și toate valorile. Migrarea copiază obiectul salvat identic. Textele salvate (`name`, `lore`, `powers[].d`) rămân în salvare, dar **nu se mai afișează** pentru seturi și legendare: interfața afișează numele și lore-ul din catalogul nou, căutate după identificatori:

- piesă de set: după (`set`, `slot`);
- legendar: după (`slot`, `wtype`), combinație unică pentru fiecare dintre cele 10;
- obiecte comune, magice și rare: numele salvat rămâne (sunt nume comune în română, fără Phoenix sau Morvan).

Un test verifică pe fiecare fixture că niciun text salvat vechi nu apare pe ecran.

## 4. Cheia nouă `veltharis-save`

Conținut: `{ schema: 4, migratedFrom: 3, migratedAt: <ISO>, sourceHash: <sha256 al șirului v3>, data: <obiectul v3, identic> }`.

La pornire, `SaveManager`:

1. Dacă `veltharis-save` există, e JSON valid, are `schema: 4` și `data` trece validarea → jocul o folosește.
2. Altfel, dacă `morvan-save-v3` există → migrează (pasul 5).
3. Altfel → joc nou, scris direct în `veltharis-save`.

După migrare, jocul scrie **doar** în `veltharis-save`.

## 5. Migrarea și ce se întâmplă dacă e întreruptă

1. Citește `morvan-save-v3` (doar citire).
2. Validează câmpurile din secțiunea 2. Dacă lipsesc, oprește migrarea, păstrează jocul pe v3 și afișează un mesaj.
3. Construiește obiectul v4 în memorie și scrie `veltharis-save` printr-un singur apel `setItem` (atomic în browser).
4. Citește înapoi `veltharis-save`, verifică `sourceHash` și compară `data` cu v3. La diferență, șterge doar `veltharis-save` și rămâne pe v3.

**Întrerupere (închiderea paginii, eroare, lipsă de spațiu):** cheia veche nu a fost atinsă în niciun pas, deci progresul e intact. La următoarea pornire, o cheie nouă incompletă sau invalidă e ignorată și ștearsă, iar migrarea se reia din v3. Nu există un moment în care progresul să existe într-o singură copie parțială.

## 6. Revenirea la salvarea veche

- În Setări: butonul **„Revino la salvarea dinaintea migrării”**, cu confirmare în două pași.
- Efect: șterge `veltharis-save`; jocul repornește din `morvan-save-v3`, identică octet cu octet cu cea dinaintea migrării.
- **Atenție, afișată jucătorului înainte de confirmare:** progresul făcut după migrare se pierde la revenire, pentru că se reia salvarea veche exact cum era. Opțional, înainte de revenire se poate păstra o copie `veltharis-save-before-rollback`.
- Revenirea e disponibilă cât timp `morvan-save-v3` există; jocul nu o șterge niciodată.

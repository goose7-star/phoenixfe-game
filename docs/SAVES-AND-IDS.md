# Salvări, identificatori și catalogul de obiecte

Statut: plan pentru Faza 1 (neimplementat). Reguli:

- **Niciun identificator salvat nu se redenumește fără o etapă separată, aprobată și testată.**
- **Cheia `morvan-save-v3` nu este modificată și nu este ștearsă niciodată** de jocul VELTHARIS: nici la migrare, nici după, nici la revenire. După migrare, jocul doar o citește (pentru migrare și revenire).

## 1. Identificatorii interni ai seturilor

| Id intern (salvat în `item.set`) | Nume afișat azi | Nume afișat după Faza 1 | Id după Faza 1 |
| --- | --- | --- | --- |
| `jar` | Jarul Pustnicului | Relic of Draevor – Kindled Matter | `jar` (neschimbat) |
| `ger` | Bastionul Ghețarului | Relic of Ithrael – Frozen Memory | `ger` (neschimbat) |
| `furtuna` | Cântecul Vijeliei | Relic of Aureth – Stolen Hours | `furtuna` (neschimbat) |
| `umbra` | Pașii Amurgului | Relic of Maltheron – Last Breath | `umbra` (neschimbat) |
| `sange` | Răsuflarea Roșie | Relic of Syrelath – Living Wound | `sange` (neschimbat) |
| `morvan` | Aripile Phoenixului | Relic of Varkhen – Dominion | `morvan` (neschimbat; excepție tehnică E2) |

## 2. Ce se salvează efectiv (cheia `morvan-save-v3`, verificat pe fixture-uri reale)

Salvarea este șirul `JSON.stringify(Game.G)`, scris la fiecare `commit`. Câmpurile de nivel superior (identice în toate cele 4 fixture-uri): `v, level, xp, R, gold, mats, potions, ranks, equip, bag, nextUid, auto, speed, bossKills, cur, elix, shop, pity, stats`.

| Câmp | Conține identificatori | Exemple |
| --- | --- | --- |
| `v` | versiunea formatului | `3` |
| `level`, `xp`, `R`, `gold`, `potions`, `pity`, `speed`, `nextUid` | numere | `R` = treapta (0–5) |
| `mats` | chei de materiale | `stone`, `praf`, `cristal`, `esenta`, `protect`, `luck` |
| `ranks` | chei de abilități | `whirl`, `fireball`, `frost`, `chain`, `dash`, `vigor`, `precision` |
| `equip` | chei de sloturi | `weapon`, `helm`, `armor`, `gloves`, `boots`, `ring`, `amulet` |
| `bag[]`, `equip.*` (obiecte) | `uid`, `slot`, `wtype` (`sword`, `axe`, `bow`, `staff`), `T`, `rarity`, `set`, `base`, `aff`, `plus`, `stars`, `fail`, `setStats`, puteri în `powers[].power` | `set: "jar"`, `powers: [{power: "procFireball", ...}]` |
| `bossKills`, `cur` | id-uri de temnițe | `d1` … `d12` |
| `auto` | setări și chei de abilități | `targetPriority: "nearest"`, `skills.whirl` |
| `elix`, `shop` | chei de fierturi și de stoc | `furie`, `noroc`, `minte`; `gearMagic`, `gearRare`, `praf` |
| `stats` | contoare | `kills`, `runs`, `deaths` |

Textele salvate (nu identificatori) sunt descrise complet în secțiunea 7.

## 3. Ce rămâne neschimbat

Toți identificatorii de mai sus și toate valorile. Migrarea nu transformă nimic. Textele salvate rămân în salvare, dar interfața afișează numele seturilor și legendarelor din catalog (secțiunea 7).

## 4. Ce înseamnă v4

v4 **nu este un format nou de joc**. Este un „plic” care conține salvarea v3 neschimbată, plus date despre migrare. Se scrie sub cheia nouă `veltharis-save`:

```
{
  "schema": 4,
  "migratedFrom": 3,
  "migratedAt": "2026-12-01T10:00:00.000Z",
  "source": { "key": "morvan-save-v3", "sha256": "<hash al șirului v3 original>", "bytes": 2236 },
  "data": "<șirul v3 original, copiat ca text, caracter cu caracter>"
}
```

- **`data` este un șir de text, nu un obiect.** Copia v3 este astfel păstrată **octet cu octet**, nu doar „echivalentă”: nu se trece prin `JSON.parse`/`JSON.stringify` la migrare.
- **Hash-ul** stă în `source.sha256` (SHA-256 în hexazecimal, calculat pe octeții UTF-8 ai șirului). Se calculează cu o implementare SHA-256 sincronă, în JavaScript, inclusă în joc: funcționează identic pe `https`, `http` și `file://`, unde `crypto.subtle` poate lipsi. Implementarea se verifică în teste față de vectorii oficiali SHA-256 și față de `node:crypto`.
- După migrare, la fiecare salvare jocul scrie în `veltharis-save` același plic, cu `data` = `JSON.stringify(Game.G)` actualizat; `source` rămâne cel de la migrare (dovada originii).
- Mărime: plicul are ~200 de octeți peste salvare (fixture-urile reale au 1,4–2,3 kB), deci cele două chei încap fără grijă în limita de ~5 MB a `localStorage`.

## 5. Migrarea pas cu pas și verificarea integrității

La pornire, `SaveManager`:

1. Dacă `veltharis-save` există și e **valid** (JSON corect, `schema: 4`, `data` e șir, `JSON.parse(data)` are `v: 3` și câmpurile din secțiunea 2) → jocul îl folosește. Gata.
2. Dacă `veltharis-save` există dar e invalid → e tratat ca migrare neterminată: se șterge **doar** `veltharis-save` și se continuă cu pasul 3. Problema se înregistrează pentru QA.
3. Dacă `morvan-save-v3` există → **migrare**:
   1. `src = localStorage.getItem('morvan-save-v3')` (doar citire).
   2. Validare: `JSON.parse(src)` reușește, `v === 3`, câmpurile obligatorii există. Dacă nu: migrarea nu se face, nu se scrie nimic, jocul afișează un mesaj și nu suprascrie nicio cheie; problema se înregistrează pentru QA.
   3. `hash = sha256(src)`; se construiește plicul cu `data = src`.
   4. Un singur `setItem('veltharis-save', plic)` (o scriere `localStorage` e atomică: fie apare toată, fie deloc).
   5. **Verificarea copiei:** se citește înapoi `veltharis-save` și se cere: `envelope.data === src` (comparare de șiruri, caracter cu caracter), `sha256(envelope.data) === envelope.source.sha256`, iar `morvan-save-v3` citit din nou e tot identic cu `src`. Dacă oricare eșuează: se șterge `veltharis-save`, jocul continuă pe v3 doar în citire și afișează un mesaj.
4. Altfel → joc nou, scris direct în `veltharis-save` (fără `source`).

**Dacă browserul se închide în timpul migrării:**

| Momentul închiderii | Ce găsește jocul la pornirea următoare | Ce face |
| --- | --- | --- |
| înainte de pasul 4 | doar `morvan-save-v3` | reia migrarea de la început |
| în timpul pasului 4 | doar `morvan-save-v3` (scrierea nu s-a făcut) sau plicul complet | reia migrarea sau folosește plicul, după verificarea de la punctul 1 |
| după pasul 4, înainte de verificare | plicul complet | îl verifică la punctul 1 (inclusiv hash-ul); dacă nu trece, îl șterge și reia migrarea |

În toate cazurile, `morvan-save-v3` nu a fost atinsă, deci progresul nu se poate pierde.

**O filă veche deschisă în paralel:** o versiune veche a jocului poate continua să scrie în `morvan-save-v3` după migrare. Jocul nou nu combină cele două: folosește `veltharis-save`, iar dacă hash-ul curent al `morvan-save-v3` diferă de `source.sha256`, înregistrează asta pentru QA și arată în Setări că există o salvare veche mai nouă, disponibilă prin revenire (secțiunea 6). Nu alege automat și nu suprascrie nimic.

## 6. Restaurarea vechii salvări

- În Setări: butonul **„Revino la salvarea dinaintea migrării”**, cu confirmare în doi pași. E disponibil doar cât timp `morvan-save-v3` există și trece validarea.
- **Avertisment afișat înainte de confirmare:** progresul făcut după migrare se pierde, pentru că se reia salvarea veche exact cum era.
- Pași:
  1. se copiază plicul curent în `veltharis-save-before-rollback` (copie de siguranță; o singură copie, suprascrisă la o nouă revenire);
  2. se șterge `veltharis-save`;
  3. pagina se reîncarcă; la pornire nu există `veltharis-save`, deci se face o migrare nouă din `morvan-save-v3`.
- Rezultat: jucătorul continuă în versiunea VELTHARIS a jocului, cu progresul exact din `morvan-save-v3`. Revenirea înseamnă „înapoi la progresul vechi”, nu „înapoi la versiunea veche a jocului”.
- Dacă revenirea e întreruptă după pasul 1, `veltharis-save` încă există și jocul pornește normal pe el; butonul poate fi apăsat din nou.
- `morvan-save-v3` nu e atinsă de revenire.

## 7. Catalogul de obiecte: texte salvate și afișare

Verificare reproductibilă: `node docs/verification/item-texts-audit.js` (rezultatul din `docs/verification/item-texts-audit.result.json`, identic la două rulări). Scriptul citește `client/data.js` și `client/game.js` fără să le modifice și generează 24.030 de obiecte prin funcțiile reale ale jocului (50 de semințe × 12 trepte × 4 rarități × 10, plus toate cele 30 de piese de set).

### 7.1 Toate categoriile de obiecte și ce text păstrează

| Categorie | Câmpuri text salvate | Sursa textului | Universul posibil | Phoenix/Morvan |
| --- | --- | --- | --- | --- |
| Sabia de început | `name` | constantă în `giveStarter` | 1 nume („Sabie ruginită”) | nu |
| Comun | `name` | `WEAP[*].names`, `ARM[*].names` | 30 de nume | nu |
| Magic | `name` | nume comun + sufix (`SUF`) | 30 × 10 | nu |
| Rar | `name` | `RA` + `RB` | 10 × 10 = 100 | nu (un cuvânt-motiv, vezi 7.4) |
| Legendar | `name`, `powers[].d` | `LEG` | 10 nume, 12 texte de putere | da: „Ecoul lui Morvan” |
| Piesă de set | `name`, `lore` | `SETS[*].pieces`, `SETS[*].lore` | 30 de nume, 6 texte lore | da: 3 nume și lore-ul setului `morvan` |

Rezultatul verificării: **0 obiecte generate în afara acestui univers** și **0 obiecte neidentificate**. Nicio altă parte a salvării nu conține text afișat (magazinul salvează doar contoare de stoc).

### 7.2 Cum identifică catalogul fiecare obiect (fără să citească textul salvat)

| Categorie | Cheie | Unicitate verificată |
| --- | --- | --- |
| Piesă de set | (`set`, `slot`) | 30 de chei, toate unice |
| Legendar | (`slot`, `wtype`, lista `powers[].power`) | 10 chei, toate unice (și doar (`slot`, `wtype`) ar fi unic) |
| Comun, magic, rar | numele salvat se afișează ca atare | universul nu conține Phoenix/Morvan |

În Faza 1, interfața nu mai citește direct `it.name`, `it.lore` sau `powers[].d`: totul trece prin funcțiile unice `itemName(it)`, `itemLore(it)` și `itemPowerText(it, p)`. Un test verifică că `ui.js` și `render.js` nu mai citesc aceste câmpuri direct.

### 7.3 ID necunoscut sau intrare lipsă: rezerva sigură

Se aplică pentru: set necunoscut, piesă lipsă din set, legendar fără potrivire, slot necunoscut, raritate necunoscută, sau un nume salvat comun/magic/rar care ar conține un termen interzis.

- Obiectul **nu se șterge**, inventarul **nu se modifică**, salvarea **nu se rescrie** din cauza asta.
- Nu se caută „cea mai apropiată” potrivire și nu se inventează o asociere.
- Se afișează un nume neutru construit doar din date sigure: tipul slotului și raritatea, de exemplu „Coif · Obiect de set necunoscut”; fără lore, iar puterile se arată doar cu valorile numerice cunoscute.
- Problema se înregistrează o singură dată pe obiect în `Game.catalogIssues` (în memorie: `uid`, categorie, motiv) și în consolă cu prefixul `[catalog]`. Lista se poate citi de QA din consolă și din testele automate. Nu se salvează în `localStorage`.
- Cazurile de mai sus sunt deja acoperite în scriptul de verificare (`fallbackCases`) și devin teste în Faza 1.

**Risc existent, de tratat în Faza 1:** codul de azi presupune că `item.set` există mereu în date (de exemplu `SET[it.set].nt` la evoluție). Un set necunoscut ar opri acțiunea cu o eroare. Faza 1 adaugă protecție doar pentru afișare și pentru aceste căi; regulile de joc rămân aceleași.

### 7.4 Cuvinte-motiv în texte salvate (fără Phoenix/Morvan)

Verificarea găsește cuvântul „Cenușii” în lista `RB` a numelor rare (de exemplu „Mușcătura Cenușii”) și mai multe nume cu cenușă sau jar în seturi și legendare. Cele din seturi și legendare se înlocuiesc oricum prin catalog. Pentru numele rare deja salvate nu există o cheie de catalog: ele rămân afișate cum sunt salvate. Nu sunt referințe Phoenix/Morvan, iar canonul folosește deja „cinder” (Orvaleth the Cinder King). Decizia proprietarului e notată în `docs/PHASE-1.md`, decizia D-1.

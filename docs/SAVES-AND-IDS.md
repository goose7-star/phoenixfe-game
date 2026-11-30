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

Implementare: `client/save.js` (P1.4). **Dezactivat implicit:** jocul folosește calea veche (doar `morvan-save-v3`) până când pagina setează `window.VELTHARIS_SAVE_V4 = true`. Doar testele îl pornesc; activarea pentru jucători cere aprobarea proprietarului.

v4 **nu este un format nou de joc**. Este un „plic” care conține salvarea v3, plus date despre origine și integritate. Se scrie sub cheia nouă `veltharis-save`:

```
{
  "schema": 4,
  "migratedFrom": 3,
  "migratedAt": "2026-12-01T10:00:00.000Z",
  "source": { "key": "morvan-save-v3", "sha256": "<hash al șirului v3 original>", "bytes": 2236 },
  "dataSha256": "<hash al câmpului data>",
  "data": "<șirul salvării>"
}
```

- La migrare, `data` este **șirul v3 original, copiat caracter cu caracter** (nu trece prin `JSON.parse`/`JSON.stringify`), deci copia e octet cu octet.
- `source.sha256` = SHA-256 al șirului v3 original (dovada originii; nu se mai schimbă). `dataSha256` = SHA-256 al câmpului `data`, recalculat la fiecare salvare și **verificat la fiecare citire**.
- SHA-256 se calculează pe octeții UTF-8 ai șirului, cu o implementare sincronă în JavaScript (`VSAVE.sha256`). Codificarea UTF-8 e identică cu `TextEncoder`/`Buffer`: caracterele din afara BMP se codifică pe 4 octeți, iar surogatele izolate devin U+FFFD. Testată cu vectorii oficiali și față de `node:crypto`.
- Un joc nou (fără v3) scrie plicul fără `migratedFrom`/`source`, cu `createdAt`.
- Chei folosite: `veltharis-save` (salvarea), `veltharis-save-before-rollback` (copia dinaintea revenirii), `veltharis-rollback` (marcajul revenirii), `veltharis-save-quarantine` (copia unei salvări VELTHARIS invalide, păstrată înainte de orice suprascriere). Cheia `morvan-save-v3` e doar citită: modulul refuză prin construcție să o scrie sau să o șteargă.

## 5. Pornirea, migrarea și întreruperile

La pornire, `SaveManager.boot()`:

1. Dacă există marcajul `veltharis-rollback` → stare **alegere** (secțiunea 6). Nu se scrie nimic.
2. Dacă `veltharis-save` e valid (JSON, `schema: 4`, `dataSha256` corect, date de joc valide, sursă completă) → stare **activă**. Dacă `morvan-save-v3` s-a schimbat de la migrare (hash diferit de `source.sha256`), se înregistrează pentru QA și se arată în Setări; nu se combină și nu se suprascrie nimic.
3. Altfel, dacă `morvan-save-v3` există și e valid → **migrare**:
   1. citește v3 (doar citire) și îl validează;
   2. dacă există un `veltharis-save` invalid, îl copiază întâi, verificat, în `veltharis-save-quarantine` (nu se șterge niciodată fără copie);
   3. scrie plicul printr-un singur `setItem` (atomic);
   4. îl citește înapoi și cere: plic valid, `data === v3` caracter cu caracter, `sha256(data) === source.sha256`, `morvan-save-v3` neschimbat. Dacă nu trece, jocul rulează din v3 **fără să salveze** și afișează un mesaj.
4. Dacă `morvan-save-v3` există dar e invalid → stare **blocată**; nu se scrie nimic.
5. Altfel → joc nou, scris direct ca v4 (o salvare v4 invalidă existentă e pusă întâi în carantină).

**Salvările obișnuite** (la `commit` și la 10 s) rescriu doar `veltharis-save`. Înainte de fiecare scriere, modulul verifică două lucruri:
- dacă există marcajul de revenire, nu mai scrie;
- dacă salvarea de pe disc nu e cea scrisă ultima dată de această filă (altă filă a salvat), nu mai scrie.

Ca să nu se piardă progres, fila care nu mai poate salva îi spune jucătorului să reîncarce pagina.

**Întreruperi la migrare** (închiderea browserului înainte sau după fiecare scriere): la pornirea următoare, fie plicul lipsește (migrarea se reia), fie e complet și verificat. `morvan-save-v3` nu e atinsă în niciun caz. Dovezi: `client/test/unit/saves-v4.test.js` și `docs/verification/saves-v4-evidence.result.json`.

## 6. Revenirea la salvarea veche (reversibilă) și întoarcerea la VELTHARIS

Cerința proprietarului: revenirea nu are voie să însemne pierderea progresului VELTHARIS, iar întoarcerea trebuie să restaureze exact salvarea v4 de dinainte.

**Revenirea** (Setări → „Revino…”, apoi „Confirm revenirea”; doi pași):

1. Dacă revenirea e deja activă, nu face nimic (cererile repetate nu schimbă nimic și nu înlocuiesc copia).
2. Cere un `morvan-save-v3` valid (altfel nu există la ce reveni) și un `veltharis-save` valid. Jocul salvează întâi starea curentă.
3. Scrie `veltharis-save-before-rollback` = `{kind, schema:1, createdAt, sha256, bytes, envelope: <șirul v4 exact>}`.
4. Îl citește înapoi și cere: format valid, `sha256(envelope)` corect, lungime corectă, `envelope` identic cu `veltharis-save`, iar `veltharis-save` neschimbat între timp. **Abia după această verificare** continuă.
5. Scrie marcajul `veltharis-rollback` = `{at, backupSha256}`. Dacă `veltharis-save` s-a schimbat între timp (o altă filă a salvat), șterge marcajul și anulează: progresul acelei file nu se pierde.
6. `veltharis-save` **nu se șterge**: progresul există de două ori (salvarea și copia). `morvan-save-v3` nu e atinsă și rămâne sursa versiunii vechi.

Versiunea veche a jocului (care citește doar `morvan-save-v3`) încarcă progresul original. Verificat cu codul real din `main`.

**Versiunea nouă, după revenire:** pornește pe ecranul „Alege progresul”, fără să scrie nimic.
- **Restaurează progresul VELTHARIS:** folosește copia verificată, care trebuie să aibă hash-ul din marcaj. Dacă copia e deteriorată, folosește `veltharis-save` păstrat, dacă hash-ul lui corespunde. Scrie exact acel șir în `veltharis-save`, îl verifică prin citire înapoi, apoi șterge marcajul. Rezultatul e identic octet cu octet cu salvarea dinaintea revenirii.
- **Continuă cu progresul din versiunea veche** (cere o a doua apăsare): migrează `morvan-save-v3` curent. Copia VELTHARIS rămâne păstrată și validă.
- Copia **nu se șterge singură**, nici după întoarcere. Se poate șterge doar din Setări, în doi pași, și doar dacă revenirea nu e activă și copia nu e singura salvare VELTHARIS validă.

**Cazuri de eroare.** În toate rămâne cel puțin o copie validă a progresului; verificat prin teste.

| Situație | Ce se întâmplă |
| --- | --- |
| copia nu poate fi scrisă (ex. lipsă de spațiu) | revenirea se oprește; nu se schimbă nimic |
| copia e scrisă incomplet | respinsă la verificare; revenirea se oprește; reîncercarea reușește |
| hash-ul copiei nu corespunde | întoarcerea folosește `veltharis-save` păstrat, dacă hash-ul lui corespunde; dacă nici el nu e valid, refuză și nu inventează nimic (`morvan-save-v3` rămâne valid) |
| browserul se închide în timpul revenirii (oricare scriere) | la repornire fie revenirea nu s-a făcut (salvarea intactă), fie e completă (copie verificată și salvare păstrate) |
| browserul se închide în timpul întoarcerii (oricare scriere) | marcajul rămâne până la sfârșit, deci întoarcerea se reia; rezultatul e exact |
| file paralele: o filă nouă | după revenire nu mai poate salva; o scriere între copie și marcaj anulează revenirea |
| file paralele: o filă veche (v3) | modificările ei rămân în `morvan-save-v3`; copia nu e afectată |
| revenire repetată | nu schimbă nimic și nu înlocuiește copia |

**Cerință de găzduire.** `localStorage` e separat pe fiecare origine (domeniu și protocol). Versiunea veche și cea nouă trebuie servite de pe aceeași origine (de exemplu `phoenixfe.ro/` și `phoenixfe.ro/v3/`), altfel nu văd aceleași salvări.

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

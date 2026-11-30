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

v4 **nu este un format nou de joc**. E un „plic” care conține salvarea v3, plus date despre origine și integritate. Cheia lui e `veltharis-save`:

```
{ "schema": 4, "migratedFrom": 3, "migratedAt": "<ISO>",
  "source": { "key": "morvan-save-v3", "sha256": "<hash v3 original>", "bytes": 2236 },
  "dataSha256": "<hash al câmpului data>", "data": "<șirul salvării>" }
```

- La conversie, `data` este **șirul v3 original, copiat caracter cu caracter** (octet cu octet).
- `source.sha256` dovedește originea. `dataSha256` se recalculează la fiecare salvare și **se verifică la fiecare citire**.
- SHA-256 se calculează pe octeții UTF-8 ai șirului, cu o implementare sincronă (`VSAVE.sha256`). Codificarea e identică cu `TextEncoder`/`Buffer`: caracterele din afara BMP pe 4 octeți, surogatele izolate devin U+FFFD. E testată cu vectorii oficiali și față de `node:crypto`.
- Un joc nou (fără v3) are `createdAt` în loc de `migratedFrom`/`source`.

Chei folosite:

| Cheie | Rol |
| --- | --- |
| `morvan-save-v3` | Salvarea versiunii vechi. Modulul **doar o citește**; refuză prin construcție să o scrie sau să o șteargă. |
| `veltharis-save` | Salvarea VELTHARIS curentă. |
| `veltharis-snap:<id>` | O **copie**. O cheie pentru fiecare copie; o copie existentă nu se rescrie niciodată. |
| `veltharis-rollback` | Marcajul revenirii: `{at, snapshotId, sha256}`. |

## 5. Copiile (istoricul versiunilor)

Fiecare copie este `{kind:'veltharis-snapshot', schema:1, id, createdAt, reason, source, sha256, bytes, payload}`:

- `id`: unic, inclus în numele cheii (data, un contor și începutul hash-ului). Dacă cheia există deja, se alege alt id.
- `payload`: șirul exact copiat. `source` poate fi `v4` (plic VELTHARIS), `v3` (salvare veche) sau `raw` (salvare care nu a trecut verificarea, păstrată în carantină).
- `reason`: `before-rollback`, `before-restore`, `before-use-v3`, `before-new-game`, `before-migrate`, `quarantine`.
- **Validare completă:**
  - format corect;
  - `id` egal cu cheia;
  - SHA-256 și lungimea în octeți ale `payload` corecte;
  - conținut valid pentru sursa lui. Copiile `raw` sunt doar păstrate, nu se pot restaura.
- **Regula de bază:** înainte de orice suprascriere a `veltharis-save`, conținutul curent trebuie să existe deja într-o copie verificată. Suprascrierile vizate sunt: restaurarea, continuarea cu progresul vechi, jocul nou și conversia peste o salvare invalidă.
  - Copia se refolosește **doar** dacă șirul e identic caracter cu caracter (și hash-ul e același). Două salvări nu sunt considerate identice doar pentru că provin din aceeași versiune.
  - Altfel se creează o copie nouă, care se citește înapoi și se validează.
  - Dacă nu poate fi scrisă sau verificată, operația se oprește și nimic nu se suprascrie.
- Copiile **nu se șterg singure**. Jucătorul le poate șterge din Setări, una câte una, în doi pași. Copia la care trimite revenirea activă nu se poate șterge.

## 6. Pornirea, conversia, revenirea și restaurarea

**Pornirea** (`boot()`):
1. Dacă există marcajul de revenire → ecranul **„Alege progresul”**. Nu se scrie nimic.
2. Dacă `veltharis-save` e valid → stare **activă**. Dacă `morvan-save-v3` s-a schimbat după conversie, se arată în Setări; nimic nu se combină.
3. Dacă există un `morvan-save-v3` valid → **conversie**:
   1. o salvare VELTHARIS invalidă existentă se copiază întâi în carantină;
   2. se scrie plicul;
   3. se verifică prin citire înapoi: `data === v3`, hash-urile corecte, `morvan-save-v3` neschimbat.

   Dacă verificarea nu trece, jocul rulează din v3 **fără să salveze**.
4. Dacă `morvan-save-v3` există dar e invalid → stare **blocată**; nu se scrie nimic.
5. Altfel → joc nou ca v4. O salvare invalidă existentă e copiată întâi; dacă există copii VELTHARIS restaurabile, jucătorul alege.

**Salvarea obișnuită** rescrie doar `veltharis-save`. Fila nu mai scrie în trei situații, ca să nu se piardă progres; în toate îi cere jucătorului să reîncarce pagina:
- există marcajul de revenire;
- salvarea de pe disc nu e cea scrisă ultima dată de această filă (altă filă a salvat);
- fila a pornit fără salvare și între timp a apărut o salvare v3.

**Revenirea** (Setări, doi pași):
1. Cere un `morvan-save-v3` valid și o salvare VELTHARIS validă; jocul salvează întâi starea curentă.
2. Creează (sau refolosește, dacă e identică) o copie verificată a salvării VELTHARIS și verifică că salvarea nu s-a schimbat între timp.
3. Scrie marcajul `{snapshotId, sha256}` și verifică din nou. O scriere concurentă anulează revenirea.

`veltharis-save` nu se șterge. Versiunea veche încarcă `morvan-save-v3`, adică progresul original; verificat cu codul real de pe `main`. Cererile repetate nu schimbă nimic. O revenire ulterioară creează **o copie nouă**; copiile anterioare rămân neschimbate.

**Restaurarea unei copii** (de pe ecranul de alegere sau din Setări, doi pași):
1. Validează copia aleasă. Dacă e copia revenirii și e deteriorată, se folosește `veltharis-save` păstrat, doar dacă are exact hash-ul din marcaj.
2. Copiază întâi, verificat, salvarea VELTHARIS curentă, dacă diferă de țintă.
3. Copiază întâi, verificat, și progresul din versiunea veche (`morvan-save-v3`).
4. Scrie ținta și o verifică prin citire înapoi. O copie v4 se scrie exact; o copie v3 se scrie ca plic cu șirul exact.
5. Șterge marcajul.

Fila care a restaurat nu mai scrie până la reîncărcare, ca jocul vechi din memoria ei să nu suprascrie rezultatul.

**Continuarea cu progresul vechi** (doi pași): copiază întâi salvarea VELTHARIS curentă, apoi convertește `morvan-save-v3` curent. Toate copiile rămân. Copia VELTHARIS se poate restaura oricând, din Setări sau de pe ecranul de alegere.

**Întreruperi.** Închiderea browserului înainte sau după oricare scriere, în fiecare operație, lasă progresul în cel puțin o copie validă. Reluarea operației ajunge exact la rezultat. Dovezi: `client/test/unit/saves-v4.test.js` și `docs/verification/saves-v4-evidence.result.json`.

**B-5 (calea veche, cu salvările v4 dezactivate).**
- Fila ține minte șirul `morvan-save-v3` citit la pornire sau scris ultima dată.
- Dacă între timp altă filă sau altă versiune a scris altceva, fila nu mai scrie peste el, iar „Joc nou” e refuzat. Jucătorul e anunțat și i se cere să reîncarce pagina.
- Formatul, cheia și conținutul salvării rămân aceleași. Pe o singură filă, comportamentul e identic cu cel de pe `main`; verificat pe cele 4 fixture-uri.

**Concurența între file (o singură filă scrie).**

*Problema.* Verificarea „salvarea de pe disc e cea citită sau scrisă ultima dată”, urmată de `setItem`, **nu e atomică între file**. Fiecare filă are propria copie în memorie a `localStorage`, iar scrierile celorlalte file ajung în ea asincron. Standardul HTML nu mai garantează un „storage mutex”. Două file pot trece verificarea în același timp și se pot suprascrie una pe alta. Problema e reprodusă determinist în `client/test/unit/concurrency.test.js`, atât pe calea veche, cât și pe v4.

*Soluția.* La pornire, fiecare filă cere lacătul exclusiv `veltharis-save-writer` prin Web Locks (`navigator.locks.request(..., {ifAvailable: true})`), înainte de `Game.init`:
- Fila care îl obține îl ține cât e deschisă și **e singura care scrie** (`morvan-save-v3` pe calea veche sau cheile v4).
- Celelalte file pornesc **fără drept de scriere**: nu scriu la pornire (nici conversie, nici carantină), nici la salvare, nici prin acțiunile din Setări, iar „Joc nou” e refuzat. Jucătorul e anunțat să închidă cealaltă filă și să reîncarce.
- Browserul eliberează lacătul la închiderea sau prăbușirea filei, deci salvarea nu rămâne blocată.
- O filă care nu a primit lacătul rămâne fără scriere până la reîncărcare, pentru că jocul ei din memorie poate fi mai vechi decât discul. După reîncărcare, pornește de la ultimul progres salvat.
- Dacă lacătul e ocupat, fila mai încearcă ~1,2 s, pentru cazul în care pagina veche îl eliberează cu întârziere la reîncărcare.

*Compatibilitate.* Web Locks e disponibil în Chrome/Edge 69+, Firefox 96+ și Safari 15.4+, **doar în context sigur** (HTTPS sau localhost).

*Modul strict (fail-closed), decizia proprietarului, revizia 4.* Fără un lacăt de scriere sigur (Web Locks absent, eroare la cerere, promisiune respinsă sau niciun răspuns în 2 s), fila **nu scrie nimic**:
- nici `morvan-save-v3`, nici `veltharis-save`;
- nu creează, nu modifică și nu șterge copii;
- nu face conversia v3 → v4;
- nu permite joc nou, coborâre, revenire sau restaurare.

Interfața **nu pornește sesiunea**. Pe ecranul de titlu apare doar mesajul: salvarea protejată nu e disponibilă; folosește un browser compatibil și adresa HTTPS. `Game.init()` apelat fără rezultatul lacătului e tot modul strict; doar `main.js` transmite rezultatul. Verificările B-5/v4 rămân a doua linie de apărare a filei care scrie, de exemplu față de o versiune veche fără lacăt.

*Pentru activare:* jocul trebuie servit pe HTTPS. Versiunea „veche” servită pentru revenire trebuie să fie construită din aceeași ramură, cu salvările v4 oprite, ca să folosească același lacăt; versiunea de pe `main` nu îl cunoaște.

**Cerință de găzduire.** `localStorage` e separat pe fiecare origine. Versiunea veche și cea nouă trebuie servite de pe aceeași origine (de exemplu `phoenixfe.ro/` și `phoenixfe.ro/v3/`).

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

# Faza 1 – Fundația VELTHARIS (plan)

Statut: **PLAN, neînceput.** Cere aprobarea proprietarului. Regula de bază: `docs/IDENTITY.md`.

**Ce face Faza 1:** schimbă identitatea jucabilă (nume, texte, simboluri, efectele legate de Phoenix) și migrează salvările.
**Ce NU face:** nu schimbă nicio mecanică, număr, drop, echilibru, abilitate sau comportament; nu adaugă clase, facțiuni, regiuni sau tab-uri noi; nu integrează echipamentul 3D; nu schimbă numele repository-ului sau domeniul.

## 1. Documente de actualizat

| Document | Contradicție cu decizia | Acțiune |
| --- | --- | --- |
| `CLAUDE.md` | Descrie tema Phoenix ca actuală | Actualizat acum: regula de identitate + stare de tranziție |
| `docs/ROADMAP.md` | Faza 1 menționa „rolul Phoenix în noul univers” | Actualizat acum |
| `docs/ARCHITECTURE.md` | Secțiunile 0b și 0c definesc tema Phoenix și numele Morvan | Marcate acum ca înlocuite; rescrise în Faza 1 |
| `README.md` | „coboară sub muntele Morvan ca să elibereze ultimul Phoenix” | Actualizat acum (descrie prototipul ca stare de tranziție) |
| Documentul de audit (claude.ai) | Propunea păstrarea Phoenix ca fragment al Abisului | Actualizat acum cu decizia |
| `package.json` (`description`) | „Adâncurile lui Morvan” | În Faza 1 (fișier de proiect; numele pachetului `phoenixfe-game` rămâne, e numele repository-ului) |
| `docs/MILESTONE-0.md`, `docs/TESTING.md`, `docs/reviews/M0.7-echipament-3d.md` | Mențiuni istorice | Rămân neschimbate ca arhivă; nu sunt reguli |
| `.claude/agents/*.md`, `docs/AGENTS.md`, `docs/BACKLOG.md` | Fără referințe Phoenix/Morvan | Nimic |
| Noi: `docs/IDENTITY.md`, `docs/LORE.md`, `docs/VISUAL_IDENTITY.md`, acest fișier | – | Create acum |

## 2. Referințe de eliminat sau înlocuit în joc (inventar complet, 2026-11-30)

Numărate cu `git grep -iE "phoenix|fenix|morvan"`. Nu se modifică până la aprobare.

### Vizibile pentru jucător

| Fișier | Referință | Înlocuire propusă |
| --- | --- | --- |
| `client/index.html` | `<title>Adâncurile lui Morvan</title>` | VELTHARIS – Beyond the Abyss |
| `client/ui.js` | `GAME_TITLE = 'Adâncurile lui Morvan'` | VELTHARIS (+ subtitlul BEYOND THE ABYSS) |
| `client/ui.js` | `GAME_TAG = 'Ultima flacără a Phoenixului e în felinarul tău'` | THE WORLD ENDED. SOMETHING REMAINED BELOW. |
| `client/ui.js` | Text titlu: „Coboară sub muntele lui Morvan cu ultima flacără a Phoenixului…” | Text nou despre Unbound și Abis |
| `client/ui.js` | Renaștere: „Ridică-te din cenușă. Phoenixul își recapătă o pană.” | Text Ascension fără cenușă/pene |
| `client/ui.js` | Anunț: „Phoenixul își recapătă o pană” | Anunț Ascension |
| `client/ui.js` | Insigna Renaștere: silueta `phoenix()` + culorile `PHOENIX_C` | Semnul Ascension (heptagon cu segmente) |
| `client/game.js` | Anunț: „Phoenixul și-a recăpătat o pană · setul …” | Anunț Ascension |
| `client/data.js` | Set `morvan`: „Aripile Phoenixului”, lore „Țesute din penele…” | Relic of Varkhen – Dominion |
| `client/data.js` | Piese: Sceptrul Renașterii, Coroana de Jar, Pieptarul Penelor, Inelul Cenușii, Ochiul Phoenixului | Varkhen's Scepter, Crown of Command, Dominion Plate, Seal of Will, Eye of Varkhen |
| `client/data.js` | Legendar „Ecoul lui Morvan” | Echo of the First Silence |
| `client/data.js` | Material `esenta`: „Pană de Phoenix” | Resonant Core |
| `client/data.js` | d12 „Inima lui Morvan”, boss „Morvan, Cel din Adânc” | The Abyssal Throne, boss The Abyss |
| `client/render.js` | Efect Renaștere `startPhoenix`: stâlp de foc, cenușă, aripi de flăcări | Efect Ascension (lumină rece, fisuri) |
| `client/render.js` | Lumina felinarului „phoenix-ember” cu pene | Lumină rece, fisuri |
| Concept | Erou „Purtătorul de Felinar” care poartă flacăra Phoenix | The Unbound, cu fragmentul Abisului în felinar |

### Invizibile (identificatori tehnici și comentarii)

| Referință | Decizie propusă |
| --- | --- |
| Cheia `morvan-save-v3` | Rămâne doar ca sursă a migrării și backup; jocul scrie cheia nouă `veltharis-save` |
| Id-ul intern de set `morvan` | Redenumit `varkhen` în migrarea v3→v4 (mapare documentată, nu inventată) |
| Funcții și constante `startPhoenix`, `PHOENIX_C`, `phoenix()` | Redenumite (Ascension) |
| Comentariile de antet din `data.js`, `game.js`, `render.js`, `ui.js`, `ui.css`, `main.js` | Actualizate |
| Testele (`mock.js`, helpers, e2e, `build.test.js`) | Actualizate odată cu codul; testele de migrare păstrează cheia veche intenționat |

## 3. Tabelul complet de redenumiri (de aprobat înainte de implementare)

Id-urile interne (`d1`–`d12`, `jar`…, `stone`…, puterile) rămân neschimbate, cu excepția setului `morvan` → `varkhen`. Se schimbă doar numele afișate.

| Ce | Azi | VELTHARIS |
| --- | --- | --- |
| Titlu | Adâncurile lui Morvan | VELTHARIS – Beyond the Abyss |
| Erou | Purtătorul de Felinar | The Unbound |
| Sistem | Renaștere | Ascension (trepte: MARKED, AWAKENED, RESONANT, TRANSCENDENT, ABYSSBOUND, UNBOUND) |
| Sistem / tab | Forja | The Crucible |
| Sistem / tab | Adâncuri (temnițe) | Descent (Descent Chambers) |
| Sistem | Seturi | Sovereign Relics |
| Sistem | Materiale | Abyssal Essences |
| Material `stone` | Cremene | Anchor Shard |
| Material `praf` | Pulbere de Felinar | Abyssal Dust |
| Material `cristal` | Lacrimă de Sare | Silence Crystal |
| Material `esenta` | Pană de Phoenix | Resonant Core |
| Material `protect` | Pecete de Ocrotire | Warding Seal |
| Material `luck` | Potcoava Norocului | Thread of Aureth |
| Legendare | Ecoul lui Morvan, Coarda Vântului, Toiagul Cenușii, Despicătorul de Munți, Inima Lipitorii, Strânsoarea Ghețarului, Pecetea Fulgerului, Vârtejul de Oțel, Pașii Umbrei, Coroana Jarului | Echo of the First Silence, Windstring, Cinderstaff, Mountaincleaver, Leechheart, Glacier's Grip, Thunderseal, Steel Maelstrom, Shadowstep Greaves, Crown of Embers |
| Seturi, temnițe, boși, mob-uri | vezi `docs/LORE.md` | vezi `docs/LORE.md` |
| Piesele celorlalte 5 seturi, negustorii, fierturile | nume românești actuale | nume englezești, propuse și aprobate ca pas P1.2 |
| Tab-urile Erou, Rucsac, Târg, Abilități, Setări | rămân în română (interfață) | – |

Tab-uri noi (Factions, Relics, Expeditions) **nu** se adaugă în Faza 1: sistemele nu există.

## 4. Planul de migrare (fără pierderea mecanicilor sau a salvărilor)

| Pas | Ce | Proprietar |
| --- | --- | --- |
| P1.1 | Toate textele vizibile se mută într-un singur fișier, `client/strings.ro.js` (structura plată din `client/`); `ui.js`, `data.js`, `game.js` citesc de acolo. Textele rămân identice în acest pas | ui-ux, game-systems |
| P1.2 | Tabelul de redenumiri finalizat (inclusiv piesele de set, negustorii, fierturile) și aprobat de proprietar | game-director |
| P1.3 | Aplicarea redenumirilor doar în `strings.ro.js`; id-urile nu se schimbă | ui-ux |
| P1.4 | Salvări v4: cheia `veltharis-save`, `{schema:4, migratedFrom:3, data}`; set `morvan` → `varkhen`; cheia `morvan-save-v3` nu se modifică și nu se șterge; rollback din Setări; id necunoscut → colecția `legacy` | engine |
| P1.5 | Identitatea vizuală: wordmark, semnul Ascension, efectul Ascension, lumina felinarului, paleta (după `docs/VISUAL_IDENTITY.md` aprobat) | rendering, ui-ux |
| P1.6 | Identificatorii tehnici și comentariile (`startPhoenix`, `PHOENIX_C`, antetele) | engine, rendering, ui-ux |
| P1.7 | Documentele: `ARCHITECTURE.md` rescris, `README.md`, `package.json` (`description`) | game-director |
| P1.8 | QA independent + revizie de originalitate față de jocul de referință | qa |

Ordinea garantează că mecanicile nu se ating: P1.1 mută texte fără să le schimbe (testul compară textul jocului înainte și după), P1.3 schimbă doar textele, P1.4 schimbă doar metadatele salvării și un id cu mapare fixă.

## 5. Criterii de acceptare pentru Faza 1 (măsurabile, verificate prin rulare)

| # | Criteriu | Cum se verifică |
| --- | --- | --- |
| A1 | 0 apariții ale /phoenix\|fenix\|morvan/i și ale motivelor de pasăre (pană, pene, aripi de foc, cenușă ca renaștere) în textele vizibile | Test automat pe `dist/index.html` și pe toate numele din date; excepții permise: cheia veche în codul și testele de migrare |
| A2 | 0 trimiteri la phoenixfe.ro sau la compania Phoenix în joc | Test automat pe fișierul construit |
| A3 | Mecanici neschimbate | Simularea pe semințele 1–200 dă exact aceleași rezultate (victorie, durată, ucideri, aur, xp) ca baseline-ul M0, salvat ca fixture; toate testele de economie trec neschimbate |
| A4 | Salvări | Toate fixture-urile v3 (inclusiv salvări noi capturate din joc real) migrează în v4; cheia `morvan-save-v3` rămâne identică octet cu octet; reîncărcarea dă aceleași valori; rollback-ul restaurează; 0 obiecte șterse (necunoscutele merg în `legacy`) |
| A5 | Fiecare nume din tabelul aprobat e aplicat | Test care compară numele din joc cu tabelul |
| A6 | Limba | Nume proprii și sisteme în engleză, interfața în română; niciun text vizibil în afara `strings.ro.js` (test) |
| A7 | Identitate vizuală | Capturi înainte/după (titlu, HUD, tab-ul Ascension, efectul Ascension); fără pasăre, pene, aripi de foc sau siluetă Phoenix; revizie de originalitate trecută |
| A8 | Regresie | Teste unitare și E2E verzi, CI verde pe HEAD, raport QA semnat |
| A9 | Documente | Nicio contradicție cu `docs/IDENTITY.md` în afara arhivei istorice (verificare cu `git grep`) |

## 6. Riscuri

- Lumea VELTHARIS (Suverani, Ancore, facțiuni) există doar în documente; în Faza 1 apare în joc numai prin nume și texte, nu prin sisteme noi.
- Unele nume de boss nu se potrivesc cu aspectul hărții până la faza vizuală (vezi `docs/LORE.md`).
- Branch-ul `claude/wip-echipament-3d` conține aripi de foc la setul trezit; rămâne neintegrat și contrazice noua identitate.

# Faza 1 – Fundația VELTHARIS (plan)

Statut: **PLAN, neînceput.** Direcția, numele și simbolul au fost aprobate pe 2026-11-30; implementarea cere aprobarea explicită separată a proprietarului. Regula de bază: `docs/IDENTITY.md`.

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
| Id-ul intern de set `morvan` | Rămâne neschimbat (identificator salvat, invizibil); vezi secțiunea 3.1 |
| Funcții și constante `startPhoenix`, `PHOENIX_C`, `phoenix()` | Redenumite (Ascension) |
| Comentariile de antet din `data.js`, `game.js`, `render.js`, `ui.js`, `ui.css`, `main.js` | Actualizate |
| Testele (`mock.js`, helpers, e2e, `build.test.js`) | Actualizate odată cu codul; testele de migrare păstrează cheia veche intenționat |

## 3. Tabelul complet de redenumiri (de aprobat înainte de implementare)

> **P1.2 (2026-11-30):** tabelul final, ca date, este `client/renames.ro.js`; forma lizibilă, generată automat, este `docs/RENAMES.md` (214 intrări). Când diferă, **`docs/RENAMES.md` este cel valabil**. Tabelul de mai jos rămâne ca istoric al aprobării. Diferența față de el: legendarul `fbRadius` este Kilnhelm (decizia D-2, aprobată).

Regula: se schimbă doar **numele afișate**. Niciun identificator salvat nu se schimbă (vezi secțiunea 3.1). Numele comune (tipuri de arme și armuri, afixe, butoane) rămân în română; numele proprii și sistemele trec în engleză. Numele marcate cu † au fost aprobate de proprietar pe 2026-11-30 în locul propunerilor inițiale semnalate la verificarea de originalitate (`docs/NAMES-ORIGINALITY.md`).

### Titlu, erou, sisteme, tab-uri

| Id / loc | Azi | VELTHARIS |
| --- | --- | --- |
| Titlu (`index.html`, `GAME_TITLE`) | Adâncurile lui Morvan | VELTHARIS – Beyond the Abyss |
| Tagline (`GAME_TAG`) | Ultima flacără a Phoenixului e în felinarul tău | THE WORLD ENDED. SOMETHING REMAINED BELOW. |
| Erou | Purtătorul de Felinar | The Unbound |
| Sistem `R` | Renaștere | Ascension |
| Sistem forjă | Forja | The Crucible |
| Sistem temnițe | Adâncuri / temnițe | Descent / Descent Chambers |
| Sistem seturi | Seturi | Sovereign Relics |
| Sistem materiale | Materiale | Abyssal Essences |
| Tab `dung` | Adâncuri | Descent |
| Tab `forge` | Forja | The Crucible |
| Tab `reborn` | Renaștere | Ascension |
| Tab-urile `hero`, `bag`, `shop`, `skills`, `settings` | Erou, Rucsac, Târg, Abilități, Setări | neschimbate (interfață în română) |

### Sovereign Relics (seturi) și piesele lor

| Set (id) | Azi | VELTHARIS | Piese (slot: azi → nou) |
| --- | --- | --- | --- |
| `jar` | Jarul Pustnicului | Relic of Draevor – Kindled Matter | weapon: Lampa Pustnicului → Draevor's Kindling Rod; helm: Coiful de Cenușă → Helm of Cooling Slag; armor: Zalele Pârjolite → Scorched Mail of Draevor; gloves: Mănușile Scânteii → Sparkwright Gauntlets; amulet: Talismanul de Jar → Ember Core Talisman |
| `ger` | Bastionul Ghețarului | Relic of Ithrael – Frozen Memory | weapon: Lama Ghețarului → Blade of Kept Memory; helm: Coiful de Chiciură → Rimebound Helm; armor: Platoșa Ghețarului → Plate of Remembrance; boots: Cizmele Polare → Stillfrost Greaves; ring: Inelul Iernii → Ring of the Long Winter |
| `furtuna` | Cântecul Vijeliei | Relic of Aureth – Stolen Hours | weapon: Arcul Tunetului → Aureth's Hourbow; gloves: Mănușile Descărcării → Gauntlets of the Quick Second; boots: Pașii Vijeliei → Stridesteal Boots; ring: Inelul Scânteii → Ring of Borrowed Time; amulet: Pandantivul Norilor → Pendant of the Storm Hour |
| `umbra` | Pașii Amurgului | Relic of Maltheron – Last Breath | weapon: Lama Amurgului → Maltheron's Final Edge; helm: Masca fără Chip → Faceless Mourning Mask; gloves: Ghearele Nopții → Talons of the Last Hour; boots: Tălpile Tăcerii → Soles of Quiet Endings; ring: Inelul Ultimei Răsuflări → Ring of the Last Breath |
| `sange` | Răsuflarea Roșie | Relic of Syrelath – Living Wound | weapon: Securea Roșie → Syrelath's Living Axe; helm: Coroana Lacomă → Crown of Hunger; armor: Mantia Purpurie → Mantle of Open Veins; gloves: Strânsoarea Sângerie → Grip of the Blooming Wound; amulet: Pecetea Răsuflării → Heartseed Seal |
| `morvan` | Aripile Phoenixului | Relic of Varkhen – Dominion | weapon: Sceptrul Renașterii → Varkhen's Scepter of Command; helm: Coroana de Jar → Crown of Dominion; armor: Pieptarul Penelor → Dominion Plate; ring: Inelul Cenușii → Seal of Will; amulet: Ochiul Phoenixului → Eye of Varkhen |

Lore-ul fiecărui set se înlocuiește cu identitatea din `docs/LORE.md`; statisticile și bonusurile rămân identice.

### Obiecte legendare

| Putere | Azi | VELTHARIS |
| --- | --- | --- |
| procFireball | Ecoul lui Morvan | Echo of the First Silence |
| multishot | Coarda Vântului | Windstring |
| pierce | Toiagul Cenușii | Cinderstaff |
| cleave360 | Despicătorul de Munți | Mountaincleaver |
| lifesteal | Inima Lipitorii | Leechheart |
| frostCdr, frostDouble | Strânsoarea Ghețarului | Glacier's Grip |
| chainJumps | Pecetea Fulgerului | Thunderseal |
| whirlDmg, whirlRadius | Vârtejul de Oțel | Steel Maelstrom |
| dashInvuln | Pașii Umbrei | Shadowstep Greaves |
| fbRadius | Coroana Jarului | Kilnhelm (decizia D-2, aprobată de proprietar; înlocuiește „Crown of Embers”) |

### Abyssal Essences (materiale) și obiecte de magazin

| Id | Azi | VELTHARIS |
| --- | --- | --- |
| `stone` | Cremene (și „10 Cremeni”) | Anchor Shard („10 Anchor Shards”) |
| `praf` | Pulbere de Felinar | Abyssal Dust |
| `cristal`, `cristalE` | Lacrimă de Sare | Silence Crystal |
| `esenta` | Pană de Phoenix | Resonant Core |
| `protect` | Pecete de Ocrotire | Warding Seal |
| `luck` | Potcoava Norocului | Thread of Aureth |
| `eFurie` | Fiertura Furiei | Draught of Fury |
| `eNoroc` | Fiertura Norocului | Draught of Fortune |
| `eMinte` | Fiertura Minții | Draught of Insight |
| `setBox` | Cufăr de set | Cufăr de relicvă |
| `pot`, `pot10`, `gearMagic`, `gearRare`, `respec` | Poțiune de viață, Pachet de 10 poțiuni, Echipament magic/rar (aleator), Resetare abilități | neschimbate (nume comune) |

### Negustori

| Id | Azi | VELTHARIS (propunere, legată ulterior de facțiuni) |
| --- | --- | --- |
| `negustor` | Zaharia, negustorul de drum | Hesk, the Wayside Trader |
| `fierar` | Meșterul Iorga | Master Thorne of the Crucible |
| `alchimist` | Alchimista Sanda | Isolde the Distiller |

### Descent Chambers și boși

| Id | Azi: cameră / boss — titlu | VELTHARIS: cameră / boss — titlu | Regiune |
| --- | --- | --- | --- |
| d1 | Fântâna Secată / Fântânarul — Cel care a căzut primul | The Dry Cistern / The Cistern Warden† — First to Fall | The Fallen Dominion |
| d2 | Vatra Stinsă / Tăciunea — Torcătoarea de scântei | The Cold Hearth / Saint Isveth — Who Prayed to the Furnace | The Hollow Forges |
| d3 | Ocna de Chiciură / Bătrânul Ocnei — Paznicul sării înghețate | Rimehold Pit / The Frozen Herald — Keeper of the Salt Ice | The Pale Expanse |
| d4 | Hrubele Ocnașilor / Căpitanul Ocnașilor — Lanțul nu l-a ținut | The Convict Galleries / Drazhul, Iron Devourer — No Chain Held Him | The Fallen Dominion |
| d5 | Cuptorul Clopotarilor / Clopotărița Arsă — Bate a foc | Bellwright's Furnace / Eryndra, Keeper of Lost Hours — Tolls the Burning Hour | The Hollow Forges |
| d6 | Lacul de Sub Munte / Cel Fără Răsuflare — Doarme sub gheața neagră | The Undermere / The Furnace Beast — Sleeps Beneath Black Ice | The Pale Expanse |
| d7 | Moara Fără Râu / Morarul de Oase — Macină ce găsește | The Riverless Mill / Varkhen's Remnant — Grinds What It Finds | The Fallen Dominion |
| d8 | Gura Zmeului / Mireasa Zmeului — Nuntă de jar | The Ember Maw / The Nameless Choir — A Wedding of Embers | The Hollow Forges |
| d9 | Orga de Gheață / Organistul Înghețat — Cântă doar o notă | The Frozen Organ / Orvaleth, the Cinder King† — Plays a Single Note | The Pale Expanse |
| d10 | Arhiva Lanternelor / Arhivarul Orb — Ține minte fiecare flacără stinsă | Archive of Spent Lights / The First Anchor-Bearer† — Remembers Every Extinguished Light | The Sundered Depths |
| d11 | Forja Fără Fund / Fierăreasa Fără Somn — Nu lasă nicio vatră rece | The Endless Anvil / The Regent of Spent Fires† — Lets No Hearth Grow Cold | The Sundered Depths |
| d12 | Inima lui Morvan / Morvan — Cel din Adânc | The Abyssal Throne / The Abyss — It Is Alive | The Abyssal Throne |

Numele generice ale tipurilor de boss (folosite doar dacă lipsește numele camerei): Străjerul de Oase → Bone Sentinel; Vrăjitoarea Cenușie → Ashen Weaver; Colosul de Gheață → Frost Colossus.

### Creaturi, afixe de elită, abilități

| Id | Azi | VELTHARIS |
| --- | --- | --- |
| `skeleton` | Ocnaș Uscat | Fallen Husk |
| `bat` | Fâlfâitor | Aberrant Flitter |
| `archer` | Țintaș de Sare | Fallen Saltbow |
| `brute` | Hoitar | Aberrant Gorger |
| `caster` | Descântătoare | Awakened Chanter |
| Afixe de elită | Iute, Ferecat, Fumegând, Însetat | Swift, Ironclad, Smoldering, Thirsting (se lipesc de nume englezești) |
| `whirl` | Lovitură circulară | Whirling Strike |
| `fireball` | Sferă de foc | Fire Orb |
| `frost` | Nova de gheață | Frost Nova |
| `chain` | Lanț de fulger | Chain Lightning |
| `dash` | Salt | Abyss Step |
| `vigor`, `precision` | Vigoare, Precizie | Vigor, Precision |

Tipurile de arme și armuri (Sabie, Topor, Arc, Toiag, Coif, Armură, Mănuși, Cizme, Inel, Amuletă și variantele lor), afixele de statistică și raritățile rămân în română.

### Texte vizibile care se schimbă

| Loc | Azi | VELTHARIS |
| --- | --- | --- |
| Ecran de titlu | „Coboară sub muntele lui Morvan cu ultima flacără a Phoenixului. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul renașterii.” | „Lumea s-a sfârșit. Sub ea, ceva a rămas viu. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul Ascension.” |
| Tab Ascension | „Ridică-te din cenușă. Phoenixul își recapătă o pană.” | „Coboară mai adânc în fragment. Abisul te recunoaște.” |
| Anunț la Ascension (`ui.js`, `game.js`) | „Renașterea N · Phoenixul își recapătă o pană” / „Phoenixul și-a recăpătat o pană · setul …” | „Ascension · TREAPTĂ” / „Ascension · TREAPTĂ · relicvă nouă: …” |
| Etichete „Renașterea N”, „Necesită Renașterea N”, „Ai atins ultima Renaștere”, „Renașterea nu e disponibilă”, „Nu îndeplinești condițiile Renașterii” | Renaștere | Ascension + numele treptei (de exemplu „Necesită Ascension: RESONANT”) |
| „Seturi purtate”, „Set nou deschis”, „Piesele de set…”, „Alege un set deblocat” | set | relicvă / Sovereign Relic |
| „Adânc curățat”, „Adâncul e încă închis”, „Adânc necunoscut” | adânc | Descent Chamber („Descent Chamber curățată” etc.) |
| Ecranul de moarte „Felinarul a pâlpâit” | – | neschimbat (felinarul rămâne, fără Phoenix) |

### Efecte vizuale și simboluri

| Azi | VELTHARIS |
| --- | --- |
| `playReborn`: stâlp de foc, cenușă, aripi de flăcări | Ascension: fisuri de lumină rece în sol, particule întunecate care urcă |
| `playLevelUp`: Phoenix mic | Puls scurt de lumină rece |
| Lumina felinarului: caldă, model de pene | Lumină rece, model de fisuri |
| Insigna Renaștere: silueta `phoenix()` colorată cu `PHOENIX_C` | Semnul Ascension: heptagon cu segmente (după direcția de simbol aleasă) |
| Culoarea setului `morvan` (#ffb347, auriu de foc) | Crimson Varkhen (#8e1c26) |
| Ecranul de titlu | Wordmark VELTHARIS + simbolul ales |

### 3.1 Identificatori interni: regula care rezolvă contradicția

- **Identificatorii persistați (salvați) sunt înghețați în Faza 1**: id-urile de set (inclusiv `morvan`), temnițe, materiale, abilități, puteri, sloturi, câmpurile salvării. Nu se redenumesc. Planul anterior de a schimba `morvan` în `varkhen` este **retras**.
- **Identificatorii care nu se salvează** (nume de funcții și constante precum `startPhoenix`, `PHOENIX_C`, comentarii) pot fi redenumiți: nu ating salvările.
- Excepțiile tehnice permise sunt inventariate în `docs/LEGACY-EXCEPTIONS.md` (E1–E7). Detaliile despre câmpurile salvate, cheia nouă, întreruperi și revenire: `docs/SAVES-AND-IDS.md`.
- Textele vechi salvate în obiecte (`name`, `lore`, `powers[].d`) rămân în salvare, dar pentru seturi și legendare interfața afișează numele din catalogul nou, căutat după identificatori (vezi `docs/SAVES-AND-IDS.md`, secțiunea 3).
- Curățarea id-urilor (de exemplu `morvan` → `varkhen`) poate fi o etapă separată, cu alias: codul citește ambele forme, scrie forma nouă, cu backup și rollback. Nu face parte din Faza 1 și cere aprobare separată.

## 4. Planul de migrare (fără pierderea mecanicilor sau a salvărilor)

| Pas | Ce | Proprietar |
| --- | --- | --- |
| P1.1 | Toate textele vizibile se mută într-un singur fișier, `client/strings.ro.js` (structura plată din `client/`); `ui.js`, `data.js`, `game.js` citesc de acolo. Textele rămân identice în acest pas | ui-ux, game-systems |
| P1.2 | Tabelul de redenumiri finalizat (inclusiv piesele de set, negustorii, fierturile) și aprobat de proprietar | game-director |
| P1.3 | Aplicarea redenumirilor doar în `strings.ro.js`; id-urile nu se schimbă. Numele și lore-ul pieselor de set și ale legendarelor se afișează din catalog după (`set`, `slot`), respectiv (`slot`, `wtype`, `powers[].power`), nu din textul salvat; ID necunoscut → rezerva sigură din `docs/SAVES-AND-IDS.md` secțiunea 7.3 | ui-ux, game-systems |
| P1.4 | Salvări v4 după `docs/SAVES-AND-IDS.md`: cheia `veltharis-save`, plicul `{schema:4, migratedFrom:3, migratedAt, source:{key, sha256, bytes}, data}`, unde `data` este **șirul** v3 copiat octet cu octet; cheia `morvan-save-v3` nu se modifică și nu se șterge; reluare sigură după întrerupere; revenire din Setări | engine |
| P1.5 | Identitatea vizuală: wordmark, semnul Ascension, efectul Ascension, lumina felinarului, paleta (după `docs/VISUAL_IDENTITY.md` aprobat). **Implementarea a fost mutată în P1.3** (decizia proprietarului, 2026-11-30: previzualizarea verificată trebuie să arate deja identitatea VELTHARIS). P1.5 rămâne etapă de **verificare**: toate verificările ei (A7: simbolul la 16 și 32 px, monocrom, emblema Ascension cu NUL'KAR neaprins, Relic of Varkhen fără urme Phoenix, capturi înainte/după, revizie de originalitate) se fac în continuare, fără să refacă munca deja terminată | rendering, ui-ux |
| P1.6 | Identificatorii tehnici și comentariile (`startPhoenix`, `PHOENIX_C`, antetele) | engine, rendering, ui-ux |
| P1.7 | Documentele: `ARCHITECTURE.md` rescris, `README.md`, `package.json` (`description`) | game-director |
| P1.8 | QA independent + revizie de originalitate față de jocul de referință | qa |

Ordinea aprobată de proprietar: P1.1 → P1.2 → P1.4 → P1.3 (cu identitatea vizuală mutată din P1.5) → P1.5 (verificare) → P1.6 → P1.7 → P1.8.

Ordinea garantează că mecanicile nu se ating: P1.1 mută texte fără să le schimbe (testul compară textul jocului înainte și după), P1.3 schimbă doar textele, P1.4 doar împachetează salvarea sub o cheie nouă, fără să schimbe datele.

## 4.1 Garanția pentru salvări

Migrarea v3 → v4 **nu schimbă progresul, inventarul, echipamentul sau economia**, pentru că nu transformă datele: șirul v3 este copiat ca text, octet cu octet, într-un plic sub cheia nouă `veltharis-save`, cu hash SHA-256 în `source.sha256`. Cheia `morvan-save-v3` nu este modificată și nu este ștearsă niciodată. Specificația completă (structura v4, verificarea integrității, reluarea după întrerupere, revenirea) este în `docs/SAVES-AND-IDS.md` secțiunile 4–6; catalogul și rezerva sigură în secțiunea 7.

## 5. Criterii de acceptare pentru Faza 1 (finale; verificate prin rulare)

| # | Criteriu | Cum se verifică |
| --- | --- | --- |
| A1 | **Zero referințe Phoenix și Morvan** în: textele vizibile, interfață, poveste și lore, numele obiectelor și recompenselor, simboluri și efecte vizuale, identitatea grafică a jocului. Nici motive de pasăre (pene, aripi, cenușă ca renaștere, flăcări ca simbol de renaștere) | (1) Test automat pe `dist/index.html`: textul randat al fiecărui ecran și tab, plus toate numele și lore-ul din date, fără /phoenix\|fenix\|morvan/i și fără cuvintele-motiv (excepție: numele rare deja salvate, după decizia D-1); test cu `docs/verification/item-texts-audit.js` (0 obiecte în afara universului, 0 neidentificate); (2) test pe fiecare fixture cu piese vechi: textele salvate vechi nu apar pe ecran; (3) revizie vizuală cu capturi a efectelor, simbolurilor și modelelor. Singurele apariții permise sunt excepțiile E1–E7 din `docs/LEGACY-EXCEPTIONS.md`, care rămân exclusiv în codul tehnic de compatibilitate și în teste |
| A2 | 0 trimiteri la phoenixfe.ro sau la compania Phoenix în joc | Test automat pe fișierul construit |
| A3 | Mecanici neschimbate | `node docs/baseline/generate.js` produce un fișier identic octet cu octet cu `docs/baseline/m0-d1-seeds-1-200.json` (configurația din `docs/baseline/README.md`); toate testele de economie trec neschimbate |
| A4 | Salvări | Pentru fiecare fixture v3 (inclusiv salvări noi capturate din joc real): `data` din v4 e identic ca șir cu v3 (`===`) și `sha256(data) === source.sha256` la migrare; implementarea SHA-256 trece vectorii oficiali; fiecare moment de întrerupere din tabelul din `docs/SAVES-AND-IDS.md` §5 e simulat și se reia corect; o filă veche care scrie în v3 după migrare nu suprascrie nimic; statisticile calculate (`Game.S`, `statsList()`) identice înainte și după; aceeași acțiune de economie cu aceeași sămânță dă același rezultat; o migrare întreruptă (cheie nouă coruptă sau incompletă) se reia fără pierdere; cheia `morvan-save-v3` rămâne identică octet cu octet după migrare, joc și revenire; revenirea restaurează exact salvarea veche; catalogul identifică toate obiectele din fixture-uri, iar ID-urile necunoscute primesc rezerva sigură fără schimbarea inventarului și apar în `Game.catalogIssues` |
| A5 | Fiecare nume din tabelul aprobat e aplicat | Test care compară numele din joc cu tabelul din secțiunea 3 |
| A6 | Limba | Nume proprii și sisteme în engleză, interfața în română; niciun text vizibil în afara `strings.ro.js` (test) |
| A7 | Identitate vizuală | Simbolul A conform `docs/identity/SYMBOL-SPEC.md`, inclusiv verificarea la 16 și 32 px, monocrom și emblema Ascension cu latura NUL'KAR mereu neaprinsă; Relic of Varkhen fără nicio urmă din setul Phoenix (conform `docs/LORE.md`); capturi înainte/după (titlu, HUD, tab-ul Ascension, efectul Ascension, relicva Varkhen); revizie de originalitate trecută |
| A8 | Regresie | Teste unitare și E2E verzi, CI verde pe HEAD, raport QA semnat |
| A9 | Documente | Nicio contradicție cu `docs/IDENTITY.md` în afara documentelor listate la E6 (verificare cu `git grep`) |

## 5.1 Decizii deschise pentru proprietar

| # | Întrebare | Recomandare |
| --- | --- | --- |
| D-1 | Cuvântul „Cenușii” din lista de nume rare (`RB`) nu e Phoenix/Morvan, dar e un motiv de cenușă. Numele rare deja salvate nu au cheie de catalog | Păstrat. Canonul folosește deja „cinder”, iar numele salvate nu pot fi schimbate fără a inventa o asociere. Dacă proprietarul îl vrea scos, se înlocuiește doar pentru obiectele noi, iar cele salvate rămân excepție inventariată (E3) |

## 6. Riscuri

- Lumea VELTHARIS (Suverani, Ancore, facțiuni) există doar în documente; în Faza 1 apare în joc numai prin nume și texte, nu prin sisteme noi.
- Unele nume de boss nu se potrivesc cu aspectul hărții până la faza vizuală (vezi `docs/LORE.md`).
- Branch-ul `claude/wip-echipament-3d` conține aripi de foc la setul trezit; rămâne neintegrat și contrazice noua identitate.

# Adâncurile lui Morvan — v3 build contract

Team (all forks of the lead, sharing the conversation context incl. the game-design spec from agent "ac4c…" and the UI spec from agent "a24f…"):
- ENGINE  → writes `v3/data.js` + `v3/game.js`
- RENDER  → writes `v3/render.js`
- UI      → writes `v3/index.html` + `v3/ui.css` + `v3/ui.js`
- LEAD    → writes `v3/main.js` (boot + loop), integrates, tests, publishes.

Work ONLY in your own files. Plain browser globals (no modules, no build). Script order in index.html:
`three r128 (cdnjs) → data.js → game.js → render.js → ui.js → main.js`.
Old reference code: `scratchpad/arpg.html` (v2: map gen, combat, AI, bosses, 3D), `scratchpad/auto.js` (autopilot), `scratchpad/hero.js` (toon helpers). Reuse freely.
Local test copy of Three: `scratchpad/lib/package/build/three.min.js` (CDN is blocked in the sandbox; in Playwright route `/cdnjs.*three/` to it).

## 0. ORIGINALITY RULES (owner: "should feel like that genre, but must not look copied")
The reference game (screenshots) uses: hooded robed mage with glowing yellow eyes + purple crystal staff, gold rune circles under characters, 2D painted top-down art, brown/black + gold Cinzel small-caps + red "Joacă gratis" CTA, names: Ruins/The Ruins, Eternis, Azrath, Azael, Lumiel, Valkiria, Arhidemon, Pragul, Ținuturile, Arsenalul, Strigoi, Mâna Îngropatului, Corb de Ciumă, Cadavrul Umflat, Arcaș Osos, Necromantul Criptei, Cimitirul Ruinat, Catacombele, Cripta Semnăturilor de Sânge, Notarul, Blesteme/pacte, factions Vampir/Vârcolac, Divin items, Bogdan Fierfoc, Moș Pavel, Fier Cenușiu, Argint Lunar, Esență de Dragon, Fierarul Toma, Negustorul Vasile/Severin, Mara Rarurilor, Steagul Hoardei, Coroana King, Reborn.
DO NOT use any of those names/terms or that hero look. Our identity:
- Hero "Purtătorul de Felinar" (the Lantern-bearer): short chunky knight, round iron helmet with a visor slit glowing ember-orange, teal cape, a lantern on the belt that lights the ground. NO hood-robe-staff silhouette, NO rune circle under the hero (use a warm lantern light-pool decal instead).
- Visual: wrought iron plates with chamfered corners (UI spec), cool blue-black iron + ember orange accent + amethyst for magic/MP; fonts Grenze Gotisch / Grenze / Alegreya Sans (NOT Cinzel). Primary button = ember/iron (not a red rounded CTA).
- Term "Renaștere" (never "Reborn"). Main tabs: Adâncuri (dungeons), Erou, Rucsac, Forja, Târg (shops), Abilități, Renaștere, Setări.
- Renames vs design spec: vendors → "Zaharia, negustorul de drum", "Meșterul Iorga" (forge), "Alchimista Sanda". Enemy 'brute' displayed as "Hoitar". Dungeon 'Catacombele Sângerii' → "Hrubele Sângerii". Set 'sange' name → "Răsuflarea Roșie" (keep mechanics). Everything else from the design spec stays.

**Which UI spec wins:** the UI designer's FIRST handback (v1: "Fier forjat și lumânare", iron plates, ember, Grenze fonts, full CSS) is the base. Its later "v2 mood patch" is REJECTED where it conflicts with the rules above (no Cinzel, no hooded hero, no gold rune circle under the hero, no crimson CTA). From v2 you MAY take only: the ambient amethyst glow + drifting motes on menu/title/reward screens, `.btn-stone`, `.rune-mark`-style circular section icons (with our own glyphs), and the warmer-black tint. Keep ember as the primary accent; gold only for currency/legendary.

> **ÎNLOCUIT (2026-11-30):** secțiunile 0b și 0c descriu identitatea prototipului (Morvan, Phoenix). Regula în vigoare este `docs/IDENTITY.md`; numele noi sunt propuse în `docs/LORE.md` și `docs/PHASE-1.md`. Textul de mai jos rămâne doar ca descriere a prototipului actual, până la rescrierea din Faza 1.

## 0b. CANONICAL NAMES (owner: "everything original") — these OVERRIDE every name in the design spec
World: the Lantern-bearer descends under the mountain of Morvan: salt mines (theme 0), dead forges (theme 1), frozen caves (theme 2).
Dungeons (id: name — boss kind → boss name, title):
- d1 Fântâna Secată — bone → Fântânarul, „Cel care a căzut primul”
- d2 Vatra Stinsă — witch → Tăciunea, „Torcătoarea de scântei”
- d3 Ocna de Chiciură — ice → Bătrânul Ocnei, „Paznicul sării înghețate”
- d4 Hrubele Ocnașilor — bone → Căpitanul Ocnașilor, „Lanțul nu l-a ținut”
- d5 Cuptorul Clopotarilor — witch → Clopotărița Arsă, „Bate a foc”
- d6 Lacul de Sub Munte — ice → Cel Fără Răsuflare, „Doarme sub gheața neagră”
- d7 Moara Fără Râu — bone → Morarul de Oase, „Macină ce găsește”
- d8 Gura Zmeului — witch → Mireasa Zmeului, „Nuntă de jar”
- d9 Orga de Gheață — ice → Organistul Înghețat, „Cântă doar o notă”
- d10 Arhiva Lanternelor — bone → Arhivarul Orb, „Ține minte fiecare flacără stinsă”
- d11 Forja Fără Fund — witch → Fierăreasa Fără Somn, „Nu lasă nicio vatră rece”
- d12 Inima lui Morvan — ice → Morvan, „Cel din Adânc”
(theme per dungeon as in the spec; DUNGEONS entries get `boss` (kind), `bossN`, `bossT`)
Enemies (internal type → display): skeleton → „Ocnaș Uscat”, bat → „Fâlfâitor”, archer → „Țintaș de Sare”, brute → „Hoitar”, caster → „Descântătoare”. Elite affixes: Iute (fast), Ferecat (armored), Fumegând (explodes), Însetat (lifesteal).
Sets (id → name): jar → „Jarul Pustnicului”, ger → „Bastionul Ghețarului”, furtuna → „Cântecul Vijeliei”, umbra → „Pașii Amurgului”, sange → „Răsuflarea Roșie”, morvan → „Coroana lui Morvan”. Piece names from the spec stay, except: none may contain Vampir/Vârcolac/Strigoi/Divin.
Legendaries: echo „Ecoul lui Morvan”, multishot „Coarda Vântului”, pierce „Toiagul Cenușii”, cleave „Despicătorul de Munți”, vamp „Inima Lipitorii”, frostbite „Strânsoarea Ghețarului”, storm „Pecetea Fulgerului”, whirl „Vârtejul de Oțel”, phase „Pașii Umbrei”, inferno „Coroana Jarului”.
Materials (key → name): stone „Cremene” (upgrade), praf „Pulbere de Felinar” (stars), cristal „Lacrimă de Sare” (stars, boss), esenta „Tăciune Veșnic” (from Renaștere), protect „Pecete de Ocrotire”, luck „Potcoava Norocului”.
Vendors: „Zaharia, negustorul de drum”, „Meșterul Iorga”, „Alchimista Sanda”. Elixirs: „Fiertura Furiei”, „Fiertura Norocului”, „Fiertura Minții”.

## 0c. PHOENIX THEME (owner, latest) — overrides 0b where they conflict
Lore: under Mount Morvan lies the last Phoenix, extinguished and chained by Morvan „Cel din Adânc”. The Lantern-bearer carries the Phoenix's last ember in the lantern (the lantern light-pool = phoenix flame; warm ember-orange/gold). Each Renaștere = rising from ashes; the Phoenix regains a feather. Goal: free the Phoenix at „Inima lui Morvan”.
- Material `esenta` display name → „Pană de Phoenix” (replaces Tăciune Veșnic).
- Set `morvan` display name → „Aripile Phoenixului” (lore: woven from freed feathers); pieces may be renamed accordingly (e.g. „Coroana de Jar”, „Pieptarul Penelor”, „Sceptrul Renașterii”, „Inelul Cenușii”, „Ochiul Phoenixului”).
- RENDER: Renaștere / level-up fx = pillar of fire + ash particles + brief flame wings on the hero; lantern flame flickers warm. Optional subtle fire-feather motif in the light pool.
- UI: Renaștere badge = small original phoenix silhouette (inline SVG), colour by tier R1 ember #ff6a2b, R2 gold #e9bf5f, R3 white #f4f1ea, R4 blue #6fc8ff, R5 violet #b98cff. Title screen keeps game title in a single place (const GAME_TITLE in ui.js, currently "Adâncurile lui Morvan") — owner is choosing a final name; tagline may mention the Phoenix.

## 1. Units & world
- Pixel world units, tile `T=32`. Map `MW=MH=56` tiles, `map: Uint8Array` (0 floor, 1 wall), rooms+corridors (reuse v2 genMap).
- Every runtime object that the renderer draws has a unique numeric `id` (`Game.nid()`); objects are simply removed from arrays when gone. Renderer reconciles meshes by id each frame (removed enemy id ⇒ play death animation with its last mesh).

## 2. data.js  (ENGINE)  → `window.DATA = {...}`
Keys (field names as in the design spec): `SLOTS` ['weapon','helm','armor','gloves','boots','ring','amulet'], `SLOTNAME`, `WEAP` {sword,axe,bow,staff: {tn, names[3], aps, range, arc, dmgF}}, `ARM`, `AFFIX`, `STAT_LBL` (key→'+{v}% …'), `RAR` {common,magic,rare,set,legendary,reborn?: {n, c}}, `LEG` [{slot,wtype?,n,powers:[{power,value,thr?,d}]}], `SETS` (design spec array, renamed), `DUNGEONS` (spec, renamed), `MAX_LEVEL`, `REBORN_BONUS`, `UPG` {BONUS,SUCC,STONE}, `STAR` {MUL,COST}, `MATS` {stone,praf,cristal,esenta,protect,luck: {n, c}}, `SHOPS` {negustor,fierar,alchimist: {n, items:[{id,n,cur:'gold'|'esenta',price:T=>n, stock?, d?}]}}, `SK` {whirl,fireball,frost,chain,dash,vigor,precision: {n, key, mp, cd, passive?, desc:r=>string}}, `EN` {skeleton,bat,archer,brute,caster: {n, hpM, dmgM, sp, r, ai, range?, cd, ps?, homing?}}, `BOSSES` {bone,witch,ice: {n, title, sp, r}}, `AUTO_DEFAULT`, `ELIXIRS`.

## 3. game.js  (ENGINE) → `window.Game`
State:
- `Game.state`: 'title' | 'play' | 'reward' | 'dead'
- `Game.G` (persistent save): `{v:3, level, xp, R, gold, mats:{stone,praf,cristal,esenta,protect,luck}, potions, ranks:{…}, equip:{slot:item|null}, bag:[item] (max 40), auto:{…AUTO_DEFAULT, on:true}, speed:1|2, bossKills:{dId:n}, cur:dId, elix:{furie,noroc,minte}, shop:{stock…}, pity:n, stats:{kills, runs}}`
- `Game.P` runtime hero: `{id,x,y,r,hp,mp,face,walk,atkT,inv,hurtT,whirlT,swing:{t,dur,a,arc,range}|null,dead,cds:{…}}`
- `Game.S` computed stats (incl. `maxHp,maxMp,wtype,atkSpd,armor,crit,critDmg,…, pw:{power:value}`)
- `Game.world` = `{map, MW, MH, T, theme (0..2), rooms, floorTiles}` (replaced on each run)
- arrays: `Game.enemies, projs, hazards, drops, fx, parts, texts`
  - enemy: `{id,type,boss,kind?,elite,affix?,n,x,y,r,hp,maxHp,wind,flash,frozen,slow,vuln,ph,ph2?,charge?:{dx,dy,wind}, spawnT}`
  - proj `{id,x,y,a,k:'arrow'|'arrowE'|'bolt'|'fire'|'orb'|'orbW'|'shard', o:'p'|'e'}`
  - drop `{id,x,y,kind:'gold'|'potion'|'item'|'mat', item?, mat?, b}` (drops fly to the hero automatically)
  - hazard `{id,x,y,r,t,delay,c}`; fx `{id,type:'ring'|'bolt'|'spawn'|'levelup', x,y,r0,r1,t,dur,c,w,pts?}`; part `{x,y,vx,vy,t,life,c,s}` (no id needed); text `{x,y,t,c,a,life,big}`
- `Game.run` = `{d (dungeon obj), kills, quota, bossSpawned, boss (enemy|null), t, gold, xp, loot:[item], mats:{}}`
Methods:
- lifecycle: `init()` (load save or fresh), `hasSave()`, `newGame()`, `save()`, `startRun(dId)`, `update(dt)` (applies `G.speed`; does nothing unless state==='play'), `retry()`, `nid()`
- input: `Game.input = {move:{x,y}, aim:{x,y}|null (world px), attack:false}`; manual input only used when `G.auto.on` is false (manual move keys override autopilot movement even when on).
- actions (all return `{ok:boolean, msg:string}` and fire 'toast' as needed): `cast(id)` (also 'potion'), `equip(uid)`, `unequip(slot)`, `sell(uid)`, `salvage(uid)`, `sellJunk()`, `upgrade(uid,{luck,protect})` → also `{ok, success, from, to}`, `evolve(uid)`, `reforge(uid)`, `buy(shopId,itemId,opts)`, `refreshShop()`, `reborn()`, `skillUp(id)`, `respec()`, `setAuto(key,value)`, `setSkillAuto(id,bool)`, `setSpeed(n)`
- queries: `findItem(uid)` → {it, where:'bag'|slot}, `itemEff(it)`, `itemLines(it, cmpIt?)` → `[{text, cls?:'up'|'down'|'power'|'set'}]`, `setInfo(setId)` → `{set, count, minStar, awakened, tiers:[{n, text, on}]}`, `statsList()` → `[[label, value]]`, `dungeonState(d)` → `{unlocked, reason, cleared}`, `rebornInfo()` → `{R, next, ok, reqs:[{text, ok}], rewards:[text], set}`, `upgradeInfo(uid)` → `{can, from, to, chance, stones, gold, protectNeeded}`, `evolveInfo(uid)` → `{can, from, to, cost:{…}}`, `shopT()`, `skillPoints()`, `rankCap()`, `xpNeed()`, `maxLevel()`
- events: `Game.on(name, fn)`; names: `'toast'(text,color)`, `'announce'(text,sub?)`, `'mapBuilt'(world)`, `'levelup'(level)`, `'bossSpawn'(enemy)`, `'bossDead'(enemy)`, `'runEnd'(summary)` where summary `{win, d, gold, xp, loot:[item], mats:{k:n}}`, `'death'()`, `'pickup'(drop)`, `'stateChange'(state)`.
- Systems per design spec: kill quota → boss spawns near hero (fx 'spawn'), auto-battle (autopilot from auto.js with AUTO settings & target priority, dodge hazards), packs spawn 7–16 tiles away (max 12 alive, 6% elite), drops magnet to hero, auto-sell filter, levels/XP formula, Renaștere, sets+awaken, ★ evolution, +0..15 upgrade w/ pity/protect/luck, shops & stock, elixirs, materials, death = keep loot, lose 50% run gold, auto-repeat/auto-next handled by UI via `startRun`.
- Balance: tune so dungeon 1 at level 1 with starter sword is winnable and a run lasts ~2–3 min at 1x.

## 4. render.js  (RENDER) → `window.Render`
- `init(glCanvas, overlayCanvas)`, `resize(w, h, dpr)`, `buildMap(world)`, `frame(dt, Game)` (3D + overlay: enemy hp bars, elite names, floating texts, item labels, joystick ring from `Render.joy={ox,oy,dx,dy}|null`), `screenToWorld(sx,sy)` → `{x,y}` px, `setTitleMode(bool)` (slow orbit camera around idle hero), `zoom(delta)`.
- Stylized toon look (MeshToonMaterial + inverted-hull outlines) for hero, enemies and bosses; world uses theme moods from the UI spec table (crypt / ember / frozen; FogExp2 kept subtle so the hero is never fogged); boss-arena tint when a boss is alive; lantern light-pool under hero; spawn effect for packs; death anim; per-weapon hero weapon (sword/axe/bow/staff) + swing arc; whirl; telegraphs; projectiles; particles; torches & theme decor.
- Must handle a world being rebuilt mid-session (dispose old meshes). 60 fps target on a phone: cap shadow map 1024 on small screens, reuse geometries.

## 5. UI  (UI) → index.html, ui.css, ui.js → `window.UI`
- index.html: `<title>Adâncurile lui Morvan</title>`, fonts link, canvases `#gl` and `#ov` (full-screen, ov above gl), HUD + sheet + overlays markup (or built in JS), scripts in the order above. No `<html>/<head>/<body>` tags (artifact wraps it), but keep it working when opened locally.
- ui.css: from the UI spec, adapted to the originality rules.
- ui.js: `UI.init()`, `UI.frame(dt)` (cheap HUD refresh, cached writes). Builds: title screen (Continuă / Joc nou with 2-step confirm), HUD (crest level + Renaștere badge, HP/MP, XP, wallet chips gold/piatră/praf, quota bar → boss bar on 'bossSpawn', skills row w/ cooldown conic + auto ring, AUTO toggle, speed 1x/2x, menu button), sheet with 8 tabs (Adâncuri, Erou, Rucsac, Forja, Târg, Abilități, Renaștere, Setări) exactly using Game queries/actions, item card w/ compare + actions, reward screen on 'runEnd' (auto-repeat countdown 4s when `G.auto.repeat`, auto-next when `G.auto.next`), death screen ('death' → Reia), toasts/announce.
- Input: keyboard (WASD/arrows move, 1–4 skills, Space dash, Q potion, A toggles auto, I/Esc menus), mouse (aim via `Render.screenToWorld`, hold LMB attack), touch (left-half drag joystick → `Render.joy` + `Game.input.move`; right side hold → attack+aim), wheel → `Render.zoom`.
- The game keeps running while the sheet is open (it's auto-battle). Phone-first (390px) and desktop layouts.

## 6. main.js (LEAD)
```js
Render.init(gl, ov); Game.init(); UI.init();
Game.on('mapBuilt', w => Render.buildMap(w));
loop: Game.update(dt); Render.frame(dt, Game); UI.frame(dt);
```

## 7. Done = each owner self-tests its piece in headless Chromium (Playwright; WebGL via `--use-angle=swiftshader`), no console errors, then reports: files, public API actually implemented (any deviation from this contract!), known gaps.

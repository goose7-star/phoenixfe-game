/* VELTHARIS – tabelul final de redenumiri (Faza 1, P1.2), ca date. NU este încărcat de joc.
   Are aceeași formă ca window.STR din strings.ro.js: fiecare valoare de aici înlocuiește, la pasul P1.3,
   valoarea de la aceeași cale din STR. Funcțiile primesc exact aceleași argumente ca cele pe care le înlocuiesc.
   `add` conține chei noi (inexistente azi în STR). Identificatorii (id-uri de set, temnițe, materiale, puteri)
   nu apar aici ca valori și nu se schimbă. Sursa aprobată: docs/PHASE-1.md §3, docs/LORE.md. */
(function(){
'use strict';
const TIERS=['MARKED','AWAKENED','RESONANT','TRANSCENDENT','ABYSSWROUGHT','UNBOUND'];
// Unele texte primesc treapta ca număr (game.js), altele ca cifră romană (ui.js): acceptăm ambele.
const ROMAN={'0':0,I:1,II:2,III:3,IV:4,V:5};
const tier=x=>{const n=typeof x==='number'?x:(ROMAN[x]!==undefined?ROMAN[x]:+x);return TIERS[n]!==undefined?TIERS[n]:String(x)};
const R={
  add:{ascension:{tiers:TIERS}},
  rar:{set:'Piesă de relicvă'},
  leg:{
    'weapon/sword':{n:'Echo of the First Silence',p:{procFireball:'Atacurile de bază au 20% șansă să lanseze gratuit un Fire Orb.'}},
    'weapon/bow':{n:'Windstring'},
    'weapon/staff':{n:'Cinderstaff'},
    'weapon/axe':{n:'Mountaincleaver'},
    'amulet/-':{n:'Leechheart'},
    'gloves/-':{n:'Glacier\'s Grip',p:{frostCdr:'Frost Nova se reîncarcă de 2× mai repede.',frostDouble:'Frost Nova provoacă daune duble.'}},
    'ring/-':{n:'Thunderseal',p:{chainJumps:'Chain Lightning sare de încă 3 ori.'}},
    'armor/-':{n:'Steel Maelstrom',p:{whirlDmg:'Whirling Strike: +80% daune.',whirlRadius:'Whirling Strike: rază +25%.'}},
    'boots/-':{n:'Shadowstep Greaves',p:{dashInvuln:'Abyss Step te face invulnerabil încă 1,2 secunde.'}},
    'helm/-':{n:'Kilnhelm',p:{fbRadius:'Exploziile Fire Orb sunt cu 60% mai mari.'}}
  },
  sets:{
    jar:{n:'Relic of Draevor – Kindled Matter',lore:'Unelte ale celui care a turnat lumea; materia își amintește focul care a modelat-o.',
      pieces:{weapon:'Draevor\'s Kindling Rod',helm:'Helm of Cooling Slag',armor:'Scorched Mail of Draevor',gloves:'Sparkwright Gauntlets',amulet:'Ember Core Talisman'},
      bonus:{3:{procFireball:'15% șansă ca atacul de bază să arunce un Fire Orb gratuit.'},5:{fbSplit:'Fire Orb se desparte în 3 proiectile.',fbRadius:'Raza exploziei Fire Orb crește cu 40%.'}},
      awaken:{procFireball:'Șansa de Fire Orb gratuit crește la 30%.'}},
    ger:{n:'Relic of Ithrael – Frozen Memory',lore:'Gheața păstrează intact tot ce a fost; cine o poartă nu uită și nu cedează.',
      pieces:{weapon:'Blade of Kept Memory',helm:'Rimebound Helm',armor:'Plate of Remembrance',boots:'Stillfrost Greaves',ring:'Ring of the Long Winter'},
      bonus:{3:{frostCdr:'Frost Nova se reîncarcă cu 30% mai repede.'},5:{frostDouble:'Frost Nova provoacă daune duble.',frostVuln:'Inamicii loviți de Frost Nova primesc +20% daune.'}}},
    furtuna:{n:'Relic of Aureth – Stolen Hours',lore:'Săgeți trase în clipe furate dintre secunde.',
      pieces:{weapon:'Aureth\'s Hourbow',gloves:'Gauntlets of the Quick Second',boots:'Stridesteal Boots',ring:'Ring of Borrowed Time',amulet:'Pendant of the Storm Hour'},
      bonus:{3:{procChain:'12% șansă ca atacul să declanșeze gratuit Chain Lightning.'},5:{chainJumps:'Chain Lightning sare de încă 3 ori.'}},
      awaken:{procChain:'Șansa de Chain Lightning gratuit crește la 25%.'}},
    umbra:{n:'Relic of Maltheron – Last Breath',lore:'Lama care știe când se termină o viață.',
      pieces:{weapon:'Maltheron\'s Final Edge',helm:'Faceless Mourning Mask',gloves:'Talons of the Last Hour',boots:'Soles of Quiet Endings',ring:'Ring of the Last Breath'},
      bonus:{3:{dashInvuln:'Abyss Step te face invulnerabil încă 1 secundă.'}}},
    sange:{n:'Relic of Syrelath – Living Wound',lore:'Rana care se vindecă hrănindu-se din alții.',
      pieces:{weapon:'Syrelath\'s Living Axe',helm:'Crown of Hunger',armor:'Mantle of Open Veins',gloves:'Grip of the Blooming Wound',amulet:'Heartseed Seal'},
      bonus:{5:{whirlDmg:'Whirling Strike: +60% daune.',whirlRadius:'Raza Whirling Strike crește cu 35%.'}},
      awaken:{whirlDmg:'Whirling Strike: încă +60% daune.'}},
    morvan:{n:'Relic of Varkhen – Dominion',lore:'Varkhen a pus lanț fiecărui element. Când Ancorele s-au rupt, lanțurile au rămas, așteptând o nouă voință.',
      pieces:{weapon:'Varkhen\'s Scepter of Command',helm:'Crown of Dominion',armor:'Dominion Plate',ring:'Seal of Will',amulet:'Eye of Varkhen'},
      bonus:{3:{procFireball:'12% șansă de Fire Orb gratuit la atac.',procChain:'12% șansă de Chain Lightning gratuit la atac.',frostVuln:'Inamicii loviți de Frost Nova primesc +25% daune.'},
        5:{fbSplit:'Fire Orb se desparte în 3.',chainJumps:'Chain Lightning sare de încă 4 ori.',frostDouble:'Frost Nova provoacă daune duble.'}},
      awaken:{procFireball:'Fire Orb gratuit: 25%.',procChain:'Chain Lightning gratuit: 25%.'}}
  },
  dungeons:{
    d1:{n:'The Dry Cistern',bossN:'The Cistern Warden',bossT:'First to Fall'},
    d2:{n:'The Cold Hearth',bossN:'Saint Isveth',bossT:'Who Prayed to the Furnace'},
    d3:{n:'Rimehold Pit',bossN:'The Frozen Herald',bossT:'Keeper of the Salt Ice'},
    d4:{n:'The Convict Galleries',bossN:'Drazhul, Iron Devourer',bossT:'No Chain Held Him'},
    d5:{n:'Bellwright\'s Furnace',bossN:'Eryndra, Keeper of Lost Hours',bossT:'Tolls the Burning Hour'},
    d6:{n:'The Undermere',bossN:'The Furnace Beast',bossT:'Sleeps Beneath Black Ice'},
    d7:{n:'The Riverless Mill',bossN:'Varkhen\'s Remnant',bossT:'Grinds What It Finds'},
    d8:{n:'The Ember Maw',bossN:'The Nameless Choir',bossT:'A Wedding of Embers'},
    d9:{n:'The Frozen Organ',bossN:'Orvaleth, the Cinder King',bossT:'Plays a Single Note'},
    d10:{n:'Archive of Spent Lights',bossN:'The First Anchor-Bearer',bossT:'Remembers Every Extinguished Light'},
    d11:{n:'The Endless Anvil',bossN:'The Regent of Spent Fires',bossT:'Lets No Hearth Grow Cold'},
    d12:{n:'The Abyssal Throne',bossN:'The Abyss',bossT:'It Is Alive'}
  },
  mats:{stone:'Anchor Shard',praf:'Abyssal Dust',cristal:'Silence Crystal',esenta:'Resonant Core',protect:'Warding Seal',luck:'Thread of Aureth'},
  elixirs:{eFurie:{n:'Draught of Fury'},eNoroc:{n:'Draught of Fortune'},eMinte:{n:'Draught of Insight'}},
  shops:{
    negustor:{n:'Hesk, the Wayside Trader'},
    fierar:{n:'Master Thorne of the Crucible',items:{stone:{n:'Anchor Shard'},stone10:{n:'10 Anchor Shards'},protect:{n:'Warding Seal'},luck:{n:'Thread of Aureth'}}},
    alchimist:{n:'Isolde the Distiller',items:{praf:{n:'Abyssal Dust'},cristal:{n:'Silence Crystal'},cristalE:{n:'Silence Crystal'},
      eFurie:{n:'Draught of Fury'},eNoroc:{n:'Draught of Fortune'},eMinte:{n:'Draught of Insight'},setBox:{n:'Cufăr de relicvă',d:'Alegi relicva (deblocată) și piesa'}}}
  },
  sk:{whirl:{n:'Whirling Strike'},fireball:{n:'Fire Orb',desc:r=>`Un orb de foc care explodează la impact: ${Math.round((2+.35*(r-1))*100)}% daune de foc în zonă.`},
    frost:{n:'Frost Nova'},chain:{n:'Chain Lightning'},dash:{n:'Abyss Step'},vigor:{n:'Vigor'},precision:{n:'Precision'}},
  en:{skeleton:'Fallen Husk',bat:'Aberrant Flitter',archer:'Fallen Saltbow',brute:'Aberrant Gorger',caster:'Awakened Chanter'},
  bosses:{bone:{n:'Bone Sentinel'},witch:{n:'Ashen Weaver'},ice:{n:'Frost Colossus'}},
  eliteAff:{iute:'Swift',ferecat:'Ironclad',fumegand:'Smoldering',insetat:'Thirsting'},
  game:{
    needReborn:n=>`Necesită Ascension: ${tier(n)}`,
    setAwake:t=>'Relicvă trezită (5 piese ★5): '+t,
    stats:{reborn:'Ascension'},
    rebornLast:'Ai atins ultima treaptă Ascension.',
    rewSet:n=>`Se deschide relicva ${n}`,rewDepths:'Noi Descent Chambers',
    sellNoSet:'Piesele de relicvă nu se vând; le poți topi.',
    upgProtected:' Warding Seal a păstrat nivelul.',
    pickSet:'Alege o relicvă deblocată.',noPiece:'Relicva nu are această piesă.',
    rebornCant:'Nu îndeplinești condițiile Ascension.',
    reborn:r=>`Ascension · ${tier(r)}!`,rebornAnn:r=>`Ascension · ${tier(r)}`,rebornAnnSub:set=>`Relicvă nouă: ${set}`,
    unknownDepth:'Descent Chamber necunoscută.',bossDownSub:'Descent Chamber curățată',
    bossSpiral:'Gardianul țese o spirală!'
  },
  ui:{
    title:'VELTHARIS – Beyond the Abyss',
    tag:'THE WORLD ENDED. SOMETHING REMAINED BELOW.',
    tabs:{dung:'Descent',forge:'The Crucible',reborn:'Ascension'},
    hud:{reborn:'Ascension',rebornBadge:r=>`Ascension · ${tier(r)}`,cleared:'Descent Chamber curățată'},
    titleScreen:{blurb:'Lumea s-a sfârșit. Sub ea, ceva a rămas viu. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul Ascension.',
      reborn:r=>` · ${tier(r)}`},
    dung:{lead:'Ucide numărul cerut de creaturi; apoi stăpânul camerei iese la luptă. Felinarul te poartă singur la luptă; tu alegi unde cobori.',
      reborn:r=>`Ascension · ${tier(r)}`,closed:'Descent Chamber e încă închisă'},
    hero:{reborn:r=>`Ascension · ${tier(r)}`,noReborn:'Ascension · MARKED',sets:'Sovereign Relics purtate',
      noSets:'Nu porți nicio piesă de relicvă. Relicvele cad din boși și din elite, iar fiecare Ascension deschide una nouă.'},
    forge:{lead:'Master Thorne întărește orice piesă până la +15. Piesele de relicvă pot primi și stele, până la ★5.',
      evoMax:'Piesa a atins ★5. Cu toată relicva la ★5, relicva se trezește.'},
    shop:{set:'Relicva'},
    reborn:{none:'Ascension nu e disponibilă.',cap:'Coboară mai adânc în fragment. Abisul te recunoaște.',last:'Ai atins ultima treaptă Ascension.',
      newSet:'Relicvă nouă deschisă',hold:'Ține apăsat pentru Ascension',cant:'Încă nu poți face Ascension',
      note:'Nivelul revine la 1 și punctele de abilitate se recalculează. Echipamentul, materialele și bonusurile Ascension rămân.',
      ann:'Ascension',annSub:r=>`Ascension · ${tier(r)}`,evSub:r=>`Ascension · ${tier(r)}`},
    card:{set:'Relicvă'},
    reward:{other:'Alege altă Descent Chamber'},
    death:{depth:'Descent Chamber',other:'Alege altă Descent Chamber'}
  }
};
if(typeof window!=='undefined')window.RENAMES=R;
if(typeof module!=='undefined')module.exports=R;
})();

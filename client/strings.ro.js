/* VELTHARIS – toate textele vizibile ale jocului (română; nume proprii și sisteme în engleză). Singura sursă de text
   pentru data.js, game.js, ui.js, render.js și main.js. Conține tabelul de redenumiri aprobat
   (etapa P1.2), aplicat la Faza 1, P1.3. Identificatorii (chei, id-uri) rămân în cod; aici sunt doar textele afișate. */
(function(){
'use strict';
// Treptele Ascension; unele texte primesc treapta ca număr (game.js), altele ca cifră romană (ui.js): acceptăm ambele.
const TIERS=['MARKED','AWAKENED','RESONANT','TRANSCENDENT','ABYSSWROUGHT','UNBOUND'];
const ROMAN={'0':0,I:1,II:2,III:3,IV:4,V:5};
const tier=x=>{const n=typeof x==='number'?x:(ROMAN[x]!==undefined?ROMAN[x]:+x);return TIERS[n]!==undefined?TIERS[n]:String(x)};
window.STR={
  // sloturi
  slot:{weapon:'Armă',helm:'Coif',armor:'Armură',gloves:'Mănuși',boots:'Cizme',ring:'Inel',amulet:'Amuletă'},
  weap:{
    sword:{tn:'Sabie',names:['Sabie scurtă','Spadă','Sabie de cavaler']},
    axe:{tn:'Topor',names:['Topor','Secure de luptă','Bardă grea']},
    bow:{tn:'Arc',names:['Arc scurt','Arc compus','Arc lung de tisă']},
    staff:{tn:'Toiag',names:['Toiag de stejar','Baston ferecat','Toiag de sare']}
  },
  arm:{
    helm:{tn:'Coif',names:['Coif','Coif cu nazal','Coif cu coarne']},
    armor:{tn:'Armură',names:['Vestă de piele','Cămașă de zale','Platoșă']},
    gloves:{tn:'Mănuși',names:['Mănuși de piele','Mănuși de zale','Mănuși de oțel']},
    boots:{tn:'Cizme',names:['Cizme de piele','Cizme ferecate','Cizme de oțel']},
    ring:{tn:'Inel',names:['Inel de argint','Inel de os','Inel de aur']},
    amulet:{tn:'Amuletă',names:['Amuletă','Talisman','Medalion']}
  },
  stat:{
    dmgPct:'+{v}% daune',
    maxHp:'+{v} viață',
    maxMp:'+{v} mană',
    armor:'+{v} armură',
    armorPct:'+{v}% armură',
    crit:'+{v}% șansă critică',
    critDmg:'+{v}% daune critice',
    aps:'+{v}% viteză de atac',
    ms:'+{v}% viteză de mișcare',
    lifeHit:'+{v} viață la fiecare lovitură',
    hpRegen:'+{v} viață pe secundă',
    mpRegen:'+{v} mană pe secundă',
    fire:'+{v}% daune de foc',
    cold:'+{v}% daune de gheață',
    light:'+{v}% daune de fulger',
    cdr:'-{v}% timp de reîncărcare',
    gold:'+{v}% aur găsit'
  },
  rar:{common:'Comun',magic:'Magic',rare:'Rar',set:'Piesă de relicvă',legendary:'Legendar'},
  // legendare, după (slot, tipul armei)
  leg:{
    'weapon/sword':{
      n:'Echo of the First Silence',
      p:{procFireball:'Atacurile de bază au 20% șansă să lanseze gratuit un Fire Orb.'}
    },
    'weapon/bow':{
      n:'Windstring',
      p:{multishot:'Tragi încă 2 săgeți deodată.'}
    },
    'weapon/staff':{
      n:'Cinderstaff',
      p:{pierce:'Proiectilele străpung 3 inamici.'}
    },
    'weapon/axe':{
      n:'Mountaincleaver',
      p:{cleave360:'Atacurile corp la corp lovesc în cerc complet.'}
    },
    'amulet/-':{
      n:'Leechheart',
      p:{lifesteal:'3% din daune se întorc ca viață.'}
    },
    'gloves/-':{
      n:'Glacier\'s Grip',
      p:{frostCdr:'Frost Nova se reîncarcă de 2× mai repede.',frostDouble:'Frost Nova provoacă daune duble.'}
    },
    'ring/-':{
      n:'Thunderseal',
      p:{chainJumps:'Chain Lightning sare de încă 3 ori.'}
    },
    'armor/-':{
      n:'Steel Maelstrom',
      p:{whirlDmg:'Whirling Strike: +80% daune.',whirlRadius:'Whirling Strike: rază +25%.'}
    },
    'boots/-':{
      n:'Shadowstep Greaves',
      p:{dashInvuln:'Abyss Step te face invulnerabil încă 1,2 secunde.'}
    },
    'helm/-':{
      n:'Kilnhelm',
      p:{fbRadius:'Exploziile Fire Orb sunt cu 60% mai mari.'}
    }
  },
  // Sovereign Relics (id-urile interne rămân, de ex. morvan)
  sets:{
    jar:{
      n:'Relic of Draevor – Kindled Matter',
      lore:'Unelte ale celui care a turnat lumea; materia își amintește focul care a modelat-o.',
      pieces:{weapon:'Draevor\'s Kindling Rod',helm:'Helm of Cooling Slag',armor:'Scorched Mail of Draevor',gloves:'Sparkwright Gauntlets',amulet:'Ember Core Talisman'},
      bonus:{
        '3':{procFireball:'15% șansă ca atacul de bază să arunce un Fire Orb gratuit.'},
        '5':{fbSplit:'Fire Orb se desparte în 3 proiectile.',fbRadius:'Raza exploziei Fire Orb crește cu 40%.'}
      },
      awaken:{procFireball:'Șansa de Fire Orb gratuit crește la 30%.'}
    },
    ger:{
      n:'Relic of Ithrael – Frozen Memory',
      lore:'Gheața păstrează intact tot ce a fost; cine o poartă nu uită și nu cedează.',
      pieces:{weapon:'Blade of Kept Memory',helm:'Rimebound Helm',armor:'Plate of Remembrance',boots:'Stillfrost Greaves',ring:'Ring of the Long Winter'},
      bonus:{
        '3':{dmgReduce:'Primești cu 12% mai puține daune.',frostCdr:'Frost Nova se reîncarcă cu 30% mai repede.'},
        '5':{frostDouble:'Frost Nova provoacă daune duble.',frostVuln:'Inamicii loviți de Frost Nova primesc +20% daune.',thorns:'Reflectă 30% din daunele primite corp la corp.'}
      },
      awaken:{dmgReduce:'Încă 8% reducere a daunelor primite.'}
    },
    furtuna:{
      n:'Relic of Aureth – Stolen Hours',
      lore:'Săgeți trase în clipe furate dintre secunde.',
      pieces:{weapon:'Aureth\'s Hourbow',gloves:'Gauntlets of the Quick Second',boots:'Stridesteal Boots',ring:'Ring of Borrowed Time',amulet:'Pendant of the Storm Hour'},
      bonus:{
        '3':{multishot:'Atacul de bază trage încă 2 săgeți.',procChain:'12% șansă ca atacul să declanșeze gratuit Chain Lightning.'},
        '5':{chainJumps:'Chain Lightning sare de încă 3 ori.',pierce:'Săgețile străpung 2 inamici.'}
      },
      awaken:{procChain:'Șansa de Chain Lightning gratuit crește la 25%.'}
    },
    umbra:{
      n:'Relic of Maltheron – Last Breath',
      lore:'Lama care știe când se termină o viață.',
      pieces:{weapon:'Maltheron\'s Final Edge',helm:'Faceless Mourning Mask',gloves:'Talons of the Last Hour',boots:'Soles of Quiet Endings',ring:'Ring of the Last Breath'},
      bonus:{
        '3':{execute:'+60% daune împotriva inamicilor sub 30% viață.',dashInvuln:'Abyss Step te face invulnerabil încă 1 secundă.'},
        '5':{bossDmg:'+35% daune împotriva boșilor.',stunChance:'10% șansă să amețești ținta la lovire.'}
      },
      awaken:{execute:'Execuția: +100% daune sub 40% viață.'}
    },
    sange:{
      n:'Relic of Syrelath – Living Wound',
      lore:'Rana care se vindecă hrănindu-se din alții.',
      pieces:{weapon:'Syrelath\'s Living Axe',helm:'Crown of Hunger',armor:'Mantle of Open Veins',gloves:'Grip of the Blooming Wound',amulet:'Heartseed Seal'},
      bonus:{
        '3':{lifesteal:'Furi 6% din daunele provocate ca viață.',cleave360:'Atacurile corp la corp lovesc în cerc complet.'},
        '5':{whirlDmg:'Whirling Strike: +60% daune.',whirlRadius:'Raza Whirling Strike crește cu 35%.',thorns:'Reflectă 25% din daunele primite corp la corp.'}
      },
      awaken:{lifesteal:'Încă 6% furt de viață.',whirlDmg:'Whirling Strike: încă +60% daune.'}
    },
    morvan:{
      n:'Relic of Varkhen – Dominion',
      lore:'Varkhen a pus lanț fiecărui element. Când Ancorele s-au rupt, lanțurile au rămas, așteptând o nouă voință.',
      pieces:{weapon:'Varkhen\'s Scepter of Command',helm:'Crown of Dominion',armor:'Dominion Plate',ring:'Seal of Will',amulet:'Eye of Varkhen'},
      bonus:{
        '3':{
          procFireball:'12% șansă de Fire Orb gratuit la atac.',
          procChain:'12% șansă de Chain Lightning gratuit la atac.',
          frostVuln:'Inamicii loviți de Frost Nova primesc +25% daune.'
        },
        '5':{
          fbSplit:'Fire Orb se desparte în 3.',
          chainJumps:'Chain Lightning sare de încă 4 ori.',
          frostDouble:'Frost Nova provoacă daune duble.',
          dmgReduce:'Primești cu 15% mai puține daune.',
          bossDmg:'+25% daune împotriva boșilor.'
        }
      },
      awaken:{procFireball:'Fire Orb gratuit: 25%.',procChain:'Chain Lightning gratuit: 25%.'}
    }
  },
  // Descent Chambers și boși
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
  // Abyssal Essences
  mats:{stone:'Anchor Shard',praf:'Abyssal Dust',cristal:'Silence Crystal',esenta:'Resonant Core',protect:'Warding Seal',luck:'Thread of Aureth'},
  elixirs:{
    eFurie:{n:'Draught of Fury',d:'+25% daune, 3 coborâri'},
    eNoroc:{n:'Draught of Fortune',d:'+50% aur și +25% obiecte, 3 coborâri'},
    eMinte:{n:'Draught of Insight',d:'+50% experiență, 3 coborâri'}
  },
  shops:{
    negustor:{
      n:'Hesk, the Wayside Trader',
      items:{
        pot:{n:'Poțiune de viață',d:'Vindecă 40% din viață'},
        pot10:{n:'Pachet de 10 poțiuni'},
        gearMagic:{n:'Echipament magic (aleator)'},
        gearRare:{n:'Echipament rar (aleator)'}
      }
    },
    fierar:{
      n:'Master Thorne of the Crucible',
      items:{
        stone:{n:'Anchor Shard'},
        stone10:{n:'10 Anchor Shards'},
        protect:{n:'Warding Seal',d:'La +10 și peste, eșecul nu mai scade nivelul'},
        luck:{n:'Thread of Aureth',d:'+10% șansă la o încercare'}
      }
    },
    alchimist:{
      n:'Isolde the Distiller',
      items:{
        praf:{n:'Abyssal Dust'},
        cristal:{n:'Silence Crystal'},
        cristalE:{n:'Silence Crystal'},
        eFurie:{n:'Draught of Fury'},
        eNoroc:{n:'Draught of Fortune'},
        eMinte:{n:'Draught of Insight'},
        respec:{n:'Resetare abilități'},
        setBox:{n:'Cufăr de relicvă',d:'Alegi relicva (deblocată) și piesa'}
      }
    }
  },
  sk:{
    whirl:{
      n:'Whirling Strike',
      desc:r=>`Rotești arma și lovești toți inamicii din jur: ${Math.round((1.6+.3*(r-1))*100)}% din daunele armei.`
    },
    fireball:{
      n:'Fire Orb',
      desc:r=>`Un orb de foc care explodează la impact: ${Math.round((2+.35*(r-1))*100)}% daune de foc în zonă.`
    },
    frost:{
      n:'Frost Nova',
      desc:r=>`Un val de ger: ${Math.round((1+.25*(r-1))*100)}% daune de gheață și încetinire 50% timp de 3s.${r>=3?' Îngheață inamicii 1s.':' De la rangul 3 îngheață inamicii.'}`
    },
    chain:{
      n:'Chain Lightning',
      desc:r=>`Un fulger care sare între ${2+r} inamici: ${Math.round((1.4+.25*(r-1))*100)}% daune de fulger fiecăruia.`
    },
    dash:{
      n:'Abyss Step',
      key:'Spațiu',
      desc:r=>`Sari ${130+r*10} px și treci prin atacuri. Reîncărcare ${Math.max(1,3-.2*(r-1)).toFixed(1).replace('.',',')}s.`
    },
    vigor:{
      n:'Vigor',
      desc:r=>`Pasiv: +${8*r}% viață maximă.`
    },
    precision:{
      n:'Precision',
      desc:r=>`Pasiv: +${3*r}% șansă de lovitură critică.`
    }
  },
  en:{skeleton:'Fallen Husk',bat:'Aberrant Flitter',archer:'Fallen Saltbow',brute:'Aberrant Gorger',caster:'Awakened Chanter'},
  bosses:{
    bone:{n:'Bone Sentinel',title:'Paznicul ocnelor'},
    witch:{n:'Ashen Weaver',title:'Cea care țese spirale'},
    ice:{n:'Frost Colossus',title:'Inima înghețată'}
  },
  // afixele elitelor, după id
  eliteAff:{iute:'Swift',ferecat:'Ironclad',fumegand:'Smoldering',insetat:'Thirsting'},
  // nume generate pentru obiectele magice și rare (ordinea contează: alegerea aleatoare folosește indexul); „Cenușii” păstrat (D-1)
  gen:{
    suf:['de Lup','de Urs','de Vultur','de Foc','de Ger','de Fulger','de Spini','de Os','de Umbră','de Fier'],
    ra:['Mușcătura','Strigătul','Umbra','Gheara','Furia','Șoapta','Pecetea','Jalea','Rana','Tăcerea'],
    rb:['Lupului','Cenușii','Abisului','Ciorii','Regelui','Lunii','Sângelui','Iernii','Cetății','Felinarului'],
    starter:'Sabie ruginită'
  },
  // mesajele logicii jocului (game.js)
  game:{
    needReborn:n=>`Necesită Ascension: ${tier(n)}`,
    needLevel:n=>`Necesită nivelul ${n}`,
    lineDmg:(a,b)=>`${a}–${b} daune`,
    lineAps:v=>`${v} atacuri pe secundă`,
    lineArmor:v=>`${v} armură`,
    setAwake:t=>'Relicvă trezită (5 piese ★5): '+t,
    stats:{
      wdmg:'Daune armă',
      dps:'Daune pe secundă',
      hp:'Viață',
      mp:'Mană',
      armor:'Armură',
      dr:'Reducere daune',
      crit:'Șansă critică',
      critDmg:'Daune critice',
      aps:'Viteză de atac',
      ms:'Viteză de mișcare',
      hpRegen:'Viață pe secundă',
      lifeHit:'Viață la lovitură',
      lifesteal:'Furt de viață',
      cdr:'Reîncărcare',
      elem:'Foc / Gheață / Fulger',
      gold:'Aur găsit',
      reborn:'Ascension'
    },
    rebornLast:'Ai atins ultima treaptă Ascension.',
    reqLevel:(n,now)=>`Nivelul ${n} (acum ${now})`,
    reqGate:n=>`Învinge gardianul din ${n}`,
    reqGold:(fee,have)=>`${fee} aur (ai ${have})`,
    rewMat:(n,mat)=>`${n} ${mat}`,
    rewPoints:n=>`+${n} puncte de abilitate`,
    rewCap:n=>`Limita rangului abilităților: ${n}`,
    rewStat:t=>t+' (permanent, total)',
    rewSet:n=>`Se deschide relicva ${n}`,
    rewDepths:'Noi Descent Chambers',
    potionPick:'+1 poțiune',
    matPick:(n,mat)=>`+${n} ${mat}`,
    levelUp:n=>`Nivelul ${n}`,
    levelUpSub:'Ai primit un punct de abilitate',
    notInBag:'Obiectul nu e în rucsac.',
    equipped:n=>`Ai echipat ${n}.`,
    slotEmpty:'Slotul e gol.',
    bagFull:'Rucsacul e plin.',
    unequipped:'Scos în rucsac.',
    sellOnlyBag:'Doar obiectele din rucsac se pot vinde.',
    sellNoSet:'Piesele de relicvă nu se vând; le poți topi.',
    sold:g=>`Vândut pentru ${g} aur.`,
    soldMany:(n,g)=>`Ai vândut ${n} obiecte pentru ${g} aur.`,
    nothingToSell:'Nimic de vândut.',
    salvageOnlyBag:'Doar obiectele din rucsac se pot topi.',
    salvagedGold:'Topit pentru aur.',
    salvaged:t=>'Ai topit: '+t,
    upgMax:'Obiectul e deja +15.',
    upgCant:'Nu ai destule pietre sau aur.',
    upgOk:(n,p)=>`Succes! ${n} +${p}`,
    upgFail:'Întărirea a eșuat.',
    upgProtected:' Warding Seal a păstrat nivelul.',
    upgDropped:p=>` Obiectul a scăzut la +${p}.`,
    evoMax:'Piesa are deja ★5.',
    evoCant:'Nu ai destule materiale.',
    evoOk:(n,s)=>`${n} a evoluat la ★${s}!`,
    noItem:'Obiect inexistent.',
    noReforge:'Acest obiect nu se poate reforja.',
    needGold:p=>`Ai nevoie de ${p} aur.`,
    reforged:t=>`Reforjat: ${t}`,
    noWare:'Marfă inexistentă.',
    noGold:'Nu ai destul aur.',
    noMat:m=>'Nu ai destule: '+m+'.',
    soldOut:'Stoc epuizat. Revine după ce învingi un gardian.',
    pickSet:'Alege o relicvă deblocată.',
    noPiece:'Relicva nu are această piesă.',
    bought:n=>`Ai cumpărat: ${n}.`,
    shopRefreshed:'Târgul și-a reînnoit marfa.',
    unknownSkill:'Abilitate necunoscută.',
    noPoints:'Nu ai puncte de abilitate.',
    maxRank:'Rang maxim.',
    ranked:(n,r)=>`${n} rang ${r}.`,
    respec:'Abilitățile au fost resetate.',
    rebornCant:'Nu îndeplinești condițiile Ascension.',
    reborn:r=>`Ascension · ${tier(r)}!`,
    rebornAnn:r=>`Ascension · ${tier(r)}`,
    rebornAnnSub:set=>`Relicvă nouă: ${set}`,
    unknownDepth:'Descent Chamber necunoscută.',
    runAnnSub:k=>`Învinge ${k} de creaturi, apoi gardianul`,
    bossDown:n=>`${n} a căzut!`,
    bossDownSub:'Descent Chamber curățată',
    noPotions:'Nu mai ai poțiuni.',
    fullHp:'Viața e plină.',
    notLearned:n=>`${n} nu e învățată.`,
    noMana:'Mană insuficientă',
    noTarget:'Niciun inamic în rază',
    noSafeSave:'Salvarea protejată nu e disponibilă în acest browser sau pe această conexiune. Folosește un browser compatibil (Chrome/Edge 69+, Firefox 96+, Safari 15.4+) și adresa HTTPS a jocului.',
    saveBlockedOpen:'Jocul e deschis și în altă filă, care salvează progresul. Ca progresul să nu se suprascrie, această filă nu salvează. Închide cealaltă filă și reîncarcă pagina aceasta.',
    saveBlocked:'Salvarea a fost schimbată din altă filă sau versiune. Ca să nu se piardă acel progres, această filă nu mai salvează. Reîncarcă pagina.',
    bossEnrage:n=>`${n} se înfurie!`,
    bossSummon:'Gardianul ridică morții!',
    bossSpiral:'Gardianul țese o spirală!'
  },
  // interfața (ui.js)
  ui:{
    locale:'ro-RO',
    title:'VELTHARIS – Beyond the Abyss',
    tag:'THE WORLD ENDED. SOMETHING REMAINED BELOW.',
    tabs:{dung:'Descent',hero:'Erou',bag:'Rucsac',forge:'The Crucible',shop:'Târg',skills:'Abilități',reborn:'Ascension',settings:'Setări'},
    starsAria:(n,max)=>`${n} din ${max} stele`,
    gold:'Aur',
    goldLower:'aur',
    hud:{
      level:'Nivel',
      reborn:'Ascension',
      xp:'Experiență',
      autoTitle:'Luptă automată (T)',
      auto:'AUTO',
      speed:'Viteza jocului',
      menu:'Deschide meniul (I)',
      sheet:'Meniu',
      closeMenu:'Închide meniul',
      potion:'Poțiune',
      rebornBadge:r=>`Ascension · ${tier(r)}`,
      cleared:'Descent Chamber curățată',
      kills:(k,q)=>`<span>Uciși <b>${k}</b> / ${q}</span>`
    },
    // catalogul (P1.3): nume neutru pentru un obiect salvat cu identificator necunoscut; obiectul nu se șterge
    catalog:{fallback:(slot,rar)=>`${slot} · ${rar} (necunoscut)`,item:'Obiect',rarity:'obiect',power:k=>`Putere necunoscută (${k})`,
      unknownSet:'Piesa aparține unei relicve necunoscute; nu poate evolua.'},
    noSafeSave:{
      title:'Salvarea protejată nu e disponibilă',
      text:'Jocul nu pornește, pentru că progresul tău nu ar putea fi salvat în siguranță: browserul sau conexiunea nu permit coordonarea salvării între file. Folosește un browser compatibil (Chrome sau Edge 69+, Firefox 96+, Safari 15.4+) și deschide jocul prin adresa HTTPS. Salvările existente nu au fost atinse.'
    },
    titleScreen:{
      blurb:'Lumea s-a sfârșit. Sub ea, ceva a rămas viu. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul Ascension.',
      cont:'Continuă',
      level:n=>`Nivelul ${n}`,
      reborn:r=>` · ${tier(r)}`,
      confirmNew:'Apasă din nou: salvarea se șterge',
      newGame:'Joc nou',
      start:'Începe coborârea',
      ver:'v3 · prototip'
    },
    tabError:'Nu am putut afișa această pagină.',
    dung:{
      lead:'Ucide numărul cerut de creaturi; apoi stăpânul camerei iese la luptă. Felinarul te poartă singur la luptă; tu alegi unde cobori.',
      reborn:r=>`Ascension · ${tier(r)}`,
      first:'Prima coborâre',
      kills:n=>`${n} creaturi`,
      beaten:n=>`Învins de ${n}×`,
      minLevel:n=>`Nivel ${n}+`,
      locked:'Blocat',
      closed:'Descent Chamber e încă închisă'
    },
    hero:{
      level:'Nivel',
      reborn:r=>`Ascension · ${tier(r)}`,
      noReborn:'Ascension · MARKED',
      stats:'Statistici',
      sets:'Sovereign Relics purtate',
      awakened:'Trezit',
      noSets:'Nu porți nicio piesă de relicvă. Relicvele cad din boși și din elite, iar fiecare Ascension deschide una nouă.'
    },
    bag:{
      slots:n=>`${n} / 40 locuri`,
      sort:'După raritate',
      sellJunk:'Vinde comune și magice',
      empty:'Rucsacul e gol. Tot ce cade în luptă vine singur aici.'
    },
    forge:{
      empty:'Nu ai nimic de întărit încă. Echipamentul purtat și obiectele magice sau mai bune din rucsac apar aici.',
      lead:'Master Thorne întărește orice piesă până la +15. Piesele de relicvă pot primi și stele, până la ★5.',
      pick:'Alege obiectul',
      worn:' (purtat)',
      upgrade:'Întărire',
      atMax:'Piesa e deja la +15. Mai sus nu se poate.',
      chance:c=>`${c}% șanse`,
      luck:n=>`+10% · ai ${n}`,
      prot:n=>`dacă eșuează, piesa nu coboară · ai ${n}`,
      dropNote:'De la +10 în sus, un eșec coboară piesa cu un nivel.',
      safeNote:'Sub +10, un eșec consumă doar materialele. Fiecare eșec crește șansa următoare cu 5%.',
      upgradeTo:n=>`Întărește la +${n}`,
      evolve:'Evoluție',
      evoMax:'Piesa a atins ★5. Cu toată relicva la ★5, relicva se trezește.',
      evoNote:'Evoluția reușește mereu. Fiecare stea înmulțește statisticile piesei.',
      evolveTo:n=>`Evoluează la ★${n}`,
      reforge:'Reforjează un afix',
      salvage:'Topește piesa'
    },
    shop:{
      closed:'Târgul e închis.',
      set:'Relicva',
      piece:'Piesa',
      stock:n=>`În stoc: ${n}`,
      soldOut:'Epuizat',
      buy:'Cumpără',
      refreshNote:'Marfa se reînnoiește după fiecare boss învins.',
      refresh:p=>`Reînnoiește acum (${p} aur)`
    },
    skills:{
      points:n=>`${n} ${n===1?'punct liber':'puncte libere'}`,
      cap:n=>` · rang maxim ${n}`,
      respec:'Resetează punctele',
      lead:'Atinge comutatorul ca eroul să folosească singur abilitatea. Ține apăsat pe o abilitate din bara de luptă ca să schimbi rapid.',
      passive:'pasiv',
      key:(k,mp)=>`tasta ${k} · ${mp} mană`,
      rank:(r,cap)=>` · rang ${r}/${cap}`,
      next:'Rangul următor: ',
      up:n=>`Crește ${n}`,
      autoAria:n=>`Automat: ${n}`,
      autoToast:(n,on)=>`${n}: ${on?'automat':'manual'}`
    },
    reborn:{
      none:'Ascension nu e disponibilă.',
      cap:'Coboară mai adânc în fragment. Abisul te recunoaște.',
      last:'Ai atins ultima treaptă Ascension.',
      reqs:'Condiții',
      rewards:'Primești',
      newSet:'Relicvă nouă deschisă',
      hold:'Ține apăsat pentru Ascension',
      cant:'Încă nu poți face Ascension',
      note:'Nivelul revine la 1 și punctele de abilitate se recalculează. Echipamentul, materialele și bonusurile Ascension rămân.',
      ann:'Ascension',
      annSub:r=>`Ascension · ${tier(r)}`,
      evSub:r=>`Ascension · ${tier(r)}`
    },
    settings:{
      auto:'Luptă automată',
      autoOn:'Luptă automată',
      autoOnD:'Merge spre inamici, atacă și folosește abilitățile bifate. Tasta T.',
      target:'Pe cine lovește întâi',
      tNearest:'Cel mai apropiat',
      tLowest:'Cel mai slăbit',
      tElite:'Elitele',
      tCaster:'Cei de departe',
      potion:'Bea poțiune sub',
      potionD:'Procent din viață.',
      repeat:'Repetă coborârea',
      repeatD:'După boss, pornește singur din nou în 4 secunde.',
      next:'Treci la următoarea',
      nextD:'Dacă e deschisă, merge mai adânc în loc să repete.',
      loot:'Prada',
      sellCommon:'Vinde singur obiectele comune',
      sellMagic:'Vinde singur obiectele magice',
      sellRare:'Vinde singur obiectele rare',
      game:'Joc',
      speed:'Viteza jocului',
      toTitle:'Ecranul de start',
      toTitleD:'Te întorci la titlu. Progresul e salvat.',
      toTitleBtn:'Ieși la titlu',
      wipe:'Șterge tot progresul',
      wipeD:'Începi de la zero. Nu se poate anula.',
      hold:'Ține apăsat',
      autoToastOn:'Luptă automată pornită',
      autoToastOff:'Control manual: WASD și mouse'
    },
    card:{
      set:'Relicvă',
      tier:n=>`treapta ${n}`,
      worn:'Purtat acum',
      awakened:' · trezit',
      equip:'Echipează',
      toForge:'La forjă',
      sell:'Vinde',
      salvage:'Topește',
      unequip:'Scoate',
      close:'Închide'
    },
    reward:{
      win:'Răsplata',
      done:'Coborâre încheiată',
      bossDown:n=>` · ${n} a căzut`,
      noLoot:'Niciun obiect de data asta. Aurul și materialele au ajuns în pungă.',
      xp:'XP',
      again:'Repetă coborârea',
      deeper:n=>`Mai adânc: ${n}`,
      other:'Alege altă Descent Chamber',
      cdNext:n=>`Cobor în {s}s spre ${n}`,
      cdAgain:'Cobor din nou în {s}s',
      stop:'Oprește'
    },
    death:{
      title:'Felinarul a pâlpâit',
      sub:n=>`Ai căzut în ${n}. Prada adunată rămâne a ta; jumătate din aurul acestei coborâri s-a pierdut.`,
      depth:'Descent Chamber',
      retry:'Reia coborârea',
      other:'Alege altă Descent Chamber',
      cd:'Reiau în {s}s'
    },
    ev:{
      level:n=>`Nivelul ${n}`,
      point:'Ai un punct de abilitate nou',
      bossDown:n=>`${n} a căzut`,
      bossDownSub:'Prada te așteaptă'
    },
    saves:{
      title:'Salvare',
      where:'Unde e salvat progresul',
      migrated:d=>`Salvare VELTHARIS, creată din salvarea veche la ${d}. Salvarea veche e păstrată neschimbată.`,
      native:'Salvare VELTHARIS.',
      v3Changed:'Salvarea veche a fost modificată de o versiune veche după conversie; nu a fost combinată cu aceasta.',
      rollback:'Revino la salvarea dinaintea conversiei',
      rollbackD:'Versiunea veche a jocului va încărca progresul tău vechi. Progresul VELTHARIS se păstrează într-o copie verificată și îl poți restaura oricând.',
      rollbackBtn:'Revino…',
      rollbackWarn:'Pasul 2 din 2. Se face întâi o copie verificată a progresului VELTHARIS. Până alegi din nou, jocul VELTHARIS nu mai salvează.',
      rollbackConfirm:'Confirm revenirea',
      cancel:'Anulează',
      useV3:'Continuă cu progresul din versiunea veche',
      useV3Btn:'Folosește…',
      useV3Settings:'Încarcă în VELTHARIS progresul actual din versiunea veche.',
      useV3Warn:'Pasul 2 din 2. Progresul VELTHARIS actual se copiază întâi într-o copie verificată; îl poți restaura oricând.',
      useV3Confirm:'Confirm progresul vechi',
      snaps:'Copii păstrate',
      snapsD:'Fiecare copie e verificată prin SHA-256 și nu se șterge singură.',
      snapsChoice:'Sau restaurează o copie VELTHARIS',
      noSnaps:'Nicio copie încă.',
      when:d=>d?`Copie din ${d.replace('T',' ').slice(0,19)}`:'Copie',
      sum:(lv,r,g)=>`nivel ${lv}, treapta ${r}, ${g} aur`,
      src:{v4:'VELTHARIS',v3:'versiunea veche',raw:'salvare invalidă'},
      why:{
        'before-rollback':'înainte de revenire',
        'before-restore':'înainte de o restaurare',
        'before-use-v3':'înainte de progresul vechi',
        'before-new-game':'înainte de joc nou',
        'before-migrate':'înainte de conversie',
        quarantine:'salvare care nu a trecut verificarea'
      },
      restoreBtn:'Restaurează…',
      restoreWarn:'Pasul 2 din 2. Salvarea curentă și progresul din versiunea veche se copiază întâi, verificat.',
      restoreConfirm:'Confirm restaurarea',
      deleteBtn:'Șterge…',
      deleteWarn:'Pasul 2 din 2. Copia nu se poate recupera după ștergere.',
      deleteConfirm:'Confirm ștergerea',
      choiceTitle:'Alege progresul',
      choiceRolledBack:'Ai revenit la salvarea veche. Progresul VELTHARIS e păstrat în copii verificate.',
      choiceInvalid:'Salvarea VELTHARIS nu a trecut verificarea. Nimic nu a fost șters.',
      rolledBack:'Revenire făcută. Copia VELTHARIS e păstrată.',
      restored:'Copia a fost restaurată.',
      usedV3:'Continui cu progresul din versiunea veche.',
      deleted:'Copia a fost ștearsă.',
      blocked:{
        'migration-failed':'Salvarea nu a putut fi convertită. Joci din salvarea veche, dar progresul nou nu se salvează.',
        'no-safe-save':'Salvarea protejată nu e disponibilă în acest browser sau pe această conexiune. Folosește un browser compatibil (Chrome/Edge 69+, Firefox 96+, Safari 15.4+) și adresa HTTPS a jocului.',
        'other-tab-open':'Jocul e deschis și în altă filă, care salvează progresul. Ca progresul să nu se suprascrie, această filă nu salvează. Închide cealaltă filă și reîncarcă pagina aceasta.',
        'other-tab':'Jocul a fost salvat din altă filă. Ca să nu se piardă acel progres, această filă nu mai salvează. Reîncarcă pagina.',
        'rolled-back-elsewhere':'Ai revenit la salvarea veche în altă filă. Această filă nu mai salvează. Reîncarcă pagina.',
        'v3-invalid':'Salvarea veche nu a trecut verificarea. Nimic nu a fost schimbat.',
        'v4-invalid':'Salvarea VELTHARIS nu a trecut verificarea. Nimic nu a fost șters.',
        'reload-required':'Salvarea a fost înlocuită. Reîncarcă pagina ca să continui.',
        generic:'Salvarea e oprită ca să nu se piardă progres.'
      },
      err:{
        'no-v3':'Nu există o salvare veche la care să revii.',
        'v4-invalid':'Salvarea curentă nu a trecut verificarea.',
        'snapshot-write-failed':'Copia de siguranță nu a putut fi scrisă (poate lipsi spațiul). Nu s-a schimbat nimic.',
        'snapshot-unverified':'Copia de siguranță nu a trecut verificarea. Nu s-a schimbat nimic.',
        'marker-write-failed':'Revenirea nu a putut fi marcată. Nu s-a schimbat nimic.',
        'concurrent-write':'Altă filă a salvat între timp. Nu s-a schimbat nimic; încearcă din nou.',
        'no-verified-copy':'Copia aleasă nu a trecut verificarea. Nimic nu a fost schimbat.',
        'protect-failed':'Salvarea curentă nu a putut fi copiată întâi. Nu s-a schimbat nimic.',
        'restore-unverified':'Restaurarea nu a trecut verificarea. Copiile sunt neatinse.',
        'marker-remove-failed':'Restaurarea e scrisă, dar nu a putut fi încheiată. Reîncearcă.',
        'backup-needed':'Copia e necesară cât timp revenirea e activă.',
        'backup-unverified':'Copia VELTHARIS nu e verificată; restaureaz-o întâi.',
        'remove-failed':'Copia nu a putut fi ștearsă.',
        'v3-invalid':'Salvarea veche nu a trecut verificarea.',
        'v4-write-failed':'Salvarea nu a putut fi scrisă.',
        'migration-unverified':'Conversia nu a trecut verificarea.',
        generic:'Operația nu a reușit. Nu s-a pierdut nimic.'
      }
    }
  },
  // pornire (main.js)
  boot:{
    world:'Lumea jocului',
    no3d:'Motorul 3D nu s-a încărcat. Verifică conexiunea și reîncarcă pagina.',
    failed:m=>'Jocul nu a pornit: '+m
  },
  // treptele Ascension după valoarea salvată R (0–5)
  ascension:{tiers:TIERS}
};
})();

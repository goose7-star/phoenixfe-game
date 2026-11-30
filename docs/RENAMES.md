# Tabelul final de redenumiri VELTHARIS (Faza 1, P1.2)

**Generat automat** din `client/renames.ro.js` de `client/test/helpers/renames-table.js`; testul `client/test/unit/renames.test.js` verifică faptul că e la zi. Nu se editează de mână.

Statut: tabel final ca date, **neaplicat în joc**. Se aplică la P1.3, după P1.4 (salvările). Coloana „Cale” este locul din `client/strings.ro.js` (`window.STR`) care se înlocuiește; identificatorii salvați nu se schimbă (`docs/SAVES-AND-IDS.md`).

## Treptele Ascension (cheie nouă `STR.ascension.tiers`, după valoarea salvată `R`)

| R | Treaptă |
| --- | --- |
| 0 | MARKED |
| 1 | AWAKENED |
| 2 | RESONANT |
| 3 | TRANSCENDENT |
| 4 | ABYSSWROUGHT |
| 5 | UNBOUND |

## Titlu, sisteme, interfață

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `ui.title` | Adâncurile lui Morvan | VELTHARIS – Beyond the Abyss |
| `ui.tag` | Ultima flacără a Phoenixului e în felinarul tău | THE WORLD ENDED. SOMETHING REMAINED BELOW. |
| `ui.tabs.dung` | Adâncuri | Descent |
| `ui.tabs.forge` | Forja | The Crucible |
| `ui.tabs.reborn` | Renaștere | Ascension |
| `ui.hud.reborn` | Renaștere | Ascension |
| `ui.hud.rebornBadge` | Renașterea II  _(exemplu, argument: II)_ | Ascension · RESONANT  _(exemplu, argument: II)_ |
| `ui.hud.cleared` | Adânc curățat | Descent Chamber curățată |
| `ui.titleScreen.blurb` | Coboară sub muntele lui Morvan cu ultima flacără a Phoenixului. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul renașterii. | Lumea s-a sfârșit. Sub ea, ceva a rămas viu. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul Ascension. |
| `ui.titleScreen.reborn` |  · Renașterea II  _(exemplu, argument: II)_ |  · RESONANT  _(exemplu, argument: II)_ |
| `ui.dung.lead` | Ucide numărul cerut de creaturi; apoi stăpânul adâncului iese la luptă. Felinarul te poartă singur la luptă; tu alegi unde cobori. | Ucide numărul cerut de creaturi; apoi stăpânul camerei iese la luptă. Felinarul te poartă singur la luptă; tu alegi unde cobori. |
| `ui.dung.reborn` | Renașterea II  _(exemplu, argument: II)_ | Ascension · RESONANT  _(exemplu, argument: II)_ |
| `ui.dung.closed` | Adâncul e încă închis | Descent Chamber e încă închisă |
| `ui.hero.reborn` | Renașterea II  _(exemplu, argument: II)_ | Ascension · RESONANT  _(exemplu, argument: II)_ |
| `ui.hero.noReborn` | Fără renaștere | Ascension · MARKED |
| `ui.hero.sets` | Seturi purtate | Sovereign Relics purtate |
| `ui.hero.noSets` | Nu porți nicio piesă de set. Seturile cad din boși și din elite, iar fiecare Renaștere deschide unul nou. | Nu porți nicio piesă de relicvă. Relicvele cad din boși și din elite, iar fiecare Ascension deschide una nouă. |
| `ui.forge.lead` | Meșterul Iorga întărește orice piesă până la +15. Piesele de set pot primi și stele, până la ★5. | Master Thorne întărește orice piesă până la +15. Piesele de relicvă pot primi și stele, până la ★5. |
| `ui.forge.evoMax` | Piesa a atins ★5. Cu tot setul la ★5, setul se trezește. | Piesa a atins ★5. Cu toată relicva la ★5, relicva se trezește. |
| `ui.shop.set` | Setul | Relicva |
| `ui.reborn.none` | Renașterea nu e disponibilă. | Ascension nu e disponibilă. |
| `ui.reborn.cap` | Ridică-te din cenușă. Phoenixul își recapătă o pană. | Coboară mai adânc în fragment. Abisul te recunoaște. |
| `ui.reborn.last` | Ai atins ultima renaștere. | Ai atins ultima treaptă Ascension. |
| `ui.reborn.newSet` | Set nou deschis | Relicvă nouă deschisă |
| `ui.reborn.hold` | Ține apăsat ca să renaști | Ține apăsat pentru Ascension |
| `ui.reborn.cant` | Încă nu poți renaște | Încă nu poți face Ascension |
| `ui.reborn.note` | Nivelul revine la 1 și punctele de abilitate se recalculează. Echipamentul, materialele și bonusurile renașterilor rămân. | Nivelul revine la 1 și punctele de abilitate se recalculează. Echipamentul, materialele și bonusurile Ascension rămân. |
| `ui.reborn.ann` | Renaștere | Ascension |
| `ui.reborn.annSub` | Renașterea II · Phoenixul își recapătă o pană  _(exemplu, argument: II)_ | Ascension · RESONANT  _(exemplu, argument: II)_ |
| `ui.reborn.evSub` | Renașterea II  _(exemplu, argument: II)_ | Ascension · RESONANT  _(exemplu, argument: II)_ |
| `ui.card.set` | Set | Relicvă |
| `ui.reward.other` | Alege alt adânc | Alege altă Descent Chamber |
| `ui.death.depth` | adânc | Descent Chamber |
| `ui.death.other` | Alege alt adânc | Alege altă Descent Chamber |

## Mesajele logicii jocului

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `game.needReborn` | Necesită Renașterea 2  _(exemplu, argument: 2)_ | Necesită Ascension: RESONANT  _(exemplu, argument: 2)_ |
| `game.setAwake` | Set Trezit (5 piese ★5): X  _(exemplu, argument: X)_ | Relicvă trezită (5 piese ★5): X  _(exemplu, argument: X)_ |
| `game.stats.reborn` | Renaștere | Ascension |
| `game.rebornLast` | Ai atins ultima Renaștere. | Ai atins ultima treaptă Ascension. |
| `game.rewSet` | Se deschide setul X  _(exemplu, argument: X)_ | Se deschide relicva X  _(exemplu, argument: X)_ |
| `game.rewDepths` | Noi adâncuri | Noi Descent Chambers |
| `game.sellNoSet` | Piesele de set nu se vând; le poți topi. | Piesele de relicvă nu se vând; le poți topi. |
| `game.upgProtected` |  Pecetea de Ocrotire a păstrat nivelul. |  Warding Seal a păstrat nivelul. |
| `game.pickSet` | Alege un set deblocat. | Alege o relicvă deblocată. |
| `game.noPiece` | Setul nu are această piesă. | Relicva nu are această piesă. |
| `game.rebornCant` | Nu îndeplinești condițiile Renașterii. | Nu îndeplinești condițiile Ascension. |
| `game.reborn` | Renașterea 2!  _(exemplu, argument: 2)_ | Ascension · RESONANT!  _(exemplu, argument: 2)_ |
| `game.rebornAnn` | Renașterea 2  _(exemplu, argument: 2)_ | Ascension · RESONANT  _(exemplu, argument: 2)_ |
| `game.rebornAnnSub` | Phoenixul și-a recăpătat o pană · setul X s-a deschis  _(exemplu, argument: X)_ | Relicvă nouă: X  _(exemplu, argument: X)_ |
| `game.unknownDepth` | Adânc necunoscut. | Descent Chamber necunoscută. |
| `game.bossDownSub` | Adâncul e curățat | Descent Chamber curățată |
| `game.bossSpiral` | Vrăjitoarea țese o spirală! | Gardianul țese o spirală! |

## Raritatea pieselor de set

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `rar.set` | Obiect de set | Piesă de relicvă |

## Sovereign Relics: nume, lore, piese, texte de bonus

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `sets.jar.n` | Jarul Pustnicului | Relic of Draevor – Kindled Matter |
| `sets.jar.lore` | Un sihastru a ars în ocne, dar flacăra lui n-a murit. | Unelte ale celui care a turnat lumea; materia își amintește focul care a modelat-o. |
| `sets.jar.pieces.weapon` | Lampa Pustnicului | Draevor's Kindling Rod |
| `sets.jar.pieces.helm` | Coiful de Cenușă | Helm of Cooling Slag |
| `sets.jar.pieces.armor` | Zalele Pârjolite | Scorched Mail of Draevor |
| `sets.jar.pieces.gloves` | Mănușile Scânteii | Sparkwright Gauntlets |
| `sets.jar.pieces.amulet` | Talismanul de Jar | Ember Core Talisman |
| `sets.jar.bonus.3.procFireball` | 15% șansă ca atacul de bază să arunce o Sferă de foc gratuită. | 15% șansă ca atacul de bază să arunce un Fire Orb gratuit. |
| `sets.jar.bonus.5.fbSplit` | Sfera de foc se desparte în 3 proiectile. | Fire Orb se desparte în 3 proiectile. |
| `sets.jar.bonus.5.fbRadius` | Raza exploziei de foc crește cu 40%. | Raza exploziei Fire Orb crește cu 40%. |
| `sets.jar.awaken.procFireball` | Șansa de Sferă de foc gratuită crește la 30%. | Șansa de Fire Orb gratuit crește la 30%. |
| `sets.ger.n` | Bastionul Ghețarului | Relic of Ithrael – Frozen Memory |
| `sets.ger.lore` | Zidit din gheața care nu se topește niciodată. | Gheața păstrează intact tot ce a fost; cine o poartă nu uită și nu cedează. |
| `sets.ger.pieces.weapon` | Lama Ghețarului | Blade of Kept Memory |
| `sets.ger.pieces.helm` | Coiful de Chiciură | Rimebound Helm |
| `sets.ger.pieces.armor` | Platoșa Ghețarului | Plate of Remembrance |
| `sets.ger.pieces.boots` | Cizmele Polare | Stillfrost Greaves |
| `sets.ger.pieces.ring` | Inelul Iernii | Ring of the Long Winter |
| `sets.ger.bonus.3.frostCdr` | Nova de gheață se reîncarcă cu 30% mai repede. | Frost Nova se reîncarcă cu 30% mai repede. |
| `sets.ger.bonus.5.frostDouble` | Nova de gheață provoacă daune duble. | Frost Nova provoacă daune duble. |
| `sets.ger.bonus.5.frostVuln` | Inamicii loviți de Nova primesc +20% daune. | Inamicii loviți de Frost Nova primesc +20% daune. |
| `sets.furtuna.n` | Cântecul Vijeliei | Relic of Aureth – Stolen Hours |
| `sets.furtuna.lore` | Vânătorul care a tras în fulger și l-a prins. | Săgeți trase în clipe furate dintre secunde. |
| `sets.furtuna.pieces.weapon` | Arcul Tunetului | Aureth's Hourbow |
| `sets.furtuna.pieces.gloves` | Mănușile Descărcării | Gauntlets of the Quick Second |
| `sets.furtuna.pieces.boots` | Pașii Vijeliei | Stridesteal Boots |
| `sets.furtuna.pieces.ring` | Inelul Scânteii | Ring of Borrowed Time |
| `sets.furtuna.pieces.amulet` | Pandantivul Norilor | Pendant of the Storm Hour |
| `sets.furtuna.bonus.3.procChain` | 12% șansă ca atacul să declanșeze gratuit Lanț de fulger. | 12% șansă ca atacul să declanșeze gratuit Chain Lightning. |
| `sets.furtuna.bonus.5.chainJumps` | Lanțul de fulger sare de încă 3 ori. | Chain Lightning sare de încă 3 ori. |
| `sets.furtuna.awaken.procChain` | Șansa de fulger gratuit crește la 25%. | Șansa de Chain Lightning gratuit crește la 25%. |
| `sets.umbra.n` | Pașii Amurgului | Relic of Maltheron – Last Breath |
| `sets.umbra.lore` | Nimeni nu i-a văzut chipul; doar rănile. | Lama care știe când se termină o viață. |
| `sets.umbra.pieces.weapon` | Lama Amurgului | Maltheron's Final Edge |
| `sets.umbra.pieces.helm` | Masca fără Chip | Faceless Mourning Mask |
| `sets.umbra.pieces.gloves` | Ghearele Nopții | Talons of the Last Hour |
| `sets.umbra.pieces.boots` | Tălpile Tăcerii | Soles of Quiet Endings |
| `sets.umbra.pieces.ring` | Inelul Ultimei Răsuflări | Ring of the Last Breath |
| `sets.umbra.bonus.3.dashInvuln` | Saltul te face invulnerabil încă 1 secundă. | Abyss Step te face invulnerabil încă 1 secundă. |
| `sets.sange.n` | Răsuflarea Roșie | Relic of Syrelath – Living Wound |
| `sets.sange.lore` | Fiecare picătură vărsată se întoarce acasă. | Rana care se vindecă hrănindu-se din alții. |
| `sets.sange.pieces.weapon` | Securea Roșie | Syrelath's Living Axe |
| `sets.sange.pieces.helm` | Coroana Lacomă | Crown of Hunger |
| `sets.sange.pieces.armor` | Mantia Purpurie | Mantle of Open Veins |
| `sets.sange.pieces.gloves` | Strânsoarea Sângerie | Grip of the Blooming Wound |
| `sets.sange.pieces.amulet` | Pecetea Răsuflării | Heartseed Seal |
| `sets.sange.bonus.5.whirlDmg` | Lovitura circulară: +60% daune. | Whirling Strike: +60% daune. |
| `sets.sange.bonus.5.whirlRadius` | Raza Loviturii circulare crește cu 35%. | Raza Whirling Strike crește cu 35%. |
| `sets.sange.awaken.whirlDmg` | Lovitura circulară: încă +60% daune. | Whirling Strike: încă +60% daune. |
| `sets.morvan.n` | Aripile Phoenixului | Relic of Varkhen – Dominion |
| `sets.morvan.lore` | Țesute din penele pe care Phoenixul le-a primit înapoi. | Varkhen a pus lanț fiecărui element. Când Ancorele s-au rupt, lanțurile au rămas, așteptând o nouă voință. |
| `sets.morvan.pieces.weapon` | Sceptrul Renașterii | Varkhen's Scepter of Command |
| `sets.morvan.pieces.helm` | Coroana de Jar | Crown of Dominion |
| `sets.morvan.pieces.armor` | Pieptarul Penelor | Dominion Plate |
| `sets.morvan.pieces.ring` | Inelul Cenușii | Seal of Will |
| `sets.morvan.pieces.amulet` | Ochiul Phoenixului | Eye of Varkhen |
| `sets.morvan.bonus.3.procFireball` | 12% șansă de Sferă de foc gratuită la atac. | 12% șansă de Fire Orb gratuit la atac. |
| `sets.morvan.bonus.3.procChain` | 12% șansă de Lanț de fulger gratuit la atac. | 12% șansă de Chain Lightning gratuit la atac. |
| `sets.morvan.bonus.3.frostVuln` | Inamicii loviți de Nova primesc +25% daune. | Inamicii loviți de Frost Nova primesc +25% daune. |
| `sets.morvan.bonus.5.fbSplit` | Sfera de foc se desparte în 3. | Fire Orb se desparte în 3. |
| `sets.morvan.bonus.5.chainJumps` | Lanțul de fulger sare de încă 4 ori. | Chain Lightning sare de încă 4 ori. |
| `sets.morvan.bonus.5.frostDouble` | Nova de gheață provoacă daune duble. | Frost Nova provoacă daune duble. |
| `sets.morvan.awaken.procFireball` | Sfera de foc gratuită: 25%. | Fire Orb gratuit: 25%. |
| `sets.morvan.awaken.procChain` | Fulgerul gratuit: 25%. | Chain Lightning gratuit: 25%. |

## Obiecte legendare

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `leg.weapon/sword.n` | Ecoul lui Morvan | Echo of the First Silence |
| `leg.weapon/sword.p.procFireball` | Atacurile de bază au 20% șansă să lanseze gratuit o Sferă de foc. | Atacurile de bază au 20% șansă să lanseze gratuit un Fire Orb. |
| `leg.weapon/bow.n` | Coarda Vântului | Windstring |
| `leg.weapon/staff.n` | Toiagul Cenușii | Cinderstaff |
| `leg.weapon/axe.n` | Despicătorul de Munți | Mountaincleaver |
| `leg.amulet/-.n` | Inima Lipitorii | Leechheart |
| `leg.gloves/-.n` | Strânsoarea Ghețarului | Glacier's Grip |
| `leg.gloves/-.p.frostCdr` | Nova de gheață se reîncarcă de 2× mai repede. | Frost Nova se reîncarcă de 2× mai repede. |
| `leg.gloves/-.p.frostDouble` | Nova de gheață provoacă daune duble. | Frost Nova provoacă daune duble. |
| `leg.ring/-.n` | Pecetea Fulgerului | Thunderseal |
| `leg.ring/-.p.chainJumps` | Lanțul de fulger sare de încă 3 ori. | Chain Lightning sare de încă 3 ori. |
| `leg.armor/-.n` | Vârtejul de Oțel | Steel Maelstrom |
| `leg.armor/-.p.whirlDmg` | Lovitura circulară: +80% daune. | Whirling Strike: +80% daune. |
| `leg.armor/-.p.whirlRadius` | Lovitura circulară: rază +25%. | Whirling Strike: rază +25%. |
| `leg.boots/-.n` | Pașii Umbrei | Shadowstep Greaves |
| `leg.boots/-.p.dashInvuln` | Saltul te face invulnerabil încă 1,2 secunde. | Abyss Step te face invulnerabil încă 1,2 secunde. |
| `leg.helm/-.n` | Coroana Jarului | Kilnhelm |
| `leg.helm/-.p.fbRadius` | Exploziile Sferei de foc sunt cu 60% mai mari. | Exploziile Fire Orb sunt cu 60% mai mari. |

## Descent Chambers și boși

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `dungeons.d1.n` | Fântâna Secată | The Dry Cistern |
| `dungeons.d1.bossN` | Fântânarul | The Cistern Warden |
| `dungeons.d1.bossT` | Cel care a căzut primul | First to Fall |
| `dungeons.d2.n` | Vatra Stinsă | The Cold Hearth |
| `dungeons.d2.bossN` | Tăciunea | Saint Isveth |
| `dungeons.d2.bossT` | Torcătoarea de scântei | Who Prayed to the Furnace |
| `dungeons.d3.n` | Ocna de Chiciură | Rimehold Pit |
| `dungeons.d3.bossN` | Bătrânul Ocnei | The Frozen Herald |
| `dungeons.d3.bossT` | Paznicul sării înghețate | Keeper of the Salt Ice |
| `dungeons.d4.n` | Hrubele Ocnașilor | The Convict Galleries |
| `dungeons.d4.bossN` | Căpitanul Ocnașilor | Drazhul, Iron Devourer |
| `dungeons.d4.bossT` | Lanțul nu l-a ținut | No Chain Held Him |
| `dungeons.d5.n` | Cuptorul Clopotarilor | Bellwright's Furnace |
| `dungeons.d5.bossN` | Clopotărița Arsă | Eryndra, Keeper of Lost Hours |
| `dungeons.d5.bossT` | Bate a foc | Tolls the Burning Hour |
| `dungeons.d6.n` | Lacul de Sub Munte | The Undermere |
| `dungeons.d6.bossN` | Cel Fără Răsuflare | The Furnace Beast |
| `dungeons.d6.bossT` | Doarme sub gheața neagră | Sleeps Beneath Black Ice |
| `dungeons.d7.n` | Moara Fără Râu | The Riverless Mill |
| `dungeons.d7.bossN` | Morarul de Oase | Varkhen's Remnant |
| `dungeons.d7.bossT` | Macină ce găsește | Grinds What It Finds |
| `dungeons.d8.n` | Gura Zmeului | The Ember Maw |
| `dungeons.d8.bossN` | Mireasa Zmeului | The Nameless Choir |
| `dungeons.d8.bossT` | Nuntă de jar | A Wedding of Embers |
| `dungeons.d9.n` | Orga de Gheață | The Frozen Organ |
| `dungeons.d9.bossN` | Organistul Înghețat | Orvaleth, the Cinder King |
| `dungeons.d9.bossT` | Cântă doar o notă | Plays a Single Note |
| `dungeons.d10.n` | Arhiva Lanternelor | Archive of Spent Lights |
| `dungeons.d10.bossN` | Arhivarul Orb | The First Anchor-Bearer |
| `dungeons.d10.bossT` | Ține minte fiecare flacără stinsă | Remembers Every Extinguished Light |
| `dungeons.d11.n` | Forja Fără Fund | The Endless Anvil |
| `dungeons.d11.bossN` | Fierăreasa Fără Somn | The Regent of Spent Fires |
| `dungeons.d11.bossT` | Nu lasă nicio vatră rece | Lets No Hearth Grow Cold |
| `dungeons.d12.n` | Inima lui Morvan | The Abyssal Throne |
| `dungeons.d12.bossN` | Morvan | The Abyss |
| `dungeons.d12.bossT` | Cel din Adânc | It Is Alive |

## Tipuri generice de boss

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `bosses.bone.n` | Străjerul de Oase | Bone Sentinel |
| `bosses.witch.n` | Vrăjitoarea Cenușie | Ashen Weaver |
| `bosses.ice.n` | Colosul de Gheață | Frost Colossus |

## Abyssal Essences (materiale)

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `mats.stone` | Cremene | Anchor Shard |
| `mats.praf` | Pulbere de Felinar | Abyssal Dust |
| `mats.cristal` | Lacrimă de Sare | Silence Crystal |
| `mats.esenta` | Pană de Phoenix | Resonant Core |
| `mats.protect` | Pecete de Ocrotire | Warding Seal |
| `mats.luck` | Potcoava Norocului | Thread of Aureth |

## Fierturi

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `elixirs.eFurie.n` | Fiertura Furiei | Draught of Fury |
| `elixirs.eNoroc.n` | Fiertura Norocului | Draught of Fortune |
| `elixirs.eMinte.n` | Fiertura Minții | Draught of Insight |

## Negustori și obiecte de magazin

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `shops.negustor.n` | Zaharia, negustorul de drum | Hesk, the Wayside Trader |
| `shops.fierar.n` | Meșterul Iorga | Master Thorne of the Crucible |
| `shops.fierar.items.stone.n` | Cremene | Anchor Shard |
| `shops.fierar.items.stone10.n` | 10 Cremeni | 10 Anchor Shards |
| `shops.fierar.items.protect.n` | Pecete de Ocrotire | Warding Seal |
| `shops.fierar.items.luck.n` | Potcoava Norocului | Thread of Aureth |
| `shops.alchimist.n` | Alchimista Sanda | Isolde the Distiller |
| `shops.alchimist.items.praf.n` | Pulbere de Felinar | Abyssal Dust |
| `shops.alchimist.items.cristal.n` | Lacrimă de Sare | Silence Crystal |
| `shops.alchimist.items.cristalE.n` | Lacrimă de Sare | Silence Crystal |
| `shops.alchimist.items.eFurie.n` | Fiertura Furiei | Draught of Fury |
| `shops.alchimist.items.eNoroc.n` | Fiertura Norocului | Draught of Fortune |
| `shops.alchimist.items.eMinte.n` | Fiertura Minții | Draught of Insight |
| `shops.alchimist.items.setBox.n` | Cufăr de set | Cufăr de relicvă |
| `shops.alchimist.items.setBox.d` | Alegi setul (deblocat) și piesa | Alegi relicva (deblocată) și piesa |

## Abilități

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `sk.whirl.n` | Lovitură circulară | Whirling Strike |
| `sk.fireball.n` | Sferă de foc | Fire Orb |
| `sk.fireball.desc` | O sferă de foc care explodează la impact: 200% daune de foc în zonă.  _(exemplu, argument: 1)_ | Un orb de foc care explodează la impact: 200% daune de foc în zonă.  _(exemplu, argument: 1)_ |
| `sk.frost.n` | Nova de gheață | Frost Nova |
| `sk.chain.n` | Lanț de fulger | Chain Lightning |
| `sk.dash.n` | Salt | Abyss Step |
| `sk.vigor.n` | Vigoare | Vigor |
| `sk.precision.n` | Precizie | Precision |

## Creaturi

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `en.skeleton` | Ocnaș Uscat | Fallen Husk |
| `en.bat` | Fâlfâitor | Aberrant Flitter |
| `en.archer` | Țintaș de Sare | Fallen Saltbow |
| `en.brute` | Hoitar | Aberrant Gorger |
| `en.caster` | Descântătoare | Awakened Chanter |

## Afixe de elită

| Cale | Azi | VELTHARIS |
| --- | --- | --- |
| `eliteAff.iute` | Iute | Swift |
| `eliteAff.ferecat` | Ferecat | Ironclad |
| `eliteAff.fumegand` | Fumegând | Smoldering |
| `eliteAff.insetat` | Însetat | Thirsting |

## Neschimbate (decizie)

- Numele generice ale obiectelor (`STR.gen`: sufixe magice, nume rare, sabia de start), inclusiv „Cenușii” (decizia D-1).
- Tipurile de arme și armuri, sloturile, raritățile (în afară de „Obiect de set”), etichetele de statistici, butoanele și restul interfeței în română.
- Tab-urile Erou, Rucsac, Târg, Abilități, Setări; ecranul de moarte („Felinarul a pâlpâit”).
- Titlurile tipurilor generice de boss (`STR.bosses.*.title`): nu apar în joc, fiindcă toate camerele au boss propriu.

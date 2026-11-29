/* Adâncurile lui Morvan — v3 data tables */
(function(){
'use strict';
const SLOTS=['weapon','helm','armor','gloves','boots','ring','amulet'];
const SLOTNAME={weapon:'Armă',helm:'Coif',armor:'Armură',gloves:'Mănuși',boots:'Cizme',ring:'Inel',amulet:'Amuletă'};
const WEAP={
  sword:{tn:'Sabie',names:['Sabie scurtă','Spadă','Sabie de cavaler'],aps:1.5,range:46,arc:1.8,dmgF:1},
  axe:{tn:'Topor',names:['Topor','Secure de luptă','Bardă grea'],aps:1.0,range:52,arc:2.2,dmgF:1.45},
  bow:{tn:'Arc',names:['Arc scurt','Arc compus','Arc lung de tisă'],aps:1.55,range:0,arc:0,dmgF:.85},
  staff:{tn:'Toiag',names:['Toiag de stejar','Baston runic','Toiag de cristal'],aps:1.3,range:0,arc:0,dmgF:.8}
};
const ARM={
  helm:{tn:'Coif',names:['Coif','Coif cu nazal','Coif cu coarne'],ar:5},
  armor:{tn:'Armură',names:['Vestă de piele','Cămașă de zale','Platoșă'],ar:11},
  gloves:{tn:'Mănuși',names:['Mănuși de piele','Mănuși de zale','Mănuși de oțel'],ar:3},
  boots:{tn:'Cizme',names:['Cizme de piele','Cizme ferecate','Cizme de oțel'],ar:3},
  ring:{tn:'Inel',names:['Inel de argint','Inel de os','Inel de aur'],ar:0},
  amulet:{tn:'Amuletă',names:['Amuletă','Talisman','Medalion'],ar:0}
};
// flat:true → scales with tier exponentially; else mild % scaling
const AFFIX=[
  {k:'dmgPct',a:4,b:10},{k:'maxHp',a:8,b:18,flat:true},{k:'maxMp',a:5,b:12,flat:true},
  {k:'armor',a:3,b:8,flat:true,no:['weapon']},{k:'crit',a:1,b:3},{k:'critDmg',a:6,b:15},
  {k:'aps',a:3,b:8,only:['weapon','gloves','ring','amulet']},{k:'ms',a:4,b:9,only:['boots']},
  {k:'lifeHit',a:1,b:2,flat:true},{k:'hpRegen',a:1,b:2,flat:true},{k:'mpRegen',a:1,b:2},
  {k:'fire',a:6,b:15},{k:'cold',a:6,b:15},{k:'light',a:6,b:15},
  {k:'cdr',a:2,b:5,only:['helm','amulet','ring','gloves']},{k:'gold',a:8,b:20}
];
const STAT_LBL={dmgPct:'+{v}% daune',maxHp:'+{v} viață',maxMp:'+{v} mană',armor:'+{v} armură',armorPct:'+{v}% armură',
  crit:'+{v}% șansă critică',critDmg:'+{v}% daune critice',aps:'+{v}% viteză de atac',ms:'+{v}% viteză de mișcare',
  lifeHit:'+{v} viață la fiecare lovitură',hpRegen:'+{v} viață pe secundă',mpRegen:'+{v} mană pe secundă',
  fire:'+{v}% daune de foc',cold:'+{v}% daune de gheață',light:'+{v}% daune de fulger',cdr:'-{v}% timp de reîncărcare',gold:'+{v}% aur găsit'};
const RAR={common:{n:'Comun',c:'#9b968b'},magic:{n:'Magic',c:'#5a92e0'},rare:{n:'Rar',c:'#e6c445'},
  set:{n:'Obiect de set',c:'#43c27e'},legendary:{n:'Legendar',c:'#f07a2a'}};
const P=(power,value,d,thr)=>thr?{power,value,thr,d}:{power,value,d};
const LEG=[
  {slot:'weapon',wtype:'sword',n:'Ecoul lui Morvan',powers:[P('procFireball',20,'Atacurile de bază au 20% șansă să lanseze gratuit o Sferă de foc.')]},
  {slot:'weapon',wtype:'bow',n:'Coarda Vântului',powers:[P('multishot',2,'Tragi încă 2 săgeți deodată.')]},
  {slot:'weapon',wtype:'staff',n:'Toiagul Cenușii',powers:[P('pierce',3,'Proiectilele străpung 3 inamici.')]},
  {slot:'weapon',wtype:'axe',n:'Despicătorul de Munți',powers:[P('cleave360',1,'Atacurile corp la corp lovesc în cerc complet.')]},
  {slot:'amulet',n:'Inima Lipitorii',powers:[P('lifesteal',3,'3% din daune se întorc ca viață.')]},
  {slot:'gloves',n:'Strânsoarea Ghețarului',powers:[P('frostCdr',50,'Nova de gheață se reîncarcă de 2× mai repede.'),P('frostDouble',1,'Nova de gheață provoacă daune duble.')]},
  {slot:'ring',n:'Pecetea Fulgerului',powers:[P('chainJumps',3,'Lanțul de fulger sare de încă 3 ori.')]},
  {slot:'armor',n:'Vârtejul de Oțel',powers:[P('whirlDmg',80,'Lovitura circulară: +80% daune.'),P('whirlRadius',25,'Lovitura circulară: rază +25%.')]},
  {slot:'boots',n:'Pașii Umbrei',powers:[P('dashInvuln',1.2,'Saltul te face invulnerabil încă 1,2 secunde.')]},
  {slot:'helm',n:'Coroana Jarului',powers:[P('fbRadius',60,'Exploziile Sferei de foc sunt cu 60% mai mari.')]}
];
const SETS=[
 {id:'jar',r:0,nt:3,n:'Jarul Pustnicului',color:'#ff6a2a',lore:'Un sihastru a ars în cripte, dar flacăra lui n-a murit.',
  pieces:{weapon:{wtype:'staff',n:'Toiagul Pustnicului',stats:{dmgPct:18,fire:15,maxMp:30}},helm:{n:'Gluga de Cenușă',stats:{maxHp:40,fire:10,mpRegen:1.5}},
   armor:{n:'Rasa Pârjolită',stats:{maxHp:70,armor:12,fire:8}},gloves:{n:'Mănușile Scânteii',stats:{aps:6,fire:10}},amulet:{n:'Talismanul de Jar',stats:{cdr:6,fire:12,maxMp:20}}},
  bonuses:{2:{stats:{fire:20}},3:{powers:[P('procFireball',15,'15% șansă ca atacul de bază să arunce o Sferă de foc gratuită.')]},
   5:{powers:[P('fbSplit',3,'Sfera de foc se desparte în 3 proiectile.'),P('fbRadius',40,'Raza exploziei de foc crește cu 40%.')]}},
  awaken:{stats:{fire:50,cdr:10},powers:[P('procFireball',15,'Șansa de Sferă de foc gratuită crește la 30%.')]}},
 {id:'ger',r:1,nt:5,n:'Bastionul Ghețarului',color:'#7fd4ff',lore:'Zidit din gheața care nu se topește niciodată.',
  pieces:{weapon:{wtype:'sword',n:'Lama Ghețarului',stats:{dmgPct:20,cold:15,maxHp:60}},helm:{n:'Coiful de Chiciură',stats:{maxHp:120,armor:20}},
   armor:{n:'Platoșa Ghețarului',stats:{maxHp:200,armorPct:15,cold:8}},boots:{n:'Cizmele Polare',stats:{maxHp:80,ms:6,armor:12}},ring:{n:'Inelul Iernii',stats:{cold:15,hpRegen:4,cdr:5}}},
  bonuses:{2:{stats:{armorPct:20,cold:15}},3:{powers:[P('dmgReduce',12,'Primești cu 12% mai puține daune.'),P('frostCdr',30,'Nova de gheață se reîncarcă cu 30% mai repede.')]},
   5:{powers:[P('frostDouble',1,'Nova de gheață provoacă daune duble.'),P('frostVuln',20,'Inamicii loviți de Nova primesc +20% daune.'),P('thorns',30,'Reflectă 30% din daunele primite corp la corp.')]}},
  awaken:{stats:{armorPct:30},powers:[P('dmgReduce',8,'Încă 8% reducere a daunelor primite.')]}},
 {id:'furtuna',r:2,nt:7,n:'Cântecul Vijeliei',color:'#ffe14a',lore:'Vânătorul care a tras în fulger și l-a prins.',
  pieces:{weapon:{wtype:'bow',n:'Arcul Tunetului',stats:{dmgPct:22,light:18,aps:8}},gloves:{n:'Mănușile Descărcării',stats:{aps:10,crit:3}},
   boots:{n:'Pașii Vijeliei',stats:{ms:10,aps:5}},ring:{n:'Inelul Scânteii',stats:{light:15,critDmg:15}},amulet:{n:'Pandantivul Norilor',stats:{light:12,cdr:6,maxMp:40}}},
  bonuses:{2:{stats:{aps:15,light:15}},3:{powers:[P('multishot',2,'Atacul de bază trage încă 2 săgeți.'),P('procChain',12,'12% șansă ca atacul să declanșeze gratuit Lanț de fulger.')]},
   5:{stats:{ms:10},powers:[P('chainJumps',3,'Lanțul de fulger sare de încă 3 ori.'),P('pierce',2,'Săgețile străpung 2 inamici.')]}},
  awaken:{stats:{aps:20},powers:[P('procChain',13,'Șansa de fulger gratuit crește la 25%.')]}},
 {id:'umbra',r:3,nt:9,n:'Pașii Amurgului',color:'#a05cff',lore:'Nimeni nu i-a văzut chipul; doar rănile.',
  pieces:{weapon:{wtype:'sword',n:'Lama Amurgului',stats:{dmgPct:25,crit:5,critDmg:25}},helm:{n:'Masca fără Chip',stats:{crit:4,maxHp:150}},
   gloves:{n:'Ghearele Nopții',stats:{aps:8,critDmg:30}},boots:{n:'Tălpile Tăcerii',stats:{ms:12,crit:3}},ring:{n:'Inelul Ultimei Răsuflări',stats:{critDmg:35,dmgPct:10}}},
  bonuses:{2:{stats:{crit:8,critDmg:40}},3:{powers:[P('execute',60,'+60% daune împotriva inamicilor sub 30% viață.',30),P('dashInvuln',1,'Saltul te face invulnerabil încă 1 secundă.')]},
   5:{stats:{critDmg:60},powers:[P('bossDmg',35,'+35% daune împotriva boșilor.'),P('stunChance',10,'10% șansă să amețești ținta la lovire.')]}},
  awaken:{powers:[P('execute',40,'Execuția: +100% daune sub 40% viață.',40)]}},
 {id:'sange',r:4,nt:11,n:'Răsuflarea Roșie',color:'#d0103a',lore:'Fiecare picătură vărsată se întoarce acasă.',
  pieces:{weapon:{wtype:'axe',n:'Securea Roșie',stats:{dmgPct:28,lifeHit:25}},helm:{n:'Coroana Însetată',stats:{maxHp:300,lifeHit:15}},
   armor:{n:'Mantia Purpurie',stats:{maxHp:450,armorPct:12,hpRegen:15}},gloves:{n:'Strânsoarea Sângerie',stats:{aps:10,dmgPct:10}},amulet:{n:'Pecetea Răsuflării',stats:{maxHp:250,critDmg:30,cdr:8}}},
  bonuses:{2:{stats:{maxHp:600,aps:10}},3:{powers:[P('lifesteal',6,'Furi 6% din daunele provocate ca viață.'),P('cleave360',1,'Atacurile corp la corp lovesc în cerc complet.')]},
   5:{powers:[P('whirlDmg',60,'Lovitura circulară: +60% daune.'),P('whirlRadius',35,'Raza Loviturii circulare crește cu 35%.'),P('thorns',25,'Reflectă 25% din daunele primite corp la corp.')]}},
  awaken:{powers:[P('lifesteal',6,'Încă 6% furt de viață.'),P('whirlDmg',60,'Lovitura circulară: încă +60% daune.')]}},
 {id:'morvan',r:5,nt:12,n:'Aripile Phoenixului',color:'#ffb347',lore:'Țesute din penele pe care Phoenixul le-a primit înapoi.',
  pieces:{weapon:{wtype:'staff',n:'Sceptrul Renașterii',stats:{dmgPct:35,fire:20,cold:20,light:20}},helm:{n:'Coroana de Jar',stats:{maxHp:500,cdr:8,crit:4}},
   armor:{n:'Pieptarul Penelor',stats:{maxHp:700,armorPct:15,dmgPct:10}},ring:{n:'Inelul Cenușii',stats:{fire:15,cold:15,light:15}},amulet:{n:'Ochiul Phoenixului',stats:{cdr:10,critDmg:40,maxMp:80}}},
  bonuses:{2:{stats:{fire:25,cold:25,light:25,cdr:10}},3:{powers:[P('procFireball',12,'12% șansă de Sferă de foc gratuită la atac.'),P('procChain',12,'12% șansă de Lanț de fulger gratuit la atac.'),P('frostVuln',25,'Inamicii loviți de Nova primesc +25% daune.')]},
   5:{powers:[P('fbSplit',3,'Sfera de foc se desparte în 3.'),P('chainJumps',4,'Lanțul de fulger sare de încă 4 ori.'),P('frostDouble',1,'Nova de gheață provoacă daune duble.'),P('dmgReduce',15,'Primești cu 15% mai puține daune.'),P('bossDmg',25,'+25% daune împotriva boșilor.')]}},
  awaken:{stats:{cdr:10},powers:[P('procFireball',13,'Sfera de foc gratuită: 25%.'),P('procChain',13,'Fulgerul gratuit: 25%.')]}}
];
const DUNGEONS=[
 {id:'d1',n:'Fântâna Secată',bossN:'Fântânarul',bossT:'Cel care a căzut primul',theme:0,minLevel:1,minReborn:0,kills:30,boss:'bone',mobTier:1,mobs:['skeleton','bat']},
 {id:'d2',n:'Vatra Stinsă',bossN:'Tăciunea',bossT:'Torcătoarea de scântei',theme:1,minLevel:15,minReborn:0,kills:35,boss:'witch',mobTier:2,mobs:['bat','caster','skeleton']},
 {id:'d3',n:'Ocna de Chiciură',bossN:'Bătrânul Ocnei',bossT:'Paznicul sării înghețate',theme:2,minLevel:30,minReborn:0,kills:40,boss:'ice',mobTier:3,mobs:['skeleton','archer','brute'],gate:true},
 {id:'d4',n:'Hrubele Ocnașilor',bossN:'Căpitanul Ocnașilor',bossT:'Lanțul nu l-a ținut',theme:0,minLevel:1,minReborn:1,kills:40,boss:'bone',mobTier:4,mobs:['skeleton','archer','caster']},
 {id:'d5',n:'Cuptorul Clopotarilor',bossN:'Clopotărița Arsă',bossT:'Bate a foc',theme:1,minLevel:30,minReborn:1,kills:45,boss:'witch',mobTier:5,mobs:['caster','brute','bat'],gate:true},
 {id:'d6',n:'Lacul de Sub Munte',bossN:'Cel Fără Răsuflare',bossT:'Doarme sub gheața neagră',theme:2,minLevel:1,minReborn:2,kills:45,boss:'ice',mobTier:6,mobs:['archer','brute','bat']},
 {id:'d7',n:'Moara Fără Râu',bossN:'Morarul de Oase',bossT:'Macină ce găsește',theme:0,minLevel:35,minReborn:2,kills:50,boss:'bone',mobTier:7,mobs:['skeleton','brute','caster'],gate:true},
 {id:'d8',n:'Gura Zmeului',bossN:'Mireasa Zmeului',bossT:'Nuntă de jar',theme:1,minLevel:1,minReborn:3,kills:50,boss:'witch',mobTier:8,mobs:['caster','archer','brute']},
 {id:'d9',n:'Orga de Gheață',bossN:'Organistul Înghețat',bossT:'Cântă doar o notă',theme:2,minLevel:40,minReborn:3,kills:55,boss:'ice',mobTier:9,mobs:['archer','brute','bat','caster'],gate:true},
 {id:'d10',n:'Arhiva Lanternelor',bossN:'Arhivarul Orb',bossT:'Ține minte fiecare flacără stinsă',theme:0,minLevel:1,minReborn:4,kills:55,boss:'bone',mobTier:10,mobs:['skeleton','archer','brute','caster']},
 {id:'d11',n:'Forja Fără Fund',bossN:'Fierăreasa Fără Somn',bossT:'Nu lasă nicio vatră rece',theme:1,minLevel:45,minReborn:4,kills:60,boss:'witch',mobTier:11,mobs:['caster','brute','bat','archer'],gate:true},
 {id:'d12',n:'Inima lui Morvan',bossN:'Morvan',bossT:'Cel din Adânc',theme:2,minLevel:1,minReborn:5,kills:60,boss:'ice',mobTier:12,mobs:['skeleton','bat','archer','brute','caster']}
];
const MAX_LEVEL=[50,60,70,80,90,100];
const REBORN_BONUS=[{},
 {dmgPct:15,maxHp:150,gold:10},
 {dmgPct:35,maxHp:400,armorPct:10,gold:20,cdr:5},
 {dmgPct:60,maxHp:800,armorPct:20,crit:3,gold:30,cdr:5},
 {dmgPct:90,maxHp:1500,armorPct:30,crit:5,critDmg:25,gold:40,cdr:10},
 {dmgPct:130,maxHp:2500,armorPct:40,crit:8,critDmg:50,aps:10,ms:10,gold:50,cdr:10}];
const UPG={BONUS:[0,5,10,15,20,25,30,35,40,45,50,58,66,74,82,90],SUCC:[0,100,100,100,100,100,90,85,80,70,60,50,45,40,35,30],STONE:[0,1,1,1,2,2,2,3,3,4,4,5,6,7,8,10]};
const STAR={MUL:[1,1.15,1.32,1.52,1.75,2.0],COST:[null,{praf:10,cristal:0,esenta:0,gold:300},{praf:25,cristal:1,esenta:0,gold:800},{praf:50,cristal:3,esenta:0,gold:2000},{praf:80,cristal:6,esenta:2,gold:5000},{praf:120,cristal:10,esenta:5,gold:12000}]};
const MATS={stone:{n:'Cremene',c:'#b9c2cc'},praf:{n:'Pulbere de Felinar',c:'#7fd6e6'},cristal:{n:'Lacrimă de Sare',c:'#b48cff'},
  esenta:{n:'Pană de Phoenix',c:'#ff6a2b'},protect:{n:'Pecete de Ocrotire',c:'#e8d9a8'},luck:{n:'Potcoava Norocului',c:'#71d088'}};
const ELIXIRS={eFurie:{k:'furie',n:'Fiertura Furiei',d:'+25% daune, 3 coborâri'},eNoroc:{k:'noroc',n:'Fiertura Norocului',d:'+50% aur și +25% obiecte, 3 coborâri'},eMinte:{k:'minte',n:'Fiertura Minții',d:'+50% experiență, 3 coborâri'}};
const SHOPS={
 negustor:{n:'Zaharia, negustorul de drum',items:[
  {id:'pot',n:'Poțiune de viață',d:'Vindecă 40% din viață',cur:'gold',price:T=>20*T},
  {id:'pot10',n:'Pachet de 10 poțiuni',cur:'gold',price:T=>180*T},
  {id:'gearMagic',n:'Echipament magic (aleator)',cur:'gold',price:T=>Math.round(150*Math.pow(T,1.3)),stock:4},
  {id:'gearRare',n:'Echipament rar (aleator)',cur:'gold',price:T=>Math.round(600*Math.pow(T,1.3)),stock:2}]},
 fierar:{n:'Meșterul Iorga',items:[
  {id:'stone',n:'Cremene',cur:'gold',price:T=>80*T},
  {id:'stone10',n:'10 Cremeni',cur:'gold',price:T=>720*T},
  {id:'protect',n:'Pecete de Ocrotire',d:'La +10 și peste, eșecul nu mai scade nivelul',cur:'gold',price:T=>1500*T},
  {id:'luck',n:'Potcoava Norocului',d:'+10% șansă la o încercare',cur:'gold',price:T=>800*T}]},
 alchimist:{n:'Alchimista Sanda',items:[
  {id:'praf',n:'Pulbere de Felinar',cur:'gold',price:T=>150*T,stock:20},
  {id:'cristal',n:'Lacrimă de Sare',cur:'gold',price:T=>5000*T},
  {id:'cristalE',n:'Lacrimă de Sare',cur:'esenta',price:()=>3},
  {id:'eFurie',n:'Fiertura Furiei',d:ELIXIRS.eFurie.d,cur:'gold',price:T=>400*T},
  {id:'eNoroc',n:'Fiertura Norocului',d:ELIXIRS.eNoroc.d,cur:'gold',price:T=>500*T},
  {id:'eMinte',n:'Fiertura Minții',d:ELIXIRS.eMinte.d,cur:'gold',price:T=>600*T},
  {id:'respec',n:'Resetare abilități',cur:'gold',price:T=>200*T},
  {id:'setBox',n:'Cufăr de set',d:'Alegi setul (deblocat) și piesa',cur:'esenta',price:()=>8}]}
};
const SK={
  whirl:{n:'Lovitură circulară',key:'1',mp:12,cd:4,desc:r=>`Rotești arma și lovești toți inamicii din jur: ${Math.round((1.6+.3*(r-1))*100)}% din daunele armei.`},
  fireball:{n:'Sferă de foc',key:'2',mp:9,cd:.8,desc:r=>`O sferă de foc care explodează la impact: ${Math.round((2+.35*(r-1))*100)}% daune de foc în zonă.`},
  frost:{n:'Nova de gheață',key:'3',mp:16,cd:8,desc:r=>`Un val de ger: ${Math.round((1+.25*(r-1))*100)}% daune de gheață și încetinire 50% timp de 3s.${r>=3?' Îngheață inamicii 1s.':' De la rangul 3 îngheață inamicii.'}`},
  chain:{n:'Lanț de fulger',key:'4',mp:14,cd:2.5,desc:r=>`Un fulger care sare între ${2+r} inamici: ${Math.round((1.4+.25*(r-1))*100)}% daune de fulger fiecăruia.`},
  dash:{n:'Salt',key:'Spațiu',mp:5,cd:3,desc:r=>`Sari ${130+r*10} px și treci prin atacuri. Reîncărcare ${Math.max(1,3-.2*(r-1)).toFixed(1).replace('.',',')}s.`},
  vigor:{n:'Vigoare',passive:true,desc:r=>`Pasiv: +${8*r}% viață maximă.`},
  precision:{n:'Precizie',passive:true,desc:r=>`Pasiv: +${3*r}% șansă de lovitură critică.`}
};
const EN={
  skeleton:{n:'Ocnaș Uscat',hpM:1,dmgM:1,sp:72,r:12,ai:'melee',range:24,cd:1.2},
  bat:{n:'Fâlfâitor',hpM:.45,dmgM:.6,sp:135,r:9,ai:'melee',range:16,cd:.9},
  archer:{n:'Țintaș de Sare',hpM:.75,dmgM:.9,sp:62,r:11,ai:'ranged',cd:1.9,ps:240},
  brute:{n:'Hoitar',hpM:2.6,dmgM:1.8,sp:52,r:17,ai:'melee',range:30,cd:1.6},
  caster:{n:'Descântătoare',hpM:.9,dmgM:1.2,sp:58,r:11,ai:'ranged',cd:2.4,ps:150,homing:true}
};
const BOSSES={
  bone:{n:'Gardianul Osos',title:'Paznicul criptelor',sp:48,r:26},
  witch:{n:'Vrăjitoarea Cenușie',title:'Cea care țese spirale',sp:75,r:20},
  ice:{n:'Colosul de Gheață',title:'Inima înghețată',sp:44,r:30}
};
const AUTO_DEFAULT={on:true,targetPriority:'nearest',skills:{whirl:true,fireball:true,frost:true,chain:true,dash:true},
  potion:true,potionAt:40,repeat:true,next:false,autoSell:{common:true,magic:false,rare:false,legendary:false},autoProtect:true};
const ELITE_AFF=['Iute','Ferecat','Fumegând','Însetat'];
window.DATA={SLOTS,SLOTNAME,WEAP,ARM,AFFIX,STAT_LBL,RAR,LEG,SETS,DUNGEONS,MAX_LEVEL,REBORN_BONUS,UPG,STAR,MATS,SHOPS,SK,EN,BOSSES,AUTO_DEFAULT,ELIXIRS,ELITE_AFF};
})();

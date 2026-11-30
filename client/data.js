/* Adâncurile lui Morvan — v3 data tables */
(function(){
'use strict';
const S=window.STR; // toate textele vizibile: client/strings.ro.js
const SLOTS=['weapon','helm','armor','gloves','boots','ring','amulet'];
const SLOTNAME=S.slot;
const WEAP={
  sword:{tn:S.weap.sword.tn,names:S.weap.sword.names,aps:1.5,range:46,arc:1.8,dmgF:1},
  axe:{tn:S.weap.axe.tn,names:S.weap.axe.names,aps:1.0,range:52,arc:2.2,dmgF:1.45},
  bow:{tn:S.weap.bow.tn,names:S.weap.bow.names,aps:1.55,range:0,arc:0,dmgF:.85},
  staff:{tn:S.weap.staff.tn,names:S.weap.staff.names,aps:1.3,range:0,arc:0,dmgF:.8}
};
const ARM={
  helm:{tn:S.arm.helm.tn,names:S.arm.helm.names,ar:5},
  armor:{tn:S.arm.armor.tn,names:S.arm.armor.names,ar:11},
  gloves:{tn:S.arm.gloves.tn,names:S.arm.gloves.names,ar:3},
  boots:{tn:S.arm.boots.tn,names:S.arm.boots.names,ar:3},
  ring:{tn:S.arm.ring.tn,names:S.arm.ring.names,ar:0},
  amulet:{tn:S.arm.amulet.tn,names:S.arm.amulet.names,ar:0}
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
const STAT_LBL=S.stat;
const RAR={common:{n:S.rar.common,c:'#9b968b'},magic:{n:S.rar.magic,c:'#5a92e0'},rare:{n:S.rar.rare,c:'#e6c445'},
  set:{n:S.rar.set,c:'#43c27e'},legendary:{n:S.rar.legendary,c:'#f07a2a'}};
const P=(power,value,d,thr)=>thr?{power,value,thr,d}:{power,value,d};
const LEG=[
  {slot:'weapon',wtype:'sword',n:S.leg['weapon/sword'].n,powers:[P('procFireball',20,S.leg['weapon/sword'].p.procFireball)]},
  {slot:'weapon',wtype:'bow',n:S.leg['weapon/bow'].n,powers:[P('multishot',2,S.leg['weapon/bow'].p.multishot)]},
  {slot:'weapon',wtype:'staff',n:S.leg['weapon/staff'].n,powers:[P('pierce',3,S.leg['weapon/staff'].p.pierce)]},
  {slot:'weapon',wtype:'axe',n:S.leg['weapon/axe'].n,powers:[P('cleave360',1,S.leg['weapon/axe'].p.cleave360)]},
  {slot:'amulet',n:S.leg['amulet/-'].n,powers:[P('lifesteal',3,S.leg['amulet/-'].p.lifesteal)]},
  {slot:'gloves',n:S.leg['gloves/-'].n,powers:[P('frostCdr',50,S.leg['gloves/-'].p.frostCdr),P('frostDouble',1,S.leg['gloves/-'].p.frostDouble)]},
  {slot:'ring',n:S.leg['ring/-'].n,powers:[P('chainJumps',3,S.leg['ring/-'].p.chainJumps)]},
  {slot:'armor',n:S.leg['armor/-'].n,powers:[P('whirlDmg',80,S.leg['armor/-'].p.whirlDmg),P('whirlRadius',25,S.leg['armor/-'].p.whirlRadius)]},
  {slot:'boots',n:S.leg['boots/-'].n,powers:[P('dashInvuln',1.2,S.leg['boots/-'].p.dashInvuln)]},
  {slot:'helm',n:S.leg['helm/-'].n,powers:[P('fbRadius',60,S.leg['helm/-'].p.fbRadius)]}
];
const SETS=[
 {id:'jar',r:0,nt:3,n:S.sets.jar.n,color:'#ff6a2a',lore:S.sets.jar.lore,
  pieces:{weapon:{wtype:'staff',n:S.sets.jar.pieces.weapon,stats:{dmgPct:18,fire:15,maxMp:30}},helm:{n:S.sets.jar.pieces.helm,stats:{maxHp:40,fire:10,mpRegen:1.5}},
   armor:{n:S.sets.jar.pieces.armor,stats:{maxHp:70,armor:12,fire:8}},gloves:{n:S.sets.jar.pieces.gloves,stats:{aps:6,fire:10}},amulet:{n:S.sets.jar.pieces.amulet,stats:{cdr:6,fire:12,maxMp:20}}},
  bonuses:{2:{stats:{fire:20}},3:{powers:[P('procFireball',15,S.sets.jar.bonus[3].procFireball)]},
   5:{powers:[P('fbSplit',3,S.sets.jar.bonus[5].fbSplit),P('fbRadius',40,S.sets.jar.bonus[5].fbRadius)]}},
  awaken:{stats:{fire:50,cdr:10},powers:[P('procFireball',15,S.sets.jar.awaken.procFireball)]}},
 {id:'ger',r:1,nt:5,n:S.sets.ger.n,color:'#7fd4ff',lore:S.sets.ger.lore,
  pieces:{weapon:{wtype:'sword',n:S.sets.ger.pieces.weapon,stats:{dmgPct:20,cold:15,maxHp:60}},helm:{n:S.sets.ger.pieces.helm,stats:{maxHp:120,armor:20}},
   armor:{n:S.sets.ger.pieces.armor,stats:{maxHp:200,armorPct:15,cold:8}},boots:{n:S.sets.ger.pieces.boots,stats:{maxHp:80,ms:6,armor:12}},ring:{n:S.sets.ger.pieces.ring,stats:{cold:15,hpRegen:4,cdr:5}}},
  bonuses:{2:{stats:{armorPct:20,cold:15}},3:{powers:[P('dmgReduce',12,S.sets.ger.bonus[3].dmgReduce),P('frostCdr',30,S.sets.ger.bonus[3].frostCdr)]},
   5:{powers:[P('frostDouble',1,S.sets.ger.bonus[5].frostDouble),P('frostVuln',20,S.sets.ger.bonus[5].frostVuln),P('thorns',30,S.sets.ger.bonus[5].thorns)]}},
  awaken:{stats:{armorPct:30},powers:[P('dmgReduce',8,S.sets.ger.awaken.dmgReduce)]}},
 {id:'furtuna',r:2,nt:7,n:S.sets.furtuna.n,color:'#ffe14a',lore:S.sets.furtuna.lore,
  pieces:{weapon:{wtype:'bow',n:S.sets.furtuna.pieces.weapon,stats:{dmgPct:22,light:18,aps:8}},gloves:{n:S.sets.furtuna.pieces.gloves,stats:{aps:10,crit:3}},
   boots:{n:S.sets.furtuna.pieces.boots,stats:{ms:10,aps:5}},ring:{n:S.sets.furtuna.pieces.ring,stats:{light:15,critDmg:15}},amulet:{n:S.sets.furtuna.pieces.amulet,stats:{light:12,cdr:6,maxMp:40}}},
  bonuses:{2:{stats:{aps:15,light:15}},3:{powers:[P('multishot',2,S.sets.furtuna.bonus[3].multishot),P('procChain',12,S.sets.furtuna.bonus[3].procChain)]},
   5:{stats:{ms:10},powers:[P('chainJumps',3,S.sets.furtuna.bonus[5].chainJumps),P('pierce',2,S.sets.furtuna.bonus[5].pierce)]}},
  awaken:{stats:{aps:20},powers:[P('procChain',13,S.sets.furtuna.awaken.procChain)]}},
 {id:'umbra',r:3,nt:9,n:S.sets.umbra.n,color:'#a05cff',lore:S.sets.umbra.lore,
  pieces:{weapon:{wtype:'sword',n:S.sets.umbra.pieces.weapon,stats:{dmgPct:25,crit:5,critDmg:25}},helm:{n:S.sets.umbra.pieces.helm,stats:{crit:4,maxHp:150}},
   gloves:{n:S.sets.umbra.pieces.gloves,stats:{aps:8,critDmg:30}},boots:{n:S.sets.umbra.pieces.boots,stats:{ms:12,crit:3}},ring:{n:S.sets.umbra.pieces.ring,stats:{critDmg:35,dmgPct:10}}},
  bonuses:{2:{stats:{crit:8,critDmg:40}},3:{powers:[P('execute',60,S.sets.umbra.bonus[3].execute,30),P('dashInvuln',1,S.sets.umbra.bonus[3].dashInvuln)]},
   5:{stats:{critDmg:60},powers:[P('bossDmg',35,S.sets.umbra.bonus[5].bossDmg),P('stunChance',10,S.sets.umbra.bonus[5].stunChance)]}},
  awaken:{powers:[P('execute',40,S.sets.umbra.awaken.execute,40)]}},
 {id:'sange',r:4,nt:11,n:S.sets.sange.n,color:'#d0103a',lore:S.sets.sange.lore,
  pieces:{weapon:{wtype:'axe',n:S.sets.sange.pieces.weapon,stats:{dmgPct:28,lifeHit:25}},helm:{n:S.sets.sange.pieces.helm,stats:{maxHp:300,lifeHit:15}},
   armor:{n:S.sets.sange.pieces.armor,stats:{maxHp:450,armorPct:12,hpRegen:15}},gloves:{n:S.sets.sange.pieces.gloves,stats:{aps:10,dmgPct:10}},amulet:{n:S.sets.sange.pieces.amulet,stats:{maxHp:250,critDmg:30,cdr:8}}},
  bonuses:{2:{stats:{maxHp:600,aps:10}},3:{powers:[P('lifesteal',6,S.sets.sange.bonus[3].lifesteal),P('cleave360',1,S.sets.sange.bonus[3].cleave360)]},
   5:{powers:[P('whirlDmg',60,S.sets.sange.bonus[5].whirlDmg),P('whirlRadius',35,S.sets.sange.bonus[5].whirlRadius),P('thorns',25,S.sets.sange.bonus[5].thorns)]}},
  awaken:{powers:[P('lifesteal',6,S.sets.sange.awaken.lifesteal),P('whirlDmg',60,S.sets.sange.awaken.whirlDmg)]}},
 {id:'morvan',r:5,nt:12,n:S.sets.morvan.n,color:'#8e1c26',lore:S.sets.morvan.lore,
  pieces:{weapon:{wtype:'staff',n:S.sets.morvan.pieces.weapon,stats:{dmgPct:35,fire:20,cold:20,light:20}},helm:{n:S.sets.morvan.pieces.helm,stats:{maxHp:500,cdr:8,crit:4}},
   armor:{n:S.sets.morvan.pieces.armor,stats:{maxHp:700,armorPct:15,dmgPct:10}},ring:{n:S.sets.morvan.pieces.ring,stats:{fire:15,cold:15,light:15}},amulet:{n:S.sets.morvan.pieces.amulet,stats:{cdr:10,critDmg:40,maxMp:80}}},
  bonuses:{2:{stats:{fire:25,cold:25,light:25,cdr:10}},3:{powers:[P('procFireball',12,S.sets.morvan.bonus[3].procFireball),P('procChain',12,S.sets.morvan.bonus[3].procChain),P('frostVuln',25,S.sets.morvan.bonus[3].frostVuln)]},
   5:{powers:[P('fbSplit',3,S.sets.morvan.bonus[5].fbSplit),P('chainJumps',4,S.sets.morvan.bonus[5].chainJumps),P('frostDouble',1,S.sets.morvan.bonus[5].frostDouble),P('dmgReduce',15,S.sets.morvan.bonus[5].dmgReduce),P('bossDmg',25,S.sets.morvan.bonus[5].bossDmg)]}},
  awaken:{stats:{cdr:10},powers:[P('procFireball',13,S.sets.morvan.awaken.procFireball),P('procChain',13,S.sets.morvan.awaken.procChain)]}}
];
const DUNGEONS=[
 {id:'d1',n:S.dungeons.d1.n,bossN:S.dungeons.d1.bossN,bossT:S.dungeons.d1.bossT,theme:0,minLevel:1,minReborn:0,kills:30,boss:'bone',mobTier:1,mobs:['skeleton','bat']},
 {id:'d2',n:S.dungeons.d2.n,bossN:S.dungeons.d2.bossN,bossT:S.dungeons.d2.bossT,theme:1,minLevel:15,minReborn:0,kills:35,boss:'witch',mobTier:2,mobs:['bat','caster','skeleton']},
 {id:'d3',n:S.dungeons.d3.n,bossN:S.dungeons.d3.bossN,bossT:S.dungeons.d3.bossT,theme:2,minLevel:30,minReborn:0,kills:40,boss:'ice',mobTier:3,mobs:['skeleton','archer','brute'],gate:true},
 {id:'d4',n:S.dungeons.d4.n,bossN:S.dungeons.d4.bossN,bossT:S.dungeons.d4.bossT,theme:0,minLevel:1,minReborn:1,kills:40,boss:'bone',mobTier:4,mobs:['skeleton','archer','caster']},
 {id:'d5',n:S.dungeons.d5.n,bossN:S.dungeons.d5.bossN,bossT:S.dungeons.d5.bossT,theme:1,minLevel:30,minReborn:1,kills:45,boss:'witch',mobTier:5,mobs:['caster','brute','bat'],gate:true},
 {id:'d6',n:S.dungeons.d6.n,bossN:S.dungeons.d6.bossN,bossT:S.dungeons.d6.bossT,theme:2,minLevel:1,minReborn:2,kills:45,boss:'ice',mobTier:6,mobs:['archer','brute','bat']},
 {id:'d7',n:S.dungeons.d7.n,bossN:S.dungeons.d7.bossN,bossT:S.dungeons.d7.bossT,theme:0,minLevel:35,minReborn:2,kills:50,boss:'bone',mobTier:7,mobs:['skeleton','brute','caster'],gate:true},
 {id:'d8',n:S.dungeons.d8.n,bossN:S.dungeons.d8.bossN,bossT:S.dungeons.d8.bossT,theme:1,minLevel:1,minReborn:3,kills:50,boss:'witch',mobTier:8,mobs:['caster','archer','brute']},
 {id:'d9',n:S.dungeons.d9.n,bossN:S.dungeons.d9.bossN,bossT:S.dungeons.d9.bossT,theme:2,minLevel:40,minReborn:3,kills:55,boss:'ice',mobTier:9,mobs:['archer','brute','bat','caster'],gate:true},
 {id:'d10',n:S.dungeons.d10.n,bossN:S.dungeons.d10.bossN,bossT:S.dungeons.d10.bossT,theme:0,minLevel:1,minReborn:4,kills:55,boss:'bone',mobTier:10,mobs:['skeleton','archer','brute','caster']},
 {id:'d11',n:S.dungeons.d11.n,bossN:S.dungeons.d11.bossN,bossT:S.dungeons.d11.bossT,theme:1,minLevel:45,minReborn:4,kills:60,boss:'witch',mobTier:11,mobs:['caster','brute','bat','archer'],gate:true},
 {id:'d12',n:S.dungeons.d12.n,bossN:S.dungeons.d12.bossN,bossT:S.dungeons.d12.bossT,theme:2,minLevel:1,minReborn:5,kills:60,boss:'ice',mobTier:12,mobs:['skeleton','bat','archer','brute','caster']}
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
const MATS={stone:{n:S.mats.stone,c:'#b9c2cc'},praf:{n:S.mats.praf,c:'#9aa3c7'},cristal:{n:S.mats.cristal,c:'#b48cff'},
  esenta:{n:S.mats.esenta,c:'#a9d6e5'},protect:{n:S.mats.protect,c:'#e8d9a8'},luck:{n:S.mats.luck,c:'#71d088'}};
const ELIXIRS={eFurie:{k:'furie',n:S.elixirs.eFurie.n,d:S.elixirs.eFurie.d},eNoroc:{k:'noroc',n:S.elixirs.eNoroc.n,d:S.elixirs.eNoroc.d},eMinte:{k:'minte',n:S.elixirs.eMinte.n,d:S.elixirs.eMinte.d}};
const SHOPS={
 negustor:{n:S.shops.negustor.n,items:[
  {id:'pot',n:S.shops.negustor.items.pot.n,d:S.shops.negustor.items.pot.d,cur:'gold',price:T=>20*T},
  {id:'pot10',n:S.shops.negustor.items.pot10.n,cur:'gold',price:T=>180*T},
  {id:'gearMagic',n:S.shops.negustor.items.gearMagic.n,cur:'gold',price:T=>Math.round(150*Math.pow(T,1.3)),stock:4},
  {id:'gearRare',n:S.shops.negustor.items.gearRare.n,cur:'gold',price:T=>Math.round(600*Math.pow(T,1.3)),stock:2}]},
 fierar:{n:S.shops.fierar.n,items:[
  {id:'stone',n:S.shops.fierar.items.stone.n,cur:'gold',price:T=>80*T},
  {id:'stone10',n:S.shops.fierar.items.stone10.n,cur:'gold',price:T=>720*T},
  {id:'protect',n:S.shops.fierar.items.protect.n,d:S.shops.fierar.items.protect.d,cur:'gold',price:T=>1500*T},
  {id:'luck',n:S.shops.fierar.items.luck.n,d:S.shops.fierar.items.luck.d,cur:'gold',price:T=>800*T}]},
 alchimist:{n:S.shops.alchimist.n,items:[
  {id:'praf',n:S.shops.alchimist.items.praf.n,cur:'gold',price:T=>150*T,stock:20},
  {id:'cristal',n:S.shops.alchimist.items.cristal.n,cur:'gold',price:T=>5000*T},
  {id:'cristalE',n:S.shops.alchimist.items.cristalE.n,cur:'esenta',price:()=>3},
  {id:'eFurie',n:S.shops.alchimist.items.eFurie.n,d:ELIXIRS.eFurie.d,cur:'gold',price:T=>400*T},
  {id:'eNoroc',n:S.shops.alchimist.items.eNoroc.n,d:ELIXIRS.eNoroc.d,cur:'gold',price:T=>500*T},
  {id:'eMinte',n:S.shops.alchimist.items.eMinte.n,d:ELIXIRS.eMinte.d,cur:'gold',price:T=>600*T},
  {id:'respec',n:S.shops.alchimist.items.respec.n,cur:'gold',price:T=>200*T},
  {id:'setBox',n:S.shops.alchimist.items.setBox.n,d:S.shops.alchimist.items.setBox.d,cur:'esenta',price:()=>8}]}
};
const SK={
  whirl:{n:S.sk.whirl.n,key:'1',mp:12,cd:4,desc:S.sk.whirl.desc},
  fireball:{n:S.sk.fireball.n,key:'2',mp:9,cd:.8,desc:S.sk.fireball.desc},
  frost:{n:S.sk.frost.n,key:'3',mp:16,cd:8,desc:S.sk.frost.desc},
  chain:{n:S.sk.chain.n,key:'4',mp:14,cd:2.5,desc:S.sk.chain.desc},
  dash:{n:S.sk.dash.n,key:S.sk.dash.key,mp:5,cd:3,desc:S.sk.dash.desc},
  vigor:{n:S.sk.vigor.n,passive:true,desc:S.sk.vigor.desc},
  precision:{n:S.sk.precision.n,passive:true,desc:S.sk.precision.desc}
};
const EN={
  skeleton:{n:S.en.skeleton,hpM:1,dmgM:1,sp:72,r:12,ai:'melee',range:24,cd:1.2},
  bat:{n:S.en.bat,hpM:.45,dmgM:.6,sp:135,r:9,ai:'melee',range:16,cd:.9},
  archer:{n:S.en.archer,hpM:.75,dmgM:.9,sp:62,r:11,ai:'ranged',cd:1.9,ps:240},
  brute:{n:S.en.brute,hpM:2.6,dmgM:1.8,sp:52,r:17,ai:'melee',range:30,cd:1.6},
  caster:{n:S.en.caster,hpM:.9,dmgM:1.2,sp:58,r:11,ai:'ranged',cd:2.4,ps:150,homing:true}
};
const BOSSES={
  bone:{n:S.bosses.bone.n,title:S.bosses.bone.title,sp:48,r:26},
  witch:{n:S.bosses.witch.n,title:S.bosses.witch.title,sp:75,r:20},
  ice:{n:S.bosses.ice.n,title:S.bosses.ice.title,sp:44,r:30}
};
const AUTO_DEFAULT={on:true,targetPriority:'nearest',skills:{whirl:true,fireball:true,frost:true,chain:true,dash:true},
  potion:true,potionAt:40,repeat:true,next:false,autoSell:{common:true,magic:false,rare:false,legendary:false},autoProtect:true};
const ELITE_AFF=['iute','ferecat','fumegand','insetat']; // id-uri; numele afișate: S.eliteAff
window.DATA={SLOTS,SLOTNAME,WEAP,ARM,AFFIX,STAT_LBL,RAR,LEG,SETS,DUNGEONS,MAX_LEVEL,REBORN_BONUS,UPG,STAR,MATS,SHOPS,SK,EN,BOSSES,AUTO_DEFAULT,ELIXIRS,ELITE_AFF};
})();

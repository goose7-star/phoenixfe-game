/* Mock DATA / Game / Render for UI self-test only. */
window.DATA={
  SLOTS:['weapon','helm','armor','gloves','boots','ring','amulet'],
  SLOTNAME:{weapon:'Armă',helm:'Coif',armor:'Armură',gloves:'Mănuși',boots:'Cizme',ring:'Inel',amulet:'Amuletă'},
  WEAP:{sword:{tn:'Sabie'},axe:{tn:'Topor'},bow:{tn:'Arc'},staff:{tn:'Toiag'}},
  RAR:{common:{n:'Comun'},magic:{n:'Magic'},rare:{n:'Rar'},set:{n:'Set'},legendary:{n:'Legendar'}},
  MATS:{stone:{n:'Cremene',c:'#c8b9a0'},praf:{n:'Pulbere de Felinar',c:'#ffd27a'},cristal:{n:'Lacrimă de Sare',c:'#bfe8f0'},esenta:{n:'Pană de Phoenix',c:'#ff7a3a'},protect:{n:'Pecete de Ocrotire',c:'#9fd0a8'},luck:{n:'Potcoava Norocului',c:'#e9bf5f'}},
  SETS:[
    {id:'jar',r:0,nt:3,n:'Jarul Pustnicului',color:'#ff6a2a',lore:'Un sihastru a ars în ocne, dar flacăra lui n-a murit.',pieces:{weapon:{wtype:'staff',n:'Toiagul Pustnicului'},helm:{n:'Gluga de Cenușă'},armor:{n:'Rasa Pârjolită'},gloves:{n:'Mănușile Scânteii'},amulet:{n:'Talismanul de Jar'}}},
    {id:'ger',r:1,nt:5,n:'Bastionul Ghețarului',color:'#7fd4ff',lore:'Zidit din gheața care nu se topește.',pieces:{weapon:{wtype:'sword',n:'Lama Ghețarului'},helm:{n:'Coiful de Chiciură'},armor:{n:'Platoșa Ghețarului'},boots:{n:'Cizmele Polare'},ring:{n:'Inelul Iernii'}}},
  ],
  DUNGEONS:[
    {id:'d1',n:'Fântâna Secată',theme:0,minLevel:1,minReborn:0,kills:30,boss:'bone',bossN:'Fântânarul',bossT:'Cel care a căzut primul'},
    {id:'d2',n:'Vatra Stinsă',theme:1,minLevel:15,minReborn:0,kills:35,boss:'witch',bossN:'Tăciunea',bossT:'Torcătoarea de scântei'},
    {id:'d3',n:'Ocna de Chiciură',theme:2,minLevel:30,minReborn:0,kills:40,boss:'ice',bossN:'Bătrânul Ocnei',bossT:'Paznicul sării înghețate'},
    {id:'d4',n:'Hrubele Ocnașilor',theme:0,minLevel:1,minReborn:1,kills:40,boss:'bone',bossN:'Căpitanul Ocnașilor',bossT:'Lanțul nu l-a ținut'},
  ],
  SK:{
    whirl:{n:'Vârtej',key:'1',mp:12,cd:4,desc:r=>`Lovești tot ce e în jur cu ${160+30*(r-1)}% din arma ta.`},
    fireball:{n:'Sferă de jar',key:'2',mp:9,cd:.7,desc:r=>`Sferă de foc care explodează: ${200+35*(r-1)}% daune.`},
    frost:{n:'Suflare de ger',key:'3',mp:16,cd:8,desc:r=>`Val de ger în jur, încetinește 3s.`},
    chain:{n:'Fulger înlănțuit',key:'4',mp:14,cd:2.5,desc:r=>`Sare între ${2+r} inamici.`},
    dash:{n:'Salt',key:'Spațiu',mp:5,cd:3,desc:r=>`Sari înainte și treci prin atacuri.`},
    vigor:{n:'Vigoare',passive:true,desc:r=>`+${8*r}% viață.`},
    precision:{n:'Precizie',passive:true,desc:r=>`+${3*r}% critic.`},
  },
  SHOPS:{
    negustor:{n:'Zaharia, negustorul de drum',d:'Poțiuni și echipament la mâna a doua.',items:[{id:'pot',n:'Poțiune de viață',cur:'gold',price:T=>20*T},{id:'pot10',n:'Zece poțiuni',cur:'gold',price:T=>180*T},{id:'gearMagic',n:'Echipament magic, la noroc',cur:'gold',price:T=>150*T},{id:'gearRare',n:'Echipament rar, la noroc',cur:'gold',price:T=>600*T}]},
    fierar:{n:'Meșterul Iorga',items:[{id:'stone',n:'Cremene',cur:'gold',price:T=>80*T},{id:'protect',n:'Pecete de Ocrotire',cur:'gold',price:T=>1500*T},{id:'luck',n:'Potcoava Norocului',cur:'gold',price:T=>800*T}]},
    alchimist:{n:'Alchimista Sanda',items:[{id:'praf',n:'Pulbere de Felinar',cur:'gold',price:T=>150*T,stock:20},{id:'eFurie',n:'Fiertura Furiei',d:'+25% daune, 3 coborâri',cur:'gold',price:T=>400*T},{id:'setBox',n:'Cufăr de set',d:'Alegi setul și piesa.',cur:'esenta',price:{esenta:8}}]},
  },
};
let UID=1;
const mk=o=>Object.assign({uid:UID++,aff:{},plus:0,stars:0,T:1},o);
const G={v:3,level:12,xp:400,R:1,gold:15420,mats:{stone:14,praf:62,cristal:2,esenta:9,protect:1,luck:0},potions:6,
  ranks:{whirl:3,fireball:4,frost:1,chain:0,dash:1,vigor:2,precision:0},
  equip:{weapon:mk({slot:'weapon',wtype:'staff',rarity:'set',set:'jar',name:'Toiagul Pustnicului',plus:7,stars:2,T:3}),helm:mk({slot:'helm',rarity:'set',set:'jar',name:'Gluga de Cenușă',plus:3,stars:1,T:3}),armor:mk({slot:'armor',rarity:'rare',name:'Gheara Lunii',plus:5,T:2}),gloves:null,boots:mk({slot:'boots',rarity:'magic',name:'Cizme ferecate de Lup',T:2}),ring:mk({slot:'ring',rarity:'legendary',name:'Pecetea Fulgerului',plus:11,T:3}),amulet:null},
  bag:[mk({slot:'weapon',wtype:'sword',rarity:'legendary',name:'Ecoul lui Morvan',T:3}),mk({slot:'gloves',rarity:'set',set:'jar',name:'Mănușile Scânteii',T:3}),mk({slot:'helm',rarity:'rare',name:'Șoapta Ciorii',plus:2,T:2}),mk({slot:'boots',rarity:'common',name:'Cizme de piele',T:1}),mk({slot:'amulet',rarity:'magic',name:'Talisman de Foc',T:2}),mk({slot:'weapon',wtype:'axe',rarity:'rare',name:'Furia Regelui',T:3})],
  auto:{on:true,targetPriority:'nearest',potionAt:40,repeat:true,next:false,autoSell:{common:true,magic:false,rare:false},skills:{whirl:true,fireball:true,frost:true,chain:false,dash:true}},
  speed:1,bossKills:{d1:4},cur:'d1',shop:{praf:20,gearMagic:4,gearRare:1}};
const handlers={};
window.Game={
  state:'title',G,S:{maxHp:640,maxMp:180,wtype:'staff'},
  P:{hp:420,mp:60,cds:{whirl:1.6,fireball:0,frost:5.2,chain:0,dash:0,potion:0}},
  run:null,input:{move:{x:0,y:0},aim:null,attack:false},
  on(n,f){(handlers[n]=handlers[n]||[]).push(f)},emit(n,...a){(handlers[n]||[]).forEach(f=>f(...a))},
  hasSave:()=>true,newGame(){},save(){},
  startRun(id){const d=DATA.DUNGEONS.find(x=>x.id===id);this.run={d,kills:23,quota:d.kills,bossSpawned:false,boss:null};this.state='play';G.cur=id;return {ok:true}},
  retry(){this.state='play';return{ok:true}},update(){},
  cast(id){return {ok:true}},equip(){return{ok:true,msg:'Echipat'}},unequip(){return{ok:true}},sell(){return{ok:true,msg:'+40 aur'}},salvage(){return{ok:true}},sellJunk(){return{ok:true,msg:'Ai vândut 3 obiecte'}},
  upgrade(){return{ok:true,success:Math.random()<.5,msg:'Reușit!'}},evolve(){return{ok:true,msg:'★3'}},reforge(){return{ok:true}},buy(){return{ok:true,msg:'Cumpărat'}},refreshShop(){return{ok:true}},
  reborn(){return{ok:false,msg:'Nu încă'}},skillUp(){return{ok:true}},respec(){return{ok:true}},setAuto(k,v){G.auto[k]=v},setSkillAuto(id,v){G.auto.skills[id]=v},setSpeed(n){G.speed=n},
  findItem(uid){for(const s in G.equip)if(G.equip[s]&&G.equip[s].uid===uid)return{it:G.equip[s],where:s};const it=G.bag.find(i=>i.uid===uid);return it?{it,where:'bag'}:null},
  itemLines(it,c){const L=[];if(it.slot==='weapon')L.push({text:'42–61 daune · 1,30 atacuri/s'});else L.push({text:'38 armură'});L.push({text:'+18% daune'},{text:'+15% daune de foc'},{text:'+30 mană'});if(it.rarity==='legendary')L.push({text:'Atacurile au 20% șansă să lanseze o sferă de jar.',cls:'power'});if(c)L.push({text:'+6,4 daune/s față de ce porți',cls:'up'});return L},
  setInfo(id){const s=DATA.SETS.find(x=>x.id===id);return{set:s,count:2,minStar:1,awakened:false,tiers:[{n:2,text:'+20% daune de foc',on:true},{n:3,text:'15% șansă de sferă de jar gratuită',on:false},{n:5,text:'Sfera se desparte în 3',on:false}]}},
  statsList:()=>[['Daune','42–61'],['Daune/s','118'],['Viață','640'],['Mană','180'],['Armură','212 (−38%)'],['Critic','8%'],['Daune critice','+60%'],['Atacuri/s','1,42'],['Viteză','+10%'],['Reîncărcare','−6%'],['Foc / Ger / Fulger','+35% / 0% / +12%'],['Aur găsit','+20%']],
  dungeonState(d){const u=d.minReborn<=G.R&&(G.level>=d.minLevel||d.minReborn<G.R);return{unlocked:u,reason:u?'':`Necesită nivelul ${d.minLevel}`,cleared:G.bossKills[d.id]||0}},
  rebornInfo:()=>({R:1,next:2,ok:false,reqs:[{text:'Nivelul 60 (ai 12)',ok:false},{text:'Învinge-o pe Clopotărița Arsă',ok:true},{text:'20.000 aur',ok:false}],rewards:['+35% daune, +400 viață','15 × Pană de Phoenix','Setul Cântecul Vijeliei'],set:{n:'Cântecul Vijeliei',color:'#ffe14a',lore:'Vânătorul care a tras în fulger și l-a prins.',pieces:{weapon:{wtype:'bow',n:'Arcul Tunetului'},gloves:{n:'x'},boots:{n:'x'},ring:{n:'x'},amulet:{n:'x'}}}}),
  upgradeInfo:uid=>{const f=Game.findItem(uid);const p=f.it.plus||0;return{can:true,from:p,to:p+1,chance:[100,100,100,100,100,100,90,85,80,70,60,50,45,40,35,30][p+1]||30,stones:3,gold:2400,protectNeeded:p+1>=10}},
  evolveInfo:uid=>{const f=Game.findItem(uid);const s=f.it.stars||0;return{can:true,from:s,to:s+1,cost:{praf:50,cristal:3,gold:6000}}},
  shopT:()=>3,skillPoints:()=>2,rankCap:()=>12,xpNeed:()=>1000,maxLevel:()=>60,
};
window.Render={joy:null,init(){},resize(){},frame(){},screenToWorld:(x,y)=>({x,y}),setTitleMode(){},zoom(){}};

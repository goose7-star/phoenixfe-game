/* Adâncurile lui Morvan — v3 engine (pure logic: no DOM, no THREE)
   Sections: CORE (rng, events, commit/save) · ECONOMY (items, stats, actions) · SIM (world, combat, AI, run flow)
   Server-portability: all persistent progress (G) changes go through commit(); G is plain JSON; reward/upgrade
   randomness goes through rng(); combat randomness uses crand() (cosmetic/simulation only). */
(function(){
'use strict';
const STR=window.STR,TX=STR.game; // textele: client/strings.ro.js
const D=window.DATA;
const Game={};window.Game=Game;

/* =========================== CORE =========================== */
// rng(): the single source of randomness for rewards/upgrades/loot (server can replace Game.rng later)
Game.rng=()=>Math.random();
const rng=()=>Game.rng();
Game.crand=()=>Math.random(); // hook: combat/sim randomness (replaceable, e.g. by Game.seed)
const crand=()=>Game.crand(); // combat/sim only
// Game.seed(n): deterministic PRNG (mulberry32) for tests; Game.seed() restores Math.random. Never called by the game itself.
Game.seed=n=>{if(n==null){Game.rng=()=>Math.random();Game.crand=()=>Math.random();return}
  const mk=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  Game.rng=mk(n>>>0);Game.crand=mk((n^0x9E3779B9)>>>0)};
const rr=(a,b)=>a+rng()*(b-a), rri=(a,b)=>Math.floor(rr(a,b+1)), rpick=a=>a[Math.floor(rng()*a.length)];
const cr=(a,b)=>a+crand()*(b-a), cri=(a,b)=>Math.floor(cr(a,b+1)), cpick=a=>a[Math.floor(crand()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d};
function wpick(list){let t=0;for(const x of list)t+=x[1];let r=rng()*t;for(const [k,w] of list){if((r-=w)<0)return k}return list[0][0]}
let NID=1;Game.nid=()=>NID++;
const LS='morvan-save-v3';
const L={};Game.on=(n,f)=>{(L[n]=L[n]||[]).push(f)};
const emit=(n,...a)=>{(L[n]||[]).forEach(f=>{try{f(...a)}catch(e){console.error(e)}})};
const toast=(t,c)=>emit('toast',t,c);
const ok=(msg='',x={})=>Object.assign({ok:true,msg},x), fail=msg=>(toast(msg,'#e5594d'),{ok:false,msg});
let dirty=false;
// commit(): the ONLY path that mutates persistent state G. fn receives G; returns its value.
function commit(fn){const r=fn(Game.G);dirty=true;recalc();return r}
// Salvări v4 (client/save.js): DEZACTIVATE implicit; se activează doar cu window.VELTHARIS_SAVE_V4===true (teste, acceptare).
// Cu ele dezactivate, jocul folosește exact calea veche de mai jos (cheia morvan-save-v3).
let SM=null;Game.saves=null;
const v4Enabled=()=>typeof window!=='undefined'&&window.VELTHARIS_SAVE_V4===true&&!!window.VSAVE;
// --- B-5 (calea veche, cheia morvan-save-v3): fila ține minte șirul citit la pornire / scris ultima dată.
// Dacă între timp altă filă sau altă versiune a scris altceva, fila NU mai scrie (nu suprascrie o salvare apărută
// după pornirea ei). Formatul salvării nu se schimbă. Se anunță o singură dată prin evenimentul 'saveBlocked'.
let lsSeen=null,lsBlocked=false,lsCode='other-tab';
// writer: true = această filă deține lacătul de scriere; false = altă filă scrie (fila nu scrie deloc);
// 'unsupported' = fără Web Locks: mod strict, fila nu scrie deloc. Verificările B-5 rămân a doua linie de apărare a filei
// care scrie (de ex. față de o versiune veche fără lacăt).
// MOD STRICT (fail-closed): 'unsupported' NU mai înseamnă „scrie cu verificări”, ci „nu scrie deloc”: nici v3, nici v4,
// nici copii, nici conversie, nici joc nou; interfața nu pornește sesiunea (mesaj: browser compatibil și HTTPS).
// Implicit (fără opțiuni) e tot modul strict; doar main.js transmite rezultatul lacătului.
let writer='unsupported';Game.writer=()=>writer;
const noWriteCode=()=>writer===false?'other-tab-open':writer===true?null:'no-safe-save';
const lsRead=()=>{try{return localStorage.getItem(LS)}catch(e){return null}};
const lsConflict=()=>{if(lsBlocked)return true;if(lsRead()!==lsSeen){lsBlocked=true;lsCode='other-tab';emit('saveBlocked','other-tab');return true}return false};
let smWarned=false;
Game.saveBlocked=()=>SM?SM.blocked:(lsBlocked?lsCode:null);
Game.save=()=>{if(SM){const r=SM.write(JSON.stringify(Game.G));if(!r.ok&&!smWarned&&r.code!=='v4-write-failed'){smWarned=true;emit('saveBlocked',r.code)}dirty=false;return}
  if(lsConflict()){dirty=false;return}
  const str=JSON.stringify(Game.G);try{localStorage.setItem(LS,str);lsSeen=str}catch(e){}dirty=false};
Game.hasSave=()=>{if(SM)return SM.state==='active';try{const s=JSON.parse(localStorage.getItem(LS));return !!(s&&s.v===3)}catch(e){return false}};
function freshG(){
  return {v:3,level:1,xp:0,R:0,gold:0,mats:{stone:0,praf:0,cristal:0,esenta:0,protect:0,luck:0},potions:5,
    ranks:{whirl:1,fireball:1,frost:0,chain:0,dash:1,vigor:0,precision:0},
    equip:{weapon:null,helm:null,armor:null,gloves:null,boots:null,ring:null,amulet:null},bag:[],nextUid:1,
    auto:JSON.parse(JSON.stringify(D.AUTO_DEFAULT)),speed:1,bossKills:{},cur:'d1',elix:{furie:0,noroc:0,minte:0},
    shop:{gearMagic:4,gearRare:2,praf:20},pity:0,stats:{kills:0,runs:0,deaths:0}};
}

/* =========================== ECONOMY =========================== */
const SET=Object.fromEntries(D.SETS.map(s=>[s.id,s]));
const DUN=Object.fromEntries(D.DUNGEONS.map(d=>[d.id,d]));
const BASE_RANKS={whirl:1,fireball:1,frost:0,chain:0,dash:1,vigor:0,precision:0};
const COUNT_POWERS=new Set(['fbSplit','multishot','chainJumps','pierce','cleave360','frostDouble']);
const fmtV=v=>Number.isInteger(v)?String(v):v.toFixed(1).replace('.',',');
const statText=(k,v)=>(D.STAT_LBL[k]||('+{v} '+k)).replace('{v}',fmtV(Math.round(v*10)/10));
const uidOf=G=>G.nextUid++;
Game.maxLevel=()=>D.MAX_LEVEL[Game.G.R];
Game.xpNeed=(L=Game.G.level,R=Game.G.R)=>Math.floor(40*Math.pow(L,1.5)*(1+.35*R));
Game.rankCap=()=>10+2*Game.G.R;
Game.skillPoints=()=>{const G=Game.G;let s=0;for(const k in G.ranks)s+=G.ranks[k]-(BASE_RANKS[k]||0);return G.level+3*G.R-1-s};
Game.mobHp=t=>36*Math.pow(1.55,t-1);
Game.mobDmg=t=>5*Math.pow(1.44,t-1);
Game.dungeonState=d=>{d=typeof d==='string'?DUN[d]:d;const G=Game.G;
  const unlocked=G.R>=d.minReborn&&(G.R>d.minReborn||G.level>=d.minLevel);
  const reason=unlocked?'':G.R<d.minReborn?TX.needReborn(d.minReborn):TX.needLevel(d.minLevel);
  return {unlocked,reason,cleared:(G.bossKills[d.id]||0)>0}};
Game.shopT=()=>{let t=1;for(const d of D.DUNGEONS)if(Game.dungeonState(d).unlocked)t=Math.max(t,d.mobTier);return t};

// ---- item generation (rng) ----
function baseItem(G,slot,T,wtype){
  const it={uid:uidOf(G),slot,T,rarity:'common',name:'',base:{},aff:{},plus:0,stars:0,fail:0};
  const tier=Math.min(2,Math.floor((T-1)/4));
  if(slot==='weapon'){wtype=wtype||rpick(['sword','axe','bow','staff']);const w=D.WEAP[wtype];const s=Math.pow(1.5,T-1)*w.dmgF;
    it.wtype=wtype;const mn=Math.max(1,Math.round(8*s*rr(.9,1.1)));it.base={min:mn,max:Math.max(mn+1,Math.round(12*s*rr(.9,1.1))),aps:+(w.aps*rr(.95,1.05)).toFixed(2)};
    it.name=w.names[Math.min(2,tier+(rng()<.3?1:0))];
  }else{const a=D.ARM[slot];it.name=a.names[Math.min(2,tier+(rng()<.3?1:0))];if(a.ar)it.base={armor:Math.round(a.ar*Math.pow(1.45,T-1)*rr(.85,1.15))}}
  return it;
}
function rollAff(it,key){const a=D.AFFIX.find(x=>x.k===key);const T=it.T;
  let v=rr(a.a,a.b)*(a.flat?Math.pow(1.45,T-1):(1+.1*(T-1)));v=(key==='mpRegen'||key==='hpRegen')&&!a.flat?Math.round(v*10)/10:Math.max(1,Math.round(v));return v}
function addAff(it,n){
  const pool=D.AFFIX.filter(a=>(!a.only||a.only.includes(it.slot))&&(!a.no||!a.no.includes(it.slot))&&!(a.k in it.aff));
  for(let i=0;i<n&&pool.length;i++){const a=pool.splice(Math.floor(rng()*pool.length),1)[0];it.aff[a.k]=rollAff(it,a.k)}
}
const SUF=STR.gen.suf;
const RA=STR.gen.ra;
const RB=STR.gen.rb;
function genItem(G,T,rarity){
  let it;
  if(rarity==='legendary'){const L=rpick(D.LEG);it=baseItem(G,L.slot,T,L.wtype);it.name=L.n;it.powers=L.powers.map(p=>({...p}));addAff(it,4)}
  else{it=baseItem(G,rpick(D.SLOTS.flatMap(s=>s==='weapon'?[s,s,s]:[s])),T);
    if(rarity==='magic'){it.name+=' '+rpick(SUF);addAff(it,rri(1,2))}else if(rarity==='rare'){it.name=rpick(RA)+' '+rpick(RB);addAff(it,rri(3,4))}}
  it.rarity=rarity;return it;
}
function genSetPiece(G,setId,slot){
  const s=SET[setId];const pc=s.pieces[slot];const it=baseItem(G,slot,s.nt,pc.wtype);
  it.rarity='set';it.set=setId;it.name=pc.n;it.aff={...pc.stats};it.setStats=true;it.lore=s.lore;return it;
}
function ownsSetPiece(G,id,slot){return [...Object.values(G.equip),...G.bag].some(i=>i&&i.set===id&&i.slot===slot)}
function rollSetPiece(G,dun){
  const avail=D.SETS.filter(s=>s.r<=G.R);if(!avail.length)return null;
  let s=avail.find(x=>x.r===dun.minReborn);const lower=avail.filter(x=>x!==s);
  if(!s||(lower.length&&rng()<.25))s=rpick(lower.length?lower:avail);
  const slots=Object.keys(s.pieces);const missing=slots.filter(sl=>!ownsSetPiece(G,s.id,sl));
  const slot=missing.length&&rng()<.6?rpick(missing):rpick(slots);return genSetPiece(G,s.id,slot);
}
const SELL={common:2,magic:6,rare:20,legendary:100};
const sellPrice=it=>it.rarity==='set'?0:Math.round(SELL[it.rarity]*it.T*(1+it.plus*.2));

// ---- effective stats ----
Game.itemEff=it=>{
  const m=1+D.UPG.BONUS[it.plus||0]/100,st=it.set?D.STAR.MUL[it.stars||0]:1;const e={aff:{}};
  if(it.base.min!==undefined){e.min=Math.round(it.base.min*m*st);e.max=Math.round(it.base.max*m*st);e.aps=it.base.aps}
  if(it.base.armor)e.armor=Math.round(it.base.armor*m*st);
  for(const k in it.aff)e.aff[k]=it.setStats?Math.round(it.aff[k]*m*st*10)/10:it.aff[k];
  return e;
};
// ---- catalog (P1.3): numele, lore-ul și puterile afișate ale unui obiect salvat, după identificatori ----
// docs/SAVES-AND-IDS.md §7. Piese de relicvă: (set, slot); legendare: (slot, tipul armei, puterile). Obiectele comune,
// magice și rare își păstrează numele salvat (generic). Un identificator necunoscut primește un nume neutru; obiectul NU
// se șterge și NU se modifică; problema se notează o singură dată pe obiect în Game.catalogIssues (pentru QA).
Game.catalogIssues=[];const catSeen=new Set();
function catIssue(it,code){const k=(it&&it.uid)+':'+code;if(catSeen.has(k))return;catSeen.add(k);Game.catalogIssues.push({uid:it&&it.uid,code});
  if(typeof console!=='undefined')console.warn('[catalog]',code,it&&it.uid)}
const OLD_NAME=/phoenix|fenix|morvan/i;
function legEntry(it){const L=D.LEG.find(l=>l.slot===it.slot&&(l.wtype||'-')===(it.wtype||'-'));if(!L)return null;
  const mine=(it.powers||[]).map(p=>p&&p.power).join('+');if(mine!==L.powers.map(p=>p.power).join('+'))return null;
  return STR.leg[`${L.slot}/${L.wtype||'-'}`]||null}
function catFallback(it,code){catIssue(it,code);const C=STR.ui.catalog;
  return C.fallback(D.SLOTNAME[it.slot]||C.item,(D.RAR[it.rarity]&&D.RAR[it.rarity].n)||C.rarity)}
Game.itemName=it=>{
  if(!it)return '';
  if(!D.SLOTS.includes(it.slot))return catFallback(it,'unknown-slot');
  if(it.rarity==='set'){const s=SET[it.set],t=STR.sets[it.set];if(s&&s.pieces[it.slot]&&t&&t.pieces[it.slot])return t.pieces[it.slot];return catFallback(it,'unknown-set-piece')}
  if(it.rarity==='legendary'){const L=legEntry(it);return L?L.n:catFallback(it,'unknown-legendary')}
  if(it.rarity==='common'||it.rarity==='magic'||it.rarity==='rare'){const n=typeof it.name==='string'?it.name:'';return n&&!OLD_NAME.test(n)?n:catFallback(it,'saved-name')}
  return catFallback(it,'unknown-rarity')};
Game.itemLore=it=>{if(!it||it.rarity!=='set')return '';const t=STR.sets[it.set];return SET[it.set]&&t?t.lore:''};
Game.powerText=(it,p)=>{if(!p)return '';if(it&&it.rarity==='legendary'){const L=legEntry(it);if(L&&L.p&&L.p[p.power])return L.p[p.power]}
  catIssue(it,'unknown-power');return STR.ui.catalog.power(p.power,p.value)};
// Un set necunoscut (id absent din date) nu are bonusuri: e ignorat la calcul, nu oprește jocul.
function setCounts(G){const c={};for(const s of D.SLOTS){const it=G.equip[s];if(it&&it.set&&SET[it.set]){const x=c[it.set]=c[it.set]||{count:0,minStar:5};x.count++;x.minStar=Math.min(x.minStar,it.stars||0)}}return c}
function activeSetParts(id,count,minStar){ // [{tier, stats, powers}]
  const s=SET[id],out=[];const mul=1+.1*minStar;
  for(const n of [2,3,5]){const b=s.bonuses[n];if(!b||count<n)continue;out.push({n,stats:b.stats||{},powers:b.powers||[],mul})}
  if(count>=5&&minStar>=5)out.push({n:'awaken',stats:s.awaken.stats||{},powers:s.awaken.powers||[],mul});
  return out;
}
let S={};Object.defineProperty(Game,'S',{get:()=>S});
function addPw(pw,p,mul){const v=COUNT_POWERS.has(p.power)?p.value:p.value*mul;
  if(p.power==='execute'){pw.execute=(pw.execute||0)+v;pw.executeThr=Math.max(pw.executeThr||0,p.thr||30)}else pw[p.power]=(pw[p.power]||0)+v}
function recalc(){
  const G=Game.G;if(!G)return;const R=G.R,Lv=G.level,k=1+.25*R;
  const s={maxHp:100+12*(Lv-1)*k,maxMp:50+4*(Lv-1)*k,armor:Lv*k,armorPct:0,crit:5,critDmg:50,dmgPct:0,aps:0,ms:0,hpRegen:1+Lv*.2*k,mpRegen:4,
    lifeHit:0,fire:0,cold:0,light:0,cdr:0,gold:0,pw:{}};
  const rb=D.REBORN_BONUS[R];for(const x in rb)s[x]+=rb[x];
  for(const sl of D.SLOTS){const it=G.equip[sl];if(!it)continue;const e=Game.itemEff(it);if(e.armor)s.armor+=e.armor;
    for(const x in e.aff)s[x]=(s[x]||0)+e.aff[x];if(it.powers)for(const p of it.powers)addPw(s.pw,p,1)}
  const sc=setCounts(G);s.sets=sc;
  for(const id in sc)for(const part of activeSetParts(id,sc[id].count,sc[id].minStar)){for(const x in part.stats)s[x]=(s[x]||0)+part.stats[x]*part.mul;for(const p of part.powers)addPw(s.pw,p,part.mul)}
  s.maxHp=Math.round(s.maxHp*(1+.08*G.ranks.vigor));s.maxMp=Math.round(s.maxMp);s.crit+=3*G.ranks.precision;
  s.armor=Math.round(s.armor*(1+s.armorPct/100));
  const w=G.equip.weapon?Game.itemEff(G.equip.weapon):{min:4,max:6,aps:1.3};const wt=G.equip.weapon?G.equip.weapon.wtype:'sword';
  const flat=.6*(Lv-1)*k;s.wtype=wt;s.wmin=w.min+flat;s.wmax=w.max+flat;s.atkSpd=w.aps*(1+s.aps/100);
  s.range=D.WEAP[wt].range;s.arc=D.WEAP[wt].arc;
  if(G.elix.furie>0)s.dmgPct+=25;
  s.dmgMul=1+s.dmgPct/100;s.skillMul=wt==='staff'?1.15:1;
  s.cdr=Math.min(50,s.cdr);s.ms=Math.min(60,s.ms);s.pw.dmgReduce=Math.min(60,s.pw.dmgReduce||0);s.crit=Math.min(75,s.crit);
  S=s;const P=Game.P;if(P){P.hp=Math.min(P.hp,S.maxHp);P.mp=Math.min(P.mp,S.maxMp)}
}
Game.recalc=recalc;

// ---- presentation queries ----
Game.findItem=uid=>{const G=Game.G;for(const s of D.SLOTS)if(G.equip[s]&&G.equip[s].uid===uid)return {it:G.equip[s],where:s};const i=G.bag.findIndex(x=>x.uid===uid);return i>=0?{it:G.bag[i],where:'bag',index:i}:null};
Game.itemLines=(it,cmp)=>{
  const e=Game.itemEff(it),c=cmp?Game.itemEff(cmp):null,out=[];
  const d=(a,b)=>c?(a>b?'up':a<b?'down':undefined):undefined;
  if(e.min!==undefined){out.push({text:TX.lineDmg(e.min,e.max),cls:d(e.min+e.max,(c&&c.min!==undefined)?c.min+c.max:0)});out.push({text:TX.lineAps(String(e.aps).replace('.',','))})}
  if(e.armor)out.push({text:TX.lineArmor(e.armor),cls:d(e.armor,c?c.armor||0:0)});
  for(const k in e.aff)out.push({text:statText(k,e.aff[k]),cls:c?d(e.aff[k],c.aff[k]||0):undefined});
  if(it.powers)for(const p of it.powers)out.push({text:Game.powerText(it,p),cls:'power'});
  return out;
};
Game.setInfo=id=>{const s=SET[id],G=Game.G;const sc=setCounts(G)[id]||{count:0,minStar:0};const tiers=[];
  for(const n of [2,3,5]){const b=s.bonuses[n];const parts=[];for(const k in (b.stats||{}))parts.push(statText(k,b.stats[k]));for(const p of (b.powers||[]))parts.push(p.d);tiers.push({n,text:parts.join(' · '),on:sc.count>=n})}
  const aw=[];for(const k in (s.awaken.stats||{}))aw.push(statText(k,s.awaken.stats[k]));for(const p of (s.awaken.powers||[]))aw.push(p.d);
  const awakened=sc.count>=5&&sc.minStar>=5;tiers.push({n:'★',text:TX.setAwake(aw.join(' · ')),on:awakened});
  return {set:s,count:sc.count,minStar:sc.count?sc.minStar:0,awakened,tiers,pieces:Object.keys(s.pieces).map(sl=>({slot:sl,n:s.pieces[sl].n,owned:!!(G.equip[sl]&&G.equip[sl].set===id)}))}};
Game.statsList=()=>{const s=S,G=Game.G;const T=Game.run?Game.run.d.mobTier:Game.shopT();const dr=Math.min(75,Math.round(100*s.armor/(s.armor+50*Math.pow(1.45,T-1))));
  const dps=(s.wmin+s.wmax)/2*s.atkSpd*s.dmgMul*(1+s.crit/100*s.critDmg/100);
  return [[TX.stats.wdmg,`${Math.round(s.wmin*s.dmgMul)}–${Math.round(s.wmax*s.dmgMul)}`],[TX.stats.dps,fmtV(Math.round(dps*10)/10)],[TX.stats.hp,s.maxHp],[TX.stats.mp,s.maxMp],
    [TX.stats.armor,`${s.armor} (−${dr}%)`],[TX.stats.dr,`${Math.round(s.pw.dmgReduce||0)}%`],[TX.stats.crit,`${fmtV(Math.round(s.crit*10)/10)}%`],[TX.stats.critDmg,`+${Math.round(s.critDmg)}%`],
    [TX.stats.aps,`${s.atkSpd.toFixed(2).replace('.',',')}/s`],[TX.stats.ms,`+${Math.round(s.ms)}%`],[TX.stats.hpRegen,fmtV(Math.round(s.hpRegen*10)/10)],
    [TX.stats.lifeHit,Math.round(s.lifeHit)],[TX.stats.lifesteal,`${Math.round(s.pw.lifesteal||0)}%`],[TX.stats.cdr,`−${Math.round(s.cdr)}%`],
    [TX.stats.elem,`+${Math.round(s.fire)}% / +${Math.round(s.cold)}% / +${Math.round(s.light)}%`],[TX.stats.gold,`+${Math.round(s.gold)}%`],[TX.stats.reborn,G.R]]};
const upgGold=(target,T)=>Math.round(60*T*Math.pow(1.32,target));
Game.upgradeInfo=uid=>{const f=Game.findItem(uid);if(!f)return {can:false};const it=f.it,G=Game.G;const to=it.plus+1;
  if(to>15)return {can:false,from:it.plus,to:it.plus,max:true};
  const chance=Math.min(100,D.UPG.SUCC[to]+5*(it.fail||0));const stones=D.UPG.STONE[to],gold=upgGold(to,it.T);
  return {can:G.mats.stone>=stones&&G.gold>=gold,from:it.plus,to,chance,stones,gold,protectNeeded:to>=10,fail:it.fail||0}};
Game.evolveInfo=uid=>{const f=Game.findItem(uid);if(!f||!f.it.set)return {can:false};if(!SET[f.it.set])return {can:false,max:true,unknown:true};const it=f.it,G=Game.G;if(it.stars>=5)return {can:false,from:5,to:5,max:true};
  const c=D.STAR.COST[it.stars+1];const cost={praf:c.praf,cristal:c.cristal,esenta:c.esenta,gold:c.gold*SET[it.set].nt};
  return {can:G.mats.praf>=cost.praf&&G.mats.cristal>=cost.cristal&&G.mats.esenta>=cost.esenta&&G.gold>=cost.gold,from:it.stars,to:it.stars+1,cost}};
const gateFor=R=>D.DUNGEONS.find(d=>d.gate&&d.minReborn===R);
Game.rebornInfo=()=>{const G=Game.G,R=G.R;if(R>=5)return {R,next:null,ok:false,reqs:[{text:TX.rebornLast,ok:true}],rewards:[],set:null};
  const gate=gateFor(R),fee=5000*(R+1)*(R+1);
  const reqs=[{text:TX.reqLevel(D.MAX_LEVEL[R],G.level),ok:G.level>=D.MAX_LEVEL[R]},{text:TX.reqGate(gate.n),ok:(G.bossKills[gate.id]||0)>0},{text:TX.reqGold(fee,Math.floor(G.gold)),ok:G.gold>=fee}];
  const nb=D.REBORN_BONUS[R+1];const rewards=[TX.rewMat(10+5*(R+1),D.MATS.esenta.n),TX.rewPoints(3*(R+1)),TX.rewCap(12+2*R),
    ...Object.keys(nb).map(k=>TX.rewStat(statText(k,nb[k]))),TX.rewSet(D.SETS[R+1].n),TX.rewDepths];
  return {R,next:R+1,ok:reqs.every(r=>r.ok),reqs,rewards,set:D.SETS[R+1],fee}};

// ---- loot & pickups (economy) ----
function rarityRoll(G,boost){return wpick([['common',60-boost],['magic',30],['rare',9+boost*.8],['legendary',1+boost*.2]])}
function addLootItem(G,it,summary){ // auto-sell + bag cap
  if(it.rarity!=='set'&&(G.auto.autoSell[it.rarity]||G.bag.length>=40)){const g=sellPrice(it);G.gold+=g;if(summary){summary.gold+=g;summary.sold=(summary.sold||0)+1}return 'sold'}
  if(G.bag.length>=40){G.mats.praf+=15;G.mats.cristal+=1;return 'salvaged'}
  G.bag.push(it);if(summary)summary.loot.push(it);return 'bag';
}
// called by sim when a drop is collected
function collect(d){const run=Game.run;return commit(G=>{
  if(d.kind==='gold'){G.gold+=d.amt;if(run)run.gold+=d.amt;emitText(`+${d.amt}`,'#e8b94a',d)}
  else if(d.kind==='potion'){G.potions++;emitText(TX.potionPick,'#e0566a',d)}
  else if(d.kind==='mat'){G.mats[d.mat]+=d.n;if(run)run.mats[d.mat]=(run.mats[d.mat]||0)+d.n;emitText(TX.matPick(d.n,D.MATS[d.mat].n),D.MATS[d.mat].c,d)}
  else if(d.kind==='item'){const r=addLootItem(G,d.item,run);if(r==='bag'){const nm=Game.itemName(d.item),st=SET[d.item.set];toast(nm,d.item.rarity==='set'&&st?st.color:(D.RAR[d.item.rarity]||D.RAR.common).c);if(d.item.rarity==='set'||d.item.rarity==='legendary')emit('announce',nm,d.item.rarity==='set'&&st?st.n:D.RAR.legendary.n)}}
  emit('pickup',d)})}
function emitText(t,c,d){Game.texts.push({x:d.x,y:d.y,t,c,a:0,life:1})}
// roll drops for a killed enemy (economy decides WHAT, sim places drops)
function lootFor(e){const G=Game.G,run=Game.run,d=run.d,T=d.mobTier;const out=[];
  const gm=(1+S.gold/100)*(G.elix.noroc>0?1.5:1),im=G.elix.noroc>0?1.25:1;
  const gold=(base)=>({kind:'gold',amt:Math.max(1,Math.round(base*Math.pow(1.35,T-1)*rr(.8,1.2)*gm))});
  if(e.boss){out.push(gold(160));for(let i=0;i<3;i++)out.push({kind:'item',item:genItem(G,T,rng()<.15?'legendary':'rare')});
    out.push({kind:'mat',mat:'stone',n:rri(3,5)},{kind:'mat',mat:'praf',n:rri(5,10)},{kind:'mat',mat:'cristal',n:1+(rng()<.3?1:0)});
    if(rng()<.08)out.push({kind:'item',item:genItem(G,T,'legendary')});
    if(rng()<.05)out.push({kind:'mat',mat:'protect',n:1});
    const pity=G.pity||0;const sp=rng()<.30+.05*pity||pity>=4;const piece=sp?rollSetPiece(G,d):null;
    if(piece)out.push({kind:'item',item:piece});
    out.push({kind:'potion'});
    out.pityNext=piece?0:pity+1;
  }else if(e.elite){out.push(gold(20));const n=rri(1,2);for(let i=0;i<n;i++)if(rng()<im)out.push({kind:'item',item:genItem(G,T,rarityRoll(G,15))});
    if(rng()<.5)out.push({kind:'mat',mat:'stone',n:rri(1,2)});if(rng()<.4)out.push({kind:'mat',mat:'praf',n:rri(1,3)});
    if(rng()<.03){const p=rollSetPiece(G,d);if(p)out.push({kind:'item',item:p})}
  }else if(!e.summoned){out.push(gold(4));if(rng()<.08*im)out.push({kind:'item',item:genItem(G,T,rarityRoll(G,0))});
    if(rng()<.06)out.push({kind:'mat',mat:'stone',n:1});if(rng()<.04)out.push({kind:'mat',mat:'praf',n:1});if(rng()<.03)out.push({kind:'potion'})}
  return out;
}
function xpFor(e){const G=Game.G,run=Game.run;if(G.level>=Game.maxLevel())return 0;
  const share=e.boss?.35:e.elite?.06:e.summoned?.004:.02;
  const acc=D.DUNGEONS.filter(d=>Game.dungeonState(d).unlocked).map(d=>d.mobTier).sort((a,b)=>b-a);
  const pen=acc.slice(0,2).includes(run.d.mobTier)?1:.4;
  return Math.ceil(Game.xpNeed()*share*pen*(G.elix.minte>0?1.5:1))}
function gainXP(n){if(!n)return;commit(G=>{if(Game.run)Game.run.xp+=n;G.xp+=n;
  while(G.level<Game.maxLevel()&&G.xp>=Game.xpNeed()){G.xp-=Game.xpNeed();G.level++;emit('levelup',G.level);emit('announce',TX.levelUp(G.level),TX.levelUpSub);
    if(Game.P){Game.fx.push({id:Game.nid(),type:'levelup',x:Game.P.x,y:Game.P.y,r0:10,r1:90,t:0,dur:.7,c:'#ffb27a',w:4})}}
  if(G.level>=Game.maxLevel())G.xp=Math.min(G.xp,Game.xpNeed());});
  if(Game.P){Game.P.hp=Math.max(Game.P.hp,0)}}

// ---- actions (all through commit) ----
Game.equip=uid=>{const f=Game.findItem(uid);if(!f||f.where!=='bag')return fail(TX.notInBag);
  return commit(G=>{const it=G.bag.splice(f.index,1)[0];const old=G.equip[it.slot];G.equip[it.slot]=it;if(old)G.bag.push(old);return ok(TX.equipped(Game.itemName(it)))})};
Game.unequip=slot=>{const G=Game.G;if(!G.equip[slot])return fail(TX.slotEmpty);if(G.bag.length>=40)return fail(TX.bagFull);
  return commit(G=>{G.bag.push(G.equip[slot]);G.equip[slot]=null;return ok(TX.unequipped)})};
Game.sell=uid=>{const f=Game.findItem(uid);if(!f||f.where!=='bag')return fail(TX.sellOnlyBag);if(f.it.rarity==='set')return fail(TX.sellNoSet);
  return commit(G=>{G.bag.splice(f.index,1);const g=sellPrice(f.it);G.gold+=g;return ok(TX.sold(g),{gold:g})})};
Game.sellJunk=()=>commit(G=>{let g=0,n=0;G.bag=G.bag.filter(it=>{if(it.rarity==='common'||it.rarity==='magic'){g+=sellPrice(it);n++;return false}return true});G.gold+=g;
  return n?ok(TX.soldMany(n,g),{gold:g}):ok(TX.nothingToSell)});
Game.salvage=uid=>{const f=Game.findItem(uid);if(!f||f.where!=='bag')return fail(TX.salvageOnlyBag);
  return commit(G=>{G.bag.splice(f.index,1);const it=f.it,got={};
    if(it.rarity==='set'){got.praf=15;got.cristal=1}else if(it.rarity==='legendary'){got.stone=8;got.praf=5}else if(it.rarity==='rare')got.stone=3;else if(it.rarity==='magic')got.stone=1;else{G.gold+=sellPrice(it);return ok(TX.salvagedGold)}
    for(const k in got)G.mats[k]+=got[k];return ok(TX.salvaged(Object.entries(got).map(([k,v])=>`${v} ${D.MATS[k].n}`).join(', ')),{got})})};
Game.upgrade=(uid,o={})=>{const inf=Game.upgradeInfo(uid);if(inf.max)return fail(TX.upgMax);if(!inf.can)return fail(TX.upgCant);
  const G=Game.G;const useLuck=o.luck&&G.mats.luck>0;const useProt=inf.protectNeeded&&(o.protect||G.auto.autoProtect)&&G.mats.protect>0;
  return commit(G=>{const it=Game.findItem(uid).it;G.mats.stone-=inf.stones;G.gold-=inf.gold;if(useLuck)G.mats.luck--;
    const chance=Math.min(100,inf.chance+(useLuck?10:0));const from=it.plus;
    if(rng()*100<chance){it.plus++;it.fail=0;return ok(TX.upgOk(Game.itemName(it),it.plus),{success:true,from,to:it.plus})}
    it.fail=(it.fail||0)+1;let msg=TX.upgFail;
    if(inf.to>=10){if(useProt){G.mats.protect--;msg+=TX.upgProtected}else{it.plus=Math.max(0,it.plus-1);msg+=TX.upgDropped(it.plus)}}
    toast(msg,'#e5594d');return {ok:true,success:false,msg,from,to:it.plus}})};
Game.evolve=uid=>{const inf=Game.evolveInfo(uid);if(inf.unknown)return fail(STR.ui.catalog.unknownSet);if(inf.max)return fail(TX.evoMax);if(!inf.can)return fail(TX.evoCant);
  return commit(G=>{const it=Game.findItem(uid).it;const c=inf.cost;G.mats.praf-=c.praf;G.mats.cristal-=c.cristal;G.mats.esenta-=c.esenta;G.gold-=c.gold;it.stars++;return ok(TX.evoOk(Game.itemName(it),it.stars),{stars:it.stars})})};
Game.reforge=uid=>{const f=Game.findItem(uid);if(!f)return fail(TX.noItem);const it=f.it;if(it.rarity==='set'||!Object.keys(it.aff).length)return fail(TX.noReforge);
  const price=300*it.T;if(Game.G.gold<price)return fail(TX.needGold(price));
  return commit(G=>{G.gold-=price;const keys=Object.keys(it.aff);const old=rpick(keys);delete it.aff[old];
    const pool=D.AFFIX.filter(a=>(!a.only||a.only.includes(it.slot))&&(!a.no||!a.no.includes(it.slot))&&!(a.k in it.aff));const a=rpick(pool);it.aff[a.k]=rollAff(it,a.k);
    return ok(TX.reforged(statText(a.k,it.aff[a.k])))})};
Game.reforgePrice=uid=>{const f=Game.findItem(uid);return f?300*f.it.T:0};
Game.shopPrice=(shopId,itemId)=>{const it=D.SHOPS[shopId].items.find(x=>x.id===itemId);return it.price(Game.shopT())};
Game.buy=(shopId,itemId,o={})=>{const sh=D.SHOPS[shopId];const def=sh&&sh.items.find(x=>x.id===itemId);if(!def)return fail(TX.noWare);
  const G=Game.G,T=Game.shopT(),price=def.price(T),cur=def.cur==='esenta'?'esenta':'gold';
  const have=cur==='gold'?G.gold:G.mats.esenta;if(have<price)return fail(cur==='gold'?TX.noGold:TX.noMat(D.MATS.esenta.n));
  if(def.stock!==undefined&&(G.shop[itemId]||0)<=0)return fail(TX.soldOut);
  if((itemId==='gearMagic'||itemId==='gearRare'||itemId==='setBox')&&G.bag.length>=40)return fail(TX.bagFull);
  if(itemId==='setBox'){const s=SET[o.set];if(!s||s.r>G.R)return fail(TX.pickSet);if(!s.pieces[o.slot])return fail(TX.noPiece)}
  return commit(G=>{if(cur==='gold')G.gold-=price;else G.mats.esenta-=price;if(def.stock!==undefined)G.shop[itemId]--;
    switch(itemId){
      case 'pot':G.potions++;break;case 'pot10':G.potions+=10;break;
      case 'gearMagic':G.bag.push(genItem(G,T,'magic'));break;case 'gearRare':G.bag.push(genItem(G,T,'rare'));break;
      case 'stone':G.mats.stone++;break;case 'stone10':G.mats.stone+=10;break;case 'protect':G.mats.protect++;break;case 'luck':G.mats.luck++;break;
      case 'praf':G.mats.praf++;break;case 'cristal':case 'cristalE':G.mats.cristal++;break;
      case 'eFurie':G.elix.furie+=3;break;case 'eNoroc':G.elix.noroc+=3;break;case 'eMinte':G.elix.minte+=3;break;
      case 'respec':G.ranks={...BASE_RANKS};break;
      case 'setBox':G.bag.push(genSetPiece(G,o.set,o.slot));break;}
    return ok(TX.bought(def.n))})};
Game.refreshShop=()=>{const T=Game.shopT(),p=100*T;if(Game.G.gold<p)return fail(TX.needGold(p));
  return commit(G=>{G.gold-=p;G.shop={gearMagic:4,gearRare:2,praf:20};return ok(TX.shopRefreshed)})};
Game.refreshPrice=()=>100*Game.shopT();
Game.skillUp=id=>{const G=Game.G;if(!D.SK[id])return fail(TX.unknownSkill);if(Game.skillPoints()<=0)return fail(TX.noPoints);if(G.ranks[id]>=Game.rankCap())return fail(TX.maxRank);
  return commit(G=>{G.ranks[id]++;return ok(TX.ranked(D.SK[id].n,G.ranks[id]))})};
Game.respec=()=>commit(G=>{G.ranks={...BASE_RANKS};return ok(TX.respec)});
Game.reborn=()=>{const inf=Game.rebornInfo();if(!inf.ok)return fail(TX.rebornCant);
  const res=commit(G=>{G.gold-=inf.fee;G.R++;G.level=1;G.xp=0;G.ranks={...BASE_RANKS};G.mats.esenta+=10+5*G.R;
    const first=D.DUNGEONS.find(d=>d.minReborn===G.R);if(first)G.cur=first.id;return ok(TX.reborn(G.R),{R:G.R})});
  emit('reborn',Game.G.R);emit('announce',TX.rebornAnn(Game.G.R),TX.rebornAnnSub(D.SETS[Game.G.R].n));Game.save();
  if(Game.P){Game.P.hp=S.maxHp;Game.P.mp=S.maxMp}return res};
Game.setAuto=(k,v)=>commit(G=>{G.auto[k]=v;return ok()});
Game.setAutoSell=(rar,v)=>commit(G=>{G.auto.autoSell[rar]=v;return ok()});
Game.setSkillAuto=(id,v)=>commit(G=>{G.auto.skills[id]=v;return ok()});
Game.setSpeed=n=>commit(G=>{G.speed=n===2?2:1;return ok()});
Game.usePotion=()=>Game.cast('potion');
// run settlement (economy side of run end)
function settleRun(win){const run=Game.run,d=run.d;commit(G=>{G.stats.runs++;
  for(const k in G.elix)if(G.elix[k]>0)G.elix[k]--;
  if(win){const first=!(G.bossKills[d.id]>0);G.bossKills[d.id]=(G.bossKills[d.id]||0)+1;G.shop={gearMagic:4,gearRare:2,praf:20};
    if(first&&d.gate){G.mats.esenta+=1;run.mats.esenta=(run.mats.esenta||0)+1}
    if(run.pityNext!==undefined)G.pity=run.pityNext}
  else{const lost=Math.floor(run.gold*.5);G.gold=Math.max(0,G.gold-lost);run.lostGold=lost;G.stats.deaths++}});Game.save()}

/* =========================== SIM =========================== */
const T=32,MW=56,MH=56;
Game.state='title';Game.world=null;Game.run=null;Game.P=null;
Game.enemies=[];Game.projs=[];Game.hazards=[];Game.drops=[];Game.fx=[];Game.parts=[];Game.texts=[];
Game.input={move:{x:0,y:0},aim:null,attack:false};
let map,floorTiles=[],flow=new Int16Array(MW*MH),apFlow=new Int16Array(MW*MH),bfsQ=new Int32Array(MW*MH),flowT=0,spawnT=0,shake=0;
const idx=(x,y)=>y*MW+x;
const isWall=(tx,ty)=>tx<0||ty<0||tx>=MW||ty>=MH||map[idx(tx,ty)]===1;
const solidPx=(x,y)=>isWall(Math.floor(x/T),Math.floor(y/T));
const collides=(x,y,r)=>solidPx(x-r,y-r)||solidPx(x+r,y-r)||solidPx(x-r,y+r)||solidPx(x+r,y+r);
function moveEnt(e,dx,dy){const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/8));const sx=dx/steps,sy=dy/steps;let hit=false;
  for(let i=0;i<steps;i++){if(!collides(e.x+sx,e.y,e.r))e.x+=sx;else hit=true;if(!collides(e.x,e.y+sy,e.r))e.y+=sy;else hit=true}return hit}
function los(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/12);for(let i=1;i<n;i++)if(solidPx(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true}
Game.los=los;Game.isWall=(tx,ty)=>isWall(tx,ty);
function genMap(){
  map=new Uint8Array(MW*MH).fill(1);const rooms=[];
  for(let a=0;a<500&&rooms.length<12;a++){const w=cri(7,13),h=cri(6,11),x=cri(2,MW-w-3),y=cri(2,MH-h-3);
    if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y))continue;rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)})}
  for(const r of rooms)for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)map[idx(i,j)]=0;
  const hl=(x0,x1,y)=>{for(let i=Math.min(x0,x1);i<=Math.max(x0,x1);i++){map[idx(i,y)]=0;map[idx(i,y+1)]=0}};
  const vl=(y0,y1,x)=>{for(let j=Math.min(y0,y1);j<=Math.max(y0,y1);j++){map[idx(x,j)]=0;map[idx(x+1,j)]=0}};
  const corr=(a,b)=>{if(crand()<.5){hl(a.cx,b.cx,a.cy);vl(a.cy,b.cy,b.cx)}else{vl(a.cy,b.cy,a.cx);hl(a.cx,b.cx,b.cy)}};
  const conn=[rooms[0]],rest=rooms.slice(1);
  while(rest.length){let bd=1e9,pr=null,bi=0;for(const a of conn)rest.forEach((b,i)=>{const d=(a.cx-b.cx)**2+(a.cy-b.cy)**2;if(d<bd){bd=d;pr=[a,b];bi=i}});corr(pr[0],pr[1]);conn.push(rest.splice(bi,1)[0])}
  for(let i=0;i<3;i++){const a=cpick(rooms),b=cpick(rooms);if(a!==b)corr(a,b)}
  floorTiles=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(!map[idx(x,y)])floorTiles.push(idx(x,y));
  return rooms;
}
function bfsFrom(sx,sy,out,maxD){out.fill(-1);if(isWall(sx,sy))return out;let h=0,t=0;out[idx(sx,sy)]=0;bfsQ[t++]=idx(sx,sy);
  while(h<t){const c=bfsQ[h++],cx=c%MW,cy=(c/MW)|0,d=out[c];if(d>=maxD)continue;
    for(let k=0;k<4;k++){const nx=cx+DX4[k],ny=cy+DY4[k];if(isWall(nx,ny))continue;const ni=idx(nx,ny);if(out[ni]===-1){out[ni]=d+1;bfsQ[t++]=ni}}}return out}
const DX4=[1,-1,0,0],DY4=[0,0,1,-1];
function stepAlong(field,ent){const tx=ent.x/T|0,ty=ent.y/T|0;const cur=field[idx(tx,ty)];let best=-1,bx=0,by=0;
  for(let k=0;k<4;k++){const nx=tx+DX4[k],ny=ty+DY4[k];if(isWall(nx,ny))continue;const v=field[idx(nx,ny)];if(v>=0&&(best<0||v<best)){best=v;bx=nx;by=ny}}
  if(best<0||(cur>=0&&best>cur))return null;return {x:(bx+.5)*T,y:(by+.5)*T}}
function tileNear(minD,maxD){for(let i=0;i<120;i++){const c=floorTiles[Math.floor(crand()*floorTiles.length)];const v=flow[c];if(v>=minD&&v<=maxD)return {x:(c%MW+.5)*T,y:((c/MW|0)+.5)*T}}
  for(let i=0;i<200;i++){const c=floorTiles[Math.floor(crand()*floorTiles.length)];if(flow[c]>=Math.min(4,minD))return {x:(c%MW+.5)*T,y:((c/MW|0)+.5)*T}}
  const c=cpick(floorTiles);return {x:(c%MW+.5)*T,y:((c/MW|0)+.5)*T}}
function freshP(){return {id:Game.nid(),x:0,y:0,r:11,hp:1,mp:1,face:0,walk:0,atkT:0,inv:0,hurtT:0,whirlT:0,swing:null,dead:false,cds:{whirl:0,fireball:0,frost:0,chain:0,dash:0,potion:0}}}
function buildWorld(theme){const rooms=genMap();Game.world={map,MW,MH,T,theme,rooms,floorTiles};
  Game.enemies=[];Game.projs=[];Game.hazards=[];Game.drops=[];Game.fx=[];Game.parts=[];Game.texts=[];
  const P=Game.P;P.x=(rooms[0].cx+.5)*T;P.y=(rooms[0].cy+.5)*T;bfsFrom(P.x/T|0,P.y/T|0,flow,45);emit('mapBuilt',Game.world)}
function setState(s){Game.state=s;emit('stateChange',s)}

// ---- lifecycle ----
Game.init=(opts)=>{let s=null;
  writer=opts&&opts.writer!==undefined?opts.writer:'unsupported';
  if(v4Enabled()){SM=window.VSAVE.create(localStorage,{readOnly:writer!==true,readOnlyCode:noWriteCode()});Game.saves=SM;const b=SM.boot();if(b.data!=null){try{s=JSON.parse(b.data)}catch(e){s=null}}}
  else{lsBlocked=writer!==true;lsCode=noWriteCode()||'other-tab';lsSeen=lsRead();try{s=JSON.parse(lsSeen)}catch(e){}}
  Game.G=s&&s.v===3?Object.assign(freshG(),s):freshG();Game.G.auto=Object.assign(JSON.parse(JSON.stringify(D.AUTO_DEFAULT)),Game.G.auto||{});
  if(!Game.G.equip.weapon&&!Game.G.bag.length&&Game.G.level===1&&!s)giveStarter(Game.G);
  Game.P=freshP();recalc();Game.P.hp=S.maxHp;Game.P.mp=S.maxMp;buildWorld(0);setState('title')};
function giveStarter(G){const it={uid:uidOf(G),slot:'weapon',wtype:'sword',T:1,rarity:'common',name:STR.gen.starter,base:{min:6,max:9,aps:1.5},aff:{},plus:0,stars:0,fail:0};G.equip.weapon=it}
Game.newGame=()=>{
  // Joc nou: nu peste o salvare apărută după pornire (B-5); cu v4, salvarea VELTHARIS curentă se copiază întâi.
  if(SM){if(SM.blocked)return fail(TX.saveBlocked);if(SM.state!=='new'){const p=SM.protectForNewGame();if(!p.ok)return fail(TX.saveBlocked)}}
  else if(lsConflict())return fail(TX.saveBlocked);
  Game.G=freshG();commit(G=>giveStarter(G));Game.save();Game.P=freshP();recalc();Game.P.hp=S.maxHp;Game.P.mp=S.maxMp;return ok()};
Game.sessionAllowed=()=>writer!=='unsupported';
Game.startRun=dId=>{if(writer==='unsupported')return fail(TX.noSafeSave);const d=DUN[dId||Game.G.cur];if(!d)return fail(TX.unknownDepth);const st=Game.dungeonState(d);if(!st.unlocked)return fail(st.reason);
  commit(G=>{G.cur=d.id;if(G.potions<3)G.potions=3});Game.P=freshP();recalc();Game.P.hp=S.maxHp;Game.P.mp=S.maxMp;
  Game.run={d,kills:0,quota:d.kills,bossSpawned:false,boss:null,bossT:-1,endT:-1,t:0,gold:0,xp:0,loot:[],mats:{}};
  buildWorld(d.theme);spawnT=1.2;setState('play');emit('announce',d.n,TX.runAnnSub(d.kills));return ok()};
Game.retry=()=>Game.startRun(Game.G.cur);
Game.leave=()=>{if(Game.state==='play'&&Game.run)settleRun(false);Game.run=null;Game.P=freshP();recalc();Game.P.hp=S.maxHp;buildWorld(0);setState('title')};
function endRun(win){const run=Game.run;settleRun(win);setState(win?'reward':'dead');
  if(win)emit('runEnd',{win:true,d:run.d,gold:run.gold,xp:run.xp,loot:run.loot.slice(),mats:{...run.mats},sold:run.sold||0,time:run.t});else emit('death',{d:run.d,lostGold:run.lostGold||0,loot:run.loot.slice()})}

// ---- spawning ----
function mkEnemy(type,x,y,elite,tier){const d=D.EN[type],hp=Game.mobHp(tier)*d.hpM,dmg=Game.mobDmg(tier)*d.dmgM;
  const e={id:Game.nid(),type,n:d.n,x,y,r:d.r,hp,maxHp:hp,dmg,sp:d.sp,ai:d.ai,range:d.range||0,cdMax:d.cd,cd:cr(.3,d.cd),ps:d.ps,homing:!!d.homing,
    aggro:true,wind:0,flash:0,slow:0,frozen:0,vuln:0,vulnPct:0,ph:crand()*6,kx:0,ky:0,spawnT:.6,elite:false,boss:false};
  if(elite){e.elite=true;e.affix=cpick(D.ELITE_AFF);e.hp*=4;e.maxHp=e.hp;e.dmg*=1.6;e.r+=3;e.n=`${e.n} ${STR.eliteAff[e.affix]}`;if(e.affix==='iute')e.sp*=1.45}
  return e}
function spawnPack(){const run=Game.run,d=run.d;const alive=Game.enemies.filter(e=>!e.summoned&&!e.boss).length;
  const cap=7+Math.min(5,d.mobTier-1);const left=run.quota-run.kills-alive;if(left<=0||alive>=cap)return;const n=Math.min(d.mobTier<=1?cri(2,4):cri(3,6),left,cap-alive);
  const at=tileNear(7,16);Game.fx.push({id:Game.nid(),type:'spawn',x:at.x,y:at.y,r0:10,r1:60,t:0,dur:.8,c:'#9b5cff',w:3});
  for(let i=0;i<n;i++){let x=at.x,y=at.y;for(let k=0;k<8;k++){const nx=at.x+cr(-40,40),ny=at.y+cr(-40,40);if(!collides(nx,ny,14)){x=nx;y=ny;break}}
    Game.enemies.push(mkEnemy(cpick(d.mobs),x,y,crand()<.06,d.mobTier))}}
function spawnBoss(){const run=Game.run,d=run.d,b=D.BOSSES[d.boss],t=d.mobTier;const at=tileNear(5,8);
  const hp=Game.mobHp(t)*25;const e={id:Game.nid(),boss:true,kind:d.boss,type:'boss',n:d.bossN||b.n,title:d.bossT||b.title,x:at.x,y:at.y,r:b.r,hp,maxHp:hp,dmg:Game.mobDmg(t)*1.6,sp:b.sp,
    aggro:true,t:2,cd:1,wind:0,flash:0,slow:0,frozen:0,vuln:0,vulnPct:0,ph:0,kx:0,ky:0,ph2:false,spiral:0,sa:0,charge:null,spawnT:1.2,elite:false};
  Game.enemies.push(e);run.boss=e;run.bossSpawned=true;
  Game.fx.push({id:Game.nid(),type:'spawn',x:at.x,y:at.y,r0:20,r1:110,t:0,dur:1.2,c:'#e0434d',w:5});shake=.5;
  emit('bossSpawn',e);emit('announce',e.n,e.title)}

// ---- combat ----
const P_=()=>Game.P;
function takeDamage(amt,src){const P=P_();if(P.inv>0||P.dead)return;const t=Game.run?Game.run.d.mobTier:1;
  const dr=Math.min(.75,S.armor/(S.armor+50*Math.pow(1.45,t-1)));const d=Math.max(1,Math.round(amt*(1-dr)*(1-(S.pw.dmgReduce||0)/100)));
  P.hp-=d;P.hurtT=.25;Game.texts.push({x:P.x,y:P.y-18,t:String(d),c:'#ff6a5a',a:0,life:.8});
  if(src&&S.pw.thorns&&!src.dead)hitEnemy(src,d*S.pw.thorns/100,'phys',false);
  if(P.hp<=0){P.hp=0;P.dead=true;for(let i=0;i<20;i++)Game.parts.push({x:P.x,y:P.y,vx:cr(-150,150),vy:cr(-150,150),t:0,life:.8,c:'#ffb27a',s:3});endRun(false)}}
function heal(n){const P=P_();P.hp=Math.min(S.maxHp,P.hp+n)}
function hitEnemy(e,amt,type,proc){if(e.dead||e.spawnT>0&&!e.boss)return;
  let m=1;if(type==='fire')m+=S.fire/100;else if(type==='cold')m+=S.cold/100;else if(type==='light')m+=S.light/100;
  if(e.vuln>0)m+=e.vulnPct/100;if(e.affix==='ferecat')m*=.6;if(e.boss&&S.pw.bossDmg)m*=1+S.pw.bossDmg/100;
  if(S.pw.execute&&e.hp/e.maxHp<(S.pw.executeThr||30)/100)m*=1+S.pw.execute/100;
  const crit=crand()*100<S.crit;if(crit)m*=1+S.critDmg/100;const d=Math.max(1,Math.round(amt*m));
  e.hp-=d;e.flash=.1;
  const col=crit?'#ffd45a':type==='fire'?'#ff9a4a':type==='cold'?'#9fdcff':type==='light'?'#c9b8ff':'#f2ece0';
  Game.texts.push({x:e.x+cr(-6,6),y:e.y-e.r-6,t:crit?d+'!':String(d),c:col,a:0,life:crit?1:.8,big:crit});
  if(proc&&S.lifeHit)heal(S.lifeHit);if(S.pw.lifesteal)heal(d*S.pw.lifesteal/100);
  if(proc&&S.pw.stunChance&&!e.boss&&crand()*100<S.pw.stunChance)e.frozen=Math.max(e.frozen,.6);
  if(e.affix==='insetat')e.hp=Math.min(e.maxHp,e.hp+d*.1);
  for(let i=0;i<3;i++)Game.parts.push({x:e.x,y:e.y,vx:cr(-90,90),vy:cr(-90,90),t:0,life:.35,c:type==='fire'?'#ff8a3a':type==='cold'?'#bfe8ff':e.type==='skeleton'||e.kind==='bone'?'#e8e0cc':'#8f2a2a',s:2.5});
  if(e.hp<=0)killEnemy(e)}
function knock(e,a,f){if(e.boss)return;e.kx+=Math.cos(a)*f;e.ky+=Math.sin(a)*f}
function killEnemy(e){if(e.dead)return;e.dead=true;const run=Game.run;
  for(let i=0;i<10;i++)Game.parts.push({x:e.x,y:e.y,vx:cr(-120,120),vy:cr(-120,120),t:0,life:.6,c:e.boss?'#ffcf7a':'#6b5f55',s:3});
  if(e.affix==='fumegand')Game.hazards.push({id:Game.nid(),x:e.x,y:e.y,r:62,t:0,delay:.8,dmg:e.dmg*1.2,c:'#ff7a3a'});
  const loot=lootFor(e);if(loot.pityNext!==undefined)run.pityNext=loot.pityNext;
  for(const l of loot){let x=e.x,y=e.y;for(let k=0;k<6;k++){const nx=e.x+cr(-26,26),ny=e.y+cr(-26,26);if(!collides(nx,ny,6)){x=nx;y=ny;break}}
    Game.drops.push({id:Game.nid(),x,y,b:crand()*6,t:0,...l})}
  gainXP(xpFor(e));Game.G.stats.kills++;
  if(e.boss){shake=.6;emit('bossDead',e);emit('announce',TX.bossDown(e.n),TX.bossDownSub);run.endT=2.2}
  else if(!e.summoned){run.kills++;if(run.kills>=run.quota&&!run.bossSpawned&&run.bossT<0)run.bossT=1.2}}

function rollDmg(){return cr(S.wmin,S.wmax)*S.dmgMul}
function basicAttack(){const P=P_();P.atkT=1/S.atkSpd;const w=S.wtype;
  if(w==='bow'){const n=1+(S.pw.multishot||0);for(let i=0;i<n;i++)Game.projs.push({id:Game.nid(),o:'p',x:P.x,y:P.y,a:P.face+(i-(n-1)/2)*.16,sp:560,r:4,dmg:rollDmg(),k:'arrow',life:1.1,type:'phys',proc:true,pierce:S.pw.pierce||0,hit:new Set()})}
  else if(w==='staff')Game.projs.push({id:Game.nid(),o:'p',x:P.x,y:P.y,a:P.face,sp:420,r:6,dmg:rollDmg(),k:'bolt',life:1.1,type:'light',proc:true,pierce:S.pw.pierce||0,hit:new Set()});
  else{const cleave=!!S.pw.cleave360;P.swing={t:0,dur:.2,a:P.face,arc:cleave?Math.PI*2:S.arc,range:S.range};
    for(const e of Game.enemies){if(e.dead)continue;const d=dist(P,e);if(d>S.range+e.r)continue;const a=Math.atan2(e.y-P.y,e.x-P.x);
      if(!cleave&&Math.abs(angDiff(a,P.face))>S.arc/2&&d>e.r+P.r+4)continue;hitEnemy(e,rollDmg(),'phys',true);knock(e,a,90)}}
  if(S.pw.procChain&&crand()*100<S.pw.procChain)chainLightning(true);
  if(S.pw.procFireball&&crand()*100<S.pw.procFireball)fireball(true)}
function fireball(free){const P=P_(),r=Math.max(1,Game.G.ranks.fireball);const mult=(2+.35*(r-1))*S.skillMul;const n=S.pw.fbSplit>=2?Math.round(S.pw.fbSplit):1;
  for(let i=0;i<n;i++)Game.projs.push({id:Game.nid(),o:'p',x:P.x,y:P.y,a:P.face+(i-(n-1)/2)*.22,sp:430,r:7,dmg:rollDmg()*mult*(n>1?.7:1),k:'fire',life:1.4,type:'fire',boom:55*(1+(S.pw.fbRadius||0)/100),hit:new Set()})}
function chainLightning(free,aimPt){const P=P_(),r=Math.max(1,Game.G.ranks.chain);const jumps=2+r+Math.round(S.pw.chainJumps||0);const mult=(1.4+.25*(r-1))*S.skillMul;
  const aim=aimPt||{x:P.x+Math.cos(P.face)*160,y:P.y+Math.sin(P.face)*160};let first=null,bd=1e9;
  for(const e of Game.enemies){if(e.dead||e.spawnT>0&&!e.boss)continue;if(dist(e,P)>380)continue;const d=dist(e,aim);if(d<bd&&los(P.x,P.y,e.x,e.y)){bd=d;first=e}}
  if(!first)return false;const pts=[{x:P.x,y:P.y}],hit=new Set();let cur=first;
  for(let i=0;i<jumps&&cur;i++){hit.add(cur);pts.push({x:cur.x,y:cur.y});hitEnemy(cur,rollDmg()*mult,'light',false);let nx=null,nd=170;for(const e of Game.enemies){if(e.dead||hit.has(e))continue;const d=dist(e,cur);if(d<nd){nd=d;nx=e}}cur=nx}
  Game.fx.push({id:Game.nid(),type:'bolt',pts,t:0,dur:.22});return true}
Game.cast=id=>{const P=P_(),G=Game.G;if(!P||P.dead||Game.state!=='play')return {ok:false,msg:''};
  if(id==='potion'){if(G.potions<=0)return fail(TX.noPotions);if(P.cds.potion>0)return {ok:false,msg:''};if(P.hp>=S.maxHp)return {ok:false,msg:TX.fullHp};
    commit(G=>{G.potions--});P.cds.potion=1.5;heal(S.maxHp*.4);Game.texts.push({x:P.x,y:P.y-20,t:'+'+Math.round(S.maxHp*.4),c:'#7be08f',a:0,life:1});return ok()}
  const sk=D.SK[id];if(!sk||sk.passive)return {ok:false,msg:''};const r=G.ranks[id];if(!r)return fail(TX.notLearned(sk.n));
  if(P.cds[id]>0)return {ok:false,msg:''};if(P.mp<sk.mp)return {ok:false,msg:TX.noMana};
  let cd=sk.cd;if(id==='dash')cd=Math.max(1,3-.2*(r-1));if(id==='frost'&&S.pw.frostCdr)cd*=1-Math.min(70,S.pw.frostCdr)/100;
  if(id==='whirl'){const rad=78*(1+(S.pw.whirlRadius||0)/100),mult=(1.6+.3*(r-1))*(1+(S.pw.whirlDmg||0)/100);P.whirlT=.35;
    for(const e of Game.enemies){if(e.dead)continue;if(dist(P,e)<rad+e.r){hitEnemy(e,rollDmg()*mult,'phys',true);knock(e,Math.atan2(e.y-P.y,e.x-P.x),160)}}
    Game.fx.push({id:Game.nid(),type:'ring',x:P.x,y:P.y,r0:20,r1:rad,t:0,dur:.3,c:'#e8e0cc',w:5})}
  else if(id==='fireball')fireball(false);
  else if(id==='frost'){const mult=(1+.25*(r-1))*(S.pw.frostDouble?2:1)*S.skillMul,rad=140;
    for(const e of Game.enemies){if(e.dead||dist(P,e)>rad+e.r)continue;hitEnemy(e,rollDmg()*mult,'cold',false);e.slow=3;if(r>=3&&!e.boss)e.frozen=1;if(S.pw.frostVuln){e.vuln=4;e.vulnPct=S.pw.frostVuln}}
    Game.fx.push({id:Game.nid(),type:'ring',x:P.x,y:P.y,r0:10,r1:rad,t:0,dur:.45,c:'#9fdcff',w:8});
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2;Game.parts.push({x:P.x,y:P.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,t:0,life:.45,c:'#dff4ff',s:3})}}
  else if(id==='chain'){if(!chainLightning(false,Game.input.aim))return {ok:false,msg:TX.noTarget}}
  else if(id==='dash'){const mv=Game.input.move;let dx,dy;if(!G.auto.on&&(mv.x||mv.y)){dx=mv.x;dy=mv.y}else{dx=Math.cos(P.face);dy=Math.sin(P.face)}
    const l=Math.hypot(dx,dy)||1;const len=130+r*10,ox=P.x,oy=P.y;moveEnt(P,dx/l*len,dy/l*len);P.inv=.3+(S.pw.dashInvuln||0);
    for(let i=0;i<12;i++){const k=i/12;Game.parts.push({x:ox+(P.x-ox)*k,y:oy+(P.y-oy)*k,vx:cr(-20,20),vy:cr(-20,20),t:0,life:.4,c:'#7fd1c7',s:4})}}
  P.mp-=sk.mp;P.cds[id]=cd*(1-S.cdr/100);return ok()};

// ---- autopilot ----
const AP={target:null,flowT:0,flowFor:null,reT:0};
function pickTarget(){const pr=Game.G.auto.targetPriority;const boss=Game.enemies.find(e=>e.boss&&!e.dead);if(boss&&(pr==='boss'||boss.spawnT<=0))return boss;
  let best=null,bs=1e9;const P=P_();
  for(const e of Game.enemies){if(e.dead)continue;const fd=flow[idx(e.x/T|0,e.y/T|0)];let s=fd>=0?fd*T:dist(e,P)*2.5;
    if(pr==='lowestHp')s=s*.3+e.hp/e.maxHp*400;else if(pr==='elite'&&e.elite)s-=600;else if((pr==='caster'&&e.type==='caster')||(pr==='archer'&&e.type==='archer'))s-=500;
    if(s<bs){bs=s;best=e}}return best}
function autoPilot(dt){const P=P_(),G=Game.G,A=G.auto;
  if(A.potion&&P.hp<S.maxHp*A.potionAt/100&&G.potions>0&&P.cds.potion<=0)Game.cast('potion');
  for(const h of Game.hazards){const d=Math.hypot(P.x-h.x,P.y-h.y);if(d<h.r+P.r+6){const a=d<1?crand()*7:Math.atan2(P.y-h.y,P.x-h.x);
    if(A.skills.dash&&G.ranks.dash&&P.cds.dash<=0&&P.mp>=D.SK.dash.mp&&h.delay-h.t<.35){P.face=a;Game.cast('dash')}return {x:Math.cos(a),y:Math.sin(a)}}}
  AP.reT-=dt;if(!AP.target||AP.target.dead||AP.reT<=0){AP.reT=.5;AP.target=pickTarget()}
  const t=AP.target;if(!t)return {x:0,y:0};
  const d=dist(t,P),see=los(P.x,P.y,t.x,t.y),ranged=S.wtype==='bow'||S.wtype==='staff';
  if(see)P.face=Math.atan2(t.y-P.y,t.x-P.x);
  const near=r=>{let n=0;for(const e of Game.enemies)if(!e.dead&&dist(e,P)<r+e.r)n++;return n};
  const can=id=>A.skills[id]&&G.ranks[id]&&P.cds[id]<=0&&P.mp>=D.SK[id].mp;
  if(t.spawnT<=0||t.boss){
    if(can('frost')&&(near(140)>=3||(t.boss&&d<150)))Game.cast('frost');
    else if(can('whirl')&&(near(78*(1+(S.pw.whirlRadius||0)/100))>=2||(t.boss&&d<90)))Game.cast('whirl');
    else if(can('chain')&&see&&d<360&&(near(300)>=2||t.boss||t.elite))Game.cast('chain');
    else if(can('fireball')&&see&&d<420&&P.mp>D.SK.fireball.mp+(G.ranks.frost?D.SK.frost.mp*.5:0))Game.cast('fireball');
    else if(can('dash')&&!ranged&&d>230&&see)Game.cast('dash');}
  const inRange=ranged?(see&&d<400):(d<S.range+t.r-2);
  if(inRange&&P.atkT<=0&&(t.spawnT<=0||t.boss))basicAttack();
  let goal=null;if(ranged){if(!see||d>330)goal='approach';else if(d<140)goal='retreat'}else if(!inRange)goal='approach';
  if(goal==='retreat'){const a=Math.atan2(P.y-t.y,P.x-t.x);return {x:Math.cos(a)*.8,y:Math.sin(a)*.8}}
  if(goal==='approach'){if(see&&d<260){const a=Math.atan2(t.y-P.y,t.x-P.x);return {x:Math.cos(a),y:Math.sin(a)}}
    AP.flowT-=dt;if(AP.flowT<=0||AP.flowFor!==t){AP.flowT=.3;AP.flowFor=t;bfsFrom(t.x/T|0,t.y/T|0,apFlow,90)}
    const s=stepAlong(apFlow,P);const a=s?Math.atan2(s.y-P.y,s.x-P.x):Math.atan2(t.y-P.y,t.x-P.x);return {x:Math.cos(a),y:Math.sin(a)}}
  return {x:0,y:0}}

// ---- enemies ----
function chase(e,sp,dt){if(los(e.x,e.y,P_().x,P_().y)){const a=Math.atan2(P_().y-e.y,P_().x-e.x);moveEnt(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt);return}
  const s=stepAlong(flow,e);if(s){const a=Math.atan2(s.y-e.y,s.x-e.x);moveEnt(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt)}}
function eShoot(e,a,sp,dmg,k,extra){Game.projs.push({id:Game.nid(),o:'e',x:e.x,y:e.y,a,sp,r:k==='orb'||k==='orbW'?7:5,dmg,k,life:4,src:e,...(extra||{})})}
function updateEnemies(dt){const P=P_();
  for(const e of Game.enemies){if(e.dead)continue;e.flash=Math.max(0,e.flash-dt);e.vuln=Math.max(0,e.vuln-dt);e.slow=Math.max(0,e.slow-dt);e.ph+=dt;
    if(e.spawnT>0){e.spawnT-=dt;continue}
    if(e.kx||e.ky){moveEnt(e,e.kx*dt*6,e.ky*dt*6);e.kx*=.8;e.ky*=.8;if(Math.abs(e.kx)<1)e.kx=0;if(Math.abs(e.ky)<1)e.ky=0}
    if(e.frozen>0){e.frozen-=dt;continue}
    const d=dist(e,P),sp=e.sp*(e.slow>0?.5:1);
    if(e.boss){bossAI(e,dt,d,sp);continue}
    e.cd-=dt;
    if(e.wind>0){e.wind-=dt;if(e.wind<=0&&d<e.range+P.r+e.r+10)takeDamage(e.dmg,e);continue}
    if(e.ai==='melee'){if(d>e.range+P.r+e.r-4){if(e.type==='bat'){const a=Math.atan2(P.y-e.y,P.x-e.x)+Math.sin(e.ph*5)*.9;moveEnt(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt)}else chase(e,sp,dt)}
      else if(e.cd<=0){e.wind=.35;e.cd=e.cdMax}}
    else{const see=los(e.x,e.y,P.x,P.y);if(!see||d>260)chase(e,sp,dt);else if(d<130){const a=Math.atan2(e.y-P.y,e.x-P.x);moveEnt(e,Math.cos(a)*sp*.8*dt,Math.sin(a)*sp*.8*dt)}
      if(see&&d<380&&e.cd<=0){e.cd=e.cdMax*cr(.85,1.15);eShoot(e,Math.atan2(P.y-e.y,P.x-e.x),e.ps,e.dmg,e.homing?'orb':'arrowE',{homing:e.homing})}}}
  const es=Game.enemies;
  for(let i=0;i<es.length;i++){const a=es[i];if(a.dead)continue;
    for(let j=i+1;j<es.length;j++){const b=es[j];if(b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,rr2=a.r+b.r,d2=dx*dx+dy*dy;
      if(d2<rr2*rr2&&d2>.01){const dd=Math.sqrt(d2),push=(rr2-dd)/2,nx=dx/dd,ny=dy/dd;if(!a.boss)moveEnt(a,-nx*push,-ny*push);if(!b.boss)moveEnt(b,nx*push,ny*push)}}
    const dx=P.x-a.x,dy=P.y-a.y,rr2=a.r+P.r,d2=dx*dx+dy*dy;if(d2<rr2*rr2&&d2>.01&&!a.boss){const dd=Math.sqrt(d2);moveEnt(a,-dx/dd*(rr2-dd),-dy/dd*(rr2-dd))}}
  Game.enemies=Game.enemies.filter(e=>!e.dead)}
function bossAI(b,dt,d,sp){const P=P_();
  if(!b.ph2&&b.hp<b.maxHp*.5){b.ph2=true;toast(TX.bossEnrage(b.n),'#ff8a6a');b.t=.6}
  const k=b.kind,ph=b.ph2;b.t-=dt;b.cd-=dt;
  if(b.wind>0){b.wind-=dt;if(b.wind<=0&&d<b.r+P.r+30)takeDamage(b.dmg,b)}else if(d<b.r+P.r+18&&b.cd<=0&&k!=='witch'){b.wind=.45;b.cd=1.3}
  if(k==='bone'){if(d>b.r+P.r+10)chase(b,sp*(ph?1.4:1),dt);
    if(b.t<=0){const r=crand();
      if(d<130&&r<.4)Game.hazards.push({id:Game.nid(),x:b.x,y:b.y,r:100,t:0,delay:.75,dmg:b.dmg*1.3,c:'#e0c080'});
      else if(r<.78){const n=ph?3:1;for(let i=0;i<n;i++)Game.hazards.push({id:Game.nid(),x:P.x+(i?cr(-80,80):0),y:P.y+(i?cr(-80,80):0),r:62,t:0,delay:.9,dmg:b.dmg*1.5,c:'#e0c080'})}
      else{const n=ph?4:2;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=b.x+Math.cos(a)*50,y=b.y+Math.sin(a)*50;if(!collides(x,y,12)){const s=mkEnemy('skeleton',x,y,false,Game.run.d.mobTier);s.summoned=true;s.hp*=.5;s.maxHp=s.hp;Game.enemies.push(s)}}toast(TX.bossSummon,'#e8e0cc')}
      b.t=ph?1.7:2.6}}
  else if(k==='witch'){if(d<190){const a=Math.atan2(b.y-P.y,b.x-P.x);moveEnt(b,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt)}else if(d>330)chase(b,sp,dt);
    if(b.spiral>0){b.spiral-=dt;b.sa+=dt*2.6;b.spT=(b.spT||0)-dt;if(b.spT<=0){b.spT=.11;for(let i=0;i<3;i++)eShoot(b,b.sa+i*Math.PI*2/3,150,b.dmg*.6,'orbW')}}
    else if(b.t<=0){const r=crand();
      if(r<.35){const n=ph?18:14,o=crand();for(let i=0;i<n;i++)eShoot(b,o+i/n*Math.PI*2,165,b.dmg*.7,'orbW')}
      else if(r<.65){const a=Math.atan2(P.y-b.y,P.x-b.x);for(let i=-2;i<=2;i++)eShoot(b,a+i*.16,230,b.dmg*.7,'orbW')}
      else if(r<.85||!ph){for(let i=0;i<14;i++)Game.parts.push({x:b.x,y:b.y,vx:cr(-120,120),vy:cr(-120,120),t:0,life:.5,c:'#b394ff',s:4});
        const p=tileNear(5,10);b.x=p.x;b.y=p.y;Game.fx.push({id:Game.nid(),type:'ring',x:b.x,y:b.y,r0:5,r1:50,t:0,dur:.4,c:'#b394ff',w:4});
        for(let i=0;i<10;i++)eShoot(b,i/10*Math.PI*2,150,b.dmg*.6,'orbW')}
      else{b.spiral=2.6;toast(TX.bossSpiral,'#b394ff')}
      b.t=ph?1.4:2.1}}
  else if(k==='ice'){if(b.charge){const c=b.charge;
      if(c.wind>0)c.wind-=dt;else{c.time-=dt;const hit=moveEnt(b,c.dx*520*dt,c.dy*520*dt);if(!c.hitP&&dist(b,P)<b.r+P.r){c.hitP=true;takeDamage(b.dmg*1.6,b)}
        if(hit||c.time<=0){b.charge=null;shake=.3;for(let i=0;i<8;i++)eShoot(b,i/8*Math.PI*2,190,b.dmg*.5,'shard');b.t=ph?.9:1.5}}return}
    if(d>b.r+P.r+10)chase(b,sp*(ph?1.3:1),dt);
    if(b.t<=0){const r=crand(),a=Math.atan2(P.y-b.y,P.x-b.x);
      if(r<.45&&los(b.x,b.y,P.x,P.y))b.charge={dx:Math.cos(a),dy:Math.sin(a),wind:.75,time:.65,hitP:false};
      else if(r<.8){for(let i=1;i<=5;i++)Game.hazards.push({id:Game.nid(),x:b.x+Math.cos(a)*i*58,y:b.y+Math.sin(a)*i*58,r:40,t:0,delay:.55+i*.12,dmg:b.dmg,c:'#9fdcff'})}
      else{Game.hazards.push({id:Game.nid(),x:b.x,y:b.y,r:120,t:0,delay:1,dmg:b.dmg*1.4,c:'#9fdcff'});if(ph)for(let i=0;i<16;i++)eShoot(b,i/16*Math.PI*2,170,b.dmg*.5,'shard')}
      b.t=ph?1.5:2.4}}}
function updateProjs(dt){const P=P_();
  for(const p of Game.projs){
    if(p.homing&&p.o==='e'){const ta=Math.atan2(P.y-p.y,P.x-p.x);p.a+=clamp(angDiff(ta,p.a),-1.8*dt,1.8*dt)}
    p.x+=Math.cos(p.a)*p.sp*dt;p.y+=Math.sin(p.a)*p.sp*dt;p.life-=dt;
    if(p.k==='fire'&&crand()<.6)Game.parts.push({x:p.x,y:p.y,vx:cr(-30,30),vy:cr(-30,30),t:0,life:.3,c:crand()<.5?'#ffb04a':'#ff5a2a',s:3});
    if(p.life<=0||solidPx(p.x,p.y)){if(p.boom)explode(p);p.dead=true;continue}
    if(p.o==='p'){for(const e of Game.enemies){if(e.dead||p.hit.has(e)||(e.spawnT>0&&!e.boss))continue;if(Math.hypot(e.x-p.x,e.y-p.y)<e.r+p.r){
        if(p.boom){explode(p);p.dead=true;break}hitEnemy(e,p.dmg,p.type,p.proc);knock(e,p.a,50);p.hit.add(e);if(p.hit.size>p.pierce){p.dead=true;break}}}}
    else if(Math.hypot(P.x-p.x,P.y-p.y)<P.r+p.r-2){takeDamage(p.dmg,null);p.dead=true}}
  Game.projs=Game.projs.filter(p=>!p.dead)}
function explode(p){for(const e of Game.enemies){if(e.dead)continue;if(Math.hypot(e.x-p.x,e.y-p.y)<p.boom+e.r){hitEnemy(e,p.dmg,'fire',false);knock(e,Math.atan2(e.y-p.y,e.x-p.x),70)}}
  Game.fx.push({id:Game.nid(),type:'ring',x:p.x,y:p.y,r0:8,r1:p.boom,t:0,dur:.3,c:'#ff9a3a',w:10});
  for(let i=0;i<14;i++)Game.parts.push({x:p.x,y:p.y,vx:cr(-200,200),vy:cr(-200,200),t:0,life:.4,c:crand()<.5?'#ffcf5a':'#ff5a2a',s:3.5})}

// ---- main step ----
function step(dt){const P=P_(),G=Game.G,run=Game.run;if(!run||P.dead)return;run.t+=dt;
  // run flow
  if(run.bossT>0){run.bossT-=dt;if(run.bossT<=0)spawnBoss()}
  if(!run.bossSpawned){spawnT-=dt;if(spawnT<=0){spawnT=.8;spawnPack()}}
  // movement
  const im=Game.input.move,manual=im&&(im.x||im.y);let mv;
  if(G.auto.on){mv=autoPilot(dt);if(manual)mv=im}else{mv=manual?im:{x:0,y:0};
    if(Game.input.aim)P.face=Math.atan2(Game.input.aim.y-P.y,Game.input.aim.x-P.x);else if(manual)P.face=Math.atan2(im.y,im.x)}
  const ml=Math.hypot(mv.x,mv.y);if(ml>1){mv={x:mv.x/ml,y:mv.y/ml}}
  if(ml>.05){moveEnt(P,mv.x*150*(1+S.ms/100)*dt,mv.y*150*(1+S.ms/100)*dt);P.walk+=dt*10}
  P.atkT-=dt;if(!G.auto.on&&Game.input.attack&&P.atkT<=0)basicAttack();
  for(const k in P.cds)P.cds[k]=Math.max(0,P.cds[k]-dt);
  P.inv=Math.max(0,P.inv-dt);P.hurtT=Math.max(0,P.hurtT-dt);P.whirlT=Math.max(0,P.whirlT-dt);
  if(P.swing){P.swing.t+=dt;if(P.swing.t>P.swing.dur)P.swing=null}
  heal(S.hpRegen*dt);P.mp=Math.min(S.maxMp,P.mp+S.mpRegen*dt);
  flowT-=dt;if(flowT<=0){flowT=.25;bfsFrom(P.x/T|0,P.y/T|0,flow,45)}
  updateEnemies(dt);if(P.dead)return;updateProjs(dt);if(P.dead)return;
  for(const h of Game.hazards){h.t+=dt;if(h.t>=h.delay&&!h.done){h.done=true;if(dist(P,h)<h.r+P.r*.5)takeDamage(h.dmg,null);
    Game.fx.push({id:Game.nid(),type:'ring',x:h.x,y:h.y,r0:h.r*.5,r1:h.r,t:0,dur:.3,c:h.c,w:6});if(h.r>55)shake=Math.max(shake,.25)}}
  Game.hazards=Game.hazards.filter(h=>!h.done);if(P.dead)return;
  // drops fly to hero
  for(const d of Game.drops){d.t+=dt;d.b+=dt*3;if(d.t>.5){const a=Math.atan2(P.y-d.y,P.x-d.x),v=200+d.t*500;d.x+=Math.cos(a)*v*dt;d.y+=Math.sin(a)*v*dt}
    if(dist(d,P)<18){d.gone=true;collect(d)}}
  Game.drops=Game.drops.filter(d=>!d.gone);
  if(run.endT>0){run.endT-=dt;if(run.endT<=0||(!Game.drops.length&&run.endT<1.2)){run.endT=-1;
    for(const d of Game.drops)collect(d);Game.drops=[];endRun(true)}}}
function tickFx(dt){for(const f of Game.fx)f.t+=dt;Game.fx=Game.fx.filter(f=>f.t<f.dur);
  for(const p of Game.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92}Game.parts=Game.parts.filter(p=>p.t<p.life);
  if(Game.parts.length>900)Game.parts.splice(0,Game.parts.length-900);
  for(const t of Game.texts)t.a+=dt;Game.texts=Game.texts.filter(t=>t.a<t.life);shake=Math.max(0,shake-dt)}
let saveT=0;
Game.update=dt=>{dt=Math.min(dt,.05);const n=Game.state==='play'?(Game.G.speed===2?2:1):1;
  for(let i=0;i<n;i++){if(Game.state==='play')step(dt);tickFx(dt)}
  saveT+=dt;if(saveT>10){saveT=0;if(dirty)Game.save()}};
Object.defineProperty(Game,'shake',{get:()=>shake});
Game.flowAt=(x,y)=>flow[idx(x/T|0,y/T|0)];
})();

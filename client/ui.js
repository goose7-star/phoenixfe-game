/* Adâncurile lui Morvan — UI layer (HUD, menus, overlays, input). Talks only to Game / Render / DATA. */
(function(){
'use strict';
const U=window.STR.ui; // textele: client/strings.ro.js
const GAME_TITLE=U.title;
const GAME_TAG=U.tag;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>{n=Math.floor(+n||0);const a=Math.abs(n);if(a<1e4)return n.toLocaleString(U.locale);if(a<1e6)return (n/1e3).toFixed(a<1e5?1:0).replace('.',',')+'k';return (n/1e6).toFixed(1).replace('.',',')+'M'};
const roman=n=>{if(!n)return '0';const m=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let s='';for(const [v,r] of m)while(n>=v){s+=r;n-=v}return s};
const D=()=>window.DATA||{};
const G=()=>Game.G;
const safe=(fn,dflt)=>{try{const v=fn();return v===undefined?dflt:v}catch(e){console.warn(e);return dflt}};

/* ---------- icons (original, simple strokes) ---------- */
const sv=(d,vb='0 0 24 24')=>`<svg viewBox="${vb}" aria-hidden="true">${d.split('|').map(x=>x.startsWith('c:')?`<circle ${x.slice(2)}/>`:`<path d="${x}"/>`).join('')}</svg>`;
const IC={
  sword:sv('M14 4h6v6L9 21l-3-3z|M5 13l6 6|M3 21l3-3'),axe:sv('M5 21L16 7|M12 4c5-1 9 3 8 8l-5-2-3-3z'),
  bow:sv('M6 3c9 2 14 7 15 15|M6 3l15 15|M8 16l9-9|M15 6h3v3'),staff:sv('M5 21L15 9|c:cx="17" cy="7" r="3"'),
  helm:sv('M4 16a8 8 0 0 1 16 0v3H4z|M12 8v8|M4 16h16'),armor:sv('M8 3l4 2 4-2 4 4-3 3v10H7V10L4 7z|M12 5v15'),
  gloves:sv('M7 21v-8L5 9l2-1 2 3V4h2v7V3h2v8V4h2v9l2-2 1 2-3 5v3z'),boots:sv('M8 3h5v10l6 3v4H6z|M6 17h13'),
  ring:sv('c:cx="12" cy="14" r="6"|M9.5 7.5L12 4l2.5 3.5'),amulet:sv('M5 3l7 8 7-8|c:cx="12" cy="15.5" r="4.5"'),
  whirl:sv('M20 12a8 8 0 1 1-3-6.2|M20 4v4h-4|c:cx="12" cy="12" r="2.5"'),
  fireball:sv('M12 21c-4 0-6-3-6-6 0-4 4-6 4-10 3 2 3 4 3 5 1-1 2-2 2-4 3 3 3 6 3 9 0 3-2 6-6 6z'),
  frost:sv('M12 2v20|M3.3 7l17.4 10|M20.7 7L3.3 17|M9 4l3 2 3-2|M9 20l3-2 3 2'),
  chain:sv('M13 2L5 13h6l-2 9 9-12h-6z'),dash:sv('M4 6l6 6-6 6|M12 6l6 6-6 6'),
  potion:sv('M9 3h6|M10 3v5l-5 8a4 4 0 0 0 3.5 5h7a4 4 0 0 0 3.5-5l-5-8V3|M7 15h10'),
  vigor:sv('M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z'),
  precision:sv('c:cx="12" cy="12" r="8"|c:cx="12" cy="12" r="3"|M12 1v4|M12 19v4|M1 12h4|M19 12h4'),
  menu:sv('M4 6h16|M4 12h16|M4 18h16'),close:sv('M6 6l12 12|M18 6L6 18'),
  lock:sv('M6 11h12v9H6z|M8 11V8a4 4 0 0 1 8 0v3'),
  boss:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 7l3 3 2-5 3 4 3-4 2 5 3-3-1 6H5z"/><path d="M6 14h12v2a6 6 0 0 1-3 5v1H9v-1a6 6 0 0 1-3-5zm3 2.5a1.5 1.5 0 1 0 0 .01zm6 0a1.5 1.5 0 1 0 0 .01z" fill-rule="evenodd"/></svg>',
  // tabs
  t_dung:sv('M3 21V9l9-6 9 6v12|M9 21v-6h6v6|M3 21h18'),t_hero:sv('M6 20v-8a6 6 0 0 1 12 0v8|M6 13h12|M10 16h4'),
  t_bag:sv('M5 8h14l-1 13H6z|M9 8V6a3 3 0 0 1 6 0v2|M8 13h8'),t_forge:sv('M3 9h12l4 3H3z|M7 12v4h6v-4|M5 20h10|M17 6l2-2|M14 5l1-2'),
  t_shop:sv('M4 9l2-5h12l2 5|M4 9h16v11H4z|M9 20v-6h6v6'),t_skills:sv('M13 2L5 13h6l-2 9 9-12h-6z'),
  // Ascension: heptagonul cu latura de jos ruptă (NUL'KAR) și punctul de lumină rece de dedesubt
  t_reborn:sv('M9.4 19.3L3.9 14.2 5 6.6 12 2.9 19 6.6 20.1 14.2 14.6 19.3|c:cx="12" cy="22" r="1.1"'),
  t_set:sv('M4 7h16|M4 12h16|M4 17h16|c:cx="9" cy="7" r="2"|c:cx="15" cy="12" r="2"|c:cx="8" cy="17" r="2"'),
  // mats
  stone:sv('M5 15l3-8 8-2 4 7-4 7-8 1z|M8 7l4 6 8-1|M12 13l-4 7'),praf:sv('M12 3v4|M12 17v4|M3 12h4|M17 12h4|M6 6l2.5 2.5|M15.5 15.5L18 18|M18 6l-2.5 2.5|M8.5 15.5L6 18|c:cx="12" cy="12" r="2"'),
  cristal:sv('M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z'),esenta:sv('M12 3.5l6.6 3.2 1.6 7.1-4.6 5.7H8.4l-4.6-5.7 1.6-7.1z|c:cx="12" cy="12" r="2.6"'), // Resonant Core: un miez în heptagon
  protect:sv('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'),luck:sv('M6 4c-3 4-3 12 6 16 9-4 9-12 6-16|M6 4v6|M18 4v6'),
  gold:sv('c:cx="12" cy="12" r="8"|M12 7v10|M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4'),
  elixir:sv('M10 3h4|M10 3v4l-4 5v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7l-4-5V3|M6 14h12'),
  scroll:sv('M6 4h11a3 3 0 0 1 0 6H6|M6 4a3 3 0 0 0 0 6v8a2 2 0 0 0 2 2h10V10'),box:sv('M3 8l9-5 9 5v8l-9 5-9-5z|M3 8l9 5 9-5|M12 13v8'),
  refresh:sv('M20 12a8 8 0 1 1-2.3-5.7|M20 4v4h-4'),
};
/* ---------- semnul VELTHARIS și emblema Ascension (docs/identity/SYMBOL-SPEC.md) ----------
   Heptagon cu 7 noduri (cele Șapte Ancore), primul sus, în sensul acelor de ceasornic; latura 4 (jos) e ruptă: NUL'KAR.
   Emblema: latura fiecărui Suveran se aprinde la treapta la care se deschide relicva lui; NUL'KAR nu se aprinde niciodată. */
const SG={bronze:'#8a6a3e',lit:'#b08a52',unlit:'#2a2724',nul:'#4a5a62',cold:'#a9d6e5',bg:'#0b0b0e'};
const EDGE_TIER={1:0,2:1,3:2,5:3,6:4,7:5}; // latura -> treapta R: DRAEVOR, ITHRAEL, AURETH, (NUL'KAR), MALTHERON, SYRELATH, VARKHEN
const f1=n=>n.toFixed(1);
function hept(cx,cy,R){return [...Array(7)].map((_,i)=>{const a=(-90+i*360/7)*Math.PI/180;return [cx+R*Math.cos(a),cy+R*Math.sin(a)]})}
// tier=null: semnul (toate laturile în bronz, ca în direcția A); tier=0..5: emblema Ascension. small: fără noduri, linii groase.
function sigilSVG(tier,small){
  const N=hept(50,46,small?38:34),w=small?9:5,L=(a,b,c,ww,ex)=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${ww}" stroke-linecap="round"${ex||''}/>`;
  let h='';const lit=new Set();
  for(let e=1;e<=7;e++){const a=N[e-1],b=N[e%7];
    if(e===4){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],k=small?.55:.7,pa=[a[0]+(m[0]-a[0])*k,a[1]],pb=[b[0]+(m[0]-b[0])*k,b[1]];
      const c=tier==null?SG.bronze:SG.nul,ex=tier==null||small?'':' stroke-dasharray="1 7"';
      h+=L(a,pa,c,tier==null?w:(small?w*.55:w*.7),ex)+L(b,pb,c,tier==null?w:(small?w*.55:w*.7),ex);
      if(small)h+=`<circle cx="50" cy="${f1(m[1]+12)}" r="5" fill="${SG.cold}"/>`;
      else h+=L([50,m[1]+6],[50,m[1]+22],SG.cold,2.5,' stroke-dasharray="2 5"')+`<circle cx="50" cy="${f1(m[1]+28)}" r="4" fill="${SG.cold}"/>`;
      continue}
    const on=tier==null||EDGE_TIER[e]<=tier;if(on){lit.add(e-1);lit.add(e%7)}
    h+=L(a,b,tier==null?SG.bronze:(on?SG.lit:SG.unlit),w)}
  if(!small)N.forEach((p,i)=>{h+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6.5" fill="${SG.bg}" stroke="${tier==null||lit.has(i)?(tier==null?SG.bronze:SG.lit):SG.unlit}" stroke-width="3.2"/>`});
  return `<svg viewBox="0 0 100 ${small?100:110}" aria-hidden="true" focusable="false">${h}</svg>`;
}
// motivul B (fundalul ecranului de titlu): șapte lanțuri care coboară spre un punct; contrast scăzut
const MOTIF_B=(()=>{let h='';const xs=[200,333,466,599,732,865,998];xs.forEach((x,i)=>{h+=`<line x1="${x}" y1="${130-Math.abs(3-i)*-10}" x2="600" y2="560" stroke="#24221f" stroke-width="10" stroke-linecap="round"${i===6?' stroke-dasharray="20 26" opacity=".55"':' opacity=".8"'}/>`});
  return `<svg viewBox="0 0 1200 640" aria-hidden="true" focusable="false">${h}<circle cx="600" cy="560" r="10" fill="#3c5562"/></svg>`})();
const tierName=r=>{const t=window.STR.ascension.tiers;return t[r]!=null?t[r]:String(r)};
const MAT_IC={stone:'stone',praf:'praf',cristal:'cristal',esenta:'esenta',protect:'protect',luck:'luck'};
const MAT_COL={stone:'#c8b9a0',praf:'#9aa3c7',cristal:'#bfe8f0',esenta:'#a9d6e5',protect:'#9fd0a8',luck:'#e9bf5f'};
const SKILLS=['whirl','fireball','frost','chain','dash'];
const KEYS={whirl:'1',fireball:'2',frost:'3',chain:'4',dash:'␣',potion:'Q'};
const TABS=[['dung',U.tabs.dung,'t_dung'],['hero',U.tabs.hero,'t_hero'],['bag',U.tabs.bag,'t_bag'],['forge',U.tabs.forge,'t_forge'],['shop',U.tabs.shop,'t_shop'],['skills',U.tabs.skills,'t_skills'],['reborn',U.tabs.reborn,'t_reborn'],['settings',U.tabs.settings,'t_set']];
const SLOT_ORDER=['helm','amulet','weapon','ring','gloves','armor','boots'];

const matName=k=>safe(()=>D().MATS[k].n,k);
const matColor=k=>safe(()=>D().MATS[k].c,null)||MAT_COL[k]||'#ccc';
const slotName=s=>safe(()=>D().SLOTNAME[s],s);
const rarName=r=>safe(()=>D().RAR[r].n,r);
const setOf=id=>safe(()=>(D().SETS||[]).find(s=>s.id===id),null);
const dungeons=()=>D().DUNGEONS||[];
const itemIcon=it=>!it?'':(it.slot==='weapon'?(IC[it.wtype]||IC.sword):(IC[it.slot]||IC.box));
function rarClass(it){if(!it)return '';if(it.set){return 'r-reborn'}return 'r-'+(it.rarity||'common')}
function rarStyle(it){if(it&&it.set){const s=setOf(it.set);return s?`style="--set-c:${s.color}"`:''}return ''}
function starsHTML(n,max=5,big=false,next=false){let s=`<span class="stars${big?' big':''}" aria-label="${U.starsAria(n,max)}">`;for(let i=0;i<max;i++)s+=`<span class="${i<n?'on':(next&&i===n?'next':'')}">★</span>`;return s+'</span>'}
function upgBadge(it){if(!it||!it.plus)return '';return `<span class="upg-badge${it.plus>=15?' max':it.plus>=10?' hi':''}">+${it.plus}</span>`}
function chip(k,n,extra=''){const c=k==='gold'?'var(--gold)':matColor(k);const t=k==='gold'?U.gold:matName(k);return `<span class="chip ${extra}" style="--cc:${c}" title="${esc(t)}"><i></i>${fmt(n)}</span>`}

/* ---------- DOM skeleton ---------- */
let root,els={},tab='dung',sheetOpen=false,cardState=null,forgeSel=null,shopV='negustor',newUids=new Set(),countdown=null,announceT=0,bagSort=false,lastRunEnd=null,wasState=null;
const cdMax={};

function build(){
  root=$('#ui');
  const motes=n=>Array.from({length:n},(_,i)=>`<span class="mote${i%4===0?' ember':''}" style="--x:${(i*37)%100}%;--d:${8+(i%5)*2}s;--dl:${(i*1.3)%9}s;--s:${2+(i%3)}px"></span>`).join('');
  root.innerHTML=`
  <div class="hud" id="hud" hidden>
    <div class="hud-top">
      <div class="hud-player">
        <div class="crest-wrap"><div class="crest plate" id="crest"><small>${U.hud.level}</small><span id="lvl">1</span></div><div class="reborn-badge" id="rbadge" title="${U.hud.reborn}"><span></span></div></div>
        <div class="bars"><div class="bar hp" id="hpBar"><div class="ghost"></div><div class="fill"></div><div class="num"></div></div><div class="bar mp" id="mpBar"><div class="fill"></div></div></div>
      </div>
      <div class="hud-wallet" id="wallet"></div>
      <div class="xp-line" id="xpLine" title="${U.hud.xp}"></div>
      <div class="quota" id="quota" role="status"><div class="ticks"></div><span class="count" id="qCount"></span><span class="where" id="qWhere"></span></div>
    </div>
    <div class="hud-bottom">
      <div class="skill-row" id="skills"></div>
      <div class="hud-ctrl">
        <button class="toggle" id="autoBtn" aria-pressed="true" title="${U.hud.autoTitle}">${U.hud.auto}</button>
        <button class="toggle speed" id="speedBtn" data-x="1" title="${U.hud.speed}">1×</button>
        <button class="btn-icon" id="menuBtn" aria-label="${U.hud.menu}">${IC.menu}</button>
      </div>
    </div>
  </div>
  <div class="toast-stack" id="toasts" aria-live="polite"></div>
  <div class="announce" id="announce" aria-live="polite"><div class="big"></div><div class="sub"></div></div>
  <div class="scrim" id="scrim" hidden></div>
  <div class="sheet" id="sheet" role="dialog" aria-label="${U.hud.sheet}" hidden>
    <div class="sheet-main">
      <div class="sheet-head"><h2 id="sheetTitle"></h2><div class="sheet-wallet" id="sheetWallet"></div><button class="btn-icon" data-act="closeSheet" aria-label="${U.hud.closeMenu}">${IC.close}</button></div>
      <div class="sheet-body" id="sheetBody"></div>
    </div>
    <nav class="tabbar" role="tablist" id="tabbar">${TABS.map(([id,n,ic])=>`<button class="tab" role="tab" data-tab="${id}" aria-selected="false">${IC[ic]}<span>${n}</span><span class="dot" hidden></span></button>`).join('')}</nav>
  </div>
  <div class="card-wrap" id="cardWrap" hidden><div class="compare" id="compare"></div></div>
  <div class="overlay" id="reward" hidden><div class="ambient">${motes(14)}</div><div id="rewardIn" style="display:flex;flex-direction:column;flex:1"></div></div>
  <div class="overlay death" id="death" hidden></div>
  <div class="title-screen" id="title" hidden><div class="ambient">${motes(18)}</div><div class="motif-b">${MOTIF_B}</div><div id="titleIn"></div></div>`;
  ['hud','toasts','announce','scrim','sheet','cardWrap','reward','death','title','sheetBody','sheetTitle','sheetWallet','wallet','quota','qCount','qWhere','lvl','rbadge','hpBar','mpBar','xpLine','skills','autoBtn','speedBtn','tabbar','compare','rewardIn','titleIn'].forEach(id=>els[id]=$('#'+id));
  // skills row
  els.skills.innerHTML=[...SKILLS,'potion'].map(id=>`<button class="skill plate" data-skill="${id}" aria-label="${esc(id==='potion'?U.hud.potion:safe(()=>D().SK[id].n,id))}">${IC[id]}<span class="pip" hidden>A</span><span class="cd"></span><span class="k">${KEYS[id]}</span><span class="n"></span></button>`).join('');
}

/* ---------- toasts / announce ---------- */
function toast(t,c){const d=document.createElement('div');d.className='toast';d.textContent=t;if(c)d.style.color=c;els.toasts.appendChild(d);while(els.toasts.children.length>4)els.toasts.firstChild.remove();setTimeout(()=>d.remove(),2900)}
function announce(t,sub){els.announce.querySelector('.big').textContent=t||'';els.announce.querySelector('.sub').textContent=sub||'';els.announce.classList.add('on');announceT=2.2}
function res(r){if(r&&r.msg)toast(r.msg,r.ok?null:'#e5594d');return r}

/* ---------- title ---------- */
function showTitle(){
  const has=safe(()=>Game.hasSave(),false);
  let confirmNew=false;
  const draw=()=>{
    const g=G();
    if(!safe(()=>Game.sessionAllowed(),true)){els.titleIn.innerHTML=`<div class="tag">${esc(GAME_TAG)}</div><div class="saves-choice no-safe-save" role="alert"><h2>${U.noSafeSave.title}</h2><p class="blurb">${U.noSafeSave.text}</p></div>`;return}
    if(Game.saves&&Game.saves.state==='choice'){els.titleIn.innerHTML=`<div class="tag">${esc(GAME_TAG)}</div>${savesChoiceHTML()}`;return}
    els.titleIn.innerHTML=`<div class="sigil">${sigilSVG(null,false)}</div>
    <h1>${esc(GAME_TITLE.split(' – ')[0])}${GAME_TITLE.includes(' – ')?`<span>${esc(GAME_TITLE.split(' – ').slice(1).join(' – '))}</span>`:''}</h1>
    <div class="tag">${esc(GAME_TAG)}</div>
    <p class="blurb">${U.titleScreen.blurb}</p>
    <div class="divider"></div>
    <ul class="title-menu">
      ${has?`<li><button class="first" data-act="continue">${U.titleScreen.cont}<small>${U.titleScreen.level(g?g.level:1)}${g&&g.R?U.titleScreen.reborn(roman(g.R)):''}</small></button></li>`:''}
      <li><button class="${has?'':'first'} ${confirmNew?'warn':''}" data-act="newGame">${confirmNew?U.titleScreen.confirmNew:(has?U.titleScreen.newGame:U.titleScreen.start)}</button></li>
    </ul>${savesNotice()}<div class="ver">${U.titleScreen.ver}</div>`;
  };
  draw();
  els.titleIn.onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;
    if(/^save/.test(b.dataset.act)){saveAct(b.dataset.act,b.dataset.id);draw();return}
    if(b.dataset.act==='continue'){const g=G();const d=dungeons().find(x=>x.id===g.cur&&safe(()=>Game.dungeonState(x).unlocked,true))||dungeons()[0];startRun(d.id)}
    else{if(has&&!confirmNew){confirmNew=true;draw();return}const r=Game.newGame();if(r&&r.ok===false){confirmNew=false;draw();return}startRun(dungeons()[0].id)}};
  els.title.hidden=false;els.hud.hidden=true;
  safe(()=>Render.setTitleMode(true));
}
function startRun(id){clearCountdown();els.title.hidden=true;els.reward.hidden=true;els.death.hidden=true;res(Game.startRun(id));safe(()=>Render.setTitleMode(false))}

/* ---------- sheet ---------- */
function openSheet(t){if(t)tab=t;sheetOpen=true;els.sheet.hidden=false;els.scrim.hidden=false;renderTab();}
function closeSheet(){sheetOpen=false;els.sheet.hidden=true;els.scrim.hidden=true;closeCard()}
function renderTab(){
  if(!sheetOpen)return;
  const t=TABS.find(x=>x[0]===tab);els.sheetTitle.textContent=t[1];
  $$('.tab',els.tabbar).forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  const body=els.sheetBody,st=body.scrollTop;
  body.innerHTML=safe(()=>({dung:tabDung,hero:tabHero,bag:tabBag,forge:tabForge,shop:tabShop,skills:tabSkills,reborn:tabReborn,settings:tabSettings})[tab](),`<p class="empty">${U.tabError}</p>`);
  body.scrollTop=st;
  updWallet(true);
}
const secT=(t,ic)=>`<div class="section-title">${ic?`<span class="rune-mark">${IC[ic]}</span>`:''}${esc(t)}</div>`;

function tabDung(){
  const g=G();let h=`<p class="lead">${U.dung.lead}</p>`;
  let lastR=-1;
  dungeons().forEach((d,i)=>{
    if(d.minReborn!==lastR){lastR=d.minReborn;h+=secT(d.minReborn?U.dung.reborn(roman(d.minReborn)):U.dung.first,'t_dung')}
    const s=safe(()=>Game.dungeonState(d),{unlocked:true});const cur=g.cur===d.id&&Game.state!=='title';
    h+=`<button class="dungeon-row plate${s.unlocked?'':' is-locked'}${cur?' is-current':''}${s.cleared?' is-cleared':''}" data-act="run" data-id="${d.id}" ${s.unlocked?'':'aria-disabled="true"'}>
      <span class="idx">${s.unlocked?roman(i+1):IC.lock}</span>
      <span><span class="name">${esc(d.n)}</span><span class="boss">${IC.boss}${esc(d.bossN||'')}${d.bossT?` · <i>${esc(d.bossT)}</i>`:''}</span></span>
      <span class="rec">${s.unlocked?`${U.dung.kills(d.kills)}<small>${s.cleared?U.dung.beaten(s.cleared):U.dung.minLevel(d.minLevel)}</small>`:esc(s.reason||U.dung.locked)}</span></button>`;
  });
  return h;
}
function slotHTML(slot){
  const it=G().equip[slot];
  return `<button class="slot plate ${it?rarClass(it):'empty'}" ${rarStyle(it)} style="grid-area:${slot}" data-act="card" data-slot="${slot}" aria-label="${esc(slotName(slot))}${it?': '+esc(Game.itemName(it)):''}">${it?itemIcon(it)+upgBadge(it)+(it.set?starsHTML(it.stars||0):''):(IC[slot==='weapon'?'sword':slot]+`<span class="slbl">${esc(slotName(slot))}</span>`)}</button>`;
}
function tabHero(){
  const g=G();
  let h=`<div class="hero-layout"><div><div class="doll">${SLOT_ORDER.map(slotHTML).join('')}<div class="figure plate"><div><div class="lbl">${U.hero.level}</div><div class="lvl">${g.level}</div><div class="lbl">${g.R?U.hero.reborn(roman(g.R)):U.hero.noReborn}</div></div></div></div></div><div>`;
  h+=secT(U.hero.stats,'t_hero')+`<dl class="stat-list">${safe(()=>Game.statsList(),[]).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  const sets=(D().SETS||[]).map(s=>safe(()=>Game.setInfo(s.id),null)).filter(x=>x&&x.count>0);
  h+=secT(U.hero.sets,'t_set');
  h+=sets.length?sets.map(si=>`<div class="set-sum plate r-reborn" style="--set-c:${si.set.color}"><div class="t">${esc(si.set.n)} · ${si.count}/5 ${starsHTML(si.minStar||0)}${si.awakened?` <span class="pill">${U.hero.awakened}</span>`:''}</div><ul>${(si.tiers||[]).map(t=>`<li class="${t.on?'on':''}"><b>(${t.n})</b>${esc(t.text)}</li>`).join('')}</ul></div>`).join(''):`<p class="empty">${U.hero.noSets}</p>`;
  return h+'</div></div>';
}
function tabBag(){
  const g=G();let list=g.bag.map((it,i)=>({it,i}));
  if(bagSort){const ord={legendary:0,set:1,rare:2,magic:3,common:4};list.sort((a,b)=>(a.it.set?1:ord[a.it.rarity]??5)-(b.it.set?1:ord[b.it.rarity]??5)||(b.it.T||0)-(a.it.T||0))}
  let h=`<div class="toolbar"><span class="label grow">${U.bag.slots(g.bag.length)}</span><button class="chip ${bagSort?'sel':''}" data-act="sort" aria-pressed="${bagSort}">${U.bag.sort}</button><button class="btn btn-sm" data-act="sellJunk">${U.bag.sellJunk}</button></div><div class="inv-grid">`;
  for(const {it} of list)h+=`<button class="inv-cell plate ${rarClass(it)}${newUids.has(it.uid)?' is-new':''}" ${rarStyle(it)} data-act="card" data-uid="${it.uid}" aria-label="${esc(Game.itemName(it))}">${itemIcon(it)}${upgBadge(it)}${it.set?starsHTML(it.stars||0):''}</button>`;
  for(let i=g.bag.length;i<40;i++)h+='<div class="inv-cell plate free" aria-hidden="true"></div>';
  h+='</div>';
  if(!g.bag.length)h+=`<p class="empty">${U.bag.empty}</p>`;
  return h;
}
function forgeItems(){const g=G();const eq=(D().SLOTS||SLOT_ORDER).map(s=>g.equip[s]).filter(Boolean);return eq.concat(g.bag.filter(it=>it.rarity!=='common'||it.set))}
function tabForge(){
  const items=forgeItems();
  if(!items.length)return `<p class="empty">${U.forge.empty}</p>`;
  if(!forgeSel||!items.find(i=>i.uid===forgeSel))forgeSel=items[0].uid;
  const g=G();const eqU=new Set(Object.values(g.equip).filter(Boolean).map(i=>i.uid));
  let h=`<p class="lead">${U.forge.lead}</p><div class="picker" role="listbox" aria-label="${U.forge.pick}">${items.map(it=>`<button class="inv-cell plate ${rarClass(it)}${it.uid===forgeSel?' sel':''}" ${rarStyle(it)} data-act="fsel" data-uid="${it.uid}" role="option" aria-selected="${it.uid===forgeSel}" aria-label="${esc(Game.itemName(it))}${eqU.has(it.uid)?U.forge.worn:''}">${itemIcon(it)}${upgBadge(it)}${it.set?starsHTML(it.stars||0):''}</button>`).join('')}</div>`;
  const f=safe(()=>Game.findItem(forgeSel),null);if(!f)return h;const it=f.it;
  h+=`<div class="forge" id="forgeBox">${cardHTML(it,null,{compact:true})}`;
  const u=safe(()=>Game.upgradeInfo(forgeSel),null);
  if(u){
    const ch=Math.round(u.chance||0),cls=ch>70?'':ch>40?'mid':'low';
    h+=`<div class="box plate">${secT(U.forge.upgrade,'t_forge')}`;
    if(u.to==null||u.from>=15)h+=`<p class="empty" style="padding:0">${U.forge.atMax}</p>`;
    else{
      const lk=g.mats.luck||0,pr=g.mats.protect||0;
      h+=`<div class="readout">+${u.from} <span class="arrow muted">→</span> <span class="to">+${u.to}</span></div>
      <div class="chance ${cls}" style="--v:${ch/100}"><span>${U.forge.chance(ch)}</span></div>
      <div class="costs">${chip('stone',u.stones,(g.mats.stone||0)<u.stones?'cant':'')}${chip('gold',u.gold,g.gold<u.gold?'cant':'')}</div>
      <label class="check"><input type="checkbox" id="useLuck" ${lk?'':'disabled'}> ${esc(matName('luck'))} <small>${U.forge.luck(lk)}</small></label>
      ${u.protectNeeded?`<label class="check"><input type="checkbox" id="useProt" ${pr?'checked':'disabled'}> ${esc(matName('protect'))} <small>${U.forge.prot(pr)}</small></label><p class="muted" style="margin:0;font-size:12px">${U.forge.dropNote}</p>`:`<p class="muted" style="margin:0;font-size:12px">${U.forge.safeNote}</p>`}
      <button class="btn btn-primary" data-act="upgrade" ${u.can?'':'disabled'}>${U.forge.upgradeTo(u.to)}</button>`;
    }
    h+='</div>';
  }
  if(it.set){
    const e=safe(()=>Game.evolveInfo(forgeSel),null);
    h+=`<div class="box plate">${secT(U.forge.evolve,'t_reborn')}`;
    if(!e||e.to==null||(it.stars||0)>=5)h+=`${starsHTML(5,5,true)}<p class="muted" style="margin:0">${U.forge.evoMax}</p>`;
    else{const c=e.cost||{};h+=`${starsHTML(it.stars||0,5,true,true)}<div class="costs">${Object.entries(c).filter(([k,v])=>v).map(([k,v])=>chip(k,v,(k==='gold'?g.gold:(g.mats[k]||0))<v?'cant':'')).join('')}</div><p class="muted" style="margin:0;font-size:12px">${U.forge.evoNote}</p><button class="btn btn-primary" data-act="evolve" ${e.can?'':'disabled'}>${U.forge.evolveTo(e.to)}</button>`}
    h+='</div>';
  }
  h+=`<div class="row-btns">${!it.set&&(it.rarity==='rare'||it.rarity==='legendary'||it.rarity==='magic')?`<button class="btn" data-act="reforge">${U.forge.reforge}</button>`:''}${f.where==='bag'?`<button class="btn btn-ghost" data-act="salvage">${U.forge.salvage}</button>`:''}</div></div>`;
  return h;
}
const VENDORS=[['negustor','t_shop'],['fierar','t_forge'],['alchimist','elixir']];
function itemIconFor(id){if(/pot/.test(id))return [IC.potion,'#e0566a'];if(id==='stone')return [IC.stone,matColor('stone')];if(id==='protect')return [IC.protect,matColor('protect')];if(id==='luck')return [IC.luck,matColor('luck')];if(id==='praf')return [IC.praf,matColor('praf')];if(id==='cristal')return [IC.cristal,matColor('cristal')];if(/^e[A-Z]/.test(id)||/elix/.test(id))return [IC.elixir,'#b98cff'];if(/gear/.test(id))return [IC.sword,id.includes('Rare')?'var(--r-rare)':'var(--r-magic)'];if(id==='setBox')return [IC.box,'var(--r-reborn)'];if(id==='respec')return [IC.refresh,'var(--bone-2)'];if(id==='reforge')return [IC.refresh,'var(--bone-2)'];return [IC.box,'var(--bone-2)']}
function tabShop(){
  const sh=D().SHOPS||{};const g=G();const T=safe(()=>Game.shopT(),1);
  let h=`<div class="vendors">${VENDORS.filter(([v])=>sh[v]).map(([v,ic])=>`<button class="chip ${shopV===v?'sel':''}" data-act="vendor" data-v="${v}" aria-pressed="${shopV===v}">${esc(sh[v].n)}</button>`).join('')}</div>`;
  const v=sh[shopV];if(!v)return h+`<p class="empty">${U.shop.closed}</p>`;
  if(v.d)h+=`<p class="vendor-intro">${esc(v.d)}</p>`;
  const unlockedSets=(D().SETS||[]).filter(s=>s.r<=g.R);
  for(const it of v.items||[]){
    if(!it.price&&!it.alt)continue;
    const p=typeof it.price==='function'?it.price(T):it.price;
    const cur=it.cur==='esenta'||(p&&typeof p==='object')?'esenta':'gold';
    const amount=typeof p==='object'&&p?(p.esenta||0):p;
    const have=cur==='gold'?g.gold:(g.mats.esenta||0);
    const stock=safe(()=>g.shop&&g.shop[it.id],undefined);
    const [ic,cc]=itemIconFor(it.id);
    const out=stock!==undefined&&stock<=0;
    let extra='';
    if(it.id==='setBox'){extra=`<div><select id="sbSet" aria-label="${U.shop.set}">${unlockedSets.map(s=>`<option value="${s.id}">${esc(s.n)}</option>`).join('')}</select><select id="sbSlot" aria-label="${U.shop.piece}">${(D().SLOTS||SLOT_ORDER).map(s=>`<option value="${s}">${esc(slotName(s))}</option>`).join('')}</select></div>`}
    h+=`<div class="vendor-row"><div class="ic plate" style="--cc:${cc}">${ic}</div><div><div class="nm">${esc(it.n)}</div>${it.d?`<p>${esc(it.d)}</p>`:''}${stock!==undefined?`<p>${U.shop.stock(stock)}</p>`:''}${extra}</div>
      <div class="buy"><span class="price ${have<amount?'cant':''}">${fmt(amount)} ${cur==='gold'?U.goldLower:esc(matName('esenta'))}</span><button class="btn btn-sm" data-act="buy" data-id="${it.id}" ${have<amount||out?'disabled':''}>${out?U.shop.soldOut:U.shop.buy}</button></div></div>`;
  }
  h+=`<div class="toolbar" style="margin-top:16px"><span class="muted grow" style="font-size:13px">${U.shop.refreshNote}</span><button class="btn btn-sm" data-act="refreshShop">${U.shop.refresh(fmt(100*T))}</button></div>`;
  return h;
}
function tabSkills(){
  const g=G();const sk=D().SK||{};const pts=safe(()=>Game.skillPoints(),0),cap=safe(()=>Game.rankCap(),10);
  let h=`<div class="toolbar"><span class="label grow">${U.skills.points(pts)}${U.skills.cap(cap)}</span><button class="btn btn-sm btn-ghost" data-act="respec">${U.skills.respec}</button></div><p class="lead">${U.skills.lead}</p>`;
  for(const id of Object.keys(sk)){
    const s=sk[id],r=g.ranks[id]||0,auto=safe(()=>g.auto.skills[id],false);
    h+=`<div class="skill-row-item"><div class="ic plate">${IC[id]||IC.chain}</div><div><div class="nm">${esc(s.n)}<small>${s.passive?U.skills.passive:U.skills.key(s.key||KEYS[id]||'',s.mp)}${U.skills.rank(r,cap)}</small></div><p>${esc(safe(()=>s.desc(Math.max(1,r)),''))}</p>${r&&r<cap?`<p class="nx">${U.skills.next}${esc(safe(()=>s.desc(r+1),''))}</p>`:''}</div>
      <div class="side"><button class="btn btn-sm" data-act="skillUp" data-id="${id}" ${pts<=0||r>=cap?'disabled':''} aria-label="${esc(U.skills.up(s.n))}">+1</button>${s.passive?'':`<button class="switch" role="switch" aria-checked="${!!auto}" data-act="skillAuto" data-id="${id}" aria-label="${esc(U.skills.autoAria(s.n))}"></button>`}</div></div>`;
  }
  return h;
}
function tabReborn(){
  const ri=safe(()=>Game.rebornInfo(),null);if(!ri)return `<p class="empty">${U.reborn.none}</p>`;
  const set=ri.set;const col=SG.cold;
  let h=`<div class="reborn-hero plate" style="--set-c:${col}"><div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div class="emblem">${sigilSVG(ri.R,false)}</div><div class="nums"><span>${esc(tierName(ri.R))}</span>${ri.next!=null?`<span class="arrow">→</span><span class="next">${esc(tierName(ri.next))}</span>`:''}</div></div><div class="cap">${ri.next!=null?U.reborn.cap:U.reborn.last}</div></div>`;
  if(ri.next!=null){
    h+=secT(U.reborn.reqs,'t_reborn')+(ri.reqs||[]).map(r=>`<div class="req${r.ok?' ok':''}">${esc(r.text)}</div>`).join('');
    h+=secT(U.reborn.rewards,'t_reborn')+`<ul class="rew">${(ri.rewards||[]).map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`;
    if(set)h+=secT(U.reborn.newSet,'t_set')+`<div style="--set-c:${set.color}"><div class="set-preview-name">${esc(set.n)}</div>${set.lore?`<p class="muted" style="margin:0 0 8px;font-style:italic">${esc(set.lore)}</p>`:''}<div class="set-preview">${Object.keys(set.pieces||{}).map(sl=>`<div class="slot plate r-reborn" title="${esc(set.pieces[sl].n)}">${IC[sl==='weapon'?(set.pieces[sl].wtype||'sword'):sl]}</div>`).join('')}</div></div>`;
    h+=`<div style="margin-top:24px"><button class="btn btn-danger" data-hold="reborn" ${ri.ok?'':'disabled'} style="width:100%;max-width:360px"><span class="hold"></span><span>${ri.ok?U.reborn.hold:U.reborn.cant}</span></button><p class="muted" style="font-size:12px;margin:8px 0 0;max-width:52ch">${U.reborn.note}</p></div>`;
  }
  return h;
}
function autoGet(k){const a=G().auto||{};const alt={repeat:'autoRepeat',next:'autoNext'}[k];return a[k]!==undefined?a[k]:(alt?a[alt]:undefined)}
function autoKey(k){const a=G().auto||{};const alt={repeat:'autoRepeat',next:'autoNext'}[k];return a[k]===undefined&&alt&&a[alt]!==undefined?alt:k}
function tabSettings(){
  const g=G();const a=g.auto||{};
  const sw=(k,v,label,d)=>`<div class="setting"><div><div class="nm">${label}</div>${d?`<p>${d}</p>`:''}</div><button class="switch" role="switch" aria-checked="${!!v}" data-act="auto" data-k="${k}" aria-label="${label}"></button></div>`;
  const seg=(k,opts,v,label,d)=>`<div class="setting"><div><div class="nm">${label}</div>${d?`<p>${d}</p>`:''}</div><div class="seg">${opts.map(([val,t])=>`<button data-act="autoSeg" data-k="${k}" data-v="${val}" aria-pressed="${String(v)===String(val)}">${t}</button>`).join('')}</div></div>`;
  const T_=U.settings;let h=secT(T_.auto,'t_set');
  h+=sw('on',a.on,T_.autoOn,T_.autoOnD);
  h+=seg('targetPriority',[['nearest',T_.tNearest],['lowestHp',T_.tLowest],['elite',T_.tElite],['caster',T_.tCaster]],a.targetPriority,T_.target);
  h+=seg('potionAt',[[25,'25%'],[40,'40%'],[60,'60%']],a.potionAt,T_.potion,T_.potionD);
  h+=sw(autoKey('repeat'),autoGet('repeat'),T_.repeat,T_.repeatD);
  h+=sw(autoKey('next'),autoGet('next'),T_.next,T_.nextD);
  h+=secT(T_.loot,'t_bag');
  const as=a.autoSell||{};
  for(const [r,t] of [['common',T_.sellCommon],['magic',T_.sellMagic],['rare',T_.sellRare]])h+=`<div class="setting"><div><div class="nm">${t}</div></div><button class="switch" role="switch" aria-checked="${!!as[r]}" data-act="autoSell" data-r="${r}" aria-label="${t}"></button></div>`;
  h+=secT(T_.game,'t_set');
  h+=seg('speed',[[1,'1×'],[2,'2×']],g.speed||1,T_.speed);
  h+=`<div class="setting"><div><div class="nm">${T_.toTitle}</div><p>${T_.toTitleD}</p></div><button class="btn btn-sm" data-act="toTitle">${T_.toTitleBtn}</button></div>`;
  if(Game.saves)h+=savesSection();
  h+=`<div class="setting"><div><div class="nm">${T_.wipe}</div><p>${T_.wipeD}</p></div><button class="btn btn-danger btn-sm" data-hold="wipe"><span class="hold"></span><span>${T_.hold}</span></button></div>`;
  return h;
}

/* ---------- salvări v4 (doar cu window.VELTHARIS_SAVE_V4) ---------- */
let rbStep=0,pend=null;
const SV=()=>U.saves;const STR_G=()=>window.STR.game;
const svErr=r=>SV().err[r&&r.code]||SV().err.generic;
const isPend=(a,id)=>pend&&pend.a===a&&pend.id===id;
// O copie, cu acțiunile ei în doi pași (restaurare, ștergere)
function snapRow(x,canDelete){
  const T_=SV(),sm=x.summary;
  const meta=[T_.src[x.source]||x.source,T_.why[x.reason]||x.reason,sm?T_.sum(sm.level,sm.R,fmt(sm.gold)):'',`#${(x.sha256||'').slice(0,8)}`].filter(Boolean).join(' · ');
  const btn=(a,label,confirm,cls)=>isPend(a,x.id)?`<button class="btn ${cls} btn-sm" data-act="${a}Confirm" data-id="${esc(x.id)}">${confirm}</button><button class="btn btn-ghost btn-sm" data-act="saveCancel">${T_.cancel}</button>`
    :`<button class="btn btn-sm ${cls==='btn-danger'?'btn-ghost':''}" data-act="${a}" data-id="${esc(x.id)}">${label}</button>`;
  return `<div class="setting snap-row" data-snap="${esc(x.id)}"><div><div class="nm">${esc(T_.when(x.createdAt))}</div><p>${esc(meta)}</p>`+
    (isPend('saveRestore',x.id)?`<p class="warn-text" role="alert">${T_.restoreWarn}</p>`:'')+(isPend('saveDelete',x.id)?`<p class="warn-text" role="alert">${T_.deleteWarn}</p>`:'')+
    `</div><div class="row-btns">${x.restorable?btn('saveRestore',T_.restoreBtn,T_.restoreConfirm,'btn-primary'):''}${canDelete?btn('saveDelete',T_.deleteBtn,T_.deleteConfirm,'btn-danger'):''}</div></div>`;
}
function snapList(canDelete){
  const list=safe(()=>Game.saves.list(),[]).filter(x=>x.ok).reverse();
  if(!list.length)return `<p class="muted">${SV().noSnaps}</p>`;
  return list.map(x=>snapRow(x,canDelete&&!(Game.saves.info.marker&&Game.saves.info.marker.snapshotId===x.id))).join('');
}
function savesSection(){
  const sm=Game.saves,i=sm.info||{},T_=SV();
  let h=secT(T_.title,'t_set');
  h+=`<div class="setting"><div><div class="nm">${T_.where}</div><p>${i.migratedAt?T_.migrated(i.migratedAt):T_.native}${i.v3Changed?' '+T_.v3Changed:''}</p></div></div>`;
  if(sm.hasV3()){
    h+=`<div class="setting"><div><div class="nm">${T_.rollback}</div><p>${T_.rollbackD}</p>${rbStep?`<p class="warn-text" role="alert">${T_.rollbackWarn}</p>`:''}</div>`+
      (rbStep?`<div class="row-btns"><button class="btn btn-danger btn-sm" data-act="saveRollbackConfirm">${T_.rollbackConfirm}</button><button class="btn btn-ghost btn-sm" data-act="saveRollbackCancel">${T_.cancel}</button></div>`
             :`<button class="btn btn-sm" data-act="saveRollback">${T_.rollbackBtn}</button>`)+`</div>`;
    h+=`<div class="setting"><div><div class="nm">${T_.useV3}</div><p>${T_.useV3Settings}</p>${isPend('saveUseV3',null)?`<p class="warn-text" role="alert">${T_.useV3Warn}</p>`:''}</div>`+
      (isPend('saveUseV3',null)?`<div class="row-btns"><button class="btn btn-danger btn-sm" data-act="saveUseV3Confirm">${T_.useV3Confirm}</button><button class="btn btn-ghost btn-sm" data-act="saveCancel">${T_.cancel}</button></div>`
        :`<button class="btn btn-sm" data-act="saveUseV3">${T_.useV3Btn}</button>`)+`</div>`;
  }
  h+=secT(T_.snaps,'t_set')+`<p class="muted" style="font-size:13px">${T_.snapsD}</p>`+snapList(true);
  return h;
}
function savesChoiceHTML(){
  const sm=Game.saves,i=sm.info||{},T_=SV();
  let h=`<div class="saves-choice" role="region" aria-label="${T_.choiceTitle}"><h2>${T_.choiceTitle}</h2><p class="blurb">${i.marker?T_.choiceRolledBack:T_.choiceInvalid}</p>${sm.blocked==='other-tab-open'?`<p class="warn-text" role="alert">${T_.blocked['other-tab-open']}</p>`:''}`;
  if(i.v3)h+=`<div class="row-btns" style="justify-content:center">`+(isPend('saveUseV3',null)
    ?`<button class="btn btn-danger" data-act="saveUseV3Confirm">${T_.useV3Confirm}</button><button class="btn btn-ghost" data-act="saveCancel">${T_.cancel}</button>`
    :`<button class="btn" data-act="saveUseV3">${T_.useV3}</button>`)+`</div>${isPend('saveUseV3',null)?`<p class="warn-text" role="alert">${T_.useV3Warn}</p>`:''}`;
  h+=`<div class="snap-list"><h3>${T_.snapsChoice}</h3>${snapList(false)}</div>`;
  return h+'</div>';
}
function savesNotice(){
  const sm=Game.saves;
  if(!sm){const b=safe(()=>Game.saveBlocked(),null);return b?`<p class="warn-text" role="alert">${b==='other-tab-open'?STR_G().saveBlockedOpen:STR_G().saveBlocked}</p>`:''}
  if(!sm.blocked||(sm.state==='choice'&&sm.blocked!=='other-tab-open'))return '';
  return `<p class="warn-text" role="alert">${SV().blocked[sm.blocked]||SV().blocked.generic}</p>`;
}
const reloadSoon=()=>setTimeout(()=>{try{location.reload()}catch(e){}},700);
const done=(r,okMsg)=>{if(r&&r.ok){toast(okMsg,'#71d088');reloadSoon()}else toast(svErr(r),'#e5594d')};
function saveAct(a,id){
  const sm=Game.saves;if(!sm)return;
  if(sm.blocked==='other-tab-open'&&!/Cancel$/.test(a)){toast(SV().blocked['other-tab-open'],'#e5594d');return}
  if(a==='saveRollback'){rbStep=1;return}
  if(a==='saveRollbackCancel'){rbStep=0;return}
  if(a==='saveRollbackConfirm'){rbStep=0;Game.save();done(sm.rollback(),SV().rolledBack);return}
  if(a==='saveCancel'){pend=null;return}
  if(a==='saveRestore'||a==='saveDelete'||a==='saveUseV3'){pend={a,id:id||null};return}
  if(a==='saveRestoreConfirm'&&isPend('saveRestore',id)){pend=null;if(sm.state==='active')Game.save();done(sm.restore(id),SV().restored);return}
  if(a==='saveUseV3Confirm'&&isPend('saveUseV3',null)){pend=null;if(sm.state==='active')Game.save();done(sm.useV3(),SV().usedV3);return}
  if(a==='saveDeleteConfirm'&&isPend('saveDelete',id)){pend=null;const r=sm.deleteSnapshot(id);if(r.ok)toast(SV().deleted);else toast(svErr(r),'#e5594d');return}
}

/* ---------- item card ---------- */
function cardHTML(it,cmp,opt={}){
  if(!it)return '';
  const s=it.set?setOf(it.set):null;
  const type=[it.set?(s?s.n:U.card.set):rarName(it.rarity),slotName(it.slot)+(it.wtype&&safe(()=>D().WEAP[it.wtype].tn,null)?` · ${D().WEAP[it.wtype].tn}`:''),it.T?U.card.tier(it.T):''].filter(Boolean).join(' · ');
  let h=`<article class="item-card plate ${rarClass(it)}${opt.equipped?' equipped':''}" ${rarStyle(it)}><span class="orn tl"></span><span class="orn tr"></span><span class="orn bl"></span><span class="orn br"></span>
  ${opt.equipped?`<span class="tag">${U.card.worn}</span>`:''}
  <div class="head"><svg class="gem" viewBox="0 0 24 24"><path d="M12 1l9 8-9 14-9-14z" fill="var(--rc)"/><path d="M12 1l4 8h-8zM3 9h18l-9 14z" fill="#000" opacity=".28"/></svg><div><div class="name">${esc(Game.itemName(it))}</div><div class="type">${esc(type)}</div></div>${it.plus?`<span class="upg-badge${it.plus>=15?' max':it.plus>=10?' hi':''}">+${it.plus}</span>`:''}</div>
  <div class="body">${it.set?starsHTML(it.stars||0):''}<hr>
  <ul class="stats">${safe(()=>Game.itemLines(it,cmp),[]).map(l=>`<li class="${l.cls||''}">${l.cls==='up'||l.cls==='down'?`<span class="${l.cls}">${esc(l.text)}</span>`:esc(l.text)}</li>`).join('')}</ul>`;
  if(s&&!opt.compact){const si=safe(()=>Game.setInfo(s.id),null);if(si)h+=`<ul class="set-bonus"><li class="set-name">${esc(s.n)} · ${si.count}/5${si.awakened?U.card.awakened:''}</li>${(si.tiers||[]).map(t=>`<li data-n="${t.n}" class="${t.on?'on':''}">${esc(t.text)}</li>`).join('')}</ul>`;if(s.lore)h+=`<p class="lore">${esc(s.lore)}</p>`}
  h+='</div>';
  if(opt.actions)h+=`<div class="actions">${opt.actions}</div>`;
  return h+'</article>';
}
function openCard(uid,slot){
  let it,where;
  if(slot){it=G().equip[slot];where=slot}else{const f=safe(()=>Game.findItem(uid),null);if(!f)return;it=f.it;where=f.where}
  if(!it)return;
  newUids.delete(it.uid);
  const inBag=where==='bag';const eq=inBag?G().equip[it.slot]:null;
  const acts=inBag?`<button class="btn btn-primary" data-act="equip" data-uid="${it.uid}">${U.card.equip}</button><button class="btn" data-act="toForge" data-uid="${it.uid}">${U.card.toForge}</button>${it.set?'':`<button class="btn" data-act="sell" data-uid="${it.uid}">${U.card.sell}</button>`}<button class="btn btn-ghost" data-act="salvage" data-uid="${it.uid}">${U.card.salvage}</button>`
    :`<button class="btn" data-act="unequip" data-slot="${where}">${U.card.unequip}</button><button class="btn btn-primary" data-act="toForge" data-uid="${it.uid}">${U.card.toForge}</button>`;
  els.compare.innerHTML=cardHTML(it,eq,{actions:acts+`<button class="btn btn-ghost" data-act="closeCard">${U.card.close}</button>`})+(eq?cardHTML(eq,null,{equipped:true}):'');
  els.cardWrap.hidden=false;cardState={uid:it.uid};
  const b=$('.btn-primary',els.compare);if(b)b.focus({preventScroll:true});
}
function closeCard(){els.cardWrap.hidden=true;cardState=null}

/* ---------- reward / death ---------- */
function clearCountdown(){countdown=null}
function nextDungeon(d){const list=dungeons();const i=list.findIndex(x=>x.id===d.id);for(let j=i+1;j<list.length;j++){if(safe(()=>Game.dungeonState(list[j]).unlocked,false))return list[j]}return null}
function showReward(sum){
  lastRunEnd=sum;const d=sum.d||{};const nx=sum.win?nextDungeon(d):null;
  const loot=(sum.loot||[]).slice(0,24);
  let h=`<h1>${sum.win?U.reward.win:U.reward.done}</h1><div class="sub">${esc(d.n||'')}${sum.win&&d.bossN?U.reward.bossDown(esc(d.bossN)):''}</div>
  <div class="loot-grid">${loot.map((it,i)=>`<button class="loot ${rarClass(it)}" ${rarStyle(it)} style="--i:${i}" data-act="card" data-uid="${it.uid}"><span class="plate">${itemIcon(it)}<span>${esc(Game.itemName(it))}${it.plus?` +${it.plus}`:''}</span></span></button>`).join('')||`<p class="empty">${U.reward.noLoot}</p>`}</div>
  <div class="totals">${chip('gold',sum.gold||0)}<span class="chip" style="--cc:var(--xp)"><i></i>${fmt(sum.xp||0)} ${U.reward.xp}</span>${Object.entries(sum.mats||{}).filter(([k,v])=>v).map(([k,v])=>chip(k,v)).join('')}</div>
  <div class="actions"><button class="btn btn-primary" data-act="again">${U.reward.again}</button>${nx?`<button class="btn" data-act="next" data-id="${nx.id}">${U.reward.deeper(esc(nx.n))}</button>`:''}<button class="btn btn-ghost" data-act="toDung">${U.reward.other}</button></div>
  <div class="countdown" id="cdLine" hidden></div>`;
  els.rewardIn.innerHTML=h;els.reward.hidden=false;
  if(autoGet('next')&&nx)startCountdown(4,U.reward.cdNext(nx.n),()=>startRun(nx.id));
  else if(autoGet('repeat'))startCountdown(4,U.reward.cdAgain,()=>startRun(d.id));
}
function showDeath(){
  const r=Game.run||{};const d=r.d||{};
  els.death.innerHTML=`<h1>${U.death.title}</h1><div class="sub">${U.death.sub(esc(d.n||U.death.depth))}</div>
  <div class="actions"><button class="btn btn-primary" data-act="retry">${U.death.retry}</button><button class="btn btn-ghost" data-act="toDung">${U.death.other}</button></div><div class="countdown" id="cdLine" hidden></div>`;
  els.death.hidden=false;
  if(autoGet('repeat'))startCountdown(5,U.death.cd,()=>{els.death.hidden=true;Game.retry()});
}
function startCountdown(sec,txt,fn){countdown={t:sec,txt,fn}}
function tickCountdown(dt){
  if(!countdown)return;
  const line=$('#cdLine',els.reward.hidden?els.death:els.reward);
  countdown.t-=dt;
  if(line){line.hidden=false;line.innerHTML=`${esc(countdown.txt.replace('{s}',Math.max(0,Math.ceil(countdown.t))))} <button class="btn btn-ghost btn-sm" data-act="stopCd">${U.reward.stop}</button>`}
  if(countdown.t<=0){const f=countdown.fn;countdown=null;f()}
}

/* ---------- HUD per frame ---------- */
const cache={};
function set(key,v,fn){if(cache[key]!==v){cache[key]=v;fn(v)}}
function updWallet(force){
  const g=G();if(!g)return;
  const k=`${g.gold}|${g.mats.stone}|${g.mats.praf}|${g.potions}`;
  set('wallet',k,()=>{els.wallet.innerHTML=chip('gold',g.gold,'gold')+chip('stone',g.mats.stone||0)+chip('praf',g.mats.praf||0)});
  if(sheetOpen){const k2=k+JSON.stringify(g.mats);if(force||cache.sw!==k2){cache.sw=k2;els.sheetWallet.innerHTML=chip('gold',g.gold)+['stone','praf','cristal','esenta'].map(m=>chip(m,g.mats[m]||0)).join('')}}
}
function hud(){
  const g=G(),P=Game.P,S=Game.S||{};if(!g||!P)return;
  const hpV=Math.max(0,Math.min(1,P.hp/(S.maxHp||1))),mpV=Math.max(0,Math.min(1,P.mp/(S.maxMp||1)));
  set('hp',hpV.toFixed(3),v=>{els.hpBar.style.setProperty('--v',v);els.hpBar.classList.toggle('is-low',v<.3)});
  set('hpn',`${Math.ceil(P.hp)} / ${Math.round(S.maxHp||0)}`,v=>els.hpBar.querySelector('.num').textContent=v);
  set('mp',mpV.toFixed(3),v=>els.mpBar.style.setProperty('--v',v));
  set('xp',(g.xp/Math.max(1,safe(()=>Game.xpNeed(),1))).toFixed(3),v=>els.xpLine.style.setProperty('--v',Math.min(1,v)));
  set('lvl',g.level,v=>els.lvl.textContent=v);
  set('R',g.R,v=>{els.rbadge.hidden=false;els.rbadge.firstChild.innerHTML=sigilSVG(v,true);els.rbadge.title=U.hud.rebornBadge(roman(v))});
  updWallet();
  // quota / boss
  const r=Game.run;
  if(r&&r.d){
    const boss=r.boss&&!r.boss.dead&&r.boss.hp>0?r.boss:null;
    if(boss){
      set('qmode','boss',()=>{els.quota.classList.add('is-boss');els.quota.classList.remove('is-clear')});
      set('qc','b'+boss.n,()=>els.qCount.innerHTML=`${IC.boss}${esc(boss.n)}`);
      set('qw','b'+(boss.title||''),()=>els.qWhere.textContent=boss.title||r.d.n);
      set('qv',(boss.hp/boss.maxHp).toFixed(3),v=>els.quota.style.setProperty('--v',v));
    }else if(r.bossSpawned){
      set('qmode','clear',()=>{els.quota.classList.remove('is-boss');els.quota.classList.add('is-clear')});
      set('qc','clear',()=>els.qCount.textContent=U.hud.cleared);set('qw','w'+r.d.n,()=>els.qWhere.textContent=r.d.n);set('qv','1',()=>els.quota.style.setProperty('--v',1));
    }else{
      set('qmode','kills',()=>els.quota.classList.remove('is-boss','is-clear'));
      set('qc',`${r.kills}/${r.quota}`,()=>els.qCount.innerHTML=U.hud.kills(r.kills,r.quota));
      set('qw','w'+r.d.n,()=>els.qWhere.textContent=r.d.n);
      set('qv',(r.kills/Math.max(1,r.quota)).toFixed(3),v=>els.quota.style.setProperty('--v',v));
    }
  }
  // skills
  const sk=D().SK||{};
  for(const b of els.skills.children){
    const id=b.dataset.skill;let cd=0,locked=false,nomp=false,auto=false,n='';
    if(id==='potion'){cd=P.cds&&P.cds.potion||0;n=String(g.potions||0);locked=!g.potions}
    else{cd=P.cds&&P.cds[id]||0;locked=!(g.ranks&&g.ranks[id]);nomp=!locked&&sk[id]&&P.mp<sk[id].mp;auto=!!(g.auto&&g.auto.skills&&g.auto.skills[id])}
    if(cd>(cdMax[id]||0)+.05)cdMax[id]=cd;if(cd<=0)cdMax[id]=0;
    const frac=cd>0&&cdMax[id]?Math.min(1,cd/cdMax[id]):0;
    set('sk'+id,`${locked}|${nomp}|${auto}|${n}|${frac.toFixed(2)}|${cd>0?Math.ceil(cd*10):0}`,()=>{
      b.classList.toggle('is-locked',locked);b.classList.toggle('no-mana',!!nomp);b.classList.toggle('is-auto',auto&&G().auto.on);
      b.querySelector('.pip').hidden=!auto;b.querySelector('.n').textContent=n;b.style.setProperty('--cd',frac);
      b.querySelector('.cd').textContent=cd>.05&&(cdMax[id]||0)>1?(cd<10?cd.toFixed(1).replace('.',','):Math.ceil(cd)):'';
    });
  }
  set('auto',!!(g.auto&&g.auto.on),v=>els.autoBtn.setAttribute('aria-pressed',v));
  set('spd',g.speed||1,v=>{els.speedBtn.textContent=v+'×';els.speedBtn.dataset.x=v});
  // tab dots
  set('dots',`${safe(()=>Game.skillPoints(),0)>0}|${safe(()=>Game.rebornInfo().ok,false)}|${newUids.size>0}`,()=>{
    const dot=(t,on)=>{const e=$(`[data-tab="${t}"] .dot`,els.tabbar);if(e)e.hidden=!on};
    dot('skills',safe(()=>Game.skillPoints(),0)>0);dot('reborn',!!safe(()=>Game.rebornInfo().ok,false));dot('bag',newUids.size>0);
  });
}

/* ---------- actions (delegated) ---------- */
function act(b,e){
  const a=b.dataset.act,uid=b.dataset.uid?(isNaN(+b.dataset.uid)?b.dataset.uid:+b.dataset.uid):null;
  switch(a){
    case 'closeSheet':return closeSheet();
    case 'closeCard':return closeCard();
    case 'card':return openCard(uid,b.dataset.slot);
    case 'run':{const d=dungeons().find(x=>x.id===b.dataset.id);if(!d)return;const s=safe(()=>Game.dungeonState(d),{unlocked:true});if(!s.unlocked){toast(s.reason||U.dung.closed,'#e5594d');return}closeSheet();startRun(d.id);return}
    case 'equip':res(Game.equip(uid));closeCard();break;
    case 'unequip':res(Game.unequip(b.dataset.slot));closeCard();break;
    case 'sell':res(Game.sell(uid));closeCard();break;
    case 'salvage':res(Game.salvage(uid||forgeSel));closeCard();if(!uid)forgeSel=null;break;
    case 'toForge':forgeSel=uid;closeCard();openSheet('forge');return;
    case 'sellJunk':res(Game.sellJunk());break;
    case 'sort':bagSort=!bagSort;break;
    case 'fsel':forgeSel=uid;break;
    case 'upgrade':{const r=Game.upgrade(forgeSel,{luck:!!($('#useLuck')||{}).checked,protect:!!($('#useProt')||{}).checked})||{};
      if(r.msg)toast(r.msg,r.success?'#71d088':(r.ok===false?'#e5594d':'#e9c04a'));renderTab();const fb=$('#forgeBox');if(fb&&r.ok!==false){fb.classList.add(r.success?'is-success':'is-fail');setTimeout(()=>fb.classList.remove('is-success','is-fail'),650)}return}
    case 'evolve':{const r=res(Game.evolve(forgeSel));renderTab();const fb=$('#forgeBox');if(fb&&r&&r.ok){fb.classList.add('is-success');setTimeout(()=>fb.classList.remove('is-success'),650)}return}
    case 'reforge':res(Game.reforge(forgeSel));break;
    case 'vendor':shopV=b.dataset.v;break;
    case 'buy':{const id=b.dataset.id;let opts={};if(id==='setBox')opts={set:($('#sbSet')||{}).value,slot:($('#sbSlot')||{}).value};res(Game.buy(shopV,id,opts));break}
    case 'refreshShop':res(Game.refreshShop());break;
    case 'skillUp':res(Game.skillUp(b.dataset.id));break;
    case 'skillAuto':Game.setSkillAuto(b.dataset.id,b.getAttribute('aria-checked')!=='true');break;
    case 'respec':res(Game.respec());break;
    case 'auto':Game.setAuto(b.dataset.k,b.getAttribute('aria-checked')!=='true');break;
    case 'autoSeg':{const k=b.dataset.k;let v=b.dataset.v;if(!isNaN(+v))v=+v;if(k==='speed')Game.setSpeed(v);else Game.setAuto(k,v);break}
    case 'autoSell':{const as=Object.assign({},G().auto.autoSell||{});as[b.dataset.r]=b.getAttribute('aria-checked')!=='true';Game.setAuto('autoSell',as);break}
    case 'toTitle':closeSheet();safe(()=>Game.save());safe(()=>{Game.state='title'});showTitle();return;
    case 'again':startRun((lastRunEnd&&lastRunEnd.d||Game.run.d).id);return;
    case 'next':startRun(b.dataset.id);return;
    case 'retry':clearCountdown();els.death.hidden=true;res(Game.retry());return;
    case 'toDung':clearCountdown();els.reward.hidden=true;els.death.hidden=true;openSheet('dung');return;
    case 'saveRollback':case 'saveRollbackCancel':case 'saveRollbackConfirm':case 'saveCancel':case 'saveRestore':case 'saveRestoreConfirm':case 'saveDelete':case 'saveDeleteConfirm':case 'saveUseV3':case 'saveUseV3Confirm':saveAct(a,b.dataset.id);break;
    case 'stopCd':clearCountdown();const l=$('#cdLine',els.reward.hidden?els.death:els.reward);if(l)l.hidden=true;return;
    default:return;
  }
  renderTab();
}
function holdDone(kind){
  if(kind==='reborn'){const r=res(Game.reborn());if(r&&r.ok){announce(U.reborn.ann,U.reborn.annSub(roman(G().R)));safe(()=>Render.playReborn&&Render.playReborn())}renderTab()}
  if(kind==='wipe'){const r=Game.newGame();if(r&&r.ok===false)return;closeSheet();startRun(dungeons()[0].id)}
}

/* ---------- input ---------- */
const keys=new Set();let mouse=null,mouseDown=false,joy=null,touchAim=null;
function bindInput(){
  // delegated clicks for everything in #ui
  root.addEventListener('click',e=>{
    const tb=e.target.closest('[data-tab]');if(tb){tab=tb.dataset.tab;renderTab();return}
    const b=e.target.closest('[data-act]');if(b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'||b&&b.dataset.act==='run')act(b,e);
  });
  els.cardWrap.addEventListener('click',e=>{if(e.target===els.cardWrap)closeCard()});
  els.scrim.addEventListener('click',closeSheet);
  // hold buttons
  let holdT=null;
  root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-hold]');if(!b||b.disabled)return;b.classList.add('is-holding');holdT=setTimeout(()=>{b.classList.remove('is-holding');holdDone(b.dataset.hold)},1200)});
  const cancelHold=()=>{clearTimeout(holdT);$$('.is-holding').forEach(x=>x.classList.remove('is-holding'))};
  root.addEventListener('pointerup',cancelHold);root.addEventListener('pointercancel',cancelHold);root.addEventListener('pointerout',e=>{const b=e.target.closest&&e.target.closest('[data-hold]');if(b&&!b.contains(e.relatedTarget))cancelHold()});
  // skill buttons: tap = cast, long-press/right-click = toggle auto
  let lp=null,lpFired=false;
  els.skills.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-skill]');if(!b)return;e.preventDefault();lpFired=false;const id=b.dataset.skill;
    if(id!=='potion')lp=setTimeout(()=>{lpFired=true;const on=!G().auto.skills[id];Game.setSkillAuto(id,on);toast(U.skills.autoToast(safe(()=>D().SK[id].n,id),on))},550)});
  els.skills.addEventListener('pointerup',e=>{clearTimeout(lp);const b=e.target.closest('[data-skill]');if(!b||lpFired)return;res(Game.cast(b.dataset.skill))});
  els.skills.addEventListener('pointerleave',()=>clearTimeout(lp));
  els.skills.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('[data-skill]');if(b&&b.dataset.skill!=='potion'){clearTimeout(lp);lpFired=true;const id=b.dataset.skill;Game.setSkillAuto(id,!G().auto.skills[id])}});
  els.autoBtn.onclick=()=>{const v=!G().auto.on;Game.setAuto('on',v);toast(v?U.settings.autoToastOn:U.settings.autoToastOff)};
  els.speedBtn.onclick=()=>Game.setSpeed((G().speed||1)===1?2:1);
  $('#menuBtn').onclick=()=>sheetOpen?closeSheet():openSheet();
  // keyboard
  addEventListener('keydown',e=>{
    if(e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    const c=e.code;
    if(c==='Escape'){if(!els.cardWrap.hidden)closeCard();else if(sheetOpen)closeSheet();return}
    if(Game.state==='title')return;
    if(c==='KeyI'||c==='Tab'){e.preventDefault();sheetOpen?closeSheet():openSheet(c==='KeyI'?'bag':tab);return}
    if(c==='KeyK'){sheetOpen&&tab==='skills'?closeSheet():openSheet('skills');return}
    if(c==='KeyM'){sheetOpen&&tab==='dung'?closeSheet():openSheet('dung');return}
    if(sheetOpen)return;
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))e.preventDefault();
    keys.add(c);if(e.repeat)return;
    const m={Digit1:'whirl',Digit2:'fireball',Digit3:'frost',Digit4:'chain',Space:'dash',KeyQ:'potion'};
    if(m[c]&&Game.state==='play')res(Game.cast(m[c]));
    if(c==='KeyT')els.autoBtn.click();
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();mouseDown=false});
  // canvas pointer
  const ov=$('#ov');
  ov.addEventListener('contextmenu',e=>e.preventDefault());
  ov.addEventListener('pointerdown',e=>{
    if(Game.state!=='play')return;
    if(e.pointerType==='touch'){ov.setPointerCapture(e.pointerId);
      if(e.clientX<innerWidth*.45&&!joy){joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,dx:0,dy:0};Render.joy=joy}
      else touchAim={id:e.pointerId,x:e.clientX,y:e.clientY};return}
    mouse={x:e.clientX,y:e.clientY};if(e.button===0)mouseDown=true;else if(e.button===2)res(Game.cast('fireball'));
  });
  ov.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'){if(joy&&e.pointerId===joy.id){joy.dx=e.clientX-joy.ox;joy.dy=e.clientY-joy.oy}else if(touchAim&&e.pointerId===touchAim.id){touchAim.x=e.clientX;touchAim.y=e.clientY}return}
    mouse={x:e.clientX,y:e.clientY};
  });
  const up=e=>{if(joy&&e.pointerId===joy.id){joy=null;Render.joy=null}else if(touchAim&&e.pointerId===touchAim.id)touchAim=null;if(e.pointerType!=='touch'&&e.button===0)mouseDown=false};
  ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
  ov.addEventListener('wheel',e=>{e.preventDefault();safe(()=>Render.zoom(e.deltaY))},{passive:false});
}
function pushInput(){
  const inp=Game.input||(Game.input={move:{x:0,y:0},aim:null,attack:false});
  let x=0,y=0;
  if(!sheetOpen){if(keys.has('KeyW')||keys.has('ArrowUp'))y--;if(keys.has('KeyS')||keys.has('ArrowDown'))y++;if(keys.has('KeyA')||keys.has('ArrowLeft'))x--;if(keys.has('KeyD')||keys.has('ArrowRight'))x++}
  if(joy){const l=Math.hypot(joy.dx,joy.dy);if(l>8){x=joy.dx/l*Math.min(1,l/50);y=joy.dy/l*Math.min(1,l/50)}}
  const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
  inp.move.x=x;inp.move.y=y;
  const ap=touchAim||mouse;
  inp.aim=ap?safe(()=>Render.screenToWorld(ap.x,ap.y),null):null;
  inp.attack=!!(touchAim||mouseDown);
}

/* ---------- game events ---------- */
function bindGame(){
  Game.on('toast',(t,c)=>toast(t,c));
  Game.on('announce',(t,s)=>announce(t,s));
  Game.on('levelup',lv=>{announce(U.ev.level(lv),safe(()=>Game.skillPoints(),0)>0?U.ev.point:'');if(sheetOpen)renderTab()});
  Game.on('bossSpawn',b=>{announce(b.n,b.title||'');cache.qmode=null});
  Game.on('bossDead',b=>{announce(U.ev.bossDown(b.n),U.ev.bossDownSub)});
  Game.on('pickup',d=>{if(d&&d.item){newUids.add(d.item.uid);if(sheetOpen&&tab==='bag')scheduleRender()}});
  Game.on('runEnd',s=>{closeCard();setTimeout(()=>showReward(s),900)});
  Game.on('death',()=>{closeCard();setTimeout(showDeath,700)});
  Game.on('reborn',()=>{announce(U.reborn.ann,U.reborn.evSub(roman(G().R)));safe(()=>Render.playReborn&&Render.playReborn())});
  Game.on('stateChange',s=>onState(s));
  Game.on('saveBlocked',code=>toast(SV().blocked[code]||STR_G().saveBlocked,'#e5594d'));
  // Fila pornită fără drept de scriere (altă filă salvează): anunț de la început.
  {const b=safe(()=>Game.saveBlocked(),null);if(b==='other-tab-open')setTimeout(()=>toast(SV().blocked[b],'#e5594d'),300)}
}
let rT=null;function scheduleRender(){if(rT)return;rT=setTimeout(()=>{rT=null;renderTab()},500)}
function onState(s){
  if(s===wasState)return;wasState=s;
  if(s==='play'){els.title.hidden=true;els.reward.hidden=true;els.death.hidden=true;els.hud.hidden=false;cache.qmode=null;safe(()=>Render.setTitleMode(false))}
  else if(s==='title'){els.hud.hidden=true;showTitle()}
  else els.hud.hidden=false;
}

/* ---------- public ---------- */
window.UI={
  GAME_TITLE,
  init(){
    build();bindInput();bindGame();
    if(Game.state==='play'||Game.state==='reward'||Game.state==='dead')onState(Game.state);else{wasState='title';showTitle()}
  },
  frame(dt){
    try{
      if(Game.state!==wasState)onState(Game.state);
      if(announceT>0){announceT-=dt;if(announceT<=0)els.announce.classList.remove('on')}
      tickCountdown(dt);
      if(Game.state==='title')return;
      pushInput();hud();
      if(sheetOpen&&(tab==='forge'||tab==='shop'))updWallet();
    }catch(e){if(!UI._err){UI._err=1;console.error(e)}}
  },
  openSheet,closeSheet,toast,announce
};
})();

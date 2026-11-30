/* Adâncurile lui Morvan — UI layer (HUD, menus, overlays, input). Talks only to Game / Render / DATA. */
(function(){
'use strict';
const GAME_TITLE='Adâncurile lui Morvan';
const GAME_TAG='Ultima flacără a Phoenixului e în felinarul tău';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>{n=Math.floor(+n||0);const a=Math.abs(n);if(a<1e4)return n.toLocaleString('ro-RO');if(a<1e6)return (n/1e3).toFixed(a<1e5?1:0).replace('.',',')+'k';return (n/1e6).toFixed(1).replace('.',',')+'M'};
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
  t_reborn:sv('M12 21c-2-3-6-5-6-10a6 6 0 0 1 12 0c0 5-4 7-6 10z|M12 7c-1 2 2 3 0 6|M5 13c-2-1-3-3-3-5 2 0 4 1 5 3|M19 13c2-1 3-3 3-5-2 0-4 1-5 3'),
  t_set:sv('M4 7h16|M4 12h16|M4 17h16|c:cx="9" cy="7" r="2"|c:cx="15" cy="12" r="2"|c:cx="8" cy="17" r="2"'),
  // mats
  stone:sv('M5 15l3-8 8-2 4 7-4 7-8 1z|M8 7l4 6 8-1|M12 13l-4 7'),praf:sv('M12 3v4|M12 17v4|M3 12h4|M17 12h4|M6 6l2.5 2.5|M15.5 15.5L18 18|M18 6l-2.5 2.5|M8.5 15.5L6 18|c:cx="12" cy="12" r="2"'),
  cristal:sv('M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z'),esenta:sv('M5 20c4-1 10-6 14-16-6 2-11 7-13 13|M9 15l3-3|M7 18l-2 3'),
  protect:sv('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'),luck:sv('M6 4c-3 4-3 12 6 16 9-4 9-12 6-16|M6 4v6|M18 4v6'),
  gold:sv('c:cx="12" cy="12" r="8"|M12 7v10|M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4'),
  elixir:sv('M10 3h4|M10 3v4l-4 5v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7l-4-5V3|M6 14h12'),
  scroll:sv('M6 4h11a3 3 0 0 1 0 6H6|M6 4a3 3 0 0 0 0 6v8a2 2 0 0 0 2 2h10V10'),box:sv('M3 8l9-5 9 5v8l-9 5-9-5z|M3 8l9 5 9-5|M12 13v8'),
  refresh:sv('M20 12a8 8 0 1 1-2.3-5.7|M20 4v4h-4'),
};
const PHOENIX_C=['#8a8590','#ff6a2b','#e9bf5f','#f4f1ea','#6fc8ff','#b98cff'];
const phoenix=c=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${c}" d="M12 3c1.2 2.4.6 4.2-.2 5.6 1.8-.8 3.6-2.6 4.2-5 2.2 2.8 2.6 6 1.2 8.6 1.8-.6 3.4-1.8 4.6-3.6.2 4.6-2.6 8.2-6.6 9.4l1.4 3.2-2.8-1.6-1 2.4-1-2.4-2.8 1.6 1.4-3.2C6.4 16.8 3.6 13.2 3.8 8.6 5 10.4 6.6 11.6 8.4 12.2 7 9.6 7.4 6.4 9.6 3.6c.6 2.4 1.4 3.4 2.4 4.2C11.4 6.4 11.2 4.8 12 3z"/></svg>`;
const MAT_IC={stone:'stone',praf:'praf',cristal:'cristal',esenta:'esenta',protect:'protect',luck:'luck'};
const MAT_COL={stone:'#c8b9a0',praf:'#ffd27a',cristal:'#bfe8f0',esenta:'#ff7a3a',protect:'#9fd0a8',luck:'#e9bf5f'};
const SKILLS=['whirl','fireball','frost','chain','dash'];
const KEYS={whirl:'1',fireball:'2',frost:'3',chain:'4',dash:'␣',potion:'Q'};
const TABS=[['dung','Adâncuri','t_dung'],['hero','Erou','t_hero'],['bag','Rucsac','t_bag'],['forge','Forja','t_forge'],['shop','Târg','t_shop'],['skills','Abilități','t_skills'],['reborn','Renaștere','t_reborn'],['settings','Setări','t_set']];
const SLOT_ORDER=['helm','amulet','weapon','ring','gloves','armor','boots'];

const matName=k=>safe(()=>D().MATS[k].n,k);
const matColor=k=>safe(()=>D().MATS[k].c,null)||MAT_COL[k]||'#ccc';
const slotName=s=>safe(()=>D().SLOTNAME[s],s);
const rarName=r=>safe(()=>D().RAR[r].n,r);
const setOf=id=>safe(()=>(D().SETS||[]).find(s=>s.id===id),null);
const dungeons=()=>D().DUNGEONS||[];
const svgIcon=it=>!it?'':(it.slot==='weapon'?(IC[it.wtype]||IC.sword):(IC[it.slot]||IC.box));
const itemIcon=it=>{if(!it)return '';try{const u=window.Render&&Render.itemIcon&&Render.itemIcon(it);if(u)return `<img class="gi" src="${u}" alt="" draggable="false">`}catch(e){}return svgIcon(it)};
let previewCanvas=null,iconRT=0;
if(window.Render)Render.onIcons=()=>{if(!sheetOpen||iconRT)return;iconRT=setTimeout(()=>{iconRT=0;if(sheetOpen&&!(typeof cardState!=='undefined'&&cardState))renderTab()},60)};
function mountHeroPreview(){
  const ph=document.getElementById('heroStage');
  if(ph&&window.Render&&Render.mountPreview){if(!previewCanvas){previewCanvas=document.createElement('canvas');previewCanvas.className='hero-prev';previewCanvas.setAttribute('aria-label','Eroul în echipamentul purtat; trage ca să-l rotești')}
    ph.prepend(previewCanvas);Render.mountPreview(previewCanvas)}
  else if(window.Render&&Render.unmountPreview)Render.unmountPreview();
}
function rarClass(it){if(!it)return '';if(it.set){return 'r-reborn'}return 'r-'+(it.rarity||'common')}
function rarStyle(it){if(it&&it.set){const s=setOf(it.set);return s?`style="--set-c:${s.color}"`:''}return ''}
function starsHTML(n,max=5,big=false,next=false){let s=`<span class="stars${big?' big':''}" aria-label="${n} din ${max} stele">`;for(let i=0;i<max;i++)s+=`<span class="${i<n?'on':(next&&i===n?'next':'')}">★</span>`;return s+'</span>'}
function upgBadge(it){if(!it||!it.plus)return '';return `<span class="upg-badge${it.plus>=15?' max':it.plus>=10?' hi':''}">+${it.plus}</span>`}
function chip(k,n,extra=''){const c=k==='gold'?'var(--gold)':matColor(k);const t=k==='gold'?'Aur':matName(k);return `<span class="chip ${extra}" style="--cc:${c}" title="${esc(t)}"><i></i>${fmt(n)}</span>`}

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
        <div class="crest-wrap"><div class="crest plate" id="crest"><small>Nivel</small><span id="lvl">1</span></div><div class="reborn-badge" id="rbadge" title="Renaștere"><span></span></div></div>
        <div class="bars"><div class="bar hp" id="hpBar"><div class="ghost"></div><div class="fill"></div><div class="num"></div></div><div class="bar mp" id="mpBar"><div class="fill"></div></div></div>
      </div>
      <div class="hud-wallet" id="wallet"></div>
      <div class="xp-line" id="xpLine" title="Experiență"></div>
      <div class="quota" id="quota" role="status"><div class="ticks"></div><span class="count" id="qCount"></span><span class="where" id="qWhere"></span></div>
    </div>
    <div class="hud-bottom">
      <div class="skill-row" id="skills"></div>
      <div class="hud-ctrl">
        <button class="toggle" id="autoBtn" aria-pressed="true" title="Luptă automată (T)">AUTO</button>
        <button class="toggle speed" id="speedBtn" data-x="1" title="Viteza jocului">1×</button>
        <button class="btn-icon" id="menuBtn" aria-label="Deschide meniul (I)">${IC.menu}</button>
      </div>
    </div>
  </div>
  <div class="toast-stack" id="toasts" aria-live="polite"></div>
  <div class="announce" id="announce" aria-live="polite"><div class="big"></div><div class="sub"></div></div>
  <div class="scrim" id="scrim" hidden></div>
  <div class="sheet" id="sheet" role="dialog" aria-label="Meniu" hidden>
    <div class="sheet-main">
      <div class="sheet-head"><h2 id="sheetTitle"></h2><div class="sheet-wallet" id="sheetWallet"></div><button class="btn-icon" data-act="closeSheet" aria-label="Închide meniul">${IC.close}</button></div>
      <div class="sheet-body" id="sheetBody"></div>
    </div>
    <nav class="tabbar" role="tablist" id="tabbar">${TABS.map(([id,n,ic])=>`<button class="tab" role="tab" data-tab="${id}" aria-selected="false">${IC[ic]}<span>${n}</span><span class="dot" hidden></span></button>`).join('')}</nav>
  </div>
  <div class="card-wrap" id="cardWrap" hidden><div class="compare" id="compare"></div></div>
  <div class="overlay" id="reward" hidden><div class="ambient">${motes(14)}</div><div id="rewardIn" style="display:flex;flex-direction:column;flex:1"></div></div>
  <div class="overlay death" id="death" hidden></div>
  <div class="title-screen" id="title" hidden><div class="ambient">${motes(18)}</div><div id="titleIn"></div></div>`;
  ['hud','toasts','announce','scrim','sheet','cardWrap','reward','death','title','sheetBody','sheetTitle','sheetWallet','wallet','quota','qCount','qWhere','lvl','rbadge','hpBar','mpBar','xpLine','skills','autoBtn','speedBtn','tabbar','compare','rewardIn','titleIn'].forEach(id=>els[id]=$('#'+id));
  // skills row
  els.skills.innerHTML=[...SKILLS,'potion'].map(id=>`<button class="skill plate" data-skill="${id}" aria-label="${esc(id==='potion'?'Poțiune':safe(()=>D().SK[id].n,id))}">${IC[id]}<span class="pip" hidden>A</span><span class="cd"></span><span class="k">${KEYS[id]}</span><span class="n"></span></button>`).join('');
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
    els.titleIn.innerHTML=`<div class="tag">${esc(GAME_TAG)}</div>
    <h1>${esc(GAME_TITLE).replace(' lui ','<span>lui ')}${GAME_TITLE.includes(' lui ')?'</span>':''}</h1>
    <p class="blurb">Coboară sub muntele lui Morvan cu ultima flacără a Phoenixului. Felinarul te poartă singur la luptă; tu alegi drumul, armura și momentul renașterii.</p>
    <div class="divider"></div>
    <ul class="title-menu">
      ${has?`<li><button class="first" data-act="continue">Continuă<small>Nivelul ${g?g.level:1}${g&&g.R?` · Renașterea ${roman(g.R)}`:''}</small></button></li>`:''}
      <li><button class="${has?'':'first'} ${confirmNew?'warn':''}" data-act="newGame">${confirmNew?'Apasă din nou: salvarea se șterge':(has?'Joc nou':'Începe coborârea')}</button></li>
    </ul><div class="ver">v3 · prototip</div>`;
  };
  draw();
  els.titleIn.onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;
    if(b.dataset.act==='continue'){const g=G();const d=dungeons().find(x=>x.id===g.cur&&safe(()=>Game.dungeonState(x).unlocked,true))||dungeons()[0];startRun(d.id)}
    else{if(has&&!confirmNew){confirmNew=true;draw();return}Game.newGame();startRun(dungeons()[0].id)}};
  els.title.hidden=false;els.hud.hidden=true;
  safe(()=>Render.setTitleMode(true));
}
function startRun(id){clearCountdown();els.title.hidden=true;els.reward.hidden=true;els.death.hidden=true;res(Game.startRun(id));safe(()=>Render.setTitleMode(false))}

/* ---------- sheet ---------- */
function openSheet(t){if(t)tab=t;sheetOpen=true;els.sheet.hidden=false;els.scrim.hidden=false;renderTab();}
function closeSheet(){if(window.Render&&Render.unmountPreview)Render.unmountPreview();sheetOpen=false;els.sheet.hidden=true;els.scrim.hidden=true;closeCard()}
function renderTab(){
  if(!sheetOpen)return;
  const t=TABS.find(x=>x[0]===tab);els.sheetTitle.textContent=t[1];
  $$('.tab',els.tabbar).forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  const body=els.sheetBody,st=body.scrollTop;
  body.innerHTML=safe(()=>({dung:tabDung,hero:tabHero,bag:tabBag,forge:tabForge,shop:tabShop,skills:tabSkills,reborn:tabReborn,settings:tabSettings})[tab](),'<p class="empty">Nu am putut afișa această pagină.</p>');
  body.scrollTop=st;
  mountHeroPreview();
  updWallet(true);
}
const secT=(t,ic)=>`<div class="section-title">${ic?`<span class="rune-mark">${IC[ic]}</span>`:''}${esc(t)}</div>`;

function tabDung(){
  const g=G();let h='<p class="lead">Ucide numărul cerut de creaturi; apoi stăpânul adâncului iese la luptă. Felinarul te poartă singur la luptă; tu alegi unde cobori.</p>';
  let lastR=-1;
  dungeons().forEach((d,i)=>{
    if(d.minReborn!==lastR){lastR=d.minReborn;h+=secT(d.minReborn?`Renașterea ${roman(d.minReborn)}`:'Prima coborâre','t_dung')}
    const s=safe(()=>Game.dungeonState(d),{unlocked:true});const cur=g.cur===d.id&&Game.state!=='title';
    h+=`<button class="dungeon-row plate${s.unlocked?'':' is-locked'}${cur?' is-current':''}${s.cleared?' is-cleared':''}" data-act="run" data-id="${d.id}" ${s.unlocked?'':'aria-disabled="true"'}>
      <span class="idx">${s.unlocked?roman(i+1):IC.lock}</span>
      <span><span class="name">${esc(d.n)}</span><span class="boss">${IC.boss}${esc(d.bossN||'')}${d.bossT?` · <i>${esc(d.bossT)}</i>`:''}</span></span>
      <span class="rec">${s.unlocked?`${d.kills} creaturi<small>${s.cleared?`Învins de ${s.cleared}×`:`Nivel ${d.minLevel}+`}</small>`:esc(s.reason||'Blocat')}</span></button>`;
  });
  return h;
}
function slotHTML(slot){
  const it=G().equip[slot];
  return `<button class="slot plate ${it?rarClass(it):'empty'}" ${rarStyle(it)} style="grid-area:${slot}" data-act="card" data-slot="${slot}" aria-label="${esc(slotName(slot))}${it?': '+esc(it.name):''}">${it?itemIcon(it)+upgBadge(it)+(it.set?starsHTML(it.stars||0):''):(IC[slot==='weapon'?'sword':slot]+`<span class="slbl">${esc(slotName(slot))}</span>`)}</button>`;
}
function tabHero(){
  const g=G();
  let h=`<div class="hero-layout"><div><div class="hero-stage plate" id="heroStage"><div class="stage-lbl"><span class="lvl">${g.level}</span><span class="lbl">Nivel · ${g.R?`Renașterea ${roman(g.R)}`:'Fără renaștere'}</span></div><span class="stage-hint">Trage ca să-l rotești</span></div><div class="doll">${SLOT_ORDER.map(slotHTML).join('')}</div></div><div>`;
  h+=secT('Statistici','t_hero')+`<dl class="stat-list">${safe(()=>Game.statsList(),[]).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  const sets=(D().SETS||[]).map(s=>safe(()=>Game.setInfo(s.id),null)).filter(x=>x&&x.count>0);
  h+=secT('Seturi purtate','t_set');
  h+=sets.length?sets.map(si=>`<div class="set-sum plate r-reborn" style="--set-c:${si.set.color}"><div class="t">${esc(si.set.n)} · ${si.count}/5 ${starsHTML(si.minStar||0)}${si.awakened?' <span class="pill">Trezit</span>':''}</div><ul>${(si.tiers||[]).map(t=>`<li class="${t.on?'on':''}"><b>(${t.n})</b>${esc(t.text)}</li>`).join('')}</ul></div>`).join(''):'<p class="empty">Nu porți nicio piesă de set. Seturile cad din boși și din elite, iar fiecare Renaștere deschide unul nou.</p>';
  return h+'</div></div>';
}
function tabBag(){
  const g=G();let list=g.bag.map((it,i)=>({it,i}));
  if(bagSort){const ord={legendary:0,set:1,rare:2,magic:3,common:4};list.sort((a,b)=>(a.it.set?1:ord[a.it.rarity]??5)-(b.it.set?1:ord[b.it.rarity]??5)||(b.it.T||0)-(a.it.T||0))}
  let h=`<div class="toolbar"><span class="label grow">${g.bag.length} / 40 locuri</span><button class="chip ${bagSort?'sel':''}" data-act="sort" aria-pressed="${bagSort}">După raritate</button><button class="btn btn-sm" data-act="sellJunk">Vinde comune și magice</button></div><div class="inv-grid">`;
  for(const {it} of list)h+=`<button class="inv-cell plate ${rarClass(it)}${newUids.has(it.uid)?' is-new':''}" ${rarStyle(it)} data-act="card" data-uid="${it.uid}" aria-label="${esc(it.name)}">${itemIcon(it)}${upgBadge(it)}${it.set?starsHTML(it.stars||0):''}</button>`;
  for(let i=g.bag.length;i<40;i++)h+='<div class="inv-cell plate free" aria-hidden="true"></div>';
  h+='</div>';
  if(!g.bag.length)h+='<p class="empty">Rucsacul e gol. Tot ce cade în luptă vine singur aici.</p>';
  return h;
}
function forgeItems(){const g=G();const eq=(D().SLOTS||SLOT_ORDER).map(s=>g.equip[s]).filter(Boolean);return eq.concat(g.bag.filter(it=>it.rarity!=='common'||it.set))}
function tabForge(){
  const items=forgeItems();
  if(!items.length)return '<p class="empty">Nu ai nimic de întărit încă. Echipamentul purtat și obiectele magice sau mai bune din rucsac apar aici.</p>';
  if(!forgeSel||!items.find(i=>i.uid===forgeSel))forgeSel=items[0].uid;
  const g=G();const eqU=new Set(Object.values(g.equip).filter(Boolean).map(i=>i.uid));
  let h=`<p class="lead">Meșterul Iorga întărește orice piesă până la +15. Piesele de set pot primi și stele, până la ★5.</p><div class="picker" role="listbox" aria-label="Alege obiectul">${items.map(it=>`<button class="inv-cell plate ${rarClass(it)}${it.uid===forgeSel?' sel':''}" ${rarStyle(it)} data-act="fsel" data-uid="${it.uid}" role="option" aria-selected="${it.uid===forgeSel}" aria-label="${esc(it.name)}${eqU.has(it.uid)?' (purtat)':''}">${itemIcon(it)}${upgBadge(it)}${it.set?starsHTML(it.stars||0):''}</button>`).join('')}</div>`;
  const f=safe(()=>Game.findItem(forgeSel),null);if(!f)return h;const it=f.it;
  h+=`<div class="forge" id="forgeBox">${cardHTML(it,null,{compact:true})}`;
  const u=safe(()=>Game.upgradeInfo(forgeSel),null);
  if(u){
    const ch=Math.round(u.chance||0),cls=ch>70?'':ch>40?'mid':'low';
    h+=`<div class="box plate">${secT('Întărire','t_forge')}`;
    if(u.to==null||u.from>=15)h+='<p class="empty" style="padding:0">Piesa e deja la +15. Mai sus nu se poate.</p>';
    else{
      const lk=g.mats.luck||0,pr=g.mats.protect||0;
      h+=`<div class="readout">+${u.from} <span class="arrow muted">→</span> <span class="to">+${u.to}</span></div>
      <div class="chance ${cls}" style="--v:${ch/100}"><span>${ch}% șanse</span></div>
      <div class="costs">${chip('stone',u.stones,(g.mats.stone||0)<u.stones?'cant':'')}${chip('gold',u.gold,g.gold<u.gold?'cant':'')}</div>
      <label class="check"><input type="checkbox" id="useLuck" ${lk?'':'disabled'}> ${esc(matName('luck'))} <small>+10% · ai ${lk}</small></label>
      ${u.protectNeeded?`<label class="check"><input type="checkbox" id="useProt" ${pr?'checked':'disabled'}> ${esc(matName('protect'))} <small>dacă eșuează, piesa nu coboară · ai ${pr}</small></label><p class="muted" style="margin:0;font-size:12px">De la +10 în sus, un eșec coboară piesa cu un nivel.</p>`:'<p class="muted" style="margin:0;font-size:12px">Sub +10, un eșec consumă doar materialele. Fiecare eșec crește șansa următoare cu 5%.</p>'}
      <button class="btn btn-primary" data-act="upgrade" ${u.can?'':'disabled'}>Întărește la +${u.to}</button>`;
    }
    h+='</div>';
  }
  if(it.set){
    const e=safe(()=>Game.evolveInfo(forgeSel),null);
    h+=`<div class="box plate">${secT('Evoluție','t_reborn')}`;
    if(!e||e.to==null||(it.stars||0)>=5)h+=`${starsHTML(5,5,true)}<p class="muted" style="margin:0">Piesa a atins ★5. Cu tot setul la ★5, setul se trezește.</p>`;
    else{const c=e.cost||{};h+=`${starsHTML(it.stars||0,5,true,true)}<div class="costs">${Object.entries(c).filter(([k,v])=>v).map(([k,v])=>chip(k,v,(k==='gold'?g.gold:(g.mats[k]||0))<v?'cant':'')).join('')}</div><p class="muted" style="margin:0;font-size:12px">Evoluția reușește mereu. Fiecare stea înmulțește statisticile piesei.</p><button class="btn btn-primary" data-act="evolve" ${e.can?'':'disabled'}>Evoluează la ★${e.to}</button>`}
    h+='</div>';
  }
  h+=`<div class="row-btns">${!it.set&&(it.rarity==='rare'||it.rarity==='legendary'||it.rarity==='magic')?`<button class="btn" data-act="reforge">Reforjează un afix</button>`:''}${f.where==='bag'?`<button class="btn btn-ghost" data-act="salvage">Topește piesa</button>`:''}</div></div>`;
  return h;
}
const VENDORS=[['negustor','t_shop'],['fierar','t_forge'],['alchimist','elixir']];
function itemIconFor(id){if(/pot/.test(id))return [IC.potion,'#e0566a'];if(id==='stone')return [IC.stone,matColor('stone')];if(id==='protect')return [IC.protect,matColor('protect')];if(id==='luck')return [IC.luck,matColor('luck')];if(id==='praf')return [IC.praf,matColor('praf')];if(id==='cristal')return [IC.cristal,matColor('cristal')];if(/^e[A-Z]/.test(id)||/elix/.test(id))return [IC.elixir,'#b98cff'];if(/gear/.test(id))return [IC.sword,id.includes('Rare')?'var(--r-rare)':'var(--r-magic)'];if(id==='setBox')return [IC.box,'var(--r-reborn)'];if(id==='respec')return [IC.refresh,'var(--bone-2)'];if(id==='reforge')return [IC.refresh,'var(--bone-2)'];return [IC.box,'var(--bone-2)']}
function tabShop(){
  const sh=D().SHOPS||{};const g=G();const T=safe(()=>Game.shopT(),1);
  let h=`<div class="vendors">${VENDORS.filter(([v])=>sh[v]).map(([v,ic])=>`<button class="chip ${shopV===v?'sel':''}" data-act="vendor" data-v="${v}" aria-pressed="${shopV===v}">${esc(sh[v].n)}</button>`).join('')}</div>`;
  const v=sh[shopV];if(!v)return h+'<p class="empty">Târgul e închis.</p>';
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
    if(it.id==='setBox'){extra=`<div><select id="sbSet" aria-label="Setul">${unlockedSets.map(s=>`<option value="${s.id}">${esc(s.n)}</option>`).join('')}</select><select id="sbSlot" aria-label="Piesa">${(D().SLOTS||SLOT_ORDER).map(s=>`<option value="${s}">${esc(slotName(s))}</option>`).join('')}</select></div>`}
    h+=`<div class="vendor-row"><div class="ic plate" style="--cc:${cc}">${ic}</div><div><div class="nm">${esc(it.n)}</div>${it.d?`<p>${esc(it.d)}</p>`:''}${stock!==undefined?`<p>În stoc: ${stock}</p>`:''}${extra}</div>
      <div class="buy"><span class="price ${have<amount?'cant':''}">${fmt(amount)} ${cur==='gold'?'aur':esc(matName('esenta'))}</span><button class="btn btn-sm" data-act="buy" data-id="${it.id}" ${have<amount||out?'disabled':''}>${out?'Epuizat':'Cumpără'}</button></div></div>`;
  }
  h+=`<div class="toolbar" style="margin-top:16px"><span class="muted grow" style="font-size:13px">Marfa se reînnoiește după fiecare boss învins.</span><button class="btn btn-sm" data-act="refreshShop">Reînnoiește acum (${fmt(100*T)} aur)</button></div>`;
  return h;
}
function tabSkills(){
  const g=G();const sk=D().SK||{};const pts=safe(()=>Game.skillPoints(),0),cap=safe(()=>Game.rankCap(),10);
  let h=`<div class="toolbar"><span class="label grow">${pts} ${pts===1?'punct liber':'puncte libere'} · rang maxim ${cap}</span><button class="btn btn-sm btn-ghost" data-act="respec">Resetează punctele</button></div><p class="lead">Atinge comutatorul ca eroul să folosească singur abilitatea. Ține apăsat pe o abilitate din bara de luptă ca să schimbi rapid.</p>`;
  for(const id of Object.keys(sk)){
    const s=sk[id],r=g.ranks[id]||0,auto=safe(()=>g.auto.skills[id],false);
    h+=`<div class="skill-row-item"><div class="ic plate">${IC[id]||IC.chain}</div><div><div class="nm">${esc(s.n)}<small>${s.passive?'pasiv':`tasta ${s.key||KEYS[id]||''} · ${s.mp} mană`} · rang ${r}/${cap}</small></div><p>${esc(safe(()=>s.desc(Math.max(1,r)),''))}</p>${r&&r<cap?`<p class="nx">Rangul următor: ${esc(safe(()=>s.desc(r+1),''))}</p>`:''}</div>
      <div class="side"><button class="btn btn-sm" data-act="skillUp" data-id="${id}" ${pts<=0||r>=cap?'disabled':''} aria-label="Crește ${esc(s.n)}">+1</button>${s.passive?'':`<button class="switch" role="switch" aria-checked="${!!auto}" data-act="skillAuto" data-id="${id}" aria-label="Automat: ${esc(s.n)}"></button>`}</div></div>`;
  }
  return h;
}
function tabReborn(){
  const ri=safe(()=>Game.rebornInfo(),null);if(!ri)return '<p class="empty">Renașterea nu e disponibilă.</p>';
  const set=ri.set;const col=set?set.color:PHOENIX_C[Math.min(5,(ri.next||ri.R))];
  let h=`<div class="reborn-hero plate" style="--set-c:${col}"><div class="nums"><span>${roman(ri.R)}</span>${ri.next!=null?`<span class="arrow">→</span><span class="next">${roman(ri.next)}</span>`:''}</div><div class="cap">${ri.next!=null?'Ridică-te din cenușă. Phoenixul își recapătă o pană.':'Ai atins ultima renaștere.'}</div></div>`;
  if(ri.next!=null){
    h+=secT('Condiții','t_reborn')+(ri.reqs||[]).map(r=>`<div class="req${r.ok?' ok':''}">${esc(r.text)}</div>`).join('');
    h+=secT('Primești','t_reborn')+`<ul class="rew">${(ri.rewards||[]).map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`;
    if(set)h+=secT('Set nou deschis','t_set')+`<div style="--set-c:${set.color}"><div class="set-preview-name">${esc(set.n)}</div>${set.lore?`<p class="muted" style="margin:0 0 8px;font-style:italic">${esc(set.lore)}</p>`:''}<div class="set-preview">${Object.keys(set.pieces||{}).map(sl=>`<div class="slot plate r-reborn" title="${esc(set.pieces[sl].n)}">${IC[sl==='weapon'?(set.pieces[sl].wtype||'sword'):sl]}</div>`).join('')}</div></div>`;
    h+=`<div style="margin-top:24px"><button class="btn btn-danger" data-hold="reborn" ${ri.ok?'':'disabled'} style="width:100%;max-width:360px"><span class="hold"></span><span>${ri.ok?'Ține apăsat ca să renaști':'Încă nu poți renaște'}</span></button><p class="muted" style="font-size:12px;margin:8px 0 0;max-width:52ch">Nivelul revine la 1 și punctele de abilitate se recalculează. Echipamentul, materialele și bonusurile renașterilor rămân.</p></div>`;
  }
  return h;
}
function autoGet(k){const a=G().auto||{};const alt={repeat:'autoRepeat',next:'autoNext'}[k];return a[k]!==undefined?a[k]:(alt?a[alt]:undefined)}
function autoKey(k){const a=G().auto||{};const alt={repeat:'autoRepeat',next:'autoNext'}[k];return a[k]===undefined&&alt&&a[alt]!==undefined?alt:k}
function tabSettings(){
  const g=G();const a=g.auto||{};
  const sw=(k,v,label,d)=>`<div class="setting"><div><div class="nm">${label}</div>${d?`<p>${d}</p>`:''}</div><button class="switch" role="switch" aria-checked="${!!v}" data-act="auto" data-k="${k}" aria-label="${label}"></button></div>`;
  const seg=(k,opts,v,label,d)=>`<div class="setting"><div><div class="nm">${label}</div>${d?`<p>${d}</p>`:''}</div><div class="seg">${opts.map(([val,t])=>`<button data-act="autoSeg" data-k="${k}" data-v="${val}" aria-pressed="${String(v)===String(val)}">${t}</button>`).join('')}</div></div>`;
  let h=secT('Luptă automată','t_set');
  h+=sw('on',a.on,'Luptă automată','Merge spre inamici, atacă și folosește abilitățile bifate. Tasta T.');
  h+=seg('targetPriority',[['nearest','Cel mai apropiat'],['lowestHp','Cel mai slăbit'],['elite','Elitele'],['caster','Cei de departe']],a.targetPriority,'Pe cine lovește întâi');
  h+=seg('potionAt',[[25,'25%'],[40,'40%'],[60,'60%']],a.potionAt,'Bea poțiune sub','Procent din viață.');
  h+=sw(autoKey('repeat'),autoGet('repeat'),'Repetă coborârea','După boss, pornește singur din nou în 4 secunde.');
  h+=sw(autoKey('next'),autoGet('next'),'Treci la următoarea','Dacă e deschisă, merge mai adânc în loc să repete.');
  h+=secT('Prada','t_bag');
  const as=a.autoSell||{};
  for(const [r,t] of [['common','Vinde singur obiectele comune'],['magic','Vinde singur obiectele magice'],['rare','Vinde singur obiectele rare']])h+=`<div class="setting"><div><div class="nm">${t}</div></div><button class="switch" role="switch" aria-checked="${!!as[r]}" data-act="autoSell" data-r="${r}" aria-label="${t}"></button></div>`;
  h+=secT('Joc','t_set');
  h+=seg('speed',[[1,'1×'],[2,'2×']],g.speed||1,'Viteza jocului');
  h+=`<div class="setting"><div><div class="nm">Ecranul de start</div><p>Te întorci la titlu. Progresul e salvat.</p></div><button class="btn btn-sm" data-act="toTitle">Ieși la titlu</button></div>`;
  h+=`<div class="setting"><div><div class="nm">Șterge tot progresul</div><p>Începi de la zero. Nu se poate anula.</p></div><button class="btn btn-danger btn-sm" data-hold="wipe"><span class="hold"></span><span>Ține apăsat</span></button></div>`;
  return h;
}

/* ---------- item card ---------- */
function cardHTML(it,cmp,opt={}){
  if(!it)return '';
  const s=it.set?setOf(it.set):null;
  const type=[it.set?(s?s.n:'Set'):rarName(it.rarity),slotName(it.slot)+(it.wtype&&safe(()=>D().WEAP[it.wtype].tn,null)?` · ${D().WEAP[it.wtype].tn}`:''),it.T?`treapta ${it.T}`:''].filter(Boolean).join(' · ');
  let h=`<article class="item-card plate ${rarClass(it)}${opt.equipped?' equipped':''}" ${rarStyle(it)}><span class="orn tl"></span><span class="orn tr"></span><span class="orn bl"></span><span class="orn br"></span>
  ${opt.equipped?'<span class="tag">Purtat acum</span>':''}
  <div class="head"><span class="ci">${itemIcon(it)}</span><div><div class="name">${esc(it.name)}</div><div class="type">${esc(type)}</div></div>${it.plus?`<span class="upg-badge${it.plus>=15?' max':it.plus>=10?' hi':''}">+${it.plus}</span>`:''}</div>
  <div class="body">${it.set?starsHTML(it.stars||0):''}<hr>
  <ul class="stats">${safe(()=>Game.itemLines(it,cmp),[]).map(l=>`<li class="${l.cls||''}">${l.cls==='up'||l.cls==='down'?`<span class="${l.cls}">${esc(l.text)}</span>`:esc(l.text)}</li>`).join('')}</ul>`;
  if(s&&!opt.compact){const si=safe(()=>Game.setInfo(s.id),null);if(si)h+=`<ul class="set-bonus"><li class="set-name">${esc(s.n)} · ${si.count}/5${si.awakened?' · trezit':''}</li>${(si.tiers||[]).map(t=>`<li data-n="${t.n}" class="${t.on?'on':''}">${esc(t.text)}</li>`).join('')}</ul>`;if(s.lore)h+=`<p class="lore">${esc(s.lore)}</p>`}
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
  const acts=inBag?`<button class="btn btn-primary" data-act="equip" data-uid="${it.uid}">Echipează</button><button class="btn" data-act="toForge" data-uid="${it.uid}">La forjă</button>${it.set?'':`<button class="btn" data-act="sell" data-uid="${it.uid}">Vinde</button>`}<button class="btn btn-ghost" data-act="salvage" data-uid="${it.uid}">Topește</button>`
    :`<button class="btn" data-act="unequip" data-slot="${where}">Scoate</button><button class="btn btn-primary" data-act="toForge" data-uid="${it.uid}">La forjă</button>`;
  els.compare.innerHTML=cardHTML(it,eq,{actions:acts+`<button class="btn btn-ghost" data-act="closeCard">Închide</button>`})+(eq?cardHTML(eq,null,{equipped:true}):'');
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
  let h=`<h1>${sum.win?'Răsplata':'Coborâre încheiată'}</h1><div class="sub">${esc(d.n||'')}${sum.win&&d.bossN?` · ${esc(d.bossN)} a căzut`:''}</div>
  <div class="loot-grid">${loot.map((it,i)=>`<button class="loot ${rarClass(it)}" ${rarStyle(it)} style="--i:${i}" data-act="card" data-uid="${it.uid}"><span class="plate">${itemIcon(it)}<span>${esc(it.name)}${it.plus?` +${it.plus}`:''}</span></span></button>`).join('')||'<p class="empty">Niciun obiect de data asta. Aurul și materialele au ajuns în pungă.</p>'}</div>
  <div class="totals">${chip('gold',sum.gold||0)}<span class="chip" style="--cc:var(--xp)"><i></i>${fmt(sum.xp||0)} XP</span>${Object.entries(sum.mats||{}).filter(([k,v])=>v).map(([k,v])=>chip(k,v)).join('')}</div>
  <div class="actions"><button class="btn btn-primary" data-act="again">Repetă coborârea</button>${nx?`<button class="btn" data-act="next" data-id="${nx.id}">Mai adânc: ${esc(nx.n)}</button>`:''}<button class="btn btn-ghost" data-act="toDung">Alege alt adânc</button></div>
  <div class="countdown" id="cdLine" hidden></div>`;
  els.rewardIn.innerHTML=h;els.reward.hidden=false;
  if(autoGet('next')&&nx)startCountdown(4,`Cobor în ${'{s}'}s spre ${nx.n}`,()=>startRun(nx.id));
  else if(autoGet('repeat'))startCountdown(4,'Cobor din nou în {s}s',()=>startRun(d.id));
}
function showDeath(){
  const r=Game.run||{};const d=r.d||{};
  els.death.innerHTML=`<h1>Felinarul a pâlpâit</h1><div class="sub">Ai căzut în ${esc(d.n||'adânc')}. Prada adunată rămâne a ta; jumătate din aurul acestei coborâri s-a pierdut.</div>
  <div class="actions"><button class="btn btn-primary" data-act="retry">Reia coborârea</button><button class="btn btn-ghost" data-act="toDung">Alege alt adânc</button></div><div class="countdown" id="cdLine" hidden></div>`;
  els.death.hidden=false;
  if(autoGet('repeat'))startCountdown(5,'Reiau în {s}s',()=>{els.death.hidden=true;Game.retry()});
}
function startCountdown(sec,txt,fn){countdown={t:sec,txt,fn}}
function tickCountdown(dt){
  if(!countdown)return;
  const line=$('#cdLine',els.reward.hidden?els.death:els.reward);
  countdown.t-=dt;
  if(line){line.hidden=false;line.innerHTML=`${esc(countdown.txt.replace('{s}',Math.max(0,Math.ceil(countdown.t))))} <button class="btn btn-ghost btn-sm" data-act="stopCd">Oprește</button>`}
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
  set('R',g.R,v=>{els.rbadge.hidden=!v;els.rbadge.style.setProperty('--set-c',PHOENIX_C[Math.min(5,v)]);els.rbadge.firstChild.innerHTML=v?phoenix('#160a04'):'';els.rbadge.title=`Renașterea ${roman(v)}`});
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
      set('qc','clear',()=>els.qCount.textContent='Adânc curățat');set('qw','w'+r.d.n,()=>els.qWhere.textContent=r.d.n);set('qv','1',()=>els.quota.style.setProperty('--v',1));
    }else{
      set('qmode','kills',()=>els.quota.classList.remove('is-boss','is-clear'));
      set('qc',`${r.kills}/${r.quota}`,()=>els.qCount.innerHTML=`<span>Uciși <b>${r.kills}</b> / ${r.quota}</span>`);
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
    case 'run':{const d=dungeons().find(x=>x.id===b.dataset.id);if(!d)return;const s=safe(()=>Game.dungeonState(d),{unlocked:true});if(!s.unlocked){toast(s.reason||'Adâncul e încă închis','#e5594d');return}closeSheet();startRun(d.id);return}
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
    case 'stopCd':clearCountdown();const l=$('#cdLine',els.reward.hidden?els.death:els.reward);if(l)l.hidden=true;return;
    default:return;
  }
  renderTab();
}
function holdDone(kind){
  if(kind==='reborn'){const r=res(Game.reborn());if(r&&r.ok){announce('Renaștere',`Renașterea ${roman(G().R)} · Phoenixul își recapătă o pană`);safe(()=>Render.playReborn&&Render.playReborn())}renderTab()}
  if(kind==='wipe'){Game.newGame();closeSheet();startRun(dungeons()[0].id)}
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
    if(id!=='potion')lp=setTimeout(()=>{lpFired=true;const on=!G().auto.skills[id];Game.setSkillAuto(id,on);toast(`${safe(()=>D().SK[id].n,id)}: ${on?'automat':'manual'}`)},550)});
  els.skills.addEventListener('pointerup',e=>{clearTimeout(lp);const b=e.target.closest('[data-skill]');if(!b||lpFired)return;res(Game.cast(b.dataset.skill))});
  els.skills.addEventListener('pointerleave',()=>clearTimeout(lp));
  els.skills.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('[data-skill]');if(b&&b.dataset.skill!=='potion'){clearTimeout(lp);lpFired=true;const id=b.dataset.skill;Game.setSkillAuto(id,!G().auto.skills[id])}});
  els.autoBtn.onclick=()=>{const v=!G().auto.on;Game.setAuto('on',v);toast(v?'Luptă automată pornită':'Control manual: WASD și mouse')};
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
  Game.on('levelup',lv=>{announce(`Nivelul ${lv}`,safe(()=>Game.skillPoints(),0)>0?'Ai un punct de abilitate nou':'');if(sheetOpen)renderTab()});
  Game.on('bossSpawn',b=>{announce(b.n,b.title||'');cache.qmode=null});
  Game.on('bossDead',b=>{announce(`${b.n} a căzut`,'Prada te așteaptă')});
  Game.on('pickup',d=>{if(d&&d.item){newUids.add(d.item.uid);if(sheetOpen&&tab==='bag')scheduleRender()}});
  Game.on('runEnd',s=>{closeCard();setTimeout(()=>showReward(s),900)});
  Game.on('death',()=>{closeCard();setTimeout(showDeath,700)});
  Game.on('reborn',()=>{announce('Renaștere',`Renașterea ${roman(G().R)}`);safe(()=>Render.playReborn&&Render.playReborn())});
  Game.on('stateChange',s=>onState(s));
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

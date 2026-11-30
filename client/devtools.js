/* VELTHARIS – panoul de test (DOAR pentru previzualizare și dezvoltare; NU e încărcat de index.html și NU intră în
   fișierul pentru jucători: îl adaugă doar tools/build-preview.mjs). Folosește jocul real; scenariile modifică doar
   salvarea acestei pagini (profilul de test al previzualizării, separat de salvările reale prin origine).
   Textele sunt aici, nu în strings.ro.js, pentru că panoul nu face parte din joc. Nu schimbă mecanicile. */
(function(){
'use strict';
const G=()=>Game.G;
const css=`#devpanel{position:fixed;left:max(10px,env(safe-area-inset-left,0px));top:calc(132px + env(safe-area-inset-top,0px));z-index:200;font:13px/1.3 "Alegreya Sans",system-ui,sans-serif;color:#e4e0d8}
#devpanel>button.dev-toggle{background:#15171b;border:1px dashed #a9d6e5;color:#a9d6e5;padding:6px 10px;letter-spacing:.14em;font-weight:700;cursor:pointer}
#devpanel .dev-body{margin-top:6px;width:min(330px,calc(100vw - 20px));max-height:min(70vh,560px);overflow:auto;background:rgba(15,16,19,.97);border:1px solid #3a3f46;padding:10px;display:grid;gap:10px}
#devpanel h4{margin:0 0 4px;font:600 11px/1 "Grenze",Georgia,serif;letter-spacing:.16em;text-transform:uppercase;color:#b08a52}
#devpanel .row{display:flex;flex-wrap:wrap;gap:6px}
#devpanel button.b{background:#272b31;border:1px solid #3a3f46;color:#e4e0d8;padding:5px 8px;cursor:pointer;min-height:32px}
#devpanel button.b:hover{border-color:#b08a52}
#devpanel select{background:#1c1f24;color:#e4e0d8;border:1px solid #3a3f46;min-height:32px}
#devpanel .note{color:#a9a59d;font-size:12px;margin:0}
#devpanel .out{color:#a9d6e5;font-size:12px;min-height:1.3em;margin:0}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('div');root.id='devpanel';
root.innerHTML=`<button class="dev-toggle" aria-expanded="false" title="Mod de test (doar în previzualizare)">MOD TEST</button>
<div class="dev-body" hidden>
  <p class="note">Mod de test, doar în previzualizare. Folosește jocul real; salvarea acestei pagini e separată de salvările reale.</p>
  <div><h4>Erou</h4><div class="row"><button class="b" data-d="fresh">Erou nou</button><button class="b" data-d="rich">Nivel 50, aur, materiale</button><button class="b" data-d="gear">Relicve și legendare</button></div></div>
  <div><h4>Ascension</h4><div class="row" id="devR"></div></div>
  <div><h4>Descent Chamber</h4><div class="row"><select id="devD" aria-label="Descent Chamber"></select><button class="b" data-d="go">Intră</button><button class="b" data-d="boss">Cheamă bossul</button></div></div>
  <div><h4>Efecte</h4><div class="row"><button class="b" data-d="fxA">Ascension</button><button class="b" data-d="fxL">Nivel</button><button class="b" data-d="fs">Ecran complet</button></div></div>
  <p class="note" id="devBuild"></p>
  <p class="out" id="devOut" role="status"></p>
</div>`;
document.body.appendChild(root);
// proveniența build-ului (scrisă de tools/build-preview.mjs): branch, commit complet, ora build-ului
{const b=window.VELTHARIS_BUILD;root.querySelector('#devBuild').textContent=b?`Build: ${b.branch} @ ${b.commit} · ${b.builtAt}`:'Build: necunoscut (nu provine din tools/build-preview.mjs)'}
const out=t=>{root.querySelector('#devOut').textContent=t};
const body=root.querySelector('.dev-body'),tog=root.querySelector('.dev-toggle');
tog.onclick=()=>{body.hidden=!body.hidden;tog.setAttribute('aria-expanded',String(!body.hidden));if(!body.hidden)fill()};
function fill(){
  const tiers=(window.STR&&STR.ascension&&STR.ascension.tiers)||['R0','R1','R2','R3','R4','R5'];
  root.querySelector('#devR').innerHTML=tiers.map((t,i)=>`<button class="b" data-r="${i}">${t}</button>`).join('');
  const sel=root.querySelector('#devD');sel.innerHTML=DATA.DUNGEONS.map(d=>`<option value="${d.id}">${d.id} · ${d.n}</option>`).join('');
  if(G()&&G().cur)sel.value=G().cur;
}
const unlockAll=()=>{const g=G();for(const d of DATA.DUNGEONS)g.bossKills[d.id]=Math.max(1,g.bossKills[d.id]||0)};
const blocked=()=>{const b=Game.saveBlocked&&Game.saveBlocked();if(b){out('Salvarea e oprită în această filă ('+b+').');return true}return false};
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b===tog)return;
  try{
    if(b.dataset.r!==undefined){if(blocked())return;const g=G();g.R=+b.dataset.r;g.level=Math.min(g.level,Game.maxLevel());Game.recalc();Game.save();out('Ascension: '+(STR.ascension.tiers[g.R]||g.R));return}
    const d=b.dataset.d;
    if(d==='fresh'){if(blocked())return;const r=Game.newGame();out(r&&r.ok===false?r.msg:'Erou nou.');return}
    if(d==='rich'){if(blocked())return;const g=G();g.level=Math.min(50,Game.maxLevel());g.gold+=5e6;Object.assign(g.mats,{stone:g.mats.stone+300,praf:g.mats.praf+900,cristal:g.mats.cristal+80,esenta:g.mats.esenta+200,protect:g.mats.protect+10,luck:g.mats.luck+10});unlockAll();Game.recalc();Game.save();out('Nivel 50, aur și materiale adăugate.');return}
    if(d==='gear'){if(blocked())return;const g=G();g.mats.esenta+=200;const sets=DATA.SETS.filter(s=>s.r<=g.R);let n=0;
      for(const s of sets)for(const slot of Object.keys(s.pieces)){if(g.bag.length>=38)break;const r=Game.buy('alchimist','setBox',{set:s.id,slot});if(r&&r.ok)n++}
      out(n+' piese de relicvă în rucsac ('+sets.length+' relicve deblocate la treapta curentă). Legendarele cad din boși.');Game.save();return}
    if(d==='go'){const id=root.querySelector('#devD').value;const dd=DATA.DUNGEONS.find(x=>x.id===id);const g=G();
      if(!blocked()){unlockAll();if(g.R<dd.minReborn)g.R=dd.minReborn;if(g.level<dd.minLevel)g.level=Math.min(dd.minLevel,Game.maxLevel());Game.recalc();Game.save()}
      const r=Game.startRun(id);out(r&&r.ok===false?r.msg:'Intrat în '+dd.n+'.');if(window.UI&&UI.closeSheet)UI.closeSheet();return}
    if(d==='boss'){if(!Game.run||Game.state!=='play'){out('Intră întâi într-o Descent Chamber.');return}const r=Game.run;r.kills=Math.max(r.kills,r.quota);if(!r.bossSpawned&&r.bossT<0)r.bossT=1.2;out('Cota atinsă: bossul apare în 1,2 s (regula jocului).');return}
    if(d==='fxA'){Render.playReborn&&Render.playReborn();out('Efectul Ascension.');return}
    if(d==='fxL'){Render.playLevelUp&&Render.playLevelUp();out('Efectul de nivel.');return}
    if(d==='fs'){const el=document.documentElement;const p=el.requestFullscreen?el.requestFullscreen():null;if(p&&p.catch)p.catch(()=>out('Ecranul complet nu e permis aici.'));else if(!p)out('Ecranul complet nu e disponibil.');return}
  }catch(err){out('Eroare: '+err.message)}
});
})();

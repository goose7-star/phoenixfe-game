/* Adâncurile lui Morvan — boot + main loop (LEAD) */
(function(){
  'use strict';
  const gl=document.getElementById('gl'), ov=document.getElementById('ov');
  const B=window.STR.boot; // textele: client/strings.ro.js
  document.title=window.STR.ui.title;ov.setAttribute('aria-label',B.world);
  function fail(msg,err){
    console.error(msg,err);
    const d=document.createElement('div');
    d.style.cssText='position:fixed;inset:auto 16px 16px 16px;z-index:999;padding:12px 14px;background:#2a0f0c;color:#f4e6d8;border:1px solid #a04030;font:14px system-ui,sans-serif';
    d.textContent=msg;document.body.appendChild(d);
  }
  if(!window.THREE){fail(B.no3d);return}
  // Înainte de pornire: lacătul de scriere (o singură filă pe origine scrie salvarea; vezi client/save.js).
  // Răspunsul vine imediat (ifAvailable); fără Web Locks, jocul pornește în modul vechi de verificare.
  const acquire=window.VSAVE&&window.VSAVE.acquireWriter?window.VSAVE.acquireWriter(navigator.locks,2000):Promise.resolve('unsupported');
  acquire.then(start,()=>start('unsupported'));
  function start(writer){
    try{
      Render.init(gl,ov);
      Game.on('mapBuilt',w=>Render.buildMap(w));
      Game.init({writer});
      UI.init();
    }catch(e){fail(B.failed(e.message),e);return}
    const resize=()=>{const dpr=Math.min(2,window.devicePixelRatio||1);Render.resize(window.innerWidth,window.innerHeight,dpr)};
    addEventListener('resize',resize);resize();
    let last=performance.now(),errs=0;
    function loop(ts){
      const dt=Math.min(.05,Math.max(0,(ts-last)/1000));last=ts;
      try{Game.update(dt);Render.frame(dt,Game);UI.frame(dt)}
      catch(e){if(errs++<3)console.error(e)}
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    addEventListener('visibilitychange',()=>{if(document.hidden){try{Game.save()}catch(e){}}});
  }
})();

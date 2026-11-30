/* VELTHARIS – salvări v4 (Faza 1, P1.4). Logică pură, fără DOM: primește un obiect de stocare cu
   getItem/setItem/removeItem (localStorage în browser, un stub în teste).
   Reguli (docs/SAVES-AND-IDS.md):
   - cheia v3 `morvan-save-v3` este doar CITITĂ; acest modul nu o scrie și nu o șterge niciodată;
   - v4 (`veltharis-save`) este un plic care păstrează șirul v3 original octet cu octet, cu SHA-256;
   - COPII MULTIPLE: fiecare copie are cheia ei (`veltharis-snap:<id>`), cu id, dată, motiv, sursă, SHA-256,
     lungime și conținutul exact; o copie nu se rescrie niciodată și nu se șterge decât la cererea explicită
     a jucătorului;
   - înainte de orice suprascriere a `veltharis-save` (restaurare, progres vechi, joc nou, migrare peste o
     salvare invalidă), conținutul curent trebuie să existe deja într-o copie verificată, comparată exact;
     înainte de o restaurare se copiază și progresul vechi (`morvan-save-v3`);
   - revenirea la versiunea veche nu șterge nimic: face o copie verificată, păstrează `veltharis-save`,
     și pune un marcaj care trimite la acea copie.
   Implicit DEZACTIVAT: jocul folosește modul vechi până când window.VELTHARIS_SAVE_V4 === true. */
(function(root){
'use strict';

/* ---------- SHA-256 sincron, pe octeții UTF-8 ai șirului (FIPS 180-4) ---------- */
// UTF-8 ca TextEncoder / Buffer.from(s,'utf8'): surogatele izolate devin U+FFFD (EF BF BD).
function utf8(s){
  const out=[];
  for(let i=0;i<s.length;i++){
    let c=s.charCodeAt(i);
    if(c>=0xD800&&c<=0xDBFF){const d=i+1<s.length?s.charCodeAt(i+1):0;if(d>=0xDC00&&d<=0xDFFF){c=0x10000+((c-0xD800)<<10)+(d-0xDC00);i++}else c=0xFFFD}
    else if(c>=0xDC00&&c<=0xDFFF)c=0xFFFD;
    if(c<0x80)out.push(c);
    else if(c<0x800)out.push(0xC0|c>>6,0x80|c&63);
    else if(c<0x10000)out.push(0xE0|c>>12,0x80|c>>6&63,0x80|c&63);
    else out.push(0xF0|c>>18,0x80|c>>12&63,0x80|c>>6&63,0x80|c&63);
  }
  return out;
}
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,
  0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,
  0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,
  0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256Bytes(bytes){
  const n=bytes.length,bitLen=n*8;
  const total=((n+9+63)>>6)<<6;const m=new Uint8Array(total);m.set(bytes);m[n]=0x80;
  // lungimea în biți pe 64 de biți, big-endian (n < 2^53)
  const hi=Math.floor(bitLen/0x100000000),lo=bitLen>>>0;
  m[total-8]=hi>>>24;m[total-7]=hi>>>16&255;m[total-6]=hi>>>8&255;m[total-5]=hi&255;
  m[total-4]=lo>>>24;m[total-3]=lo>>>16&255;m[total-2]=lo>>>8&255;m[total-1]=lo&255;
  let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
  const w=new Int32Array(64);
  for(let off=0;off<total;off+=64){
    for(let t=0;t<16;t++){const j=off+t*4;w[t]=m[j]<<24|m[j+1]<<16|m[j+2]<<8|m[j+3]}
    for(let t=16;t<64;t++){const a=w[t-15],b=w[t-2];
      const s0=(a>>>7|a<<25)^(a>>>18|a<<14)^(a>>>3),s1=(b>>>17|b<<15)^(b>>>19|b<<13)^(b>>>10);w[t]=w[t-16]+s0+w[t-7]+s1|0}
    let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
    for(let t=0;t<64;t++){
      const S1=(e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7),ch=e&f^~e&g,t1=h+S1+ch+K[t]+w[t]|0;
      const S0=(a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10),mj=a&b^a&c^b&c,t2=S0+mj|0;
      h=g;g=f;f=e;e=d+t1|0;d=c;c=b;b=a;a=t1+t2|0}
    h0=h0+a|0;h1=h1+b|0;h2=h2+c|0;h3=h3+d|0;h4=h4+e|0;h5=h5+f|0;h6=h6+g|0;h7=h7+h|0}
  return [h0,h1,h2,h3,h4,h5,h6,h7].map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
const sha256=s=>sha256Bytes(utf8(s));

/* ---------- chei și validare ---------- */
const KEYS={v3:'morvan-save-v3',v4:'veltharis-save',marker:'veltharis-rollback',snapPrefix:'veltharis-snap:'};
const REQUIRED={level:'number',xp:'number',R:'number',gold:'number',mats:'object',potions:'number',ranks:'object',equip:'object',bag:'array',
  nextUid:'number',auto:'object',speed:'number',bossKills:'object',cur:'string',elix:'object',shop:'object',pity:'number',stats:'object'};
const parse=s=>{try{return JSON.parse(s)}catch(e){return undefined}};
const typeOf=v=>Array.isArray(v)?'array':v===null?'null':typeof v;
// Validează conținutul unei salvări de joc (formatul v:3). Întoarce null dacă e valid, altfel motivul.
function checkGameData(str){
  if(typeof str!=='string')return 'not-string';
  const g=parse(str);if(!g||typeof g!=='object')return 'bad-json';
  if(g.v!==3)return 'not-v3';
  for(const [k,t] of Object.entries(REQUIRED))if(typeOf(g[k])!==t)return 'field:'+k;
  if(!(Number.isInteger(g.R)&&g.R>=0&&g.R<=5))return 'bad-R';
  return null;
}
// Validează un plic v4 (șir). Întoarce {ok, env, reason}.
function checkEnvelope(str){
  if(typeof str!=='string')return {ok:false,reason:'missing'};
  const env=parse(str);
  if(!env||typeof env!=='object')return {ok:false,reason:'bad-json'};
  if(env.schema!==4)return {ok:false,reason:'not-schema-4'};
  if(typeof env.data!=='string')return {ok:false,reason:'data-not-string'};
  if(typeof env.dataSha256!=='string'||sha256(env.data)!==env.dataSha256)return {ok:false,reason:'data-hash-mismatch'};
  const bad=checkGameData(env.data);if(bad)return {ok:false,reason:'data:'+bad};
  if(env.migratedFrom===3){const s=env.source;
    if(!s||s.key!==KEYS.v3||typeof s.sha256!=='string'||typeof s.bytes!=='number')return {ok:false,reason:'bad-source'}}
  return {ok:true,env};
}
// Copie: {kind:'veltharis-snapshot', schema:1, id, createdAt, reason, source:'v4'|'v3'|'raw', sha256, bytes, payload}
// `payload` e șirul exact copiat. source 'v4' = plic VELTHARIS, 'v3' = salvare veche, 'raw' = salvare invalidă (carantină).
// Validare completă: format, id egal cu cheia, SHA-256 și lungimea în octeți ale conținutului, conținut valid pentru sursa lui.
function checkSnapshot(str,key){
  if(typeof str!=='string')return {ok:false,reason:'missing'};
  const x=parse(str);
  if(!x||x.kind!=='veltharis-snapshot'||x.schema!==1||typeof x.payload!=='string'||typeof x.id!=='string')return {ok:false,reason:'bad-format'};
  if(key!==undefined&&key!==KEYS.snapPrefix+x.id)return {ok:false,reason:'id-mismatch'};
  if(sha256(x.payload)!==x.sha256)return {ok:false,reason:'hash-mismatch'};
  if(utf8(x.payload).length!==x.bytes)return {ok:false,reason:'length-mismatch'};
  if(x.source==='v4'){const e=checkEnvelope(x.payload);if(!e.ok)return {ok:false,reason:'payload:'+e.reason}}
  else if(x.source==='v3'){const b=checkGameData(x.payload);if(b)return {ok:false,reason:'payload:'+b}}
  else if(x.source!=='raw')return {ok:false,reason:'bad-source'};
  return {ok:true,snap:x,restorable:x.source!=='raw'};
}

/* ---------- managerul ---------- */
function create(store,opts){
  opts=opts||{};
  const now=opts.now||(()=>new Date().toISOString());
  const issues=[];const issue=(code,detail)=>{const x={code,detail:detail||''};issues.push(x);if(opts.log!==false&&typeof console!=='undefined')console.warn('[saves]',code,detail||'');return x};
  const get=k=>{try{const v=store.getItem(k);return v==null?null:String(v)}catch(e){issue('read-failed',k);return null}};
  // Scriere + citire înapoi. Nu acceptă niciodată cheia v3 și nu rescrie niciodată o copie existentă.
  // Filă fără drept de scriere (altă filă deține lacătul de scriere): nicio scriere, nicio ștergere.
  const readOnly=!!opts.readOnly;
  const put=(k,v,isNew)=>{if(k===KEYS.v3)throw new Error('v3 key is read-only');
    if(readOnly){issue('read-only-tab',k);return false}
    if(isNew&&get(k)!=null){issue('snapshot-exists',k);return false}
    try{store.setItem(k,v)}catch(e){issue('write-failed',k+': '+(e&&e.message));return false}
    const back=get(k);if(back!==v){issue('readback-mismatch',k);return false}return true};
  const del=k=>{if(k===KEYS.v3)throw new Error('v3 key is read-only');if(readOnly){issue('read-only-tab',k);return}try{store.removeItem(k)}catch(e){issue('remove-failed',k)}};
  const keys=()=>{const out=[];try{for(let i=0;i<store.length;i++){const k=store.key(i);if(k!=null)out.push(k)}}catch(e){issue('list-failed')}return out};

  let state=null,blocked=null,lastWritten=null,info={},seq=0;

  /* ----- copii ----- */
  function list(){
    return keys().filter(k=>k.indexOf(KEYS.snapPrefix)===0).map(k=>{const c=checkSnapshot(get(k),k);
      const x=c.snap||parse(get(k))||{};
      let sum=null;if(c.ok&&c.restorable){const g=parse(x.source==='v4'?parse(x.payload).data:x.payload);if(g)sum={level:g.level,R:g.R,gold:g.gold}}
      return {id:k.slice(KEYS.snapPrefix.length),key:k,ok:c.ok,restorable:!!c.restorable,reason:c.ok?x.reason:c.reason,
        createdAt:x.createdAt||null,source:x.source||null,sha256:x.sha256||null,bytes:x.bytes||null,summary:sum}})
      .sort((a,b)=>String(a.createdAt).localeCompare(String(b.createdAt))||a.id.localeCompare(b.id));
  }
  // Găsește o copie validă cu exact același conținut (comparație de șir + hash), altfel creează una nouă, verificată.
  function ensureSnapshot(payload,source,reason){
    const h=sha256(payload);
    for(const s of list()){if(!s.ok||s.sha256!==h)continue;const c=checkSnapshot(get(s.key),s.key);if(c.ok&&c.snap.payload===payload)return {ok:true,id:s.id,reused:true}}
    let id,key;
    do{id=`${now().replace(/[^0-9]/g,'')}-${(++seq).toString(36)}-${h.slice(0,8)}`;key=KEYS.snapPrefix+id}while(get(key)!=null);
    const W=JSON.stringify({kind:'veltharis-snapshot',schema:1,id,createdAt:now(),reason,source,sha256:h,bytes:utf8(payload).length,payload});
    if(!put(key,W,true))return {ok:false,code:'snapshot-write-failed'};
    const c=checkSnapshot(get(key),key);
    if(!c.ok||c.snap.payload!==payload){issue('snapshot-unverified',c.reason);return {ok:false,code:'snapshot-unverified'}}
    return {ok:true,id,reused:false};
  }
  const sourceOf=str=>checkEnvelope(str).ok?'v4':(!checkGameData(str)?'v3':'raw');
  // Pune la adăpost salvarea VELTHARIS curentă (dacă există) înainte de a o suprascrie.
  function protectV4(reason,unless){
    const cur=get(KEYS.v4);if(cur==null||cur===unless)return {ok:true};
    return ensureSnapshot(cur,sourceOf(cur),reason);
  }
  function protectV3(reason){
    const cur=get(KEYS.v3);if(cur==null)return {ok:true};
    return ensureSnapshot(cur,sourceOf(cur)==='v3'?'v3':'raw',reason);
  }
  const envFromV3=src=>{const h=sha256(src);return JSON.stringify({schema:4,migratedFrom:3,migratedAt:now(),source:{key:KEYS.v3,sha256:h,bytes:utf8(src).length},dataSha256:h,data:src})};
  // Scrie T în v4 și verifică prin citire înapoi.
  function writeV4(T){if(!put(KEYS.v4,T))return false;return get(KEYS.v4)===T&&checkEnvelope(T).ok}

  /* ----- migrarea ----- */
  function migrate(reason){
    const src=get(KEYS.v3);
    const bad=checkGameData(src);if(bad)return {ok:false,code:'v3-invalid',detail:bad};
    const p=protectV4(reason||'before-migrate');if(!p.ok)return {ok:false,code:'protect-failed'};
    const env=envFromV3(src);
    if(!put(KEYS.v4,env))return {ok:false,code:'v4-write-failed'};
    const back=checkEnvelope(get(KEYS.v4));
    const ok=back.ok&&back.env.data===src&&sha256(back.env.data)===back.env.source.sha256&&get(KEYS.v3)===src;
    if(!ok){issue('migration-unverified',back.reason);return {ok:false,code:'migration-unverified'}}
    lastWritten=env;return {ok:true,env:back.env};
  }
  /* ----- pornirea ----- */
  // readOnlyCode: 'other-tab-open' (altă filă deține lacătul) sau 'no-safe-save' (mod strict: fără Web Locks).
  function boot(){const r=boot0();if(readOnly){blocked=opts.readOnlyCode||'other-tab-open';info.readOnly=true}return r}
  function boot0(){
    issues.length=0;blocked=null;info={};
    const marker=parse(get(KEYS.marker));
    const v4s=get(KEYS.v4),v4=checkEnvelope(v4s);
    const v3s=get(KEYS.v3),v3ok=!checkGameData(v3s);
    info.v3=v3ok;
    if(marker){state='choice';blocked='rolled-back';info.marker=marker;return {state,data:null}}
    if(v4s!=null&&!v4.ok)issue('v4-invalid',v4.reason);
    if(v4.ok){
      state='active';lastWritten=v4s;info.migratedAt=v4.env.migratedAt||null;
      if(v4.env.migratedFrom===3&&v3s!=null&&sha256(v3s)!==v4.env.source.sha256){info.v3Changed=true;issue('v3-changed-after-migration')}
      return {state,data:v4.env.data};
    }
    if(v3s!=null){
      if(!v3ok){issue('v3-invalid',checkGameData(v3s));state='blocked';blocked='v3-invalid';return {state,data:null}}
      const r=migrate(v4s!=null?'quarantine':'before-migrate');
      if(r.ok){state='active';info.migratedAt=r.env.migratedAt;return {state,data:r.env.data,migrated:true}}
      state='readonly';blocked='migration-failed';return {state,data:v3s};
    }
    if(v4s!=null){
      // Singura salvare e un v4 invalid: o copiem; dacă există copii restaurabile, jucătorul alege.
      const p=protectV4('quarantine');if(!p.ok){state='blocked';blocked='v4-invalid';return {state,data:null}}
      if(list().some(s=>s.ok&&s.restorable&&s.source==='v4')){state='choice';blocked='v4-invalid';return {state,data:null}}
    }
    state='new';lastWritten=get(KEYS.v4);return {state,data:null};
  }
  /* ----- salvarea obișnuită ----- */
  function write(dataStr){
    if(blocked)return {ok:false,code:blocked};
    if(get(KEYS.marker)!=null){blocked='rolled-back-elsewhere';issue('write-stopped','rollback marker');return {ok:false,code:blocked}}
    // O filă pornită fără salvare nu scrie un joc nou peste o salvare apărută între timp (altă filă, versiunea veche).
    if(state==='new'&&get(KEYS.v3)!=null){blocked='other-tab';issue('write-stopped','v3 appeared after boot');return {ok:false,code:blocked}}
    const cur=get(KEYS.v4);
    if(cur!==lastWritten){blocked='other-tab';issue('write-stopped','save changed in another tab');return {ok:false,code:blocked}}
    const base=cur!=null?checkEnvelope(cur).env:null;
    const env={schema:4};
    if(base&&base.migratedFrom===3){env.migratedFrom=3;env.migratedAt=base.migratedAt;env.source=base.source}
    else env.createdAt=base&&base.createdAt||now();
    env.dataSha256=sha256(dataStr);env.data=dataStr;
    const E=JSON.stringify(env);
    if(!put(KEYS.v4,E))return {ok:false,code:'v4-write-failed'};
    lastWritten=E;if(state==='new')state='active';return {ok:true};
  }
  /* ----- revenirea la versiunea veche ----- */
  // Filă fără drept de scriere (altă filă scrie sau mod strict): orice operație de salvare e refuzată explicit.
  const ro=()=>readOnly?{ok:false,code:opts.readOnlyCode||'other-tab-open'}:null;
  function rollback(){
    if(ro())return ro();
    if(get(KEYS.marker)!=null)return {ok:true,already:true};
    if(checkGameData(get(KEYS.v3)))return {ok:false,code:'no-v3'};
    const E=get(KEYS.v4);const e=checkEnvelope(E);if(!e.ok)return {ok:false,code:'v4-invalid',detail:e.reason};
    const s=ensureSnapshot(E,'v4','before-rollback');if(!s.ok)return {ok:false,code:s.code};
    if(get(KEYS.v4)!==E)return {ok:false,code:'concurrent-write'};
    const M=JSON.stringify({at:now(),snapshotId:s.id,sha256:sha256(E)});
    if(!put(KEYS.marker,M)){del(KEYS.marker);return {ok:false,code:'marker-write-failed'}}
    if(get(KEYS.v4)!==E){del(KEYS.marker);return {ok:false,code:'concurrent-write'}}
    blocked='rolled-back';state='choice';
    return {ok:true,snapshotId:s.id,sha256:sha256(E)};
  }
  // Ținta unei restaurări: plicul exact (copie v4) sau un plic nou cu șirul v3 copiat exact (copie v3).
  function targetOf(id){
    const key=KEYS.snapPrefix+id;const c=checkSnapshot(get(key),key);
    if(!c.ok||!c.restorable)return null;
    return c.snap.source==='v4'?c.snap.payload:envFromV3(c.snap.payload);
  }
  /* ----- restaurarea unei copii ----- */
  function restore(id){
    if(ro())return ro();
    const marker=parse(get(KEYS.marker));
    if(id==null&&marker)id=marker.snapshotId;
    let T=id!=null?targetOf(id):null;
    // copia trimisă de marcaj e deteriorată: v4 păstrat, dacă are exact hash-ul din marcaj
    if(!T&&marker&&id===marker.snapshotId){const cur=get(KEYS.v4);if(checkEnvelope(cur).ok&&sha256(cur)===marker.sha256)T=cur}
    if(!T)return {ok:false,code:'no-verified-copy'};
    const p1=protectV4('before-restore',T);if(!p1.ok)return {ok:false,code:'protect-failed'};
    const p2=protectV3('before-restore');if(!p2.ok)return {ok:false,code:'protect-failed'};
    if(get(KEYS.v4)!==T&&!writeV4(T))return {ok:false,code:'restore-unverified'};
    if(get(KEYS.v4)!==T)return {ok:false,code:'restore-unverified'};
    if(get(KEYS.marker)!=null){del(KEYS.marker);if(get(KEYS.marker)!=null)return {ok:false,code:'marker-remove-failed'}}
    // Fila care a restaurat ține încă jocul vechi în memorie: nu mai scrie până la reîncărcare.
    blocked='reload-required';
    return {ok:true,sha256:sha256(T)};
  }
  /* ----- continuă VELTHARIS cu progresul din versiunea veche (v3 curent) ----- */
  function useV3(){
    if(ro())return ro();
    const marker=parse(get(KEYS.marker));
    if(marker){const key=KEYS.snapPrefix+marker.snapshotId;const c=checkSnapshot(get(key),key);
      if(!(c.ok&&c.snap.sha256===marker.sha256)){const cur=get(KEYS.v4);if(!(checkEnvelope(cur).ok&&sha256(cur)===marker.sha256))return {ok:false,code:'backup-unverified'}}}
    const r=migrate('before-use-v3');if(!r.ok)return r;
    blocked='reload-required';
    if(get(KEYS.marker)!=null){del(KEYS.marker);if(get(KEYS.marker)!=null)return {ok:false,code:'marker-remove-failed'}}
    return {ok:true};
  }
  /* ----- joc nou peste o salvare VELTHARIS (acțiune explicită) ----- */
  function protectForNewGame(){if(ro())return ro();const p=protectV4('before-new-game');return p.ok?{ok:true}:{ok:false,code:'protect-failed'}}
  /* ----- ștergerea unei copii (doar explicit, de jucător) ----- */
  function deleteSnapshot(id){
    if(ro())return ro();
    const marker=parse(get(KEYS.marker));
    if(marker&&marker.snapshotId===id)return {ok:false,code:'backup-needed'};
    const key=KEYS.snapPrefix+id;if(get(key)==null)return {ok:false,code:'no-verified-copy'};
    del(key);return get(key)==null?{ok:true}:{ok:false,code:'remove-failed'};
  }
  return {boot,write,rollback,restore,useV3,deleteSnapshot,protectForNewGame,migrate,list,
    get state(){return state},get blocked(){return blocked},get info(){return info},issues,
    hasV3:()=>!checkGameData(get(KEYS.v3))};
}

/* ---------- o singură filă care scrie (Web Locks) ----------
   Verificarea „salvarea de pe disc e cea citită/scrisă ultima dată” urmată de setItem NU e atomică între file:
   fiecare filă are propriul cache al localStorage, actualizat asincron, iar două file pot trece verificarea în
   același timp. De aceea, o singură filă pe origine are voie să scrie: cea care obține lacătul exclusiv
   `veltharis-save-writer` (navigator.locks, cu ifAvailable). Lacătul e ținut cât filia e deschisă și e eliberat
   de browser la închiderea sau prăbușirea filei. Celelalte file nu scriu deloc.
   Rezultat: true = această filă scrie; false = altă filă scrie; 'unsupported' = API indisponibil (browser vechi,
   context nesigur, eroare, sau niciun răspuns în timeoutMs): rămân doar verificările vechi (limitare documentată). */
const WRITER_LOCK='veltharis-save-writer';
// retryMs: dacă lacătul e ocupat, mai încearcă scurt (la reîncărcare, pagina veche îl poate elibera cu o mică
// întârziere în unele browsere). Exclusivitatea rămâne garantată de lacăt, nu de această așteptare.
function acquireWriter(locks,timeoutMs,retryMs){
  return new Promise(resolve=>{
    let done=false;const finish=v=>{if(!done){done=true;resolve(v)}};
    if(!locks||typeof locks.request!=='function'){finish('unsupported');return}
    const start=Date.now(),wait=retryMs==null?1200:retryMs;
    const attempt=()=>{
      const t=setTimeout(()=>finish('unsupported'),timeoutMs||2000);
      try{
        locks.request(WRITER_LOCK,{mode:'exclusive',ifAvailable:true},lock=>{
          clearTimeout(t);
          if(done)return;                       // răspuns după timeout: nu ținem lacătul
          if(!lock){if(Date.now()-start<wait)setTimeout(attempt,150);else finish(false);return}
          finish(true);
          return new Promise(()=>{});           // ținut până la închiderea filei
        }).catch(()=>{clearTimeout(t);finish('unsupported')});
      }catch(e){clearTimeout(t);finish('unsupported')}
    };
    attempt();
  });
}

const api={KEYS,WRITER_LOCK,sha256,sha256Bytes,utf8,checkEnvelope,checkSnapshot,checkGameData,create,acquireWriter};
root.VSAVE=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

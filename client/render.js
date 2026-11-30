/* Adâncurile lui Morvan — render.js (Three r128 globals) */
(function(){
'use strict';
const R={joy:null};
let renderer,scene,camera,ov,octx,VW=1,VH=1,DPR=1,camZoom=1,titleMode=false,titleT=0;
let T=32,world=null,mapGroup=null,torches=[],theme=null,bossMix=0,lastNow=0;
const meshes={enemy:new Map(),proj:new Map(),drop:new Map(),haz:new Map(),fx:new Map()};
let dying=[];

/* ---------- theme moods ---------- */
const MOODS=[
 {name:'salt', bg:0x0b0a0a, fog:0x15120f, dens:.015, sky:0x8a8090, ground:0x14100c, hemi:.6, key:0xe8dccf, keyI:.45,
  heroL:0xffb070, torch:0xffa860, floor:0x4a453f, floor2:0x413c36, wall:0x6e665c, wallTop:0x857c70, acc:0xf3e6ea},
 {name:'forge', bg:0x0c0605, fog:0x180a06, dens:.016, sky:0x5a2a18, ground:0x120403, hemi:.6, key:0xff8a4a, keyI:.36,
  heroL:0xffd2a0, torch:0xff5a1a, floor:0x262019, floor2:0x1f1a14, wall:0x35302c, wallTop:0x433c36, acc:0xff4a12},
 {name:'frozen', bg:0x060b10, fog:0x0d1a24, dens:.014, sky:0x9fc4e0, ground:0x0a1018, hemi:.62, key:0xd6ecff, keyI:.62,
  heroL:0xffe0b8, torch:0x6fc8ff, floor:0x2b3a46, floor2:0x26333e, wall:0x4a6274, wallTop:0x5b7489, acc:0x7fd6e6},
];
const RCOL={common:'#a8a29a',magic:'#5a92e0',rare:'#e6c445',set:'#43c27e',legendary:'#f07a2a',reborn:'#c03ad0'};

/* ---------- shared geometry / materials ---------- */
let GEO,TOON_GRAD,OUTLINE,SH={};
function setupShared(){
  GEO={sph:new THREE.SphereGeometry(1,16,12),sphLo:new THREE.SphereGeometry(1,10,8),cyl:new THREE.CylinderGeometry(1,1,1,14),cone:new THREE.ConeGeometry(1,1,14),
    box:new THREE.BoxGeometry(1,1,1),ico:new THREE.IcosahedronGeometry(1,0),oct:new THREE.OctahedronGeometry(1,0),
    ring:new THREE.RingGeometry(.86,1,48),disc:new THREE.CircleGeometry(1,40),plane:new THREE.PlaneGeometry(1,1),
    torus:new THREE.TorusGeometry(1,.07,8,32),half:new THREE.TorusGeometry(1,.06,6,18,Math.PI)};
  const d=new Uint8Array([70,70,70,255,150,150,150,255,255,255,255,255]);
  TOON_GRAD=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);TOON_GRAD.minFilter=TOON_GRAD.magFilter=THREE.NearestFilter;TOON_GRAD.needsUpdate=true;
  OUTLINE=shared(new THREE.MeshBasicMaterial({color:0x0a0708,side:THREE.BackSide}));
  const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
  SH={
    gold:shared(MS(0xe9c46a,{metalness:.8,roughness:.3,emissive:0x3a2a00})),pot:shared(MS(0xc43a36,{emissive:0x400808,roughness:.3})),glass:shared(MS(0xdddddd,{roughness:.2})),
    arrow:shared(MS(0xd9cfb8)),tip:shared(MS(0xe8e8e8,{metalness:.7})),tipE:shared(MB(0xff6a5a)),
    fire:shared(MB(0xffc060)),fireG:shared(MB(0xff6a20,{...add,opacity:.45})),bolt:shared(MB(0xeee6ff)),boltG:shared(MB(0x9a7aff,{...add,opacity:.45})),
    orb:shared(MB(0xe2ccff)),orbG:shared(MB(0xa060ff,{...add,opacity:.5})),shard:shared(MS(0xcfeeff,{emissive:0x3a7aa0,roughness:.2})),
    lanternG:shared(MB(0xff9a3a,{...add,opacity:.35})),
  };
  SH.pool=shared(new THREE.MeshBasicMaterial({map:poolTex(),...add}));
  SH.fire=SH.fire;SH.flame=shared(MB(0xffa030,{...add,opacity:.8,side:THREE.DoubleSide}));SH.flame2=shared(MB(0xff4a10,{...add,opacity:.5,side:THREE.DoubleSide}));
  SH.spawn=shared(new THREE.MeshBasicMaterial({map:portalTex(),...add}));
  SH.shadow=shared(new THREE.MeshBasicMaterial({map:radialTex('rgba(0,0,0,0.5)','rgba(0,0,0,0)'),transparent:true,depthWrite:false}));
}
function shared(m){m.userData.shared=true;return m}
function MS(c,o={}){return new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,...o})}
function MB(c,o={}){return new THREE.MeshBasicMaterial({color:c,...o})}
function MT(c,o={}){return new THREE.MeshToonMaterial({color:c,gradientMap:TOON_GRAD,...o})}
function radialTex(inner,outer){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,inner);gr.addColorStop(1,outer);g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function poolTex(){ // warm phoenix-ember light pool with faint feather strokes
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
  const gr=g.createRadialGradient(0,0,0,0,0,128);gr.addColorStop(0,'rgba(255,200,120,.55)');gr.addColorStop(.6,'rgba(255,140,60,.18)');gr.addColorStop(1,'rgba(255,120,40,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,128,0,7);g.fill();
  g.strokeStyle='rgba(255,190,110,.10)';g.lineWidth=2;
  for(let i=0;i<7;i++){g.save();g.rotate(i/7*Math.PI*2);g.beginPath();g.moveTo(14,0);g.quadraticCurveTo(60,-18,96,0);g.quadraticCurveTo(60,14,14,0);g.stroke();
    for(let k=0;k<5;k++){const x=30+k*12;g.beginPath();g.moveTo(x,0);g.lineTo(x+8,-9+k);g.moveTo(x,0);g.lineTo(x+8,8-k);g.stroke()}g.restore()}
  return new THREE.CanvasTexture(c);
}
function portalTex(){ // violet swirl rift (not a rune circle)
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
  const gr=g.createRadialGradient(0,0,0,0,0,128);gr.addColorStop(0,'rgba(190,120,255,.9)');gr.addColorStop(.35,'rgba(110,50,200,.5)');gr.addColorStop(1,'rgba(40,10,80,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,128,0,7);g.fill();
  g.strokeStyle='rgba(230,200,255,.8)';g.lineWidth=3;
  for(let k=0;k<5;k++){g.beginPath();for(let t=0;t<1;t+=.02){const a=k/5*Math.PI*2+t*4,r=20+t*95;g[t?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}
  return new THREE.CanvasTexture(c);
}
function mk(geo,mat,sx,sy,sz,x=0,y=0,z=0,cast=true){const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=cast;return m}
// toon part with inverted-hull outline
function tk(geo,mat,sx,sy,sz,x=0,y=0,z=0,ol=.045){
  const g=new THREE.Group();g.position.set(x,y,z);
  const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);
  if(ol){const o=new THREE.Mesh(geo,OUTLINE);o.scale.set(sx+ol,sy+ol,sz+ol);g.add(o)}
  return g;
}
function disposeObj(o){if(!o)return;if(o.parent)o.parent.remove(o);o.traverse(c=>{if(c.material){(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>{if(!m.userData.shared){if(m.map&&!m.map.userData?.shared)m.map.dispose();m.dispose()}})}if(c.geometry&&c.geometry.userData.own)c.geometry.dispose()})}
function regMats(g){const mats=[];g.traverse(o=>{if(o.material&&!o.material.userData.shared&&o.material.emissive){mats.push(o.material);if(o.material.userData.em===undefined)o.material.userData.em=o.material.emissive.getHex()}});return mats}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a);
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177;return (h^(h>>>16))>>>0}

/* ---------- lights ---------- */
let hemi,sun,heroLight,poolLights=[],bossLight;
function setupLights(){
  hemi=new THREE.HemisphereLight(0x8899aa,0x221a14,.55);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xc8d4ff,.5);sun.castShadow=true;
  const sm=Math.min(innerWidth,innerHeight)<700?1024:2048;sun.shadow.mapSize.set(sm,sm);
  Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:45});sun.shadow.bias=-.0006;scene.add(sun,sun.target);
  heroLight=new THREE.PointLight(0xffb070,1.5,12,2);scene.add(heroLight);
  poolLights=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xff8a3a,0,7,2);scene.add(l);return l});
  bossLight=new THREE.PointLight(0xe0434d,0,9,2);scene.add(bossLight);
}

/* ---------- init / resize ---------- */
R.init=function(glCanvas,overlayCanvas){
  ov=overlayCanvas;octx=ov.getContext('2d');
  renderer=new THREE.WebGLRenderer({canvas:glCanvas,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();scene.background=new THREE.Color(0x07090c);
  camera=new THREE.PerspectiveCamera(40,1,.1,90);camera.position.set(0,12,8);camera.lookAt(0,0,0);
  setupShared();setupLights();setupHero();setupParticles();
  R.resize(innerWidth,innerHeight,Math.min(2,devicePixelRatio||1));
};
R.resize=function(w,h,dpr){
  VW=w;VH=h;DPR=dpr||1;if(!renderer)return;
  renderer.setPixelRatio(DPR);renderer.setSize(VW,VH,false);
  ov.width=Math.round(VW*DPR);ov.height=Math.round(VH*DPR);ov.style.width=VW+'px';ov.style.height=VH+'px';
  renderer.domElement.style.width=VW+'px';renderer.domElement.style.height=VH+'px';
  camera.aspect=VW/VH;camera.updateProjectionMatrix();
};
R.zoom=function(delta){camZoom=Math.max(.7,Math.min(1.5,camZoom*(delta>0?1.08:.93)))};
R.setTitleMode=function(b){titleMode=!!b};

/* ---------- map ---------- */
R.buildMap=function(w){
  world=w;T=w.T||32;theme=MOODS[(w.theme|0)%3];
  if(mapGroup)disposeObj(mapGroup);
  for(const k in meshes){for(const [,o] of meshes[k])disposeObj(o.m);meshes[k].clear()}
  for(const d of dying)disposeObj(d.m);dying=[];
  mapGroup=new THREE.Group();scene.add(mapGroup);torches=[];
  scene.background=new THREE.Color(theme.bg);scene.fog=new THREE.FogExp2(theme.fog,theme.dens);
  hemi.color.setHex(theme.sky);hemi.groundColor.setHex(theme.ground);hemi.intensity=theme.hemi;
  sun.color.setHex(theme.key);sun.intensity=theme.keyI;heroLight.color.setHex(theme.heroL);
  poolLights.forEach(l=>l.color.setHex(theme.torch));
  const {map,MW,MH}=w;const isWall=(x,y)=>x<0||y<0||x>=MW||y>=MH||map[y*MW+x]===1;
  const fl=[],wl=[];
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    if(!isWall(x,y))fl.push([x,y]);
    else{let near=false;for(let j=-1;j<=1&&!near;j++)for(let i=-1;i<=1;i++)if(!isWall(x+i,y+j)){near=true;break}if(near)wl.push([x,y])}
  }
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();
  const fb=new THREE.Color(theme.floor),fb2=new THREE.Color(theme.floor2);
  const fi=new THREE.InstancedMesh(GEO.box,MS(0xffffff,{roughness:theme.name==='frozen'?.45:.95}),fl.length);fi.receiveShadow=true;
  fl.forEach(([x,y],i)=>{const h=hash(x,y);m4.compose(V3(x+.5,-.1,y+.5),q,V3(.97,.2,.97));fi.setMatrixAt(i,m4);c.copy(h%5===0?fb2:fb).multiplyScalar(.85+(h%12)/45);fi.setColorAt(i,c)});
  mapGroup.add(fi);
  const wb=new THREE.Color(theme.wall),wt=new THREE.Color(theme.wallTop);
  const wi=new THREE.InstancedMesh(GEO.box,MS(0xffffff,{roughness:theme.name==='frozen'?.25:.9,metalness:theme.name==='frozen'?.1:0}),wl.length);wi.castShadow=true;wi.receiveShadow=true;
  wl.forEach(([x,y],i)=>{const h=hash(x,y);const hh=.9*(1+(h%5)*.06);m4.compose(V3(x+.5,hh/2-.2,y+.5),q,V3(1,hh,1));wi.setMatrixAt(i,m4);
    c.copy(h%3===0?wt:wb).multiplyScalar(.75+(h%9)/30);wi.setColorAt(i,c);
    if(!isWall(x,y+1)&&h%7===0)torches.push({x:x+.5,z:y+1.08})});
  mapGroup.add(wi);
  // torches (wall sconces)
  const bracket=MS(0x3a3a3a,{metalness:.6}),flame=MB(theme.name==='frozen'?0x9fe0ff:0xffa040),flame2=MB(theme.torch,{transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false});
  for(const t of torches){mapGroup.add(mk(GEO.box,bracket,.06,.22,.06,t.x,.5,t.z,false),mk(GEO.cone,flame,.07,.2,.07,t.x,.7,t.z+.02,false),mk(GEO.sph,flame2,.14,.18,.14,t.x,.71,t.z+.02,false))}
  // theme decor
  const inStart=(x,y)=>{const r=w.rooms&&w.rooms[0];return r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h};
  const clear4=(x,y)=>!isWall(x+1,y)&&!isWall(x-1,y)&&!isWall(x,y+1)&&!isWall(x,y-1);
  const rock=MS(new THREE.Color(theme.wall).multiplyScalar(.9));
  if(theme.name==='salt'){
    const salt=MS(0xf3e6ea,{emissive:0x3a2a30,roughness:.35,transparent:true,opacity:.92}),wood=MS(0x6a4a2c,{roughness:.95}),iron=MS(0x4a4a4e,{metalness:.6,roughness:.5});
    for(const [x,y] of fl){const h=hash(x,y);
      if(h%19===0&&isWall(x,y-1)&&isWall(x-1,y)===false){ // timber support against north wall
        mapGroup.add(mk(GEO.box,wood,.12,1.1,.12,x+.15,.45,y+.12),mk(GEO.box,wood,.12,1.1,.12,x+.85,.45,y+.12),mk(GEO.box,wood,.9,.12,.14,x+.5,.95,y+.12))}
      else if(h%43===0&&clear4(x,y)&&!inStart(x,y)){for(let k=0;k<3+(h%3);k++){const cr=mk(GEO.oct,salt,.09,.26+((h>>k)%4)/14,.09,x+.35+((h>>(k*2))%4)/10,.2,y+.35+((h>>(k*3))%4)/10);cr.rotation.z=((h>>k)%5-2)*.25;cr.rotation.x=((h>>(k+1))%5-2)*.25;mapGroup.add(cr)}}
      else if(h%113===0&&clear4(x,y)&&!inStart(x,y)){ // mine cart
        const cart=new THREE.Group();cart.add(mk(GEO.box,wood,.55,.28,.38,0,.28,0));for(const [dx,dz] of [[-.18,-.2],[.18,-.2],[-.18,.2],[.18,.2]]){const w=mk(GEO.cyl,iron,.08,.04,.08,dx,.1,dz);w.rotation.x=Math.PI/2;cart.add(w)}
        cart.add(mk(GEO.ico,salt,.18,.12,.14,0,.45,0));cart.position.set(x+.5,0,y+.5);cart.rotation.y=h%4;mapGroup.add(cart)}
      else if(h%27===0)addRubble(x,y,h,MS(0xd8ccc4,{roughness:.9}));
    }
  }else if(theme.name==='forge'){
    const lava=MB(0xff4a12),glow=MB(0xff6a1a,{transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}),iron=MS(0x3a3634,{metalness:.7,roughness:.45}),brick=MS(0x4a2c22,{roughness:.95}),chain=MS(0x55504c,{metalness:.8,roughness:.4});
    for(const [x,y] of fl){const h=hash(x,y);
      if(h%23===0){const L=.3+(h%5)/12;const k=mk(GEO.box,lava,L,.012,.03,x+.5,.005,y+.5,false);k.rotation.y=(h%12)*.26;mapGroup.add(k)}
      else if(h%61===0&&clear4(x,y)&&!inStart(x,y)){ // anvil
        const an=new THREE.Group();an.add(mk(GEO.box,iron,.22,.22,.18,0,.11,0),mk(GEO.box,iron,.46,.1,.2,0,.27,0),mk(GEO.cone,iron,.06,.16,.06,.29,.27,0));an.children[2].rotation.z=-Math.PI/2;an.position.set(x+.5,0,y+.5);an.rotation.y=h%4;mapGroup.add(an)}
      else if(h%29===0&&isWall(x,y-1)&&!inStart(x,y)){ // furnace against north wall, embered or cold
        const hot=h%2===0;mapGroup.add(mk(GEO.box,brick,.8,.75,.5,x+.5,.37,y+.28),mk(GEO.box,hot?lava:MB(0x120c0a),.36,.26,.02,x+.5,.25,y+.54,false));
        if(hot){mapGroup.add(mk(GEO.sph,glow,.4,.25,.25,x+.5,.25,y+.6,false));torches.push({x:x+.5,z:y+.75,y:.4,c:0xff5a1a})}}
      else if(h%71===0&&clear4(x,y)){for(let k=0;k<5;k++){const t=new THREE.Mesh(GEO.torus,chain);t.scale.set(.07,.07,.35);t.position.set(x+.2+k*.13,.02,y+.5+Math.sin(k)*.05);t.rotation.x=Math.PI/2;t.rotation.z=k%2?Math.PI/2:0;mapGroup.add(t)}}
      else if(h%31===0)addRubble(x,y,h,rock);
    }
  }else{
    const ice=MS(0x8fd3ef,{emissive:0x1a5a7a,roughness:.15,metalness:.1,transparent:true,opacity:.9}),snow=MS(0xc8dbe8,{roughness:1});
    for(const [x,y] of fl){const h=hash(x,y);
      if(h%23===0){const s=mk(GEO.sph,snow,.3+(h%3)/10,.06,.25,x+.3+(h%4)/10,0,y+.5);mapGroup.add(s)}
      else if(h%53===0&&clear4(x,y)&&!inStart(x,y)){for(let k=0;k<3+(h%3);k++){const cr=mk(GEO.oct,ice,.1,.32+((h>>k)%4)/12,.1,x+.35+((h>>(k*2))%4)/10,.25,y+.35+((h>>(k*3))%4)/10);cr.rotation.z=((h>>k)%5-2)*.2;cr.rotation.x=((h>>(k+1))%5-2)*.2;mapGroup.add(cr)}
        if(h%2===0)torches.push({x:x+.5,z:y+.5,y:.6,c:0x6fc8ff})}
      else if(h%33===0)addRubble(x,y,h,rock);
    }
  }
  function addRubble(x,y,h,mat){for(let k=0;k<3;k++){const r=mk(GEO.ico,mat,.08+((h>>k)%4)/40,.07,.09,x+.2+((h>>(k*2))%6)/10,.04,y+.2+((h>>(k*3))%6)/10);r.rotation.y=k;mapGroup.add(r)}}
  wlT=0;
};

/* ---------- hero ---------- */
let lanFlame=null,lanGlow=null,wings=null,rebornFx=null;
let hero=null,heroPivot=null,mainRig=null,pool=null,shadowDisc=null,awkT=0;

/* ---------- gear: original per-slot hero parts ---------- */
const GA={head:[0,.92,0],lh:[.1,.48,-.36],rh:[.1,.48,.36]};
const tierIdx=T=>{T=T||1;return T<=3?0:T<=7?1:2};
const glowLvl=p=>{p=p||0;return p>=13?4:p>=11?3:p>=9?2:p>=7?1:0};
// set palettes: base plate, dark, trim, emissive accent
const SETLOOK={jar:{b:0x2d2624,d:0x1c1716,t:0xff6a2a,e:0xff5a10},ger:{b:0xa9d8ec,d:0x6aa8c8,t:0xe8f8ff,e:0x7fd4ff},
  furtuna:{b:0x3c4a66,d:0x27324a,t:0xffe14a,e:0xffd030},umbra:{b:0x231e2c,d:0x15121b,t:0xa05cff,e:0x8a4aff},
  sange:{b:0x6e1220,d:0x420a12,t:0xe8dcc8,e:0xd0103a},morvan:{b:0x9a5a22,d:0x5a3214,t:0xffd36a,e:0xff7a20}};
const TIERB=[0x6b4a2e,0x8d949e,0xb7bfca],TIERD=[0x4a321e,0x5b626c,0x7b838e],STEEL=[0x9aa0a8,0xc9ccd1,0xe6ecf2];
function hexOf(c){try{return new THREE.Color(c).getHex()}catch(e){return 0xcccccc}}
function look(it){
  const rc=it?hexOf(itemColor(it)):0x8a7a60;
  if(it&&it.set&&SETLOOK[it.set]){const s=SETLOOK[it.set];return {set:it.set,ti:2,b:s.b,d:s.d,t:s.t,e:s.e,eI:.45+(it.stars||0)*.12,glow:rc,leg:false}}
  const ti=tierIdx(it&&it.T);
  return {set:null,ti,b:TIERB[ti],d:TIERD[ti],t:it&&it.rarity!=='common'?rc:0x8a7a60,e:it&&it.rarity==='legendary'?0xff8a2a:0,eI:.8,glow:rc,leg:!!(it&&it.rarity==='legendary')};
}
function GM(c,em,ei){const m=MT(c);if(em){m.emissive.setHex(em);m.emissiveIntensity=ei||1}m.userData.em=m.emissive.getHex();return m}
const PI=Math.PI;
function cone(mat,r,h,x,y,z,rx=0,rz=0,ol=.02){const c=tk(GEO.cone,mat,r,h,r,x,y,z,ol);c.rotation.x=rx;c.rotation.z=rz;return c}
function slitMat(L){return MB(L.set==='umbra'?0xc8a0ff:L.set==='ger'?0xbff0ff:0xff5a1f)}
function gem(L,x,y,z,s=.05){return mk(GEO.oct,GM(L.e||L.t,L.e||L.t,1),s,s*1.4,s,x,y,z,false)}

function bHelm(L){
  const g=new THREE.Group(),b=GM(L.b),d=GM(L.d),t=GM(L.t),acc=L.e?GM(L.e,L.e,L.eI):t;
  const r=L.set?.32:[.3,.31,.325][L.ti];
  g.add(tk(GEO.sph,b,r,r*.93,r,0,.01,0,.03));
  if(L.set==='umbra'){g.add(tk(GEO.box,GM(0x6a6080),.05,.3,.38,r-.01,-.01,0,.02))}
  if(!L.set&&L.ti===2)g.add(tk(GEO.box,d,.05,.13,.4,r-.02,-.03,0,.02));
  g.add(mk(GEO.box,slitMat(L),.03,.022,.24,r+(L.set==='umbra'?.03:.012),-.02,0,false));
  if(!L.set){
    const brim=mk(GEO.torus,t,r*.98,r*.98,.6,0,-.09,0,false);brim.rotation.x=PI/2;g.add(brim);
    if(L.ti===1)g.add(tk(GEO.box,d,.03,.2,.05,r+.004,-.06,0,.015));
    if(L.ti===2)g.add(tk(GEO.box,t,.36,.06,.035,-.02,r*.9,0,.02));
    if(L.leg)g.add(gem(L,r*.72,r*.62,0));
    return g;
  }
  switch(L.set){
    case 'jar':for(const z of [-.09,0,.09])g.add(cone(acc,.045,.18+(z?0:.06),-.02,r*.9,z,0,0));
      g.add(mk(GEO.box,acc,.2,.012,.012,.05,.06,r*.97,false),mk(GEO.box,acc,.2,.012,.012,.05,.06,-r*.97,false));break;
    case 'ger':{const sh=GM(0xdff6ff,0x7fd4ff,.45);for(let i=0;i<4;i++){const a=i/4*PI*2+.4;g.add(cone(sh,.05,.24,Math.cos(a)*.14,r*.82,Math.sin(a)*.14,Math.sin(a)*.5,-Math.cos(a)*.5))}
      const brim=tk(GEO.cyl,d,r*1.05,.07,r*1.05,0,-.1,0,.02);g.add(brim);break}
    case 'furtuna':for(const s of [-1,1]){const f=tk(GEO.cone,b,.06,.42,.016,-.16,.1,s*.22,.015);f.rotation.z=PI/2+.35;f.rotation.x=s*.25;g.add(f)}
      for(let i=0;i<3;i++){const z=mk(GEO.box,acc,.012,.07,.03,r*.92,.12-i*.02,(i-1)*.06,false);z.rotation.x=(i%2?.6:-.6);g.add(z)}break;
    case 'umbra':for(let i=0;i<3;i++){const f=tk(GEO.box,d,.03,.34-i*.06,.025,-.2-i*.05,.12,(i-1)*.08,.012);f.rotation.z=.7;g.add(f)}
      g.add(mk(GEO.box,acc,.012,.3,.012,-.24,.1,0,false));break;
    case 'sange':{const bone=GM(0xe8dcc8);for(const s of [-1,1]){const h=tk(GEO.half,bone,.15,.15,.5,0,.12,s*.27,0);h.rotation.set(0,s*PI/2,-.4);g.add(h)}
      g.add(gem(L,r*.8,r*.5,0,.04));break}
    case 'morvan':{const gold=GM(0xffd36a,0xff8a20,.55);for(let i=-2;i<=2;i++)g.add(cone(gold,.04,.2-Math.abs(i)*.03,-.03,r*.88,i*.07,i*.18,0));
      for(let i=-1;i<=1;i++){const f=mk(GEO.cone,SH.flame,.05,.3-Math.abs(i)*.08,.05,-.03,r+.12,i*.07,false);f.rotation.x=i*.25;g.add(f)}break}
  }
  return g;
}
function bArmor(L){
  const g=new THREE.Group(),b=GM(L.b),d=GM(L.d),t=GM(L.t),acc=L.e?GM(L.e,L.e,L.eI):t;
  g.add(tk(GEO.sph,b,.375,.33,.375,0,.41,0,.035));
  const belt=mk(GEO.torus,t,.335,.335,.7,0,.34,0,false);belt.rotation.x=PI/2;g.add(belt);
  const pz=.3,py=.67;
  if(!L.set){
    const pr=[.12,.15,.18][L.ti];for(const s of [-1,1]){g.add(tk(GEO.sph,L.ti?b:d,pr,pr*.8,pr,0,py,s*pz,.025));
      if(L.ti>0){const rim=mk(GEO.torus,t,pr*.95,pr*.95,.6,0,py-.02,s*pz,false);rim.rotation.x=PI/2;g.add(rim)}}
    if(L.ti===2)g.add(tk(GEO.box,d,.06,.22,.3,.32,.43,0,.02));
    if(L.leg)g.add(gem(L,.38,.5,0,.06));
    return g;
  }
  switch(L.set){
    case 'jar':for(const s of [-1,1]){g.add(tk(GEO.sph,d,.17,.14,.17,0,py,s*pz,.025));g.add(cone(acc,.04,.2,0,py+.12,s*(pz+.04),s*.5,0),cone(acc,.035,.16,-.08,py+.08,s*(pz+.06),s*.7,0))}
      for(let i=0;i<3;i++){const c=mk(GEO.box,acc,.012,.16,.014,.37,.42,(i-1)*.1,false);c.rotation.x=(i-1)*.5;g.add(c)}break;
    case 'ger':{const ice=GM(0xdff6ff,0x7fd4ff,.35);for(const s of [-1,1]){g.add(tk(GEO.box,b,.28,.15,.26,0,py+.02,s*(pz+.03),.025));for(let i=0;i<3;i++)g.add(cone(ice,.035,.16,(i-1)*.09,py-.11,s*(pz+.08),PI,0,.012))}
      g.add(tk(GEO.box,d,.06,.24,.3,.33,.43,0,.02));break}
    case 'furtuna':for(const s of [-1,1]){g.add(tk(GEO.sph,d,.13,.1,.13,0,py,s*pz,.02));for(let i=0;i<4;i++){const f=tk(GEO.cone,i%2?b:t,.05,.34-i*.04,.012,-.04+i*.02,py+.08,s*(pz+.04),.012);f.rotation.x=s*(.35+i*.28);g.add(f)}}
      for(let i=0;i<3;i++){const z=mk(GEO.box,acc,.014,.1,.035,.37,.48-i*.07,(i%2?.05:-.05),false);z.rotation.x=(i%2?.7:-.7);g.add(z)}break;
    case 'umbra':for(const s of [-1,1]){g.add(tk(GEO.sph,d,.14,.11,.14,0,py,s*pz,.02));g.add(cone(b,.05,.3,0,py+.02,s*(pz+.16),s*PI/2,0),cone(b,.035,.22,-.1,py+.06,s*(pz+.1),s*(PI/2-.4),0))}
      {const sash=mk(GEO.box,acc,.02,.5,.06,.37,.42,0,false);sash.rotation.x=.7;g.add(sash)}break;
    case 'sange':{const bone=GM(0xe8dcc8);for(const s of [-1,1]){g.add(tk(GEO.sph,b,.18,.15,.18,0,py,s*pz,.025));const h=tk(GEO.half,bone,.13,.13,.5,0,py+.1,s*(pz+.04),0);h.rotation.set(0,s*PI/2,.3);g.add(h)}
      for(let i=0;i<3;i++)g.add(tk(GEO.box,bone,.03,.035,.34-i*.05,.36,.52-i*.08,0,.012));break}
    case 'morvan':{const gold=GM(0xffd36a,0xff8a20,.45);for(const s of [-1,1]){g.add(tk(GEO.sph,b,.17,.14,.17,0,py,s*pz,.025));for(let i=0;i<3;i++){const f=mk(GEO.cone,SH.flame,.05,.26-i*.05,.05,-.04,py+.12,s*(pz+.04*i),false);f.rotation.x=s*(.4+i*.35);g.add(f)}}
      for(const s of [-1,1]){const w=new THREE.Group();w.position.set(-.3,.6,s*.14);for(let i=0;i<4;i++){const f=mk(GEO.cone,i%2?SH.flame2:SH.flame,.06,.45-i*.07,.06,0,.2,0,false);f.rotation.x=s*(.6+i*.3);w.add(f)}g.add(w)}
      g.add(gem({e:0xff7a20},.38,.5,0,.06));break}
  }
  return g;
}
function bGlove(L,s){
  const g=new THREE.Group(),b=GM(L.set?L.b:L.ti?L.b:TIERB[0]),d=GM(L.d),t=GM(L.t),acc=L.e?GM(L.e,L.e,L.eI):t;
  const r=L.set?.13:[.115,.12,.13][L.ti];
  g.add(tk(GEO.sph,b,r,r*.9,r,0,0,0,.025));
  const cuff=tk(GEO.cyl,d,.09,.08,.09,-.07,0,0,.02);cuff.rotation.z=PI/2;g.add(cuff);
  if(!L.set){if(L.ti===2)g.add(tk(GEO.box,t,.06,.05,.13,.09,.02,0,.015));if(L.leg)g.add(gem(L,-.07,.08,0,.035));return g}
  switch(L.set){
    case 'jar':for(const z of [-.04,.04])g.add(cone(acc,.025,.1,.1,.05,z,0,-PI/2));break;
    case 'ger':g.add(cone(GM(0xdff6ff,0x7fd4ff,.4),.03,.14,-.08,.07,0,0,.3));break;
    case 'furtuna':{const band=mk(GEO.torus,acc,.095,.095,.5,-.04,0,0,false);band.rotation.y=PI/2;g.add(band);break}
    case 'umbra':for(const z of [-.04,0,.04])g.add(tk(GEO.box,GM(0x8c80a6),.22,.014,.02,.2,0,z,.008));break;
    case 'sange':for(const z of [-.045,0,.045])g.add(cone(GM(0xe8dcc8),.02,.12,.14,0,z,0,-PI/2,.01));break;
    case 'morvan':g.add(mk(GEO.cone,SH.flame,.04,.18,.04,-.06,.1,0,false),gem({e:0xff7a20},.02,.1,0,.03));break;
  }
  return g;
}
function bBoot(L){
  const g=new THREE.Group(),b=GM(L.set?L.b:L.ti?L.b:TIERB[0]),d=GM(L.d),t=GM(L.t),acc=L.e?GM(L.e,L.e,L.eI):t;
  g.add(tk(GEO.sph,b,.15,.11,.17,0,0,0,.025));
  g.add(tk(GEO.cyl,d,.11,.08,.11,-.02,.1,0,.02));
  if(!L.set){if(L.ti===2){g.add(tk(GEO.box,t,.09,.05,.14,.1,.02,0,.015))}if(L.ti>0){const r=mk(GEO.torus,t,.11,.11,.5,-.02,.14,0,false);r.rotation.x=PI/2;g.add(r)}return g}
  switch(L.set){
    case 'jar':g.add(cone(acc,.03,.12,-.12,.06,0,0,PI/2));break;
    case 'ger':g.add(cone(GM(0xdff6ff,0x7fd4ff,.4),.03,.12,-.02,.2,0,0,0));break;
    case 'furtuna':for(const s of [-1,1]){const f=tk(GEO.cone,t,.035,.2,.01,-.06,.13,s*.1,.01);f.rotation.x=s*.9;g.add(f)}break;
    case 'umbra':{const f=tk(GEO.box,GM(0x8c80a6),.03,.2,.02,-.1,.14,0,.01);f.rotation.z=.6;g.add(f);break}
    case 'sange':g.add(cone(GM(0xe8dcc8),.03,.12,.08,.12,0,0,-1));break;
    case 'morvan':g.add(mk(GEO.cone,SH.flame,.04,.16,.04,-.05,.18,0,false));break;
  }
  return g;
}
function bWeapon(L,w){
  const h=new THREE.Group();const blade=GM(L.set?(L.set==='ger'?0xcff0ff:L.set==='morvan'?0xffd36a:L.b):STEEL[L.ti],L.set==='ger'?0x3a7aa0:0),
    wood=GM(L.set==='umbra'?0x2a2430:L.set==='sange'?0x3a1a14:0x7a5530),t=GM(L.t);
  const edgeC=L.set?L.e:(L.leg?0xff8a2a:0),edge=edgeC?GM(edgeC,edgeC,L.eI):null;
  if(w==='axe'){h.add(tk(GEO.box,wood,.85,.05,.05,.36,0,0,.02));const big=L.set==='sange'?1.35:1;h.add(tk(GEO.box,blade,.18*big,.04,.36*big,.72,0,.08,.03));
    if(edge)h.add(mk(GEO.box,edge,.2*big,.045,.014,.72,0,.08+.18*big,false));if(L.ti===2||L.set)h.add(tk(GEO.box,t,.05,.06,.1,.6,0,-.04,.015))}
  else if(w==='bow'){const bw=tk(GEO.half,wood,.42,.42,.6,.12,.05,0,.02);bw.rotation.z=-PI/2;h.add(bw);h.add(mk(GEO.box,MB(edgeC||0xdddddd),.01,.84,.01,.12,.05,0,false));
    if(L.set||L.ti>0){h.add(cone(t,.03,.12,.12,.47,0,0,0,.01),cone(t,.03,.12,.12,-.37,0,PI,0,.01))}
    if(L.set==='furtuna'){for(const s of [-1,1]){const f=tk(GEO.cone,t,.04,.22,.01,.24,.05+s*.25,0,.01);f.rotation.z=-PI/2+s*.5;h.add(f)}}}
  else if(w==='staff'){
    // lantern-headed staff (original to the Lantern-bearer), never a crystal
    const s=tk(GEO.cyl,wood,.03,1.05,.03,.32,0,0,.02);s.rotation.z=PI/2;h.add(s);
    const cage=GM(L.set?L.d:0x434a55),fl=edgeC||0xffb347;
    h.add(tk(GEO.box,cage,.14,.16,.14,.92,0,0,.02),mk(GEO.cone,MB(fl),.05,.1,.05,.92,0,0,false),mk(GEO.sph,SH.lanternG,.2,.2,.2,.92,0,0,false));
    h.add(tk(GEO.cone,t,.08,.08,.08,.92,.12,0,.015));
    if(L.set==='morvan')for(let i=-1;i<=1;i++){const f=mk(GEO.cone,SH.flame,.04,.25,.04,.92,.2,i*.06,false);f.rotation.x=i*.4;h.add(f)}
  }else{
    const len=L.set==='umbra'?.8:.72;h.add(tk(GEO.box,blade,len,.035,.1,.1+len/2,0,0,.03),tk(GEO.box,t,.05,.06,.3,.1,0,0,.02),tk(GEO.box,wood,.14,.05,.05,.02,0,0,.02));
    if(edge)h.add(mk(GEO.box,edge,len-.06,.04,.014,.1+len/2,0,.052,false));
    if(L.set==='umbra')h.add(tk(GEO.box,blade,.3,.03,.06,.3,0,-.07,.015));
    if(L.set==='jar')h.add(cone(GM(L.e,L.e,L.eI),.03,.12,.1,.06,0,0,0,.01));
  }
  return h;
}
function bRing(L){const g=new THREE.Group();const r=mk(GEO.torus,GM(L.set?L.b:0xd8b860),.22,.22,2.2,0,0,0,false);g.add(r);g.add(mk(GEO.oct,GM(L.t,L.t,.7),.09,.12,.09,0,.25,0,false));return g}
function bAmulet(L){const g=new THREE.Group();const ch=mk(GEO.torus,GM(0x8a7a60),.3,.3,.6,0,.15,0,false);g.add(ch);g.add(tk(GEO.cone,GM(L.set?L.b:0xc9a860),.13,.22,.13,0,-.18,0,.02));const p=tk(GEO.cone,GM(L.set?L.b:0xc9a860),.13,.12,.13,0,-.05,0,.02);p.rotation.x=PI;g.add(p);g.add(mk(GEO.oct,GM(L.t,L.t,.8),.07,.1,.07,0,-.12,.11,false));return g}

/* upgrade glow: +7..8 sheen, +9..10 white-blue, +11..12 item colour + motes, +13..15 aura + sparkles */
function applyGlow(part,plus,col,staticMode){
  const lvl=glowLvl(plus);if(!lvl)return;
  const gc=lvl===2?0x9fd0ff:col;const toon=[];
  part.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshToonMaterial)toon.push(o)});
  for(const o of toon){o.material.userData.glowLvl=lvl;o.material.userData.glowCol=gc}
  if(lvl>=4){const am=MB(gc,{transparent:true,opacity:.16,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending});part.userData.auraMat=am;
    for(const o of toon){if(o.scale.x<.03&&o.scale.z<.03)continue;const a=new THREE.Mesh(o.geometry,am);a.scale.copy(o.scale).multiplyScalar(1.09);a.position.copy(o.position);a.rotation.copy(o.rotation);if(o.parent)o.parent.add(a)}}
  if(lvl>=3){part.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(part),c=new THREE.Vector3(),sz=new THREE.Vector3();bx.getCenter(c);bx.getSize(sz);
    const rad=Math.max(.12,Math.max(sz.x,sz.y,sz.z)*.6),n=lvl>=4?9:4,sp=new THREE.Group();sp.position.copy(c);sp.userData.sparks=true;
    const sm=MB(lvl>=4?0xffffff:gc,{transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending});
    for(let i=0;i<n;i++){const a=i/n*PI*2,yy=((i*37)%10)/10-.5;const s=mk(GEO.oct,sm,.018,.03,.018,Math.cos(a)*rad,yy*rad,Math.sin(a)*rad,false);s.userData.ph=i;sp.add(s)}
    part.add(sp)}
  if(staticMode)setGlow(toon.map(o=>o.material),.5,false);
}
const _gc=new THREE.Color();
const GLOWI=[0,.08,.16,.22,.3];
function setGlow(mats,phase,hurt){
  for(const m of mats){if(hurt){m.emissive.setHex(0x661010);continue}
    m.emissive.setHex(m.userData.em||0);const l=m.userData.glowLvl;if(!l)continue;
    const I=GLOWI[l]*(.65+.35*phase)/(m.emissiveIntensity||1);_gc.setHex(m.userData.glowCol);
    m.emissive.r=Math.min(1,m.emissive.r+_gc.r*I);m.emissive.g=Math.min(1,m.emissive.g+_gc.g*I);m.emissive.b=Math.min(1,m.emissive.b+_gc.b*I)}
}

/* a hero rig: base body + per-slot gear, rebuilt only when the slot's item signature changes */
function makeRig(){
  const g=new THREE.Group();
  const cape=MT(0x1f5a63),capeD=MT(0x163f46),leather=MT(0x5a3a24),gold=MT(0xd8a84a,{emissive:0x2a1a00}),ironD=MT(0x434a55);
  const base={feet:[tk(GEO.sph,leather,.13,.1,.15,.03,.08,.12),tk(GEO.sph,leather,.13,.1,.15,.03,.08,-.12)]};
  g.add(...base.feet);
  g.add(tk(GEO.sph,cape,.36,.34,.36,0,.38,0));
  g.add(tk(GEO.cyl,leather,.31,.06,.31,0,.34,0,.03));
  g.add(tk(GEO.box,gold,.06,.07,.08,.3,.34,0,.02));
  g.add(tk(GEO.cyl,capeD,.38,.12,.38,0,.58,0,.03));
  const trim=new THREE.Mesh(GEO.torus,gold);trim.scale.set(.38,.38,.6);trim.position.y=.53;trim.rotation.x=PI/2;g.add(trim);
  const head=new THREE.Group();head.position.set(...GA.head);g.add(head);
  base.head=new THREE.Group();head.add(base.head);
  base.head.add(tk(GEO.sph,MT(0x6f7884),.29,.28,.29),mk(GEO.box,MB(0xff5a1f),.03,.022,.24,.3,-.02,0,false));
  head.add(mk(GEO.sph,SH.lanternG,.11,.07,.2,.31,-.02,0,false));
  g.add(tk(GEO.sph,cape,.27,.22,.3,-.12,.78,0,.03));
  const lan=new THREE.Group();lan.position.set(.05,.3,.34);g.add(lan);
  const flame=mk(GEO.cone,MB(0xffc36a),.04,.09,.04,0,0,0,false),glow=mk(GEO.sph,SH.lanternG,.14,.14,.14,0,0,0,false);
  lan.add(tk(GEO.box,ironD,.1,.13,.1,0,0,0,.02),flame,glow);
  const lh=new THREE.Group();lh.position.set(...GA.lh);g.add(lh);base.lh=tk(GEO.sph,ironD,.1,.1,.1);lh.add(base.lh);
  const pivot=new THREE.Group();pivot.position.set(...GA.rh);g.add(pivot);
  base.rh=tk(GEO.sph,ironD,.1,.1,.1);pivot.add(base.rh);
  const wpn=new THREE.Group();pivot.add(wpn);
  // awakened-set phoenix wings (small, permanent while awakened)
  const awk=new THREE.Group();awk.position.set(-.3,.62,0);
  for(const s of [-1,1]){const w=new THREE.Group();for(let i=0;i<4;i++){const f=mk(GEO.cone,i%2?SH.flame2:SH.flame,.07,.5-i*.07,.07,0,.22,0,false);f.rotation.x=s*(.55+i*.28);w.add(f)}w.position.z=s*.16;w.userData.s=s;awk.add(w)}
  awk.visible=false;g.add(awk);
  const rig={g,head,pivot,lh,wpn,base,flame,glow,awk,parts:{},sig:{},mats:[],sparks:[],auras:[]};
  rig.collect=()=>{rig.mats=regMats(g);rig.sparks=[];rig.auras=[];g.traverse(o=>{if(o.userData&&o.userData.sparks)rig.sparks.push(o);if(o.userData&&o.userData.auraMat)rig.auras.push(o.userData.auraMat)})};
  rig.sync=(equip,wt)=>{
    let changed=false;
    for(const slot of ['helm','armor','gloves','boots','weapon','amulet']){
      const it=equip&&equip[slot];const key=(it?`${it.uid}|${it.plus||0}|${it.stars||0}|${it.set||''}|${it.rarity}`:'-')+(slot==='weapon'?'|'+(it&&it.wtype||wt):'');
      if(rig.sig[slot]===key)continue;rig.sig[slot]=key;changed=true;
      for(const p of rig.parts[slot]||[])disposeObj(p);rig.parts[slot]=[];
      const L=look(it),add=(p,parent)=>{if(it)applyGlow(p,it.plus,L.glow);parent.add(p);rig.parts[slot].push(p)};
      if(slot==='helm'){base.head.visible=!it;if(it)add(bHelm(L),head)}
      else if(slot==='armor'){if(it)add(bArmor(L),g)}
      else if(slot==='gloves'){base.lh.visible=base.rh.visible=!it;if(it){add(bGlove(L,-1),lh);add(bGlove(L,1),pivot)}}
      else if(slot==='boots'){base.feet.forEach(f=>f.visible=!it);if(it)for(const s of [-1,1]){const b=bBoot(L);b.position.set(.03,.08,s*.12);add(b,g)}}
      else if(slot==='weapon'){add(bWeapon(L,(it&&it.wtype)||wt||'sword'),wpn)}
      else if(slot==='amulet'){if(it){const a=mk(GEO.oct,GM(L.t,L.t,.9),.04,.06,.04,.36,.6,0,false);add(a,g)}}
    }
    if(changed)rig.collect();
  };
  rig.update=(now,hurt)=>{
    setGlow(rig.mats,.5+.5*Math.sin(now*3.2),hurt);
    for(const s of rig.sparks){s.rotation.y=now*1.3;for(const c of s.children){const k=.7+.5*Math.sin(now*6+c.userData.ph);c.scale.set(.018*k,.03*k,.018*k)}}
    for(const a of rig.auras)a.opacity=.1+.07*Math.sin(now*4);
    const fl=1+Math.sin(now*17)*.12+Math.sin(now*29)*.08;flame.scale.set(.04*fl,.09*fl,.04*fl);glow.scale.setScalar(.14*fl);
    if(awk.visible)for(const w of awk.children)w.rotation.x=w.userData.s*.18*Math.sin(now*5);
  };
  rig.collect();
  return rig;
}
function anyAwakened(){
  try{const G=window.Game;if(!G||!G.setInfo||!window.DATA)return false;const sets=Array.isArray(DATA.SETS)?DATA.SETS:Object.values(DATA.SETS||{});
    return sets.some(s=>{const i=G.setInfo(s.id);return i&&i.awakened})}catch(e){return false}
}

function setupHero(){
  pool=mk(GEO.plane,SH.pool,3.2,3.2,1,0,.03,0,false);pool.rotation.x=-Math.PI/2;scene.add(pool);
  mainRig=makeRig();const g=mainRig.g;hero=g;heroPivot=mainRig.pivot;lanFlame=mainRig.flame;lanGlow=mainRig.glow;scene.add(g);
  // flame wings (hidden until Renaștere / level-up)
  wings=new THREE.Group();wings.position.set(-.15,.6,0);
  for(const s of [-1,1]){const w=new THREE.Group();for(let i=0;i<5;i++){const f=mk(GEO.cone,i%2?SH.flame2:SH.flame,.09,.7-i*.08,.09,0,.32-i*.03,0,false);f.rotation.x=s*(.5+i*.22);w.add(f)}w.position.z=s*.25;w.userData.s=s;wings.add(w)}
  wings.visible=false;g.add(wings);
  shadowDisc=mk(GEO.plane,SH.shadow,.9,.9,1,0,.02,0,false);shadowDisc.rotation.x=-Math.PI/2;scene.add(shadowDisc);
  const sw=new THREE.Mesh(new THREE.CircleGeometry(1,28,-.9,1.8),MB(0xf2ead8,{transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));
  sw.geometry.userData.own=true;sw.visible=false;scene.add(sw);hero.userData.swing=sw;hero.userData.arc=1.8;
  const wh=mk(GEO.torus,MB(0xe8e0cc,{transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}),1,1,3,0,0,0,false);wh.rotation.x=-Math.PI/2;wh.visible=false;scene.add(wh);hero.userData.whirl=wh;
}

/* ---------- 3D item icons (one shared offscreen renderer, cached by visual key) ---------- */
const IC={r:null,scene:null,cam:null,cache:new Map()};
function iconKey(it){return [it.slot,it.wtype||'',it.set||'',tierIdx(it.T),it.rarity||'',glowLvl(it.plus),it.stars||0].join('|')}
function iconModel(it){
  const L=look(it),g=new THREE.Group();
  switch(it.slot){
    case 'helm':g.add(bHelm(L));break;
    case 'armor':g.add(bArmor(L));break;
    case 'gloves':{const a=bGlove(L,-1),b=bGlove(L,1);a.position.z=-.17;b.position.z=.17;a.rotation.z=.5;b.rotation.z=.5;g.add(a,b);break}
    case 'boots':{const a=bBoot(L),b=bBoot(L);a.position.z=-.14;b.position.z=.14;b.position.x=.05;g.add(a,b);break}
    case 'weapon':g.add(bWeapon(L,it.wtype||'sword'));break;
    case 'ring':g.add(bRing(L));break;
    case 'amulet':g.add(bAmulet(L));break;
    default:g.add(mk(GEO.oct,GM(L.t),.2,.3,.2));
  }
  applyGlow(g,it.plus,L.glow,true);
  return g;
}
const ICQ={win:0,spent:0,queue:new Map(),timer:0};
function icPump(){ICQ.timer=0;const t0=performance.now();
  for(const [k,it] of ICQ.queue){ICQ.queue.delete(k);renderIcon(it,k);if(performance.now()-t0>40)break}
  if(ICQ.queue.size)ICQ.timer=setTimeout(icPump,16);
  if(typeof R.onIcons==='function'){try{R.onIcons()}catch(e){}}}
R.itemIcon=function(it){
  if(!it||!window.THREE||!GEO)return null;
  const k=iconKey(it);if(IC.cache.has(k))return IC.cache.get(k);
  const now=performance.now();if(now-ICQ.win>250){ICQ.win=now;ICQ.spent=0}
  if(ICQ.spent>90){ICQ.queue.set(k,it);if(!ICQ.timer)ICQ.timer=setTimeout(icPump,30);return null}
  const t0=performance.now(),u=renderIcon(it,k);ICQ.spent+=performance.now()-t0;return u;
};
function renderIcon(it,k){
  if(IC.cache.has(k))return IC.cache.get(k);
  try{
    if(!IC.r){const c=document.createElement('canvas');c.width=c.height=128;
      IC.r=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});IC.r.setPixelRatio(1);IC.r.setSize(128,128,false);IC.r.setClearColor(0x000000,0);
      IC.scene=new THREE.Scene();IC.scene.add(new THREE.HemisphereLight(0xdfe6f0,0x3a3028,.95));const d=new THREE.DirectionalLight(0xffffff,.85);d.position.set(3,5,4);IC.scene.add(d);
      const p=new THREE.PointLight(0xffb070,.7,8);p.position.set(1.5,.5,1.5);IC.scene.add(p);IC.cam=new THREE.PerspectiveCamera(26,1,.05,60)}
    const g=iconModel(it),w=it.slot==='weapon';
    let dir;
    if(w&&it.wtype!=='bow'){g.rotation.y=PI/4;dir=new THREE.Vector3(0,1,.08);IC.cam.up.set(0,0,-1)}
    else if(w){g.rotation.z=-PI/5;dir=new THREE.Vector3(.15,.25,1);IC.cam.up.set(0,1,0)}
    else if(it.slot==='ring'||it.slot==='amulet'){dir=new THREE.Vector3(.25,.35,1);IC.cam.up.set(0,1,0)}
    else{dir=new THREE.Vector3(1,.6,.7);IC.cam.up.set(0,1,0)}
    IC.scene.add(g);g.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(g),c=new THREE.Vector3();box.getCenter(c);g.position.sub(c);
    const rad=box.getBoundingSphere(new THREE.Sphere()).radius||.5,dist=rad/Math.sin(IC.cam.fov/2*PI/180)*1.02;
    IC.cam.position.copy(dir.normalize().multiplyScalar(dist));IC.cam.lookAt(0,0,0);IC.cam.near=dist*.1;IC.cam.far=dist*4;IC.cam.updateProjectionMatrix();
    IC.r.render(IC.scene,IC.cam);const url=IC.r.domElement.toDataURL('image/png');
    IC.scene.remove(g);disposeObj(g);IC.cache.set(k,url);return url;
  }catch(e){console.warn('itemIcon',e);IC.cache.set(k,null);return null}
}

/* ---------- live hero preview (Erou tab) ---------- */
const PV={r:null,canvas:null,scene:null,cam:null,rig:null,raf:0,on:false,rot:.5,drag:null,last:0,auto:true};
function pvBind(c){
  c.style.touchAction='none';
  c.addEventListener('pointerdown',e=>{PV.drag={x:e.clientX,r:PV.rot};PV.auto=false;try{c.setPointerCapture(e.pointerId)}catch(_){}});
  c.addEventListener('pointermove',e=>{if(PV.drag)PV.rot=PV.drag.r+(e.clientX-PV.drag.x)*.012});
  const up=()=>{PV.drag=null;setTimeout(()=>{if(!PV.drag)PV.auto=true},2500)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
}
function pvLoop(ts){
  if(!PV.on)return;PV.raf=requestAnimationFrame(pvLoop);
  const c=PV.canvas;if(!c||!c.isConnected){PV.on=false;return}
  const dt=Math.min(.05,(ts-(PV.last||ts))/1000);PV.last=ts;
  const w=c.clientWidth||260,h=c.clientHeight||260,dpr=Math.min(2,window.devicePixelRatio||1);
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){PV.r.setPixelRatio(dpr);PV.r.setSize(w,h,false);PV.cam.aspect=w/h;PV.cam.updateProjectionMatrix()}
  const G=window.Game,S=(G&&G.S)||{};
  PV.rig.sync((G&&G.G&&G.G.equip)||{},S.wtype||'sword');
  PV.rig.awk.visible=anyAwakened();
  if(PV.auto)PV.rot+=dt*.45;PV.rig.g.rotation.y=PV.rot;
  const now=ts/1000;PV.rig.pivot.rotation.y=-.9;PV.rig.pivot.rotation.x=-.5;PV.rig.g.position.y=Math.sin(now*2)*.015;
  PV.rig.update(now,false);
  PV.r.render(PV.scene,PV.cam);
}
R.mountPreview=function(canvas){
  if(!canvas||!window.THREE||!GEO)return;
  try{
    if(PV.canvas!==canvas){if(PV.r){PV.r.dispose();PV.r.forceContextLoss&&PV.r.forceContextLoss()}
      PV.r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});PV.r.setClearColor(0x000000,0);PV.canvas=canvas;pvBind(canvas)}
    if(!PV.scene){const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xa8b4c8,0x2a2018,.7));const d=new THREE.DirectionalLight(0xfff2e0,.8);d.position.set(3,5,3);s.add(d);
      const l=new THREE.PointLight(0xffb070,.9,5,2);l.position.set(.6,.6,.8);s.add(l);
      const p=mk(GEO.plane,SH.pool,2.4,2.4,1,0,0,0,false);p.rotation.x=-PI/2;s.add(p);
      PV.rig=makeRig();s.add(PV.rig.g);PV.cam=new THREE.PerspectiveCamera(30,1,.1,40);PV.cam.position.set(4.3,1.9,0);PV.cam.lookAt(0,.66,0);PV.scene=s}
    if(!PV.on){PV.on=true;PV.last=0;PV.raf=requestAnimationFrame(pvLoop)}
  }catch(e){console.warn('preview',e)}
};
R.unmountPreview=function(){PV.on=false;cancelAnimationFrame(PV.raf)};


/* ---------- enemies ---------- */
function eye(c){return MB(c)}
function buildEnemy(e){
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);const pt={};
  switch(e.type){
    case 'skeleton':{const bone=MT(0xd6cdb6),dk=MT(0x5a5248);
      b.add(tk(GEO.box,dk,.07,.32,.07,0,.16,.09,.03),tk(GEO.box,dk,.07,.32,.07,0,.16,-.09,.03),tk(GEO.cyl,bone,.16,.36,.12,0,.5,0),tk(GEO.sph,bone,.17,.17,.16,0,.86,0),
        mk(GEO.sph,eye(0xff5a3a),.035,.035,.035,.15,.88,.06,false),mk(GEO.sph,eye(0xff5a3a),.035,.035,.035,.15,.88,-.06,false),tk(GEO.box,MT(0x9a958c),.5,.035,.07,.3,.5,.22,.02));break}
    case 'bat':{const m=MT(0x4a3358),wm=MT(0x35243f);b.add(tk(GEO.sph,m,.16,.15,.16));
      b.add(tk(GEO.cone,m,.04,.1,.04,0,.16,.07,.02),tk(GEO.cone,m,.04,.1,.04,0,.16,-.07,.02));
      pt.pl=new THREE.Group();pt.pr=new THREE.Group();pt.pl.add(tk(GEO.box,wm,.22,.02,.34,0,0,.19,.03));pt.pr.add(tk(GEO.box,wm,.22,.02,.34,0,0,-.19,.03));b.add(pt.pl,pt.pr);
      b.add(mk(GEO.sph,eye(0xff4a3a),.03,.03,.03,.14,.04,.05,false),mk(GEO.sph,eye(0xff4a3a),.03,.03,.03,.14,.04,-.05,false));b.position.y=.75;break}
    case 'archer':{b.add(tk(GEO.cone,MT(0x3f5a3c),.27,.72,.27,0,.36,0),tk(GEO.sph,MT(0xcfc6b0),.15,.15,.14,0,.82,0),tk(GEO.cone,MT(0x2c4029),.2,.32,.2,0,1,0,.03),
        mk(GEO.sph,eye(0xff6a3a),.03,.03,.03,.13,.84,.05,false),mk(GEO.sph,eye(0xff6a3a),.03,.03,.03,.13,.84,-.05,false));
      const bw=tk(GEO.half,MT(0x8a6a3a),.32,.32,.5,.3,.55,.12,.02);bw.rotation.z=-Math.PI/2;b.add(bw);break}
    case 'brute':{const m=MT(0x7a5240),hn=MT(0xe0d6c0);b.add(tk(GEO.sph,m,.42,.42,.44,0,.52,0),tk(GEO.sph,MT(0x8f6650),.2,.19,.2,.28,.84,0),
        tk(GEO.sph,m,.16,.16,.16,.12,.5,.44),tk(GEO.sph,m,.16,.16,.16,.12,.5,-.44),mk(GEO.sph,eye(0xffcf4a),.035,.035,.035,.46,.88,.07,false),mk(GEO.sph,eye(0xffcf4a),.035,.035,.035,.46,.88,-.07,false));
      const h1=tk(GEO.cone,hn,.05,.24,.05,.3,1.04,.12,.02),h2=tk(GEO.cone,hn,.05,.24,.05,.3,1.04,-.12,.02);h1.rotation.x=.45;h2.rotation.x=-.45;b.add(h1,h2);break}
    case 'caster':{b.add(tk(GEO.cone,MT(0x6a2230),.3,.95,.3,0,.47,0),tk(GEO.sph,MT(0xe2c9a6),.14,.15,.14,0,.96,0),tk(GEO.sph,MT(0xd9cbb0),.17,.13,.17,-.03,1.03,0,.03),tk(GEO.cyl,MT(0xa8262e),.172,.035,.172,-.01,.99,0,.015),
        mk(GEO.sph,eye(0x2a1610),.025,.025,.025,.13,.97,.05,false),mk(GEO.sph,eye(0x2a1610),.025,.025,.025,.13,.97,-.05,false));
      pt.orb=new THREE.Group();pt.orb.add(tk(GEO.cyl,MT(0x8a6a3a),.02,.6,.02,0,0,0,.015),tk(GEO.cone,MT(0x8a6a3a),.04,.12,.04,0,.34,0,.015),tk(GEO.sph,MT(0xeee6d6),.09,.11,.09,0,.08,0,.02));pt.orb.position.set(.3,.65,.3);b.add(pt.orb);break}
    default:{b.add(tk(GEO.sph,MT(0x777777),.3,.3,.3,0,.4,0))}
  }
  if(e.elite){const r=mk(GEO.oct,MB(0xe6eef6),.07,.12,.07,0,1.55,0,false);r.name='eliteMark';g.add(r);b.scale.setScalar(1.22)}
  const sd=mk(GEO.plane,SH.shadow,(e.r/T)*2.4,(e.r/T)*2.4,1,0,.02,0,false);sd.rotation.x=-Math.PI/2;g.add(sd);
  scene.add(g);return {m:g,body:b,pt,mats:regMats(g),baseScale:e.elite?1.22:1};
}
function buildBoss(e){
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);const pt={};
  if(e.kind==='bone'){const bone=MT(0xd9d2bf),dk=MT(0x5a5248),rib=MT(0x9a8f7a);
    b.add(tk(GEO.box,dk,.2,.6,.2,0,.3,.3),tk(GEO.box,dk,.2,.6,.2,0,.3,-.3),tk(GEO.cyl,bone,.5,.85,.4,0,1,0,.06),tk(GEO.sph,bone,.42,.4,.4,.1,1.7,0,.06));
    for(let i=0;i<4;i++){const t=new THREE.Mesh(GEO.torus,rib);t.scale.set(.5,.5,1.5);t.position.y=.75+i*.17;t.rotation.x=Math.PI/2;b.add(t)}
    for(const s of [-1,1]){const a=tk(GEO.box,bone,.2,.95,.2,.25,1.05,s*.68,.05);a.rotation.x=s*.35;b.add(a);b.add(tk(GEO.cone,dk,.1,.25,.1,.3,.5,s*.85,.03))}
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;b.add(tk(GEO.cone,rib,.08,.38,.08,.1+Math.cos(a)*.3,2.12,Math.sin(a)*.3,.03))}
    pt.eyes=[MB(0xff8a4a),MB(0xff8a4a)];b.add(mk(GEO.sph,pt.eyes[0],.08,.08,.08,.48,1.75,.15,false),mk(GEO.sph,pt.eyes[1],.08,.08,.08,.48,1.75,-.15,false));
  }else if(e.kind==='witch'){
    b.add(tk(GEO.cone,MT(0x4a3570),.62,1.8,.62,0,.9,0,.06),tk(GEO.sph,MT(0xcfc3b0),.22,.24,.22,0,1.9,0),tk(GEO.cyl,MT(0x2a1d40),.55,.04,.55,0,2.1,0,.04),tk(GEO.cone,MT(0x2a1d40),.32,.8,.32,-.05,2.5,0,.05));
    pt.eyes=[MB(0x9a4aff),MB(0x9a4aff)];b.add(mk(GEO.sph,pt.eyes[0],.04,.04,.04,.21,1.92,.08,false),mk(GEO.sph,pt.eyes[1],.04,.04,.04,.21,1.92,-.08,false));
    pt.orbs=new THREE.Group();for(let i=0;i<3;i++){const a=i/3*Math.PI*2;pt.orbs.add(mk(GEO.sph,MB(0xd2bfff),.12,.12,.12,Math.cos(a)*1.05,0,Math.sin(a)*1.05,false),mk(GEO.sph,SH.orbG,.25,.25,.25,Math.cos(a)*1.05,0,Math.sin(a)*1.05,false))}pt.orbs.position.y=1.2;g.add(pt.orbs);
  }else{
    const ice=MT(0x7fbde8,{emissive:0x0e3050});
    b.add(tk(GEO.ico,ice,.95,1.05,.95,0,1.15,0,.06),mk(GEO.ico,MB(0xd6f2ff,{transparent:true,opacity:.6}),.5,.5,.5,.2,1.2,0,false),tk(GEO.box,ice,.35,.7,.35,0,.35,.35,.04),tk(GEO.box,ice,.35,.7,.35,0,.35,-.35,.04));
    for(const s of [-1,1]){const c=tk(GEO.cone,ice,.25,1,.25,-.1,1.9,s*.8,.04);c.rotation.x=s*.5;b.add(c)}
    pt.eyes=[MB(0x1d4f7a),MB(0x1d4f7a)];b.add(mk(GEO.sph,pt.eyes[0],.08,.08,.08,.88,1.4,.25,false),mk(GEO.sph,pt.eyes[1],.08,.08,.08,.88,1.4,-.25,false));
    pt.tele=mk(GEO.box,MB(0x9fdcff,{transparent:true,opacity:.3,depthWrite:false}),1,.02,1,0,.03,0,false);pt.tele.visible=false;scene.add(pt.tele);
  }
  const sd=mk(GEO.plane,SH.shadow,(e.r/T)*2.6,(e.r/T)*2.6,1,0,.02,0,false);sd.rotation.x=-Math.PI/2;g.add(sd);
  scene.add(g);return {m:g,body:b,pt,mats:regMats(g),baseScale:1};
}

/* ---------- projectiles / drops / hazards / fx ---------- */
function buildProj(p){
  const g=new THREE.Group();
  switch(p.k){
    case 'arrow':case 'arrowE':{g.add(mk(GEO.box,SH.arrow,.5,.03,.03,-.1,0,0,false));const t=mk(GEO.cone,p.k==='arrow'?SH.tip:SH.tipE,.05,.12,.05,.18,0,0,false);t.rotation.z=-Math.PI/2;g.add(t);break}
    case 'bolt':g.add(mk(GEO.sph,SH.bolt,.1,.1,.1,0,0,0,false),mk(GEO.sph,SH.boltG,.24,.24,.24,0,0,0,false));break;
    case 'fire':g.add(mk(GEO.sph,SH.fire,.16,.16,.16,0,0,0,false),mk(GEO.sph,SH.fireG,.34,.3,.3,-.05,0,0,false));break;
    case 'orb':case 'orbW':g.add(mk(GEO.sph,SH.orb,.12,.12,.12,0,0,0,false),mk(GEO.sph,SH.orbG,.26,.26,.26,0,0,0,false));break;
    case 'shard':{const c=mk(GEO.cone,SH.shard,.08,.36,.08,0,0,0,false);c.rotation.z=-Math.PI/2;g.add(c);break}
    default:g.add(mk(GEO.sph,SH.orb,.1,.1,.1,0,0,0,false));
  }
  scene.add(g);return {m:g};
}
function itemColor(it){
  if(!it)return '#ccc';
  if(it.set&&window.DATA&&DATA.SETS){const s=(Array.isArray(DATA.SETS)?DATA.SETS:Object.values(DATA.SETS)).find(s=>s.id===it.set);if(s&&s.color)return s.color}
  if(window.DATA&&DATA.RAR&&DATA.RAR[it.rarity]&&DATA.RAR[it.rarity].c)return DATA.RAR[it.rarity].c;
  return RCOL[it.rarity]||'#ccc';
}
function matColor(k){return (window.DATA&&DATA.MATS&&DATA.MATS[k]&&DATA.MATS[k].c)||({stone:'#9aa4b0',praf:'#d9c2ff',cristal:'#7fd6e6',esenta:'#c45cff',protect:'#e8d9a8',luck:'#7be08f'}[k])||'#ddd'}
function buildDrop(d){
  const g=new THREE.Group();const o={m:g};
  if(d.kind==='gold'){for(let i=0;i<3;i++)g.add(mk(GEO.cyl,SH.gold,.08,.025,.08,rnd(-.08,.08),.02+i*.028,rnd(-.08,.08)))}
  else if(d.kind==='potion'){g.add(mk(GEO.sph,SH.pot,.11,.11,.11,0,.13,0),mk(GEO.cyl,SH.glass,.04,.1,.04,0,.27,0))}
  else if(d.kind==='mat'){const c=matColor(d.mat);o.spin=mk(GEO.oct,MS(c,{emissive:c,emissiveIntensity:.5,roughness:.3}),.08,.12,.08,0,.25,0);g.add(o.spin)}
  else{const c=itemColor(d.item);o.spin=mk(GEO.oct,MS(c,{emissive:c,emissiveIntensity:.4,metalness:.3,roughness:.4}),.12,.17,.12,0,.32,0);g.add(o.spin);
    const r=d.item&&d.item.rarity;if(r==='legendary'||r==='set'||r==='rare'||(d.item&&d.item.set))g.add(mk(GEO.cyl,MB(c,{transparent:true,opacity:r==='rare'?.12:.28,depthWrite:false,blending:THREE.AdditiveBlending}),.07,3,.07,0,1.5,0,false))}
  scene.add(g);return o;
}
function buildHazard(h){
  const g=new THREE.Group(),col=new THREE.Color(h.c||'#ff5a3a');
  const ring=mk(GEO.ring,MB(col,{transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}),1,1,1,0,0,0,false);ring.rotation.x=-Math.PI/2;
  const fill=mk(GEO.disc,MB(col,{transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}),1,1,1,0,.005,0,false);fill.rotation.x=-Math.PI/2;
  g.add(ring,fill);scene.add(g);return {m:g,fill};
}
function buildFx(f){
  const add={transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending};
  if(f.type==='bolt'&&f.pts&&f.pts.length>1){
    const g=new THREE.Group(),mat=MB(0xe8deff,add),mat2=MB(0x8a6aff,{...add,opacity:.5});
    let prev=V3(f.pts[0].x/T,.6,f.pts[0].y/T);
    for(let i=1;i<f.pts.length;i++){const a=f.pts[i-1],b=f.pts[i];for(let s=1;s<=4;s++){const t=s/4;const nx=V3((a.x+(b.x-a.x)*t)/T+(s<4?rnd(-.25,.25):0),.6+(s<4?rnd(-.2,.3):0),(a.y+(b.y-a.y)*t)/T+(s<4?rnd(-.25,.25):0));
      const len=prev.distanceTo(nx),mid=prev.clone().add(nx).multiplyScalar(.5);for(const [m,w] of [[mat,.05],[mat2,.16]]){const seg=new THREE.Mesh(GEO.box,m);seg.scale.set(w,w,len);seg.position.copy(mid);seg.lookAt(nx);g.add(seg)}prev=nx}}
    scene.add(g);return {m:g,mats:[mat,mat2]};
  }
  if(f.type==='spawn'){
    const g=new THREE.Group();const disc=mk(GEO.plane,SH.spawn,1,1,1,0,.04,0,false);disc.rotation.x=-Math.PI/2;g.add(disc);
    const pill=mk(GEO.cyl,MB(0xb070ff,{...add,opacity:.35}),.35,2,.35,0,1,0,false);g.add(pill);g.position.set(f.x/T,0,f.y/T);scene.add(g);return {m:g,disc,pill};
  }
  if(f.type==='levelup'){startPhoenix(.5);
    const g=new THREE.Group();const ring=mk(GEO.plane,new THREE.MeshBasicMaterial({map:SH.pool.map,...add,color:0xff6a2b}),1,1,1,0,.05,0,false);ring.rotation.x=-Math.PI/2;
    const pill=mk(GEO.cyl,MB(0xffc860,{...add,opacity:.4}),.6,3,.6,0,1.5,0,false);g.add(ring,pill);g.position.set(f.x/T,0,f.y/T);scene.add(g);return {m:g,ring,pill};
  }
  const m=mk(GEO.ring,MB(new THREE.Color(f.c||'#ffffff'),add),1,1,1,f.x/T,.08,f.y/T,false);m.rotation.x=-Math.PI/2;scene.add(m);return {m};
}

/* ---------- phoenix fx ---------- */
function startPhoenix(scale){
  if(rebornFx)disposeObj(rebornFx.m);
  const g=new THREE.Group();const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide};
  const core=mk(GEO.cyl,MB(0xffd27a,{...add,opacity:.6}),.35*scale,4*scale,.35*scale,0,2*scale,0,false);
  const outer=mk(GEO.cone,MB(0xff5a10,{...add,opacity:.45}),.9*scale,4.5*scale,.9*scale,0,2.25*scale,0,false);
  const ring=mk(GEO.plane,new THREE.MeshBasicMaterial({map:SH.pool.map,...add,color:0xff5a1a,opacity:.9}),1,1,1,0,.05,0,false);ring.rotation.x=-Math.PI/2;
  g.add(core,outer,ring);scene.add(g);
  const ash=[];for(let i=0;i<Math.round(40*scale);i++)ash.push({a:Math.random()*7,r:rnd(.2,1.2)*scale,y:rnd(0,.5),vy:rnd(1,3)*scale,c:Math.random()<.5?0xffb040:0x8a8078});
  rebornFx={m:g,core,outer,ring,t:0,dur:scale>.8?2.4:1.3,scale,ash};
}
R.playReborn=function(){startPhoenix(1)};
R.playLevelUp=function(){startPhoenix(.5)};

/* ---------- particles ---------- */
const MAXP=900;let pGeo,pPos,pCol,points,tc;
function setupParticles(){
  pGeo=new THREE.BufferGeometry();pPos=new Float32Array(MAXP*3);pCol=new Float32Array(MAXP*3);
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
  points=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.13,vertexColors:true,transparent:true,depthWrite:false}));points.frustumCulled=false;scene.add(points);
  tc=new THREE.Color();
}

/* ---------- reconcile helper ---------- */
function reconcile(kind,arr,build,update,onRemove){
  const map=meshes[kind];const seen=new Set();
  if(arr)for(const o of arr){if(o==null||o.id==null)continue;seen.add(o.id);let m=map.get(o.id);if(!m){m=build(o);map.set(o.id,m)}update(o,m)}
  for(const [id,m] of map){if(!seen.has(id)){map.delete(id);if(onRemove)onRemove(m);else disposeObj(m.m)}}
}

/* ---------- frame ---------- */
let wlT=0;
R.frame=function(dt,Game){
  if(!renderer)return;
  const now=performance.now()/1000;dt=dt||Math.min(.05,now-lastNow);lastNow=now;
  const P=Game&&Game.P;
  if(!world||!P){renderer.render(scene,camera);drawOverlay(Game);return}
  const px=P.x/T,pz=P.y/T;
  // camera
  const small=VW<640;
  if(titleMode){titleT+=dt;const a=titleT*.15,rad=7.5;camera.position.set(px+Math.cos(a)*rad,5.2,pz+Math.sin(a)*rad);camera.lookAt(px,.6,pz)}
  else{const CH=(small?15.5:12.5)*camZoom,CD=CH*.6;let sx=0,sz=0;const sh=Game.shake||0;if(sh>0&&!R.reduceMotion){sx=rnd(-.15,.15)*sh*2;sz=rnd(-.15,.15)*sh*2}
    camera.position.set(px+sx,CH,pz+CD+sz);camera.lookAt(px+sx,0,pz+sz)}
  sun.position.set(px-6,14,pz+5);sun.target.position.set(px,0,pz);
  heroLight.position.set(px,2.3,pz);heroLight.intensity=1.35+Math.sin(now*13)*.07+Math.sin(now*7.3)*.06;
  pool.position.set(px,.03,pz);pool.material.opacity=1;pool.scale.setScalar(3.2+Math.sin(now*9)*.06);
  // nearest light-sources
  wlT-=dt;if(wlT<=0){wlT=.4;const near=torches.map(t=>[t,(t.x-px)**2+(t.z-pz)**2]).sort((a,b)=>a[1]-b[1]).slice(0,4);
    poolLights.forEach((l,i)=>{const n=near[i];if(n&&n[1]<300){l.position.set(n[0].x,n[0].y||.9,n[0].z+(n[0].y?0:.3));l.color.setHex(n[0].c||theme.torch);l.userData.on=1}else l.userData.on=0})}
  poolLights.forEach((l,i)=>l.intensity=l.userData.on?.9+Math.sin(now*11+i*2)*.12:0);
  // boss arena
  const boss=(Game.enemies||[]).find(e=>e.boss&&!e.dead);
  bossMix+=((boss?1:0)-bossMix)*Math.min(1,dt*2);
  if(scene.fog){const fc=new THREE.Color(theme.fog).lerp(new THREE.Color(0x3a0a0e),.2*bossMix);scene.fog.color.copy(fc);scene.background.copy(new THREE.Color(theme.bg).lerp(new THREE.Color(0x1a0406),.3*bossMix))}
  hemi.intensity=theme.hemi*(1-.3*bossMix);
  if(boss){bossLight.position.set(boss.x/T,3,boss.y/T);bossLight.intensity=3*bossMix}else bossLight.intensity=0;
  // hero
  const S=Game.S||{};const wt=S.wtype||'sword';mainRig.sync((Game.G&&Game.G.equip)||{},wt);awkT-=dt;if(awkT<=0){awkT=1;mainRig.awk.visible=anyAwakened()}
  hero.position.set(px,Math.abs(Math.sin(P.walk||0))*.04,pz);shadowDisc.position.set(px,.02,pz);
  hero.rotation.y=-(P.face||0)+((P.whirlT||0)>0?P.whirlT*30:0);
  hero.visible=!(P.dead)&&!((P.inv||0)>0&&(P.inv||0)<1.6&&((now*18)|0)%3===0);
  const hurt=(P.hurtT||0)>0;mainRig.update(now,hurt);
  const melee=wt==='sword'||wt==='axe';const sw=hero.userData.swing;
  if(P.swing){const s=P.swing,k=Math.min(1,s.t/s.dur),a=s.a-s.arc/2+s.arc*k;heroPivot.rotation.y=-(a-P.face);
    if(Math.abs(hero.userData.arc-s.arc)>.01){hero.userData.arc=s.arc;sw.geometry.dispose();sw.geometry=new THREE.CircleGeometry(1,28,-s.arc/2,s.arc);sw.geometry.userData.own=true}
    sw.visible=true;sw.position.set(px,.45,pz);sw.rotation.set(-Math.PI/2,0,0);sw.rotation.order='YXZ';sw.rotation.y=-s.a;sw.scale.setScalar((s.range||46)/T);sw.material.opacity=.28*(1-k)}
  else{heroPivot.rotation.y=melee?-.9:0;sw.visible=false}
  heroPivot.rotation.x=melee&&!P.swing?-.5:0;
  const wh=hero.userData.whirl;wh.visible=(P.whirlT||0)>0;if(wh.visible){const r=((S.pw&&S.pw.whirlRadius)?78*(1+S.pw.whirlRadius/100):78)/T*(1-P.whirlT/.35*.4);wh.position.set(px,.5,pz);wh.scale.set(r,r,3);wh.material.opacity=P.whirlT/.35*.6}
  if(rebornFx){const f=rebornFx;f.t+=dt;const k=f.t/f.dur;f.m.position.set(px,0,pz);
    const rise=Math.min(1,k*4),fade=k<.6?1:1-(k-.6)/.4;
    f.core.scale.y=4*f.scale*rise;f.core.position.y=2*f.scale*rise;f.core.material.opacity=.6*fade;
    f.outer.scale.y=4.5*f.scale*rise;f.outer.position.y=2.25*f.scale*rise;f.outer.material.opacity=.45*fade;f.outer.rotation.y=now*2;
    const rr=.5+k*3*f.scale;f.ring.scale.set(rr,rr,1);f.ring.material.opacity=.9*(1-k);
    wings.visible=k<.85;if(wings.visible){const op=Math.sin(Math.min(1,k/.85)*Math.PI);wings.scale.setScalar((.6+op*.7)*Math.max(.6,f.scale));wings.children.forEach(w=>w.rotation.x=w.userData.s*(.3+Math.sin(now*14)*.15));}
    for(const a of f.ash){a.y+=a.vy*dt;a.a+=dt*.8}
    if(k>=1){disposeObj(f.m);rebornFx=null;wings.visible=false}}
  // enemies
  reconcile('enemy',Game.enemies,e=>e.boss?buildBoss(e):buildEnemy(e),(e,o)=>{
    const m=o.m;let y=0,sc=1;
    if(e.spawnT>0){const k=Math.min(1,e.spawnT/.6);y=-k*1.2;sc=1-k*.5}
    m.position.set(e.x/T,y,e.y/T);m.visible=!e.dead;
    if(!(e.frozen>0))m.rotation.y=-Math.atan2(P.y-e.y,P.x-e.x);
    const ws=e.wind>0?1+(.35-Math.min(.35,e.wind))*.5:1;o.body.scale.setScalar(o.baseScale*ws*sc);
    const em=e.flash>0?0xffffff:e.frozen>0?0x4a8ab0:e.vuln>0?0x10304a:null;
    for(const mt of o.mats)mt.emissive.setHex(em===null?mt.userData.em:em);
    const pt=o.pt;
    if(e.type==='bat'&&pt.pl){const f=Math.sin((e.ph||now)*18)*.7;pt.pl.rotation.x=f;pt.pr.rotation.x=-f;o.body.position.y=.75+Math.sin((e.ph||now)*6)*.08}
    if(pt.orb)pt.orb.rotation.y=now*6;
    if(pt.orbs)pt.orbs.rotation.y=now*1.8;
    if(e.boss){if(pt.eyes)pt.eyes.forEach(x=>x.color.setHex(e.ph2?0xff2a1a:(e.kind==='ice'?0x1d4f7a:e.kind==='witch'?0x9a4aff:0xff8a4a)));
      if(pt.tele){const c=e.charge;pt.tele.visible=!!(c&&c.wind>0);if(pt.tele.visible){const a=Math.atan2(c.dy,c.dx);pt.tele.position.set(e.x/T+c.dx*5.3,.03,e.y/T+c.dy*5.3);pt.tele.rotation.y=-a;pt.tele.scale.set(10.6,1,e.r*1.6/T);pt.tele.material.opacity=.2+.25*(1-c.wind/.75)}}}
  },o=>{if(o.pt&&o.pt.tele)disposeObj(o.pt.tele);dying.push({m:o.m,t:0})});
  for(const d of dying){d.t+=dt;const k=d.t/.5;d.m.scale.setScalar(Math.max(.01,1-k*.6));d.m.position.y=-k*.5;d.m.rotation.z=k*1.2}
  dying=dying.filter(d=>{if(d.t>=.5){disposeObj(d.m);return false}return true});
  reconcile('proj',Game.projs,buildProj,(p,o)=>{o.m.position.set(p.x/T,.6,p.y/T);o.m.rotation.y=-p.a});
  reconcile('drop',Game.drops,buildDrop,(d,o)=>{o.m.position.set(d.x/T,0,d.y/T);if(o.spin){o.spin.rotation.y=now*2;o.spin.position.y=(d.kind==='mat'?.25:.32)+Math.sin(d.b||now*3)*.05}});
  reconcile('haz',Game.hazards,buildHazard,(h,o)=>{o.m.position.set(h.x/T,.03,h.y/T);o.m.scale.setScalar(h.r/T);const k=Math.min(1,h.t/h.delay);o.fill.scale.setScalar(Math.max(.001,k));o.fill.material.opacity=.15+.3*k});
  reconcile('fx',Game.fx,buildFx,(f,o)=>{const k=Math.min(1,f.t/f.dur);
    if(f.type==='bolt'&&o.mats){o.mats[0].opacity=1-k;o.mats[1].opacity=.5*(1-k)}
    else if(f.type==='spawn'){o.disc.rotation.z=now*3;const s=(1.4+k*.6)*((f.r1||40)/40);o.disc.scale.set(s,s,1);o.disc.material.opacity=1;o.m.position.set(f.x/T,0,f.y/T);o.pill.material.opacity=.35*(1-k);o.pill.scale.set(.35*(1-k*.6),2,.35*(1-k*.6))}
    else if(f.type==='levelup'){const r=.5+k*2.5;o.ring.scale.set(r,r,1);o.ring.material.opacity=1-k;o.pill.material.opacity=.4*(1-k);o.m.position.set(P.x/T,0,P.y/T)}
    else{const r=((f.r0||10)+((f.r1||60)-(f.r0||10))*k)/T;o.m.scale.set(r,r,1);o.m.material.opacity=1-k}});
  // spawn discs fade (material shared) — keep opacity on shared but reset each frame above
  // particles
  const parts=Game.parts||[];const n=Math.min(MAXP,parts.length);
  for(let i=0;i<n;i++){const p=parts[i];if(p.z===undefined){p.z=.5;p.vz=rnd(.5,3)}p.z+=p.vz*dt;p.vz-=7*dt;if(p.z<.03){p.z=.03;p.vz*=-.3}
    pPos[i*3]=p.x/T;pPos[i*3+1]=p.z;pPos[i*3+2]=p.y/T;tc.set(p.c||'#fff').multiplyScalar(1-(p.t/(p.life||1))*.7);pCol[i*3]=tc.r;pCol[i*3+1]=tc.g;pCol[i*3+2]=tc.b}
  let n2=n;if(rebornFx){for(const a of rebornFx.ash){if(n2>=MAXP)break;pPos[n2*3]=px+Math.cos(a.a)*a.r;pPos[n2*3+1]=a.y%(4*rebornFx.scale);pPos[n2*3+2]=pz+Math.sin(a.a)*a.r;tc.setHex(a.c);pCol[n2*3]=tc.r;pCol[n2*3+1]=tc.g;pCol[n2*3+2]=tc.b;n2++}}
  pGeo.setDrawRange(0,n2);pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;
  renderer.render(scene,camera);
  drawOverlay(Game);
};

/* ---------- overlay ---------- */
const pv=new THREE.Vector3();
function toScreen(x,h,y){pv.set(x/T,h,y/T).project(camera);return {x:(pv.x+1)/2*VW,y:(1-pv.y)/2*VH,ok:pv.z<1&&pv.z>-1}}
R.worldToScreen=toScreen;
const ENT_H={skeleton:1.25,bat:1.15,archer:1.3,brute:1.4,caster:1.3};
const BOSS_H={bone:2.5,witch:3,ice:2.4};
function drawOverlay(Game){
  if(!octx)return;
  octx.setTransform(DPR,0,0,DPR,0,0);octx.clearRect(0,0,VW,VH);
  const P=Game&&Game.P;if(!world||!P)return;
  const g=octx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');octx.fillStyle=g;octx.fillRect(0,0,VW,VH);
  if(titleMode)return;
  if((P.hurtT||0)>0){octx.fillStyle=`rgba(160,20,20,${P.hurtT*.6})`;octx.fillRect(0,0,VW,VH)}
  octx.textAlign='center';
  const F=(w,s)=>`${w} ${s}px "Alegreya Sans","Segoe UI",sans-serif`;
  octx.font=F(700,12);
  for(const d of Game.drops||[]){if(d.kind!=='item'||!d.item||(d.item.rarity==='common'&&!d.item.set))continue;if(Math.hypot(d.x-P.x,d.y-P.y)>330)continue;const s=toScreen(d.x,.7,d.y);if(!s.ok)continue;
    const name=d.item.name||'';const w=octx.measureText(name).width+10;octx.fillStyle='rgba(7,8,10,.78)';octx.fillRect(s.x-w/2,s.y-16,w,16);octx.fillStyle=itemColor(d.item);octx.fillText(name,s.x,s.y-4)}
  for(const e of Game.enemies||[]){if(e.dead)continue;if(Math.abs(e.x-P.x)>700||Math.abs(e.y-P.y)>600)continue;
    const h=e.boss?(BOSS_H[e.kind]||2.5):(ENT_H[e.type]||1.2)*(e.elite?1.2:1);const s=toScreen(e.x,h,e.y);if(!s.ok)continue;
    if(e.boss){continue}
    if(e.hp<e.maxHp){const w=36;octx.fillStyle='rgba(0,0,0,.75)';octx.fillRect(s.x-w/2-1,s.y-7,w+2,7);octx.fillStyle=e.elite?'#f2a83a':'#cf3640';octx.fillRect(s.x-w/2,s.y-6,w*Math.max(0,e.hp/e.maxHp),5)}
    if(e.elite&&e.n){octx.font=F(700,12);octx.fillStyle='#000';octx.fillText(e.n,s.x+1,s.y-10);octx.fillStyle='#f2d04b';octx.fillText(e.n,s.x,s.y-11)}}
  for(const t of Game.texts||[]){const k=(t.a||0)/(t.life||1);const s=toScreen(t.x,1.3+k*1.1,t.y);if(!s.ok)continue;octx.globalAlpha=Math.max(0,1-k*k);octx.font=F(800,t.big?20:15);octx.fillStyle='#000';octx.fillText(t.t,s.x+1,s.y+1);octx.fillStyle=t.c||'#fff';octx.fillText(t.t,s.x,s.y)}octx.globalAlpha=1;
  const j=R.joy;if(j){octx.strokeStyle='rgba(233,226,210,.35)';octx.lineWidth=2;octx.beginPath();octx.arc(j.ox,j.oy,50,0,7);octx.stroke();const l=Math.min(50,Math.hypot(j.dx,j.dy)),a=Math.atan2(j.dy,j.dx);octx.fillStyle='rgba(233,226,210,.35)';octx.beginPath();octx.arc(j.ox+Math.cos(a)*l,j.oy+Math.sin(a)*l,20,0,7);octx.fill()}
}

/* ---------- picking ---------- */
const rc=new THREE.Raycaster(),ndc=new THREE.Vector2(),aimPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-.5),hitV=new THREE.Vector3();
R.screenToWorld=function(sx,sy){if(!camera)return {x:0,y:0};ndc.set(sx/VW*2-1,-(sy/VH*2-1));rc.setFromCamera(ndc,camera);if(!rc.ray.intersectPlane(aimPlane,hitV))return {x:0,y:0};return {x:hitV.x*T,y:hitV.z*T}};
R.reduceMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

window.Render=R;
})();

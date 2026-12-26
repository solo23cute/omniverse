'use strict';
/* Armyverse: No Limits — real 3D third-person core (Three.js/WebGL).
   Original code/art. Detailed procedural people (faces, hair, clothes,
   skin tones, walk animation), Sims-style creator, every district/era
   from js/districts.js as a 3D themed place, enterable buildings,
   drivable/wreckable cars + hover cars, wanted/police, punch, robbery,
   businesses/properties, garage customization, races, realistic jobs
   with duties/pay/promotion, gangs, heists, swimming/flying, superhero
   abilities, hero path vs take-over-the-world path.
   Humanized pass: procedural facade/asphalt/sidewalk/grass/fabric textures,
   gradient sky + sun glow + clouds + distant skyline, curbs/crosswalks/
   traffic lights/signs/benches/hydrants/stalls/billboards, varied trees,
   storefronts/balconies/AC/rooftops, smaller-head human proportions,
   patterned clothes, freckles/lashes/lips, natural idle/walk. Realism pass: ~7.5-head
   human proportions, tapered skull/jaw, almond eyes, human nose/lips, lathed torso,
   realistic dog/cat/dino animals, alien/supernatural anatomy, sedan cars, leaf-cluster
   trees, deeper level lighting. Sims-look pass: smooth stylized-realistic
   people, chunky Sims-like pets. Reference pass (Solo's Sims 4 images):
   tall slender ~7.5 heads, long legs/arms, small head, canvas painted face
   (detailed eyes/lashes/brows/nose/lips/blush/freckles/beards), strand-
   textured hair with shine, fitted patterned clothes with folds, jewelry,
   piercings and glasses; original implementation, no EA assets/characters. Realistic-human pass:
   sculpted head mesh (forehead/brow/cheekbones/jaw/chin/eye sockets), 3D eyeballs/iris/lids/
   brows/lashes, modeled nose bridge/tip/nostrils, lips, ears, pore skin texture, segmented
   fingers with nails, trapezius/collarbones, garment seams/creases, shaped shoes. PC (Electron)
   + Android (Capacitor) packaging in desktop/ and android/. Original art,
   inspired-by open-world feel only. Real-model pass: player/NPCs/creator are REAL rigged 3D human models
   (MakeHuman CC0 via Ara 3D Gen, embedded GLB, walk/run/idle clips,
   skin/hair/outfit tint variation) — see ASSETS-LICENSE.md. Procedural
   people remain only as an error fallback. Honest scope: real human
   models, still not AAA/GTA6 photorealism. Classic 2D game untouched.
   Feet/collision/workout/animals pass: chunky visible sneakers on the
   real models, full-body creator framing, ground-height + AABB building
   collision, car push-out, foot-grounding clamp in walk/run, gym workout
   system (push-ups/sit-ups/weights) with saved fitness + abs definition,
   and REAL rigged animal models (Quaternius CC0 + CC-BY cat/bear/hawk,
   embedded GLB) as bonded pet + ambient wildlife — 22 species, pet
   selection/collection, performance-capped. See ASSETS-LICENSE.md. */
(function(){
var $=function(id){return document.getElementById(id)};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var lerp=function(a,b,t){return a+(b-a)*t};
var rand=function(a,b){return a+Math.random()*(b-a)};
var pick=function(a){return a[Math.floor(Math.random()*a.length)]};
function rng(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ---------- MOBILE PREVIEW pass (UNMERGED, awaiting Solo's verdict) ----------
   Mobile-first when ?mobile=1 or a coarse-pointer small screen: closer phone
   camera, fewer NPCs/cars/trees, shorter fog/draw distance, capped pixel
   ratio + shadow size. PHOTO pass: real ambientCG CC0 photo/PBR textures
   (asphalt/concrete/brick/grass) replace the canvas-painted ones, car paint
   gets clearcoat, sun runs a slow day cycle with warm morning/evening light. */
var QP=new URLSearchParams(location.search);
var MOBILE=QP.get('mobile')==='1'||((window.matchMedia&&matchMedia('(pointer:coarse)').matches)&&Math.min(screen.width||9999,screen.height||9999)<900);
/* Quality (Solo, Dec 25): Auto picks HD on capable devices so a good phone
   gets the crisp look by default; Mobile keeps phones smooth.
   ?quality=auto|hd|mobile, cycled by the Q button in the HUD. */
var QPARAM=QP.get('quality')||'auto';
var HDQ=QPARAM==='hd'||(QPARAM==='auto'&&!MOBILE)||(QPARAM==='auto'&&MOBILE&&(devicePixelRatio||1)>=2.5);
var PHOTO=!!window.PHOTO_TEX;
function photoTexSet(key,rx,ry,srgb){
 var P=window.PHOTO_TEX[key];if(!P)return null;
 function load(u){var im=new Image();var t=new THREE.Texture(im);im.onload=function(){t.needsUpdate=true};
  im.src=u;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
 var m=load(P.color);if(srgb!==false&&THREE.sRGBEncoding)m.encoding=THREE.sRGBEncoding;
 return {map:m,rough:load(P.rough),normal:load(P.normal)}}
var TEXSET={};
if(PHOTO){TEXSET.asphalt=photoTexSet('asphalt',2,30);TEXSET.concrete=photoTexSet('concrete',8,8);
 TEXSET.brick=photoTexSet('brick',1,1);TEXSET.grass=photoTexSet('grass',46,46)}
function photoMat(set,rx,ry,tint,rough){
 if(!set)return null;
 function clone(t){var c=t.clone();c.repeat.set(rx,ry);c.needsUpdate=true;return c}
 var m=new THREE.MeshStandardMaterial({map:clone(set.map),roughnessMap:clone(set.rough),
  normalMap:clone(set.normal),normalScale:new THREE.Vector2(0.65,0.65),roughness:rough||1});
 if(tint)m.color.set(tint);return m}

/* ---------- creator data (Sims-style, original) ---------- */
var SKINS=['#ffe0c7','#f7cfa5','#eab086','#d99a68','#c07a4a','#9c5a33','#74401f','#4e2a14','#b8e6c8','#8ad7ff','#c9a7ff','#ff9ecb'];
var HAIR_COLS=['#17110d','#2b1a10','#4a2c17','#7a4a22','#b07a3f','#e8c87a','#f2ead8','#9a9a9a','#e23b3b','#ff7a1a','#ffd23f','#2affc8','#3fa9ff','#7a3aff','#ff4fd8'];
var EYE_COLS=['#3a2413','#5a3a1e','#2e6b34','#2a5f9e','#6e7f8a','#8a5a2a','#b07aff','#ff4f6e','#2affc8'];
var CLOTH=['#e23b3b','#222831','#f5f5f5','#2a5f9e','#37b06b','#ffd23f','#ff7ab8','#7a3aff','#ff7a1a','#19b8c9','#8a6544','#4e2a5e'];
var GENDERS=['Woman','Man','Nonbinary'];
var BODIES=['Slim','Average','Curvy','Muscular','Big'];
var BEINGS=['Human','Alien','Werewolf','Vampire','Hybrid','Witch','Fairy','Ghost','Dragonkin','Angel','Mermaid','Robot'];
var HAIRS=['Long','Ponytail','Dreadlocks','Curly','Afro','Bun','Short','Spikes','Mohawk','Bald'];
var OUTFITS=['Hoodie & pants','Tee & jeans','Dress','Suit','Sporty','Work uniform','Hero suit','Era clothes'];
var ACCS=['None','Glasses','Sunglasses','Cap','Hat','Chain','Earrings','Backpack'];
var look={name:'Solo',gender:'Woman',skin:SKINS[4],body:'Curvy',being:'Human',hair:'Dreadlocks',hairCol:'#17110d',eyes:'#3a2413',outfit:'Hoodie & pants',top:'#e23b3b',bottom:'#222831',shoes:'#e23b3b',acc:'Glasses',fitness:35,pet:'shiba'};
try{var saved=JSON.parse(localStorage.getItem('armyverse3d-look')||'null');if(saved)look=Object.assign(look,saved)}catch(e){}

/* ---------- realistic jobs: duties, pay, promotion ---------- */
var JOBS=[
 {id:'taxi',title:'Taxi Driver',ranks:['Trainee Driver','Driver','Senior Driver','Fleet Lead'],pay:[45,70,110,170],duties:['Pick up your passenger safely','Drive smoothly to the drop-off','Help with bags and check the fare']},
 {id:'ambulance',title:'Paramedic',ranks:['EMT Trainee','EMT','Paramedic','Senior Paramedic'],pay:[60,95,150,230],duties:['Reach the patient fast','Stabilize them and load the stretcher','Drive carefully to the clinic']},
 {id:'fire',title:'Firefighter',ranks:['Recruit','Firefighter','Senior Firefighter','Crew Captain'],pay:[60,100,155,240],duties:['Reach the fire scene','Spray water on the flames','Check everyone is safe']},
 {id:'police',title:'Police Officer',ranks:['Cadet','Officer','Sergeant','Lieutenant'],pay:[55,90,145,225],duties:['Respond to the call','Calm the scene down','File the report at the station']},
 {id:'delivery',title:'Delivery Driver',ranks:['Courier','Driver','Route Lead','Logistics Manager'],pay:[40,65,105,165],duties:['Collect the package','Deliver it on time','Get the signature']},
 {id:'mechanic',title:'Mechanic',ranks:['Apprentice','Mechanic','Master Mechanic','Shop Owner'],pay:[45,80,130,210],duties:['Inspect the broken car','Fit the new part','Road-test and hand back keys']},
 {id:'diner',title:'Diner Cook',ranks:['Dishwasher','Line Cook','Head Cook','Diner Manager'],pay:[35,60,100,160],duties:['Take the order ticket','Cook it fresh','Serve it hot with a smile']},
 {id:'clinic',title:'Clinic Nurse',ranks:['Care Assistant','Nurse','Senior Nurse','Charge Nurse'],pay:[55,95,150,230],duties:['Check in the patient','Take vitals and give care','Write up the chart']},
 {id:'office',title:'Office Worker',ranks:['Intern','Associate','Team Lead','Director'],pay:[50,90,150,260],duties:['Collect the documents','Deliver the presentation','Close the deal']},
 {id:'warehouse',title:'Warehouse Worker',ranks:['Loader','Forklift Driver','Shift Lead','Depot Manager'],pay:[40,70,115,180],duties:['Find the right crates','Load them safely','Sign the shipment out']},
 {id:'lifeguard',title:'Lifeguard',ranks:['Trainee','Lifeguard','Senior Lifeguard','Beach Captain'],pay:[40,70,110,170],duties:['Watch the water','Reach the swimmer','Bring them safely to shore']},
 {id:'farmer',title:'Farmer',ranks:['Farmhand','Farmer','Head Farmer','Estate Owner'],pay:[35,65,110,190],duties:['Collect the harvest','Deliver to market','Restock the farm store']}
];
var jobState={}; try{jobState=JSON.parse(localStorage.getItem('armyverse3d-jobs')||'{}')}catch(e){}

/* ---------- district themes ---------- */
function themeFor(d){
 var era=d.era||(d.planet?'alien':'present');
 var T={
  present:{sky:0x5f9fd6,fog:0xa8cdea,ground:0x2f6b2e,road:0x262c34,walk:0x7c848d,build:[0xe8dcc8,0xd9b48f,0xb8c9d9,0xe6b8a2,0xcfe0c8],roof:0x8a4a3a,tree:0x2e7d32,accent:0xffd23f,night:0},
  alien:{sky:0x1a0b33,fog:0x3a1666,ground:0x3d2a6e,road:0x241448,walk:0x5a3a9e,build:[0x7a3aff,0xff4fd8,0x2affc8,0x5a2aff,0xb07aff],roof:0x2affc8,tree:0x2affc8,accent:0x5ff2ff,night:1,glow:1},
  past:{sky:0xa8c8e0,fog:0xc8d8e0,ground:0x7a9e5a,road:0x8a7350,walk:0xc9b48a,build:[0xe0cfa8,0xc9a87a,0xb88a68,0xe8dcc0],roof:0x6e3a2a,tree:0x3e6e2e,accent:0xb8860b,classic:1},
  fifties:{sky:0x9fd4f0,fog:0xc0e4f4,ground:0x6eb86a,road:0x3a4048,walk:0xd8d8d8,build:[0xffc8d8,0xa8e0d8,0xfff0b8,0xffb8a2],roof:0xc95a6e,tree:0x2e8d4a,accent:0xff4f8a,classic:1},
  eighties:{sky:0x2a1a5e,fog:0x4a2a7e,ground:0x2e3a5e,road:0x1c2030,walk:0x4a4a7e,build:[0x3a3a6e,0x5e2a6e,0x2a4a6e,0x6e2a4a],roof:0xff4fd8,tree:0x1e6e5e,accent:0xff4fd8,night:1,glow:1,classic:1},
  future:{sky:0x0b1e3e,fog:0x14305e,ground:0x1e3a5e,road:0x101c30,walk:0x2a4a7e,build:[0x2a6eff,0x7a3aff,0x19d8e9,0x3a5aff],roof:0x5ff2ff,tree:0x19e9b8,accent:0x5ff2ff,night:1,glow:1,hover:1},
  continuum:{sky:0x3a1666,fog:0x7a3a9e,ground:0x5e3a8e,road:0x8a5aff,walk:0xb07aff,build:[0xff8ad7,0x5ff2ff,0xb07aff,0xffd23f],roof:0xffffff,tree:0xff8ad7,accent:0xffd23f,night:1,glow:1,ancient:1},
  dinosaur:{sky:0xa8e0c8,fog:0xc8ecd8,ground:0x3e7d3a,road:0x8a6e44,walk:0xa88a5a,build:[0x9a8a72,0x8a7a5e,0xa89a7e],roof:0x5e7d3a,tree:0x1e6e2e,accent:0xff8a3a,ancient:1,dino:1},
  stone:{sky:0xb8d4e8,fog:0xd0e0e8,ground:0x8a9e5a,road:0x9a8560,walk:0xb8a888,build:[0xa89a82,0x968a72,0xb8aa92],roof:0x7a6544,tree:0x3e6e2e,accent:0xff7a1a,ancient:1},
  bronze:{sky:0xe8d0a8,fog:0xe8dcbc,ground:0xb89a68,road:0xa8885e,walk:0xc9b088,build:[0xd9bc8f,0xc9a87a,0xe0cfa8],roof:0x9a6e3a,tree:0x6e8d3a,accent:0xb8860b,ancient:1},
  sun_kingdom:{sky:0xffe0a8,fog:0xffecc8,ground:0xe8c87a,road:0xd9b468,walk:0xeed9a0,build:[0xf0d9a0,0xe8c87a,0xfff0c8],roof:0xd9a83a,tree:0x2e8d5a,accent:0xffd23f,ancient:1,pyramid:1},
  iron:{sky:0xa8b8c0,fog:0xc0ccd0,ground:0x6e7d5a,road:0x7a6e5a,walk:0x9a9284,build:[0x9a8a76,0x8a7a68,0xa89a86],roof:0x4e3a2a,tree:0x2e5e2e,accent:0xff7a1a,ancient:1},
  myth:{sky:0xb8e0f0,fog:0xd8f0f8,ground:0x7ab86a,road:0xe8e0cc,walk:0xf2ecd8,build:[0xf7f2e2,0xeee4cc,0xffffff],roof:0x3a7ab8,tree:0x2e8d4a,accent:0xffd23f,ancient:1,columns:1},
  marble_coast:{sky:0x8fd0f0,fog:0xc8ecf8,ground:0x8ab86a,road:0xe8e0cc,walk:0xf2ecd8,build:[0xffffff,0xf2ecd8,0xe8f0f8],roof:0x2a6eb8,tree:0x4a7d3a,accent:0x2a9ed8,ancient:1,columns:1},
  eagle_empire:{sky:0xa8cdea,fog:0xd0e4f0,ground:0x8aa86a,road:0xb8a888,walk:0xd8cbb0,build:[0xe8d8bc,0xd9c4a0,0xc9b088],roof:0xa83a2a,tree:0x3e6e2e,accent:0xc93a2a,ancient:1,columns:1},
  gods_war:{sky:0x5e6e8e,fog:0x8a9ab8,ground:0x6e7a8a,road:0x9aa8bc,walk:0xc0ccdc,build:[0xd8e0ec,0xb8c4d8,0xe8ecf4],roof:0xffd23f,tree:0x4a6e5a,accent:0xffd23f,ancient:1,columns:1},
  goddess_war:{sky:0x2a144e,fog:0x4e2a7e,ground:0x4e3a7e,road:0x6e4a9e,walk:0x8a6eb8,build:[0xb07aff,0xff8ad7,0x8a5aff],roof:0xffd9f2,tree:0x7a3aff,accent:0xff8ad7,night:1,glow:1,ancient:1,columns:1},
  medieval:{sky:0xa8c8e8,fog:0xc8dcec,ground:0x5e9e4a,road:0x9a8560,walk:0xb8a888,build:[0xd8c8a8,0xc9b48f,0xb8a888],roof:0x6e3a2a,tree:0x2e6e2e,accent:0xc93a2a,ancient:1,castle:1},
  renaissance:{sky:0xb8dcf0,fog:0xd8ecf4,ground:0x7ab86a,road:0xb8a888,walk:0xd8cbb0,build:[0xf0dcc0,0xe8c8a8,0xd9b48f],roof:0xa85a3a,tree:0x2e7d3a,accent:0xd94f7a,ancient:1},
  wild_west:{sky:0xf0c890,fog:0xf4dcb0,ground:0xd9a868,road:0xb88858,walk:0xc9a068,build:[0xc98a58,0xb87a4a,0xd9a068],roof:0x7a4a2a,tree:0x6e8d3a,accent:0x8a3a2a,ancient:1},
  victorian:{sky:0x6e7a8a,fog:0x9aa4ae,ground:0x4e5e4a,road:0x3e4248,walk:0x7a7e84,build:[0x8a5a4a,0x7a4a3e,0x9a6e58],roof:0x2e2a30,tree:0x2e4e2e,accent:0xffc85e,ancient:1},
  future2050:{sky:0x9fdcf0,fog:0xc8ecf4,ground:0x5eb87a,road:0x3a4a5a,walk:0xc8d8dc,build:[0xe8f4f0,0xc8e8dc,0xa8d8f0],roof:0x37b06b,tree:0x1e9e5a,accent:0x2affc8,hover:1},
  future2200:{sky:0x7ab8f0,fog:0xb8dcf8,ground:0x8ac8e8,road:0x5a7a9e,walk:0xd8ecf8,build:[0xe8f4ff,0xc8dcff,0xa8c8ff],roof:0x5ff2ff,tree:0x37d8b8,accent:0xffd23f,hover:1},
  future2500:{sky:0x1a2a6e,fog:0x2e3a8e,ground:0x3a4a9e,road:0x24306e,walk:0x5a6eb8,build:[0x8a9eff,0xb07aff,0x5ff2ff],roof:0xff8ad7,tree:0x2affc8,accent:0xff8ad7,night:1,glow:1,hover:1}
 };
 var t=T[era]||T.present;
 if(d.id==='neon'){t=Object.assign({},T.eighties)}
 if(d.id==='frost'){t=Object.assign({},t,{ground:0xeaf4fa,walk:0xffffff,tree:0x2e5e6e})}
 if(d.id==='dust'||d.id==='ceniza'){t=Object.assign({},t,{ground:0xe0bc82,road:0xa8885e})}
 if(d.id==='playa_sol'||d.id==='los_cayos'){t=Object.assign({},t,{ground:0xf0dcA8})}
 // Solo's district identity system (Dec 25): every core district carries a
 // look - palette, architecture, signage, lighting accent - applied here so
 // districts contrast hard instead of blurring into one city.
 if(d.look){var L=d.look;t=Object.assign({},t,{
   arch:L.arch||null,coast:!!L.coast,
   signBg:L.signBg||null,signFg:L.signFg||null,lightCol:L.light||null,
   gridlock:!!L.gridlock});
  if(L.build)t.build=L.build;
  if(L.roof!==undefined)t.roof=L.roof;
  if(L.accent!==undefined)t.accent=L.accent;
  if(L.accent2!==undefined)t.accent2=L.accent2;
  if(L.ground!==undefined)t.ground=L.ground}
 return t;
}

/* ---------- three setup ---------- */
var renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,HDQ?2:1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if(THREE.ACESFilmicToneMapping!==undefined)renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=0.92;
/* keep legacy encoding: sRGB output washed colours out in screenshots */
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(MOBILE?64:58,1,0.1,MOBILE?280:600);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
var hemi=new THREE.HemisphereLight(0xcfe6ff,0x46543a,0.72);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xffe3b3,1.35);sun.position.set(70,95,35);sun.castShadow=true;
sun.shadow.mapSize.set(HDQ?2048:1024,HDQ?2048:1024);var SHB=HDQ?115:62;sun.shadow.camera.left=-SHB;sun.shadow.camera.right=SHB;sun.shadow.camera.top=SHB;sun.shadow.camera.bottom=-SHB;sun.shadow.bias=-0.0006;scene.add(sun);scene.add(sun.target);

var matCache={};
function mat(color,opts){var k=color+JSON.stringify(opts||{});if(!matCache[k]){var c=new THREE.Color(color);if(c.convertSRGBToLinear)c.convertSRGBToLinear();matCache[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.82,metalness:0.04},opts||{}))}return matCache[k]}
function box(w,h,d,color,x,y,z,parent,opts){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,opts));m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m}
function cyl(rt,rb,h,color,x,y,z,parent,seg,opts){var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||14),mat(color,opts));m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m}
function sph(r,color,x,y,z,parent,sx,sy,sz,opts){var m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat(color,opts));m.position.set(x||0,y||0,z||0);m.scale.set(sx||1,sy||1,sz||1);m.castShadow=true;(parent||scene).add(m);return m}
function cone(r,h,color,x,y,z,parent,seg){var m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg||16),mat(color));m.position.set(x||0,y||0,z||0);m.castShadow=true;(parent||scene).add(m);return m}
function textSprite(text,color,scale){
 var cv=document.createElement('canvas');cv.width=512;cv.height=96;var g=cv.getContext('2d');
 g.font='bold 44px system-ui';g.textAlign='center';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=8;g.fillStyle=color||'#fff';g.fillText(text,256,60);
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
 sp.scale.set(3.4*(scale||1),0.64*(scale||1),1);return sp;
}
function signTexture(name,bg,fg){
 var cv=document.createElement('canvas');cv.width=512;cv.height=112;var g=cv.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,512,112);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(6,6,500,100);
 g.font='bold 40px system-ui';g.textAlign='center';g.fillStyle=fg;
 var t=name;while(g.measureText(t).width>480&&t.length>4){t=t.slice(0,-2)}
 g.fillText(t,256,70);return new THREE.CanvasTexture(cv);
}
function windowTexture(base,glow){
 var cv=document.createElement('canvas');cv.width=256;cv.height=256;var g=cv.getContext('2d');
 g.fillStyle=base;g.fillRect(0,0,256,256);
 for(var y=14;y<240;y+=34)for(var x=14;x<240;x+=34){
   var lit=Math.random()<0.45;
   g.fillStyle=lit?(glow?'#bffcff':'#ffe9a8'):'#22304a';g.fillRect(x,y,22,24);
   g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,22,5);
 }
 var tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;return tx;
}

/* ---------- procedural textures (original, canvas-painted) ---------- */
function canvasTex(w,h,draw,rx,ry){
 var cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);
 var tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
 tx.repeat.set(rx||1,ry||1);tx.anisotropy=4;tx.encoding=THREE.sRGBEncoding;
return tx;
}
function noiseOver(g,w,h,n,cols,aMax,rMax){for(var i=0;i<n;i++){g.globalAlpha=Math.random()*aMax;
 g.fillStyle=cols[i%cols.length];var r=1+Math.random()*(rMax||3);
 g.fillRect(Math.random()*w,Math.random()*h,r,r)}g.globalAlpha=1}
function groundTexture(theme,era){
 var base='#'+new THREE.Color(theme.ground).getHexString();
 var sandy=['wild_west','sun_kingdom','bronze','dinosaur'].indexOf(era)>=0;
 return canvasTex(256,256,function(g,w,h){g.fillStyle=base;g.fillRect(0,0,w,h);
  noiseOver(g,w,h,2600,sandy?['#c9a868','#e8d0a0','#a8885e']:['#2a5e2a','#3e7d3a','#4e8a44','#356e36','#5e7d46'],0.42,3);
  g.strokeStyle='rgba(0,0,0,.12)';for(var i=0;i<26;i++){g.beginPath();var x=Math.random()*w,y=Math.random()*h;
   g.moveTo(x,y);g.lineTo(x+rand(-14,14),y+rand(-8,8));g.stroke()}
 },46,46);
}
function asphaltTexture(theme,era){
 var base='#'+new THREE.Color(theme.road).getHexString();
 return canvasTex(256,256,function(g,w,h){g.fillStyle=base;g.fillRect(0,0,w,h);
  noiseOver(g,w,h,3200,['#22262e','#4a505c','#5e6672','#171a20'],0.55,2.4);
  g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=1.2;
  for(var i=0;i<7;i++){g.beginPath();var x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);
   for(var j=0;j<5;j++){x+=rand(-26,26);y+=rand(-16,16);g.lineTo(x,y)}g.stroke()}
  g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,124,w,8);
 },2,30);
}
function sidewalkTexture(theme){
 var base='#'+new THREE.Color(theme.walk).getHexString();
 return canvasTex(256,256,function(g,w,h){g.fillStyle=base;g.fillRect(0,0,w,h);
  noiseOver(g,w,h,1500,['#9aa0a8','#d8dce2','#7e858e'],0.4,2.4);
  g.strokeStyle='rgba(40,44,52,.55)';g.lineWidth=3;
  for(var i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();
   g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}
 },8,8);
}
function fabricTexture(color,pattern){
 return canvasTex(128,128,function(g,w,h){g.fillStyle=color;g.fillRect(0,0,w,h);
  noiseOver(g,w,h,700,['rgba(255,255,255,.5)','rgba(0,0,0,.5)'],0.10,1.6);
  // woven thread texture: fine warp/weft lines
  g.globalAlpha=0.10;g.strokeStyle='#000';g.lineWidth=1;
  for(var wy=0;wy<h;wy+=3){g.beginPath();g.moveTo(0,wy);g.lineTo(w,wy);g.stroke()}
  g.globalAlpha=0.07;g.strokeStyle='#fff';
  for(var wx=0;wx<w;wx+=3){g.beginPath();g.moveTo(wx,0);g.lineTo(wx,h);g.stroke()}
  g.globalAlpha=1;
  if(pattern==='stripes'){g.fillStyle='rgba(255,255,255,.75)';
   for(var y=10;y<h;y+=26)g.fillRect(0,y,w,7)}
  if(pattern==='plaid'){g.fillStyle='rgba(255,255,255,.35)';
   for(var i=8;i<w;i+=30){g.fillRect(i,0,6,h);g.fillRect(0,i,w,6)}
   g.fillStyle='rgba(0,0,0,.25)';for(var j=22;j<w;j+=30){g.fillRect(j,0,3,h);g.fillRect(0,j,w,3)}}
  if(pattern==='denim'){g.strokeStyle='rgba(255,200,120,.8)';g.lineWidth=2;g.setLineDash([5,4]);
   g.beginPath();g.moveTo(18,0);g.lineTo(18,h);g.moveTo(w-18,0);g.lineTo(w-18,h);g.stroke();g.setLineDash([])}
  if(pattern==='dots'){g.fillStyle='rgba(255,255,255,.8)';
   for(var y2=14;y2<h;y2+=28)for(var x2=14;x2<w;x2+=28){g.beginPath();g.arc(x2,y2,4,0,7);g.fill()}}
  if(pattern==='knit'){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;
   for(var y3=4;y3<h;y3+=8){g.beginPath();g.moveTo(0,y3);g.lineTo(w,y3);g.stroke()}}
  // soft vertical garment folds (light crest, dark trough) over every fabric
  for(var fx=0;fx<w;fx+=16){var fg=g.createLinearGradient(fx,0,fx+16,0);
   fg.addColorStop(0,'rgba(0,0,0,.16)');fg.addColorStop(0.45,'rgba(255,255,255,.10)');
   fg.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=fg;g.fillRect(fx,0,16,h)}
 },2,2);
}
function facadeTexture(base,glow,era){
 return canvasTex(256,384,function(g,w,h){
  g.fillStyle=base;g.fillRect(0,0,w,h);
  // brick / stone courses
  g.strokeStyle='rgba(60,40,30,.20)';g.lineWidth=1;
  for(var y=0;y<h;y+=13){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
   for(var x=((y/13)%2)*22;x<w;x+=44){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+13);g.stroke()}}
  noiseOver(g,w,h,900,['rgba(255,255,255,.6)','rgba(0,0,0,.6)'],0.10,3);
  // grime at base + sun fade at top
  var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.16)');
  gr.addColorStop(0.8,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(30,24,18,.38)');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  // windows with frames, sills, curtains, AC shadows
  for(var fy=22;fy<h-46;fy+=58)for(var fx=18;fx<w-30;fx+=58){
   g.fillStyle='rgba(255,255,255,.85)';g.fillRect(fx-3,fy-3,40,50);
   var lit=Math.random()<0.42;
   var wg=g.createLinearGradient(fx,fy,fx+34,fy+44);
   if(lit){wg.addColorStop(0,glow?'#d8feff':'#ffeec0');wg.addColorStop(1,glow?'#5fd8e9':'#e8b86a')}
   else{wg.addColorStop(0,'#9fc6de');wg.addColorStop(0.5,'#3a5878');wg.addColorStop(1,'#1e3048')}
   g.fillStyle=wg;g.fillRect(fx,fy,34,44);
   g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(fx+4,fy+40);g.lineTo(fx+20,fy+4);
   g.lineTo(fx+27,fy+4);g.lineTo(fx+11,fy+40);g.fill();
   if(Math.random()<0.5){g.fillStyle='rgba(240,230,220,.85)';g.fillRect(fx,fy,9,44);g.fillRect(fx+25,fy,9,44)}
   g.strokeStyle='rgba(30,30,36,.7)';g.lineWidth=2;g.strokeRect(fx,fy,34,44);
   g.beginPath();g.moveTo(fx+17,fy);g.lineTo(fx+17,fy+44);g.stroke();
   g.fillStyle='rgba(0,0,0,.28)';g.fillRect(fx-4,fy+47,42,5); // sill shadow
   if(Math.random()<0.28){g.fillStyle='#c8ccd2';g.fillRect(fx+6,fy+48,22,13);
    g.fillStyle='#8a9098';for(var s2=0;s2<3;s2++)g.fillRect(fx+8,fy+51+s2*3.4,18,1.6)}
  }
 },1,1);
}
function awningTexture(color){
 return canvasTex(128,64,function(g,w,h){for(var x=0;x<w;x+=32){
  g.fillStyle=color;g.fillRect(x,0,16,h);g.fillStyle='#fff7ec';g.fillRect(x+16,0,16,h)}
  noiseOver(g,w,h,200,['rgba(0,0,0,.5)'],0.08,2)},3,1);
}
function billboardTexture(text,bg,fg){
 return canvasTex(512,192,function(g,w,h){var gr=g.createLinearGradient(0,0,w,h);
  gr.addColorStop(0,bg);gr.addColorStop(1,fg);g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(430,30,95,0,7);g.fill();
  g.beginPath();g.arc(60,175,70,0,7);g.fill();
  g.font='900 58px system-ui';g.textAlign='center';g.fillStyle='#ffffff';
  g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=8;g.fillText(text,w/2,92);
  g.font='700 30px system-ui';g.fillText('San Aurelio · Bear Den',w/2,142)},1,1);
}
var trafficLights=[];
function makeTree(r,theme,era){
 var g=new THREE.Group();var palm=['present','fifties'].indexOf(era)>=0&&r()<0.35;
 var pine=era==='victorian'||r()<0.22;
 var bark=new THREE.MeshStandardMaterial({color:0x5e4230,roughness:1});
 function branch(x,y,z,len,rad,tilt,ang){
  var b=cyl(rad*0.55,rad,len,0x5e4230,x,y,z,g,8);b.material=bark;
  b.rotation.z=Math.sin(ang)*tilt;b.rotation.x=Math.cos(ang)*tilt;return b;
 }
 // root flare + tapered, slightly leaning trunk in segments
 for(var rt=0;rt<5;rt++){var ra=rt/5*Math.PI*2;
  var root=branch(Math.sin(ra)*0.28,0.16,Math.cos(ra)*0.28,0.65,0.09,0.85,ra)}
 var trunkH=palm?4.8:2.6,lean=rand(-0.05,0.05);
 for(var seg=0;seg<3;seg++){
  var tseg=cyl(0.30-seg*0.075,0.36-seg*0.075,trunkH/3+0.08,0x5e4230,
    lean*seg*seg,trunkH/6+seg*trunkH/3,0,g,10);tseg.material=bark;tseg.rotation.z=lean;
  if(palm){var ring=new THREE.Mesh(new THREE.TorusGeometry(0.30-seg*0.07,0.025,6,14),bark);
   ring.position.set(lean*seg*seg,0.5+seg*1.5,0);ring.rotation.x=Math.PI/2;g.add(ring)}
 }
 var topX=lean*4;
 if(palm){for(var i=0;i<10;i++){var a=i/10*Math.PI*2+r()*0.4;
   for(var fs=0;fs<3;fs++){var fr=box(0.13-fs*0.03,0.035,1.05,fs%2?0x2e8d46:0x37a854,
     topX+Math.sin(a)*(0.55+fs*0.82),trunkH+0.28-fs*fs*0.20,Math.cos(a)*(0.55+fs*0.82),g);
    fr.rotation.y=a;fr.rotation.x=0.18+fs*0.38}
   ellipsoid(0.11,0x6e4a2e,topX+Math.sin(a)*0.22,trunkH-0.05,Math.cos(a)*0.22,g,1,1.15,1)}}
 else if(pine){for(var layer=0;layer<5;layer++){
   var cr=1.65-layer*0.27;
   var coneM=cone(cr,1.15,layer%2?0x1e5e36:0x276b3e,topX,2.35+layer*0.78,0,g,14);
   coneM.scale.y=0.9;
   for(var nb=0;nb<7;nb++){var na=nb/7*Math.PI*2+layer;
    ellipsoid(0.34,0x2e7d46,topX+Math.sin(na)*cr*0.82,2.15+layer*0.78,Math.cos(na)*cr*0.82,g,1.25,0.42,1.25)}}}
 else{
  var greens=[0x1e5e2a,0x276b32,0x2e7d3a,0x3a8a42,0x478f3e,0x5a9a48];
  var leafMats=greens.map(function(c){return new THREE.MeshStandardMaterial({color:c,roughness:1})});
  for(var b=0;b<6;b++){var ba=b/6*Math.PI*2+r()*0.7;
   branch(topX+Math.sin(ba)*0.55,2.85,Math.cos(ba)*0.55,1.7,0.085,0.72,ba);
   branch(topX+Math.sin(ba)*1.05,3.45,Math.cos(ba)*1.05,1.15,0.045,0.95,ba+0.4)}
  // many small leaf clusters = irregular natural canopy, not green balls
  for(var c=0;c<46;c++){
   var th=r()*Math.PI*2,ph=Math.acos(2*r()-1),rad=0.55+r()*1.05;
   var lx=topX+Math.sin(ph)*Math.cos(th)*rad*1.15;
   var ly=4.10+Math.cos(ph)*rad*0.85;
   var lz=Math.sin(ph)*Math.sin(th)*rad*1.15;
   var cl=ellipsoid(rand(0.26,0.44),greens[c%greens.length],lx,ly,lz,g,1.15,0.92,1.15);
   cl.material=leafMats[c%leafMats.length];cl.rotation.y=r()*3;
  }
  if(r()<0.45)for(var f=0;f<10;f++)ellipsoid(0.055,pick([0xff8ad7,0xffd23f,0xff6e6e,0xf2f2f2]),
   topX+rand(-1.5,1.5),rand(3.2,4.8),rand(-1.5,1.5),g,1,0.8,1);
 }
 return g;
}
function streetProp(kind,x,z,ry,theme,era,d){
 var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;world.add(g);
 if(kind==='bench'){box(2.1,0.1,0.55,0x8a6544,0,0.52,0,g);box(2.1,0.55,0.09,0x8a6544,0,0.92,-0.28,g);
  [-0.85,0.85].forEach(function(lx){box(0.1,0.52,0.5,0x2e3440,lx,0.26,0,g)})}
 if(kind==='trash'){cyl(0.34,0.3,0.85,0x2e7d5a,0,0.43,0,g,14);cyl(0.37,0.37,0.09,0x1e5e42,0,0.9,0,g,14)}
 if(kind==='hydrant'){cyl(0.17,0.2,0.62,0xd92323,0,0.31,0,g,12);sph(0.17,0xd92323,0,0.66,0,g);
  cyl(0.07,0.07,0.34,0xf2c14e,0,0.45,0,g,8).rotation.z=Math.PI/2}
 if(kind==='mailbox'){box(0.62,0.85,0.55,0x1e4a9e,0,0.55,0,g);cyl(0.31,0.31,0.55,0x1e4a9e,0,0.98,0,g,14).rotation.x=Math.PI/2;
  box(0.46,0.06,0.04,0xffffff,0,0.82,0.3,g)}
 if(kind==='planter'){box(1.5,0.55,0.7,0x9a6e58,0,0.28,0,g);sph(0.55,0x2e7d32,0,0.78,0,g,1.35,0.7,0.8);
  for(var i=0;i<9;i++)sph(0.085,pick([0xff4f8a,0xffd23f,0xff7a1a,0xb07aff]),rand(-0.6,0.6),rand(0.85,1.05),rand(-0.24,0.24),g)}
 if(kind==='dumpster'){box(2.2,1.15,1.15,0x2e6e4e,0,0.62,0,g);box(2.25,0.1,1.2,0x1e4e36,0,1.24,0,g);
  box(0.7,0.55,0.55,0xc9a87a,1.45,0.3,0.3,g)}
 if(kind==='stall'){box(2.6,1.05,1.3,0x8a6544,0,0.55,0,g);
  [-1.2,1.2].forEach(function(lx){cyl(0.05,0.05,2.5,0x6e4a2e,lx,1.25,0.55,g,7);cyl(0.05,0.05,2.5,0x6e4a2e,lx,1.25,-0.55,g,7)});
  var can=box(3.1,0.09,1.9,0xffffff,0,2.55,0,g);can.material=new THREE.MeshStandardMaterial({map:awningTexture(pick(['#e23b3b','#37b06b','#ff8a1a','#7a3aff'])),roughness:0.9});
  can.rotation.x=0.1;
  for(var j=0;j<12;j++)sph(0.15,pick([0xff8a1a,0xffd23f,0xe23b3b,0x7ac86a,0xff4f8a]),-1.05+(j%6)*0.42,1.2,Math.floor(j/6)*0.5-0.25,g)}
 if(kind==='busstop'){[-1.5,1.5].forEach(function(lx){cyl(0.06,0.06,2.6,0x2e3440,lx,1.3,-0.5,g,8)});
  box(3.6,0.1,1.5,0x2a5f9e,0,2.65,-0.1,g);box(3.2,1.7,0.06,0x8fd4e8,0,1.25,-0.55,g,{transparent:true,opacity:0.45,roughness:0.15});
  box(3.0,0.09,0.45,0x8a6544,0,0.55,-0.25,g);
  var bs=textSprite('BUS','#ffffff',0.75);bs.position.set(0,3.15,0);g.add(bs)}
 if(kind==='bike'){[-0.55,0.55].forEach(function(lx){var wh=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.035,8,22),mat(0x222831));
   wh.position.set(lx,0.34,0);g.add(wh)});
  var fr2=cyl(0.035,0.035,1.05,pick([0xe23b3b,0x2a6eff,0x37b06b]),0,0.62,0,g,7);fr2.rotation.z=1.25;
  box(0.34,0.06,0.2,0x2a1e16,-0.42,0.92,0,g);box(0.42,0.05,0.06,0xc8d0da,0.58,0.98,0,g)}
 if(kind==='signpost'){cyl(0.06,0.08,3.1,0x2e3440,0,1.55,0,g,8);
  var sp1=box(1.9,0.42,0.06,0x1e7d4e,0.55,2.85,0,g);
  var tx=textSprite(d?d.name:'San Aurelio','#ffffff',0.72);tx.position.set(0.55,2.85,0.12);g.add(tx);
  box(1.5,0.38,0.06,0x2a5f9e,-0.4,2.38,0,g);
  var tx2=textSprite('Bear Den →','#ffffff',0.62);tx2.position.set(-0.4,2.38,0.12);g.add(tx2)}
 if(kind==='traffic'){
  cyl(0.09,0.12,4.6,0x2e3440,0,2.3,0,g,9);
  var arm=cyl(0.06,0.06,3.4,0x2e3440,1.6,4.55,0,g,8);arm.rotation.z=Math.PI/2;
  box(0.42,1.15,0.42,0x1c2028,3.15,3.95,0,g);
  var cols=[0xff2a2a,0xffc81a,0x2aff6e],bulbs=[];
  cols.forEach(function(c,i){var b=sph(0.135,c,3.15,4.32-i*0.37,0.23,g);b.castShadow=false;
   b.material=mat(c,{emissive:c,emissiveIntensity:0.15});bulbs.push(b)});
  trafficLights.push({bulbs:bulbs,phase:Math.random()*9});
 }
 if(kind==='billboard'){
  cyl(0.22,0.3,7.5,0x4a505c,-2.6,3.75,0,g,10);cyl(0.22,0.3,7.5,0x4a505c,2.6,3.75,0,g,10);
  var ads=[['EAT · PLAY · LIVE','#e23b6e','#7a3aff'],['BEAR DEN','#ff8a1a','#e23b3b'],
           ['SAN AURELIO','#2a9ed8','#37b06b'],['DRIVE SAFE','#2a5f9e','#19b8c9']];
  var ad=pick(ads);
  var bb=new THREE.Mesh(new THREE.PlaneGeometry(9.5,3.55),
   new THREE.MeshBasicMaterial({map:billboardTexture(ad[0],ad[1],ad[2]),side:THREE.DoubleSide}));
  bb.position.y=8.6;g.add(bb);box(9.7,3.75,0.18,0x2e3440,0,8.6,-0.14,g);
 }
 return g;
}

/* ---------- detailed people: tall slender ~7.5 heads, painted face ---------- */
/* ---------- painted face + strand hair textures (original, canvas) ---------- */
function shadeHex(hex,amt){var n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 r=clamp(Math.round(r+amt),0,255);g=clamp(Math.round(g+amt),0,255);b=clamp(Math.round(b+amt),0,255);
 return 'rgb('+r+','+g+','+b+')'}
function faceTexture(L,skin,fem,beard,seed){
 var r=rng(seed);
 return canvasTex(512,512,function(g,w,h){
  g.fillStyle=skin;g.fillRect(0,0,w,h);
  // skin shading: darker back/sides, lit face plane (front of sphere is u=0.25)
  var cx=w*0.25;
  var grad=g.createLinearGradient(0,0,w,0);
  grad.addColorStop(0,'rgba(60,30,18,.28)');grad.addColorStop(0.16,'rgba(60,30,18,.05)');
  grad.addColorStop(0.25,'rgba(255,240,220,.14)');grad.addColorStop(0.34,'rgba(60,30,18,.05)');
  grad.addColorStop(0.55,'rgba(60,30,18,.30)');grad.addColorStop(1,'rgba(60,30,18,.28)');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  var vg=g.createLinearGradient(0,0,0,h);
  vg.addColorStop(0,'rgba(255,255,255,.10)');vg.addColorStop(0.75,'rgba(0,0,0,0)');
  vg.addColorStop(1,'rgba(70,35,20,.22)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  noiseOver(g,w,h,900,['rgba(255,255,255,.5)','rgba(90,45,25,.5)'],0.05,1.6);
  // real skin: pores, tone variation, faint blemishes, fine lines
  for(var po=0;po<5200;po++){var px=r()*w,py=r()*h;
   g.fillStyle=r()<0.5?'rgba(90,45,25,.08)':'rgba(255,235,215,.07)';
   g.beginPath();g.arc(px,py,0.5+r()*0.9,0,7);g.fill()}
  for(var tp=0;tp<46;tp++){var tx2=r()*w,ty2=r()*h,tr=14+r()*44;
   var tg=g.createRadialGradient(tx2,ty2,1,tx2,ty2,tr);
   tg.addColorStop(0,r()<0.5?'rgba(160,80,50,.07)':'rgba(255,225,195,.07)');
   tg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=tg;
   g.beginPath();g.arc(tx2,ty2,tr,0,7);g.fill()}
  g.strokeStyle='rgba(100,55,35,.20)';g.lineWidth=1.3; // nasolabial + under-eye lines
  [-1,1].forEach(function(sd){g.beginPath();g.moveTo(cx+15*sd,306);
   g.quadraticCurveTo(cx+30*sd,330,cx+27*sd,350);g.stroke();
   g.beginPath();g.moveTo(cx+20*sd,248);g.quadraticCurveTo(cx+37*sd,254,cx+52*sd,247);g.stroke()});
  g.strokeStyle='rgba(100,55,35,.12)';
  for(var fl=0;fl<3;fl++){g.beginPath();g.moveTo(cx-42,150+fl*15);
   g.quadraticCurveTo(cx,144+fl*15,cx+42,150+fl*15);g.stroke()} // forehead lines
  function ell(x,y,rx,ry,fill){g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
  // cheek contour + blush
  [-1,1].forEach(function(sd){
   ell(cx+52*sd,300,26,34,'rgba(120,60,35,.06)');
   ell(cx+46*sd,294,26,15,fem?'rgba(215,110,120,.13)':'rgba(200,110,90,.06)');
   ell(cx+40*sd,286,13,7,fem?'rgba(245,160,175,.30)':'rgba(220,150,120,.12)');
  });
  ell(cx,392,26,14,'rgba(120,60,35,.10)'); // chin/jaw shade
  // eyeshadow
  if(fem)[-1,1].forEach(function(sd){ell(cx+35*sd,208,24,13,'rgba(150,90,110,.13)');
   ell(cx+35*sd,203,17,8,'rgba(210,150,160,.25)')});
  // brows: many short strokes, arched
  [-1,1].forEach(function(sd){
   g.strokeStyle=shadeHex(L.hairCol==='#f2ead8'?'#8a6a42':L.hairCol,-8);g.lineCap='round';
   for(var i=0;i<26;i++){var t=i/25,bx=cx+sd*(13+t*46),by=200-Math.sin(t*Math.PI)*10+t*6;
    g.lineWidth=4.4-t*2.0;g.globalAlpha=0.55+r()*0.4;g.beginPath();
    g.moveTo(bx,by+3);g.lineTo(bx+sd*5,by-2-r()*2);g.stroke()}
   g.globalAlpha=1;
  });
  // detailed almond eyes: white, iris, pupil, glints, lash line + wing + lower lashes
  [-1,1].forEach(function(sd){
   var ex=cx+37*sd,ey=232;
   g.fillStyle='rgba(90,45,30,.20)';g.beginPath();g.ellipse(ex,ey+2,23,12.5,0,0,7);g.fill();
   g.fillStyle='#f8f4ee';g.beginPath();
   g.moveTo(ex-22,ey);g.quadraticCurveTo(ex,ey-13,ex+22,ey);
   g.quadraticCurveTo(ex,ey+11,ex-22,ey);g.fill();
   var ig=g.createRadialGradient(ex,ey,1,ex,ey,9);
   ig.addColorStop(0,shadeHex(L.eyes,70));ig.addColorStop(0.65,L.eyes);ig.addColorStop(1,'#140c08');
   g.fillStyle=ig;g.beginPath();g.arc(ex,ey,10.6,0,7);g.fill();
   g.fillStyle='#0a0705';g.beginPath();g.arc(ex,ey,5.0,0,7);g.fill();
   g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(ex-3.6,ey-4.2,2.6,0,7);g.fill();
   g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.arc(ex+3.4,ey+3,1.2,0,7);g.fill();
   g.strokeStyle='#17100c';g.lineCap='round';g.lineWidth=fem?5.0:3.8;
   g.beginPath();g.moveTo(ex-22,ey+1);g.quadraticCurveTo(ex,ey-14,ex+22,ey);g.stroke();
   if(fem){g.lineWidth=3.4;g.beginPath();g.moveTo(ex+sd*21,ey-1);
    g.lineTo(ex+sd*30,ey-7);g.stroke(); // winged liner
    g.lineWidth=1.7;for(var l=0;l<6;l++){var lx=ex-16+l*6.4;
     g.beginPath();g.moveTo(lx,ey+9);g.lineTo(lx+(l-2.5)*1.0,ey+12.5);g.stroke()}}
   g.strokeStyle='rgba(60,32,22,.45)';g.lineWidth=1.4;
   g.beginPath();g.moveTo(ex-18,ey+3);g.quadraticCurveTo(ex,ey+12,ex+18,ey+3);g.stroke();
  });
  // nose: bridge highlight, side shadow, tip, nostrils
  g.fillStyle='rgba(255,242,225,.18)';g.fillRect(cx-2.5,240,5,50);
  g.fillStyle='rgba(110,55,32,.16)';g.fillRect(cx+5,244,5,44);g.fillRect(cx-10,244,4,40);
  ell(cx,296,10,7,'rgba(255,240,222,.28)');
  [-1,1].forEach(function(sd){ell(cx+8*sd,301,4.6,3,'rgba(80,40,26,.55)');
   g.strokeStyle='rgba(100,52,34,.4)';g.lineWidth=2;g.beginPath();
   g.arc(cx+9*sd,298,6,sd>0?0.4:2.2,sd>0?2.4:4.2);g.stroke()});
  // freckles + a mole
  if(r()<0.65){g.fillStyle='rgba(122,72,40,.5)';
   for(var f=0;f<46;f++){var fx=cx+(r()-0.5)*104,fy=282+r()*30;
    g.beginPath();g.arc(fx,fy,0.8+r()*1.3,0,7);g.fill()}}
  if(r()<0.5){g.fillStyle='rgba(70,38,24,.8)';g.beginPath();
   g.arc(cx+(r()<0.5?-46:46),318+r()*22,2.1,0,7);g.fill()}
  // lips: cupid bow, gradient, mouth line, gloss
  var lip=fem?'#96505c':'#85584c',lip2=fem?'#b57a7e':'#9c7062';
  var lg=g.createLinearGradient(0,338,0,368);lg.addColorStop(0,lip);lg.addColorStop(1,lip2);
  g.fillStyle=lg;g.beginPath();
  g.moveTo(cx-26,352);g.quadraticCurveTo(cx-11,338,cx-2,347);g.quadraticCurveTo(cx,344,cx+2,347);
  g.quadraticCurveTo(cx+11,338,cx+26,352);g.quadraticCurveTo(cx+15,370,cx,371);
  g.quadraticCurveTo(cx-15,370,cx-26,352);g.fill();
  g.strokeStyle='rgba(80,30,32,.75)';g.lineWidth=2.2;g.beginPath();
  g.moveTo(cx-25,352);g.quadraticCurveTo(cx,358,cx+25,352);g.stroke();
  g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(cx-7,362,10,3,-0.15,0,7);g.fill();
  // beard / stubble painted along jaw + mustache (geometry-free, follows taper)
  if(beard){
   g.strokeStyle=shadeHex(L.hairCol,-4);g.lineCap='round';
   for(var i2=0;i2<850;i2++){var a=(r()-0.5)*2.2,rad=46+r()*30;
    var bx2=cx+Math.sin(a)*rad*1.45,by2=322+Math.cos(a)*rad*0.95+r()*8;
    if(by2<342&&Math.abs(bx2-cx)<30)continue; // keep lips clear
    g.globalAlpha=0.45+r()*0.55;g.lineWidth=2.0+r()*1.6;g.beginPath();
    g.moveTo(bx2,by2);g.lineTo(bx2+(r()-0.5)*3,by2+5+r()*5);g.stroke()}
   for(var m2=0;m2<70;m2++){var mx=cx+(r()-0.5)*42,my=336+r()*7;
    g.globalAlpha=0.5+r()*0.5;g.lineWidth=1.8;g.beginPath();
    g.moveTo(mx,my);g.lineTo(mx+(r()-0.5)*3,my+4);g.stroke()}
   g.globalAlpha=1;
  }
 });
}
function hairTexture(col){
 return canvasTex(256,256,function(g,w,h){
  g.fillStyle=col;g.fillRect(0,0,w,h);
  var r=rng(hash(col));
  for(var i=0;i<340;i++){var x=r()*w,light=r()<0.34;
   g.strokeStyle=light?shadeHex(col,30):shadeHex(col,-22);
   g.globalAlpha=light?0.10+r()*0.22:0.25+r()*0.45;g.lineWidth=0.8+r()*1.8;g.beginPath();
   g.moveTo(x,-6);g.bezierCurveTo(x+10*(r()-0.5),h*0.33,x+14*(r()-0.5),h*0.66,x+8*(r()-0.5),h+6);g.stroke()}
  g.globalAlpha=1;
  var shine=g.createLinearGradient(0,0,w,0); // glossy sheen band
  shine.addColorStop(0,'rgba(255,255,255,0)');shine.addColorStop(0.42,'rgba(255,255,255,.09)');
  shine.addColorStop(0.58,'rgba(255,255,255,.05)');shine.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=shine;g.fillRect(0,0,w,h);
 },3,1);
}

function ellipsoid(r,color,x,y,z,parent,sx,sy,sz,opts){
 var m=sph(r,color,x,y,z,parent,sx,sy,sz,opts);return m;
}
function latheBody(points,material,parent,sx,sz){
 var pts=points.map(function(p){return new THREE.Vector2(p[0],p[1])});
 var m=new THREE.Mesh(new THREE.LatheGeometry(pts,24),material);
 m.scale.set(sx||1,1,sz||0.72);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function skinTexture(skin,seed){
 var r=rng(seed^0x5eed);
 return canvasTex(256,256,function(g,w,h){
  g.fillStyle=skin;g.fillRect(0,0,w,h);
  for(var i=0;i<3400;i++){g.fillStyle=r()<0.5?'rgba(90,45,25,.07)':'rgba(255,235,215,.06)';
   g.beginPath();g.arc(r()*w,r()*h,0.5+r()*0.9,0,7);g.fill()}
  for(var t=0;t<30;t++){var x=r()*w,y=r()*h,rad=12+r()*38;
   var tg=g.createRadialGradient(x,y,1,x,y,rad);
   tg.addColorStop(0,r()<0.5?'rgba(160,80,50,.08)':'rgba(255,225,195,.08)');
   tg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=tg;g.beginPath();g.arc(x,y,rad,0,7);g.fill()}
  g.strokeStyle='rgba(100,55,35,.10)';g.lineWidth=0.8; // fine skin creases
  for(var c=0;c<60;c++){var cx2=r()*w,cy2=r()*h;g.beginPath();g.moveTo(cx2,cy2);
   g.lineTo(cx2+(r()-0.5)*22,cy2+(r()-0.5)*8);g.stroke()}
 },2,2);
}
function tube(points,radius,color,parent,material){
 var curve=new THREE.CatmullRomCurve3(points.map(function(q){return new THREE.Vector3(q[0],q[1],q[2])}));
 var m=new THREE.Mesh(new THREE.TubeGeometry(curve,14,radius,7,false),material||mat(color));
 m.castShadow=true;(parent||scene).add(m);return m;
}
function makeProceduralPerson(L){
 L=Object.assign({},look,L||{});
 var g=new THREE.Group();g.userData.look=L;
 // tall slender Sims-reference proportions: ~7.5 heads, long legs/arms, small head
 var bodyW={Slim:0.92,Average:1.02,Curvy:1.16,Muscular:1.20,Big:1.38}[L.body]||1.02;
 var fem=L.gender==='Woman', masc=L.gender==='Man';
 if(L.being==='Alien')bodyW*=0.88;
 var skin=L.being==='Ghost'?'#e8f4ff':L.being==='Robot'?'#aeb9c4':L.being==='Vampire'?'#e9d8d2':L.being==='Alien'&&L.skin===look.skin?'#8fc7a4':L.skin;
 var top=L.outfit==='Hero suit'?'#c9183a':L.top, bottom=L.bottom;
 var seed=hash([L.skin,L.hair,L.hairCol,L.gender,L.eyes,L.being].join('|'));
 var sr=rng(seed);
 var beard=L.beard!==undefined?L.beard:(masc&&sr()<0.55);
 var piercing=L.piercing!==undefined?L.piercing:(sr()<0.42);
 var jewelry=L.jewelry!==undefined?L.jewelry:(sr()<0.55);
 var pattern=L.outfit==='Tee & jeans'?(sr()<0.5?'plaid':'stripes'):L.outfit==='Dress'?'dots':
   L.outfit==='Sporty'?'stripes':L.outfit==='Hoodie & pants'?'knit':L.outfit==='Era clothes'?'plaid':'plain';
 var topMat=new THREE.MeshStandardMaterial({map:fabricTexture(top,pattern),roughness:0.92});
 var botMat=new THREE.MeshStandardMaterial({map:fabricTexture(bottom,'denim'),roughness:0.95});
 var skinCol=new THREE.Color(skin);if(skinCol.convertSRGBToLinear)skinCol.convertSRGBToLinear();
 var skinTex=L.being==='Robot'?null:skinTexture(skin,seed);
 var skinMat=new THREE.MeshStandardMaterial({color:L.being==='Robot'?skinCol:0xffffff,map:skinTex,
   bumpMap:skinTex,bumpScale:0.015,roughness:L.being==='Robot'?0.32:0.52,metalness:L.being==='Robot'?0.65:0.0});
 var faceTex=(L.being==='Alien'||L.being==='Robot')?null:faceTexture(L,skin,fem,beard,seed);
 var faceMat=faceTex?new THREE.MeshStandardMaterial({map:faceTex,bumpMap:faceTex,bumpScale:0.008,roughness:0.5}):skinMat;
 var hairMat=new THREE.MeshStandardMaterial({map:hairTexture(L.hairCol),roughness:0.42});
 function paint(mesh,m){mesh.material=m;return mesh}
 function skinEll(r,x,y,z,parent,sx,sy,sz){return paint(ellipsoid(r,skin,x,y,z,parent,sx,sy,sz),skinMat)}
 function hairEll(r,x,y,z,parent,sx,sy,sz){return paint(ellipsoid(r,L.hairCol,x,y,z,parent,sx,sy,sz),hairMat)}
 var parts={};
 var dress=L.outfit==='Dress', sporty=L.outfit==='Sporty', tee=L.outfit==='Tee & jeans';
 // long slender legs: tapered thigh/shin, knee, calf, ankle, fitted shoe
 function leg(side){
  var hip=new THREE.Group();hip.position.set(0.088*side*bodyW*(fem?1.10:1),0.97,0);g.add(hip);
  paint(cyl(0.076*bodyW,0.056*bodyW,0.46,bottom,0,-0.23,0,hip,16),botMat);
  paint(ellipsoid(0.052*bodyW,bottom,0,-0.465,0.008,hip,1,0.82,1),botMat); // knee
  var knee=new THREE.Group();knee.position.set(0,-0.47,0);hip.add(knee);
  var shinCol=(dress||sporty)?skin:bottom;
  var shin=cyl(0.054*bodyW,0.037*bodyW,0.42,shinCol,0,-0.21,0,knee,16);
  paint(shin,shinCol===skin?skinMat:botMat);
  var calf=ellipsoid(0.050*bodyW,shinCol,0,-0.11,-0.028,knee,0.92,1.6,0.82);
  if(shinCol===skin)paint(calf,skinMat);
  skinEll(0.028,0,-0.43,0,knee,0.9,0.8,0.9); // ankle
  if(!dress&&!sporty)paint(cyl(0.040*bodyW,0.043*bodyW,0.05,bottom,0,-0.405,0,knee,14),botMat); // trouser cuff
  if(sporty)paint(cyl(0.042*bodyW,0.045*bodyW,0.06,'#f5f5f5',0,-0.40,0,knee,14),skinMat); // sock
  if(!dress&&!sporty)box(0.006,0.40,0.006,bottom,0,-0.22,0.052*bodyW,knee); // trouser crease
  var shoe=ellipsoid(0.058,L.shoes,0,-0.455,0.055,knee,0.92,0.58,2.05);
  ellipsoid(0.050,L.shoes,0,-0.462,0.145,knee,0.95,0.52,1.05); // toe box
  box(0.088,0.055,0.075,L.shoes,0,-0.448,-0.035,knee); // heel counter
  var tongue=box(0.052,0.075,0.016,L.shoes,0,-0.415,0.045,knee);tongue.rotation.x=-0.5;
  box(0.092,0.024,0.24,'#f4f1ea',0,-0.482,0.055,knee); // sole
  box(0.090,0.030,0.070,'#e2ddd2',0,-0.480,-0.030,knee); // heel
  for(var lc=0;lc<3;lc++)box(0.056,0.008,0.018,'#ffffff',0,-0.428,0.015+lc*0.045,knee); // laces
  return{hip:hip,knee:knee};
 }
 parts.legL=leg(-1);parts.legR=leg(1);
 // pelvis + fitted torso: narrow waist, ribs, chest, sloped shoulders
 var torso=new THREE.Group();torso.position.y=0.97;g.add(torso);parts.torso=torso;
 latheBody([[0.001,-0.10],[0.118,-0.09],[0.156*bodyW*(fem?1.12:1),-0.02],[0.150*bodyW,0.05],[0.124*bodyW,0.13]],botMat,torso,1,0.70);
 latheBody([[0.120*bodyW,0.09],[0.114*bodyW*(fem?0.94:1),0.20],[0.136*bodyW,0.33],
   [0.142*bodyW*(masc?1.10:1),0.43],[0.122*bodyW,0.52],[0.062,0.59],[0.001,0.605]],topMat,torso,1,0.68);
 [-1,1].forEach(function(s){
  var sh2=paint(ellipsoid(0.052,top,0.132*s*bodyW,0.515,0,torso,1.5,0.60,0.88),topMat);
  sh2.rotation.z=-s*0.30;});
 // fitted garment construction: collar, hem, waistband + belt buckle, placket buttons, pockets
 if(!dress){var collar=new THREE.Mesh(new THREE.TorusGeometry(0.052,0.013,10,24),topMat);
  collar.position.set(0,0.552,0.010);collar.rotation.x=Math.PI/2.25;collar.scale.set(1.15,0.82,1);torso.add(collar)}
 var hem=cyl(0.120*bodyW,0.126*bodyW,0.045,top,0,0.13,0,torso,24);hem.scale.z=0.68;paint(hem,topMat);
 var waist=cyl(0.148*bodyW,0.152*bodyW,0.055,bottom,0,0.065,0,torso,24);waist.scale.z=0.70;paint(waist,botMat);
 // garment seams + cloth fold ridges down the front and sides
 [-1,1].forEach(function(s){
  tube([[0.105*s*bodyW,0.50,0.045],[0.118*s*bodyW,0.34,0.052],[0.108*s*bodyW,0.15,0.048]],0.0035,top,torso,topMat);
  tube([[0.055*s*bodyW,0.30,0.082],[0.062*s*bodyW,0.20,0.080],[0.058*s*bodyW,0.12,0.078]],0.0030,top,torso,topMat);
  tube([[0.150*s*bodyW,0.02,0.030],[0.152*s*bodyW,-0.05,0.028]],0.0032,bottom,torso,botMat); // side seam
 });
 if(!dress){box(0.045,0.032,0.010,'#d8b25a',0,0.065,0.104,torso,{metalness:0.8,roughness:0.3}); // belt buckle
  if(L.outfit==='Suit'||L.outfit==='Era clothes')for(var bt=0;bt<4;bt++)ellipsoid(0.008,'#f2ead8',0,0.48-bt*0.09,0.096-bt*0.004,torso,1,1,0.5); // buttons
  [-1,1].forEach(function(s){var pk=paint(box(0.062,0.014,0.008,bottom,0.076*s*bodyW,0.035,0.100,torso),botMat);
   pk.rotation.z=s*0.35})} // jean pocket tops
 if(L.outfit==='Hoodie & pants'){paint(box(0.15,0.095,0.012,top,0,0.16,0.080,torso),topMat);
  paint(ellipsoid(0.092,top,0,0.55,-0.085,torso,1.25,0.75,0.62),topMat);
  cyl(0.0035,0.0035,0.09,'#e8e2da',-0.024,0.46,0.090,torso,6);cyl(0.0035,0.0035,0.09,'#e8e2da',0.024,0.46,0.090,torso,6)}
 if(L.outfit==='Suit'){box(0.09,0.32,0.015,'#ffffff',0,0.35,0.090,torso);box(0.030,0.28,0.017,'#c9183a',0,0.32,0.099,torso);
  [-1,1].forEach(function(s){var lap=box(0.058,0.22,0.014,top,0.062*s,0.41,0.090,torso);lap.rotation.z=s*0.22})}
 if(L.outfit==='Hero suit'){ellipsoid(0.046,'#ffd23f',0,0.41,0.096,torso,1,1,0.35);
  var cape=box(0.34,0.80,0.022,'#7a1028',0,0.04,-0.135,torso);cape.rotation.x=0.10}
 if(dress){latheBody([[0.255*bodyW,-0.44],[0.245*bodyW,-0.41],[0.185*bodyW,-0.18],
   [0.132*bodyW,0.04],[0.112*bodyW,0.20]],topMat,torso,1,0.72)} // fitted waist, flared skirt to knees
 if(L.outfit==='Work uniform'){box(0.20,0.04,0.015,'#ffd23f',0,0.37,0.092,torso);box(0.20,0.04,0.015,'#c0c8d0',0,0.25,0.092,torso)}
 if(L.being==='Robot'){box(0.14,0.018,0.013,'#39434e',0,0.33,0.094,torso);
  ellipsoid(0.024,'#35e0ff',0,0.43,0.094,torso,1,1,0.4)}
 // jewelry: choker / necklace with pendant
 if(jewelry&&L.being!=='Robot'){
  var chok=new THREE.Mesh(new THREE.TorusGeometry(0.053,0.0048,8,26),mat(fem?'#1c1c22':'#c0c8d0',{metalness:0.6,roughness:0.35}));
  chok.position.set(0,0.618,0.010);chok.rotation.x=Math.PI/2.15;torso.add(chok);
  ellipsoid(0.011,'#ffd23f',0,0.545,0.088,torso,0.8,1.25,0.45);
 }
 // long slender arms: deltoid, upper arm, elbow, forearm, wrist, hand + fingers
 function arm(side){
  var sh=new THREE.Group();sh.position.set(0.156*side*bodyW,0.515,0);torso.add(sh);
  var bare=dress||sporty;
  var delt=ellipsoid(0.047*bodyW,bare?skin:top,0,-0.04,0,sh,0.90,1.5,0.90);
  paint(delt,bare?skinMat:topMat);
  var upper=cyl(0.050*bodyW,0.040*bodyW,0.32,bare?skin:top,0,-0.17,0,sh,15);
  paint(upper,bare?skinMat:topMat);
  if(tee)paint(cyl(0.052*bodyW,0.048*bodyW,0.07,top,0,-0.075,0,sh,15),topMat); // short sleeve
  var el=new THREE.Group();el.position.y=-0.32;sh.add(el);
  skinEll(0.036*bodyW,0,0,0,el,1,0.85,1);
  var foreCol=(tee||dress||sporty)?skin:top;
  var fore=cyl(0.044*bodyW,0.032*bodyW,0.27,foreCol,0,-0.135,0,el,15);
  paint(fore,foreCol===skin?skinMat:topMat);
  var farm=ellipsoid(0.041*bodyW,foreCol,0,-0.08,-0.011,el,0.92,1.6,0.88);
  if(foreCol===skin)paint(farm,skinMat);
  skinEll(0.025,0,-0.285,0,el,0.9,0.8,0.9); // wrist
  if(jewelry){var br=new THREE.Mesh(new THREE.TorusGeometry(0.031,0.0045,8,22),
    mat('#d8b25a',{metalness:0.85,roughness:0.28}));
   br.position.y=-0.272;br.rotation.x=Math.PI/2;el.add(br)} // bracelet
  skinEll(0.041,0,-0.335,0.004,el,0.80,1.28,0.44); // palm with thenar mound
  skinEll(0.024,-side*0.018,-0.330,0.012,el,0.8,1.35,0.55);
  var fingerLens=[0.058,0.070,0.066,0.050];
  for(var f=0;f<4;f++){ // segmented fingers: knuckles, joints, nails
   var fx=(f-1.5)*0.0155,fl=fingerLens[f],fy=-0.382;
   skinEll(0.0085,fx,fy,0.006,el,1,0.9,1); // knuckle
   var seg1=cyl(0.0070,0.0062,fl*0.44,skin,fx,fy-fl*0.22,0.007,el,8);paint(seg1,skinMat);
   var seg2=cyl(0.0060,0.0052,fl*0.34,skin,fx,fy-fl*0.60,0.009,el,8);paint(seg2,skinMat);seg2.rotation.x=0.10;
   var seg3=cyl(0.0050,0.0040,fl*0.26,skin,fx,fy-fl*0.88,0.012,el,8);paint(seg3,skinMat);seg3.rotation.x=0.20;
   var nail=ellipsoid(0.0048,'#e8cfc4',fx,fy-fl*0.94,0.016,el,0.85,1.25,0.35);nail.rotation.x=0.35;
  }
  var thumb=cyl(0.0082,0.0062,0.052,skin,-side*0.032,-0.362,0.014,el,8);thumb.rotation.z=side*0.55;thumb.rotation.x=-0.25;paint(thumb,skinMat);
  ellipsoid(0.005,'#e8cfc4',-side*0.044,-0.386,0.020,el,0.85,1.2,0.35); // thumbnail
  if(L.being==='Werewolf'||L.being==='Hybrid')for(var c=0;c<4;c++)cone(0.006,0.036,'#e8e2d4',(c-1.5)*0.0155,-0.462,0.008,el,6).rotation.x=Math.PI;
  sh.rotation.z=side*0.02;el.rotation.x=-0.16;
  return{sh:sh,el:el};
 }
 parts.armL=arm(-1);parts.armR=arm(1);
 // long neck + small head: vertex-tapered skull with painted face texture
 paint(cyl(0.046,0.056,0.14,skin,0,0.63,0.003,torso,16),skinMat);
 [-1,1].forEach(function(s){ // trapezius slope + collarbones + sternocleidomastoid
  var trap=skinEll(0.048,0.072*s*bodyW,0.560,-0.020,torso,1.45,0.42,0.78);trap.rotation.z=-s*0.42;
  tube([[0.018*s,0.565,0.058],[0.075*s*bodyW,0.552,0.052],[0.125*s*bodyW,0.535,0.028]],0.0075,skin,torso,skinMat);
  tube([[0.040*s,0.685,0.010],[0.034*s,0.625,0.038],[0.014*s,0.575,0.055]],0.0085,skin,torso,skinMat);
 });
 if(masc)skinEll(0.013,0,0.648,0.048,torso,0.9,1.1,0.7); // Adam's apple
 var head=new THREE.Group();head.position.y=0.715;torso.add(head);parts.head=head;
 var skullGeo=new THREE.SphereGeometry(1,48,36);
 var pos=skullGeo.attributes.position;
 function gauss(x,y,cx,cy,sx,sy){var dx=(x-cx)/sx,dy=(y-cy)/sy;return Math.exp(-(dx*dx+dy*dy))}
 for(var vi=0;vi<pos.count;vi++){
  var vx=pos.getX(vi),vy=pos.getY(vi),vz=pos.getZ(vi);
  var taper=vy<0?1-0.26*Math.pow(-vy,1.45):1-0.02*vy; // jaw narrows to chin
  var faceFlat=vz>0.55?1-0.06*(vz-0.55):1;
  var nx=vx*taper,ny=vy,nz=vz*taper*faceFlat;
  if(vz>0.15){ // sculpted human face plane (front hemisphere)
   nz+=0.045*gauss(vx,vy,0,0.52,0.62,0.34);        // forehead
   nz+=0.030*gauss(vx,vy,0,0.30,0.70,0.13);        // brow ridge
   nz-=0.055*gauss(Math.abs(vx),vy,0.40,0.13,0.24,0.17); // eye sockets
   nx+=Math.sign(vx)*0.035*gauss(Math.abs(vx),vy,0.72,-0.12,0.30,0.26); // cheekbones
   nz+=0.028*gauss(Math.abs(vx),vy,0.58,-0.18,0.30,0.24);
   nz-=0.030*gauss(Math.abs(vx),vy,0.52,-0.42,0.30,0.22); // cheek hollow
   nx+=Math.sign(vx)*0.028*gauss(Math.abs(vx),vy,0.62,-0.62,0.26,0.24); // jaw angle
   nz+=0.055*gauss(vx,vy,0,-0.86,0.30,0.20);       // chin
   nz+=0.020*gauss(vx,vy,0,-0.02,0.16,0.42);       // nose bridge base
   nz-=0.022*gauss(vx,vy,0,-0.66,0.34,0.10);       // under-lip fold
  }
  if(vz<-0.3)nz*=0.94; // flatter back of skull
  pos.setXYZ(vi,nx,ny,nz);
 }
 skullGeo.computeVertexNormals();
 var skull=new THREE.Mesh(skullGeo,faceMat);
 var alien=L.being==='Alien';
 skull.scale.set(alien?0.084:0.095,alien?0.140:0.120,alien?0.094:0.099);
 skull.position.y=0.005;skull.castShadow=true;head.add(skull);
 // modeled human face: eyeballs/lids/brows/lashes, nose, lips (never a snout)
 if(!alien&&L.being!=='Robot'){
  var lipMat=new THREE.MeshStandardMaterial({color:new THREE.Color(fem?'#9c5560':'#8a5a4e'),roughness:0.38});
  if(lipMat.color.convertSRGBToLinear)lipMat.color.convertSRGBToLinear();
  [-1,1].forEach(function(s){
   var ex=0.037*s,ey=0.016;
   ellipsoid(0.0155,'#f6f1ea',ex,ey,0.082,head,1.18,0.92,0.62,{roughness:0.18}); // eyeball
   var iris=ellipsoid(0.0068,L.eyes,ex,ey,0.0945,head,1,1,0.35,{roughness:0.15});
   ellipsoid(0.0032,'#0a0705',ex,ey,0.0975,head,1,1,0.35);
   ellipsoid(0.0016,'#ffffff',ex-0.0025,ey+0.003,0.099,head,1,1,0.4); // glint
   var lid=skinEll(0.0165,ex,ey+0.0075,0.0835,head,1.22,0.62,0.60);lid.rotation.x=0.35; // upper eyelid
   tube([[ex-0.017,ey+0.004,0.090],[ex-0.006,ey+0.0105,0.095],[ex+0.007,ey+0.0105,0.095],[ex+0.017,ey+0.003,0.089]],
     fem?0.0022:0.0017,'#17100c',head); // lash line
   tube([[ex-0.014,ey-0.008,0.089],[ex,ey-0.011,0.092],[ex+0.014,ey-0.008,0.089]],0.0011,'#4a2e20',head);
   // 3D brow following the brow ridge
   var brow=tube([[0.012*s,0.043,0.090],[0.034*s,0.050,0.088],[0.056*s,0.045,0.078],[0.066*s,0.038,0.066]],
     fem?0.0034:0.0044,L.hairCol,head,hairMat);brow.scale.y=0.72;
  });
  // nose: bridge, tip, alar wings, nostrils, columella
  var bridge=cyl(0.0075,0.0105,0.052,skin,0,-0.006,0.091,head,10);bridge.rotation.x=0.28;paint(bridge,skinMat);
  skinEll(0.0125,0,-0.034,0.098,head,1.05,0.85,0.85); // tip
  [-1,1].forEach(function(s){
   skinEll(0.0085,0.0135*s,-0.041,0.091,head,1,0.78,0.8); // nostril wing
   ellipsoid(0.0042,'#3a2018',0.008*s,-0.047,0.094,head,1.15,0.55,0.6); // nostril opening
  });
  skinEll(0.005,0,-0.046,0.093,head,0.8,1.1,0.7); // columella
  // lips: cupid-bow upper lobes, fuller lower lip, mouth line + corners
  [-1,1].forEach(function(s){
   var up=ellipsoid(0.0135,'#9c5560',0.011*s,-0.066,0.084,head,1.25,0.55,0.55);up.material=lipMat;up.rotation.z=-s*0.14;
  });
  var low=ellipsoid(0.0155,'#9c5560',0,-0.076,0.085,head,1.45,0.62,0.58);low.material=lipMat;
  tube([[-0.024,-0.070,0.082],[-0.010,-0.0725,0.089],[0,-0.072,0.090],[0.010,-0.0725,0.089],[0.024,-0.070,0.082]],
    0.0014,'#5e2e30',head); // mouth line
  skinEll(0.010,0,-0.098,0.072,head,1.25,0.8,0.8); // chin pad
 }
 // ears flush to head (pointed for vampire/fairy) + hoop earrings / studs
 [-1,1].forEach(function(s){
  if(L.being==='Vampire'||L.being==='Fairy'||L.being==='Hybrid'){
   var ear=cone(0.019,0.075,skin,0.090*s,0.035,-0.004,head,8);ear.rotation.z=-s*0.85;paint(ear,skinMat);
  }else{skinEll(0.024,0.089*s,-0.004,-0.003,head,0.36,0.9,0.62);
   skinEll(0.014,0.096*s,-0.002,0.001,head,0.28,0.72,0.5); // inner ear
   skinEll(0.007,0.094*s,-0.028,0.004,head,0.4,0.9,0.6)} // earlobe
  if(jewelry&&L.being!=='Robot'){
   var hoop=new THREE.Mesh(new THREE.TorusGeometry(0.015,0.0028,8,22),
     mat('#e8c87a',{metalness:0.9,roughness:0.25}));
   hoop.position.set(0.088*s,-0.042,-0.003);hoop.rotation.y=Math.PI/2;head.add(hoop);
  }
 });
 // alien / robot eyes (painted human face is skipped for these beings)
 if(alien)[-1,1].forEach(function(s){
  var ae=ellipsoid(0.028,'#101820',0.040*s,0.025,0.080,head,1.55,0.80,0.45);ae.rotation.z=s*0.38;
  ellipsoid(0.008,'#bffcff',0.030*s,0.031,0.091,head,1,0.6,0.4)});
 if(L.being==='Robot')[-1,1].forEach(function(s){
  ellipsoid(0.014,'#35e0ff',0.035*s,0.018,0.084,head,1.35,0.75,0.45)});
 if(L.being==='Vampire'||L.being==='Hybrid')[-1,1].forEach(function(s){
  var fang=cone(0.0042,0.024,'#ffffff',0.016*s,-0.082,0.074,head,6);fang.rotation.x=Math.PI});
 if(L.being==='Robot')for(var gr=0;gr<4;gr++)box(0.004,0.020,0.006,'#39434e',(gr-1.5)*0.010,-0.068,0.080,head);
 // piercings: nose ring + brow stud
 if(piercing&&!alien&&L.being!=='Robot'&&L.being!=='Werewolf'){
  var nr=new THREE.Mesh(new THREE.TorusGeometry(0.0075,0.0018,8,18),
    mat('#e8e2da',{metalness:0.9,roughness:0.22}));
  nr.position.set(0.014,-0.050,0.086);head.add(nr); // nose ring
  ellipsoid(0.0035,'#e8e2da',0.052,0.052,0.082,head,1,1,0.6); // brow stud
 }
 // werewolf muzzle (supernatural only — humans never get a snout)
 if(L.being==='Werewolf'){
  paint(ellipsoid(0.042,L.hairCol,0,-0.050,0.096,head,0.95,0.72,1.5),hairMat);
  ellipsoid(0.017,'#17120e',0,-0.035,0.152,head,1.15,0.75,0.7);
  [-1,1].forEach(function(s){var tf=cone(0.0048,0.028,'#ffffff',0.019*s,-0.088,0.124,head,6);tf.rotation.x=Math.PI});
 }
 // hair: strand-textured, sculpted Sims-like sweep, face stays visible
 var hair=new THREE.Group();head.add(hair);parts.hair=hair;
 function hairCap(){
  var c=hairEll(0.099,0,0.034,-0.014,hair,0.99,1.07,1.03);
  var fringe=hairEll(0.064,0.010,0.082,0.030,hair,1.24,0.55,0.72);fringe.rotation.z=-0.12;fringe.rotation.x=0.25; // sculpted Sims-like sweep
  [-1,1].forEach(function(s){hairEll(0.042,0.088*s,L.hair==='Short'?0.005:-0.035,-0.018,hair,0.42,L.hair==='Short'?1.15:1.85,0.84)}); // side panels
  return c;
 }
 if(L.hair!=='Bald'&&L.being!=='Robot'){hairCap();
  for(var fw=0;fw<26;fw++){var fa=(fw/25-0.5)*2.0; // hairline strands / flyaways
   var fx2=Math.sin(fa)*0.082,fz2=Math.cos(fa)*0.058+0.018;
   var fst=cyl(0.0016,0.0011,0.055+sr()*0.05,L.hairCol,fx2,0.055,fz2,hair,5);
   fst.rotation.z=Math.sin(fa)*0.35;fst.rotation.x=0.30;paint(fst,hairMat)}}
 if(L.hair==='Long'){
  hairEll(0.102,0,-0.27,-0.078,hair,1.02,3.15,0.52); // back sheet to mid-back
  [-1,1].forEach(function(s){for(var wv=0;wv<3;wv++) // wavy front strands over shoulders
   hairEll(0.033,(0.094+((wv%2)?0.010:-0.004))*s,-0.13-wv*0.17,0.020-wv*0.012,hair,0.72,2.6,0.72)})}
 if(L.hair==='Ponytail'){var pt=cyl(0.035,0.016,0.62,L.hairCol,0,-0.24,-0.118,hair,12);pt.rotation.x=0.16;paint(pt,hairMat);
  ellipsoid(0.025,'#e23b3b',0,0.082,-0.096,hair)}
 if(L.hair==='Dreadlocks'){
  for(var i=0;i<30;i++){var a=(i/29-0.5)*2.25;
   var dx=Math.sin(a)*0.090,dz=-Math.cos(a)*0.060-0.010;
   var dl=cyl(0.0115,0.0085,0.50+sr()*0.16,L.hairCol,dx,-0.24,dz,hair,7);
   dl.rotation.z=Math.sin(a)*0.13;dl.rotation.x=0.06;paint(dl,hairMat)}
  ellipsoid(0.029,'#e23b3b',0,0.096,-0.082,hair,1.25,0.72,0.92); // tie at back
  [-1,1].forEach(function(s){for(var fs=0;fs<3;fs++){
   var fd=cyl(0.010,0.0075,0.60,L.hairCol,(0.096+fs*0.017)*s,-0.26,0.030-fs*0.028,hair,7);
   fd.rotation.z=s*0.06;paint(fd,hairMat)}}); // front dreadlocks over shoulders
 }
 if(L.hair==='Curly'||L.hair==='Afro'){var n=L.hair==='Afro'?54:42,rr=L.hair==='Afro'?0.104:0.090;
  for(var i=0;i<n;i++){var th=sr()*Math.PI*2,ph=-0.2+sr()*1.35;
   hairEll(0.021+sr()*0.014,Math.cos(th)*rr*Math.cos(ph),0.045+Math.sin(ph)*rr*0.85,Math.sin(th)*rr*Math.cos(ph)-0.022,hair,1,1,1)}}
 if(L.hair==='Bun')hairEll(0.047,0,0.138,-0.052,hair,1,0.92,1);
 if(L.hair==='Spikes')for(var i=0;i<9;i++){var sp=cone(0.019,0.095,L.hairCol,(i-4)*0.020,0.142,-0.018-Math.abs(i-4)*0.006,hair,8);paint(sp,hairMat)}
 if(L.hair==='Mohawk')for(var i=0;i<8;i++)hairEll(0.031,0,0.148,0.054-i*0.020,hair,0.36,1.6,0.82);
 if(L.hair==='Short'){hairEll(0.094,0,0.052,-0.030,hair,0.98,0.94,1.0);
  hairEll(0.062,0.012,0.086,0.028,hair,1.20,0.52,0.70)}
 // accessories, human scale: glasses / sunglasses / cap / hat / chain / backpack
 if(L.acc==='Glasses'||L.acc==='Sunglasses'){var gc=L.acc==='Glasses'?'#1c1c22':'#101018';
  [-1,1].forEach(function(s){var ring=new THREE.Mesh(new THREE.TorusGeometry(0.0195,0.0032,8,24),mat(gc));
   ring.position.set(0.037*s,0.016,0.091);ring.scale.set(1.32,0.98,1);head.add(ring);
   var temple=cyl(0.0032,0.0032,0.095,gc,0.070*s,0.020,0.045,head,6);temple.rotation.x=Math.PI/2;
   if(L.acc==='Sunglasses')ellipsoid(0.025,'#101018',0.035*s,0.010,0.086,head,1.3,0.95,0.3)});
  box(0.020,0.005,0.006,gc,0,0.028,0.094,head)}
 if(L.acc==='Cap'){paint(ellipsoid(0.096,top,0,0.070,-0.012,head,1.0,0.70,1.02),topMat);
  ellipsoid(0.068,top,0,0.050,0.108,head,1.28,0.15,1.12)}
 if(L.acc==='Hat'){cyl(0.140,0.144,0.012,'#3a2a1a',0,0.090,0,head,26);cyl(0.080,0.088,0.10,'#3a2a1a',0,0.142,0,head,26)}
 if(L.being==='Witch'){cyl(0.158,0.166,0.014,'#241432',0,0.096,0,head,26);
  var what=cone(0.092,0.32,'#241432',0,0.26,-0.01,head,22);what.rotation.z=0.14;
  cyl(0.096,0.100,0.036,'#7a3aff',0,0.132,0,head,22)}
 if(L.acc==='Chain'){var ch=new THREE.Mesh(new THREE.TorusGeometry(0.062,0.008,8,24),mat('#ffd23f',{metalness:0.8,roughness:0.28}));
  ch.position.set(0,0.50,0.045);ch.rotation.x=1.2;torso.add(ch)}
 if(L.acc==='Earrings')[-1,1].forEach(function(s){ellipsoid(0.010,'#ffd23f',0.088*s,-0.040,-0.003,head)});
 if(L.acc==='Backpack'){box(0.23,0.34,0.13,'#2a5f9e',0,0.35,-0.145,torso);
  box(0.17,0.14,0.045,'#1e4a7e',0,0.23,-0.22,torso)}
 // supernatural / alien traits, anatomically placed for the taller body
 var trait=new THREE.Group();g.add(trait);parts.trait=trait;
 if(['Fairy','Angel','Dragonkin','Vampire','Hybrid'].indexOf(L.being)>=0){
  [-1,1].forEach(function(s){
   var wing=new THREE.Group();wing.position.set(0.085*s,1.48,-0.12);trait.add(wing);
   var wcol=L.being==='Angel'?'#f4f7fa':L.being==='Fairy'?'#a8e6ff':L.being==='Dragonkin'?'#5e2a6e':'#2e1a3a';
   var wmat=new THREE.MeshStandardMaterial({color:new THREE.Color(wcol),roughness:0.6,
     transparent:L.being==='Fairy'||L.being==='Angel',opacity:L.being==='Fairy'?0.55:0.94,side:THREE.DoubleSide});
   for(var f=0;f<4;f++){ // layered feathers / membrane lobes sweeping up and out
    var fe=ellipsoid(0.15,wcol,0.28*s+f*0.05*s,0.16-f*0.11,-0.03-f*0.02,wing,2.1-f*0.28,0.42,0.10);
    fe.material=wmat;fe.rotation.z=s*(0.55-f*0.30)}
   parts[s<0?'wingL':'wingR']=wing;
  });
 }
 if(['Werewolf','Hybrid','Dragonkin'].indexOf(L.being)>=0){
  [-1,1].forEach(function(s){var ear2=cone(0.027,0.10,L.hairCol,0.058*s,1.85,-0.01,trait,9);
   ear2.rotation.z=-s*0.22;paint(ear2,hairMat);
   cone(0.015,0.058,'#d8a8b0',0.058*s,1.84,0.012,trait,8).rotation.z=-s*0.22});
  for(var ts=0;ts<4;ts++){var tseg=cyl(0.026-ts*0.004,0.021-ts*0.004,0.20,L.hairCol,0,0.96-ts*0.10,-0.17-ts*0.11,trait,9);
   tseg.rotation.x=0.85-ts*0.18;paint(tseg,hairMat)}
  if(L.being==='Dragonkin')ellipsoid(0.05,'#7a3aff',0,0.56,-0.58,trait,0.25,1.3,0.8); // tail spade
 }
 if(alien){[-1,1].forEach(function(s){var an=cyl(0.005,0.005,0.14,skin,0.034*s,1.88,0,trait,7);
   an.rotation.z=-s*0.3;paint(an,skinMat);ellipsoid(0.015,'#2affc8',0.055*s,1.95,0,trait)})}
 if(L.being==='Dragonkin'){[-1,1].forEach(function(s){var hn=cone(0.018,0.14,'#e8dcc0',0.062*s,1.86,-0.03,trait,9);
   hn.rotation.z=-s*0.45;hn.rotation.x=-0.35})}
 if(L.being==='Mermaid'){
  var tailM=cone(0.165,0.94,'#1598a8',0,0.47,-0.02,trait,18);tailM.rotation.x=Math.PI;tailM.scale.z=0.70;
  [-1,1].forEach(function(s){var fin=ellipsoid(0.12,'#2ad4c8',0.12*s,0.06,-0.05,trait,1.5,0.55,0.16);fin.rotation.z=s*0.5});
  for(var sc=0;sc<10;sc++)ellipsoid(0.025,'#7ef0e0',(sr()-0.5)*0.16,0.25+sr()*0.5,0.085,trait,1,0.7,0.3);
 }
 if(L.being==='Robot'){[-1,1].forEach(function(s){var disc=cyl(0.032,0.032,0.018,'#39434e',0.090*s,1.70,0,trait,16);disc.rotation.z=Math.PI/2});
  cyl(0.0045,0.0045,0.12,'#39434e',0,1.88,0,trait,7);ellipsoid(0.014,'#35e0ff',0,1.95,0,trait)}
 if(L.being==='Ghost'){g.traverse(function(o){if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=0.68}})}
 // transform snout (hidden until X) — wolf-like, only when transformed
 var snout=new THREE.Group();snout.position.set(0,-0.046,0.075);head.add(snout);snout.visible=false;parts.snout=snout;
 paint(ellipsoid(0.038,L.hairCol,0,0,0.038,snout,0.95,0.72,1.5),hairMat);
 ellipsoid(0.015,'#17120e',0,0.015,0.098,snout,1.15,0.75,0.7);
 g.userData.parts=parts;g.userData.phase=rand(0,6.28);
 g.userData.height=1.81; // tall slender adult scale vs cars/doors
 return g;
}
/* ---------- real 3D human models (MakeHuman CC0 via Ara 3D Gen) ----------
   Player, NPCs and the creator use real rigged human GLB models (woman +
   man base models, Idle/Walk/Run clips), embedded gzip+base64 in
   js/models/ so PC/Android/offline all work with no network. Variation:
   skin/hair/outfit/shoe material tints, body width/height scale, plus
   supernatural trait add-ons on the human base. See ASSETS-LICENSE.md. */
var humanModels={},humanWaiters=[],humanLoadStarted=false;
function decodeModel(b64){
 var bin=atob(b64),bytes=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 var raw=window.pako?pako.ungzip(bytes):bytes;
 return raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
}
function loadHumanModels(){
 if(humanLoadStarted)return;humanLoadStarted=true;
 if(!window.ARMY_HUMAN_MODELS||!THREE.GLTFLoader){humanModels.error=true;flushHumanWaiters();return}
 var loader=new THREE.GLTFLoader(),pending=2;
 ['woman','man'].forEach(function(key){
  try{
   loader.parse(decodeModel(window.ARMY_HUMAN_MODELS[key]),'',function(gltf){
    humanModels[key]=gltf;if(--pending===0)flushHumanWaiters();
   },function(err){humanModels.error=true;if(--pending===0)flushHumanWaiters()});
  }catch(e){humanModels.error=true;if(--pending===0)flushHumanWaiters()}
 });
}
function flushHumanWaiters(){
 var w=humanWaiters;humanWaiters=[];
 w.forEach(function(fn){fn()});
}
function tintMat(m,color,amt){
 var c=m.clone();
 if(color){var t=new THREE.Color(color);c.color=new THREE.Color(0xffffff).lerp(t,amt===undefined?1:amt)}
 return c;
}
function attachHumanModel(g,L){
 var key=L.gender==='Man'?'man':'woman';
 var src=humanModels[key]||humanModels.woman||humanModels.man;
 if(!src){ // load failed: procedural fallback so nobody is invisible
  var fb=makeProceduralPerson(L);g.add(fb);g.userData.parts=fb.userData.parts;return;
 }
 var model=THREE.SkeletonUtils.clone(src.scene);
 var skin=L.being==='Ghost'?'#dfeeff':L.being==='Alien'?'#7fd8a8':L.being==='Robot'?'#b9c4ce':L.being==='Vampire'?'#f2e2da':L.skin;
 var top=L.outfit==='Hero suit'?'#c9183a':L.top;
 model.traverse(function(o){
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;
  var mats=Array.isArray(o.material)?o.material:[o.material];
  var out=mats.map(function(m){
   var n=(m.name||'').toLowerCase();
   if(n.indexOf('skin')>=0)return tintMat(m,skin,0.82);
   if(n.indexOf('hair')>=0||n.indexOf('eyebrow')>=0)return tintMat(m,L.hair==='Bald'?'#000000':L.hairCol,0.9);
   if(n.indexOf('outfit')>=0)return tintMat(m,top,0.78);
   if(n.indexOf('shoe')>=0){var sm=tintMat(m,L.shoes,1);sm.transparent=true;sm.opacity=0;sm.depthWrite=false;return sm} // base shoe hidden; chunky sneaker replaces it
   return m.clone();
  });
  o.material=Array.isArray(o.material)?out:out[0];
  if(L.being==='Ghost'){out.forEach(function(m){m.transparent=true;m.opacity=0.66})}
 });
 var bodyW={Slim:0.90,Average:1.0,Curvy:1.14,Muscular:1.16,Big:1.34}[L.body]||1.0;
 var heightScale=(key==='man'?0.99:1.06)*(L.being==='Alien'?1.05:1);
 var fit=clamp(L.fitness===undefined?35:L.fitness,0,100);
 bodyW*=1+(fit-35)*0.0016; // muscle bulk grows with fitness
 model.scale.set(bodyW,heightScale,bodyW);
 model.position.y=0; // soles rest exactly on the ground (no float/sink)
 g.userData.baseScale={x:bodyW,y:heightScale,z:bodyW};g.userData.fitness=fit;g.userData.fitness0=fit;
 g.add(model);
 g.userData.model=model;
 var mixer=new THREE.AnimationMixer(model);
 var clips={};
 (src.animations||[]).forEach(function(c){clips[c.name.toLowerCase()]=c});
 g.userData.mixer=mixer;g.userData.clips=clips;g.userData.clipName=null;
 setPersonClip(g,'idle',1);
 addSneakers(g,L);addAbsPanel(g,L);storeBones(g);
 addBeingTraits(g,L);
}

/* Chunky visible sneakers bolted to the foot bones: white sole + toe cap,
   shoe-colour upper, laces. The base models' own shoes are small/dark and
   read as "no feet" in screenshots, so these make feet unmissable and give
   a clear sole line for ground contact. Foot-bone local axes (both models):
   +Y toward the toes, +Z up, X sideways. */
function addSneakers(g,L){
 var model=g.userData.model;if(!model)return;
 var soleM=new THREE.MeshStandardMaterial({color:0xf7f7f7,roughness:0.55});
 var upperM=new THREE.MeshStandardMaterial({color:new THREE.Color(L.shoes||'#e23b3b'),roughness:0.6});
 var laceM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.8});
 ['LeftFoot','RightFoot'].forEach(function(boneName){
  var bone=model.getObjectByName(boneName);if(!bone)return;
  var shoe=new THREE.Group();bone.add(shoe);
  var sole=box(0.13,0.32,0.04,0xf7f7f7,0,0.05,-0.064,shoe);sole.material=soleM;
  var upper=ellipsoid(0.066,L.shoes||'#e23b3b',0,0.055,-0.005,shoe,1.0,2.5,0.95);upper.material=upperM;
  var toe=ellipsoid(0.06,0xf7f7f7,0,0.175,-0.025,shoe,1.05,1.2,0.8);toe.material=soleM;
  var heel=box(0.115,0.07,0.10,L.shoes||'#e23b3b',0,-0.085,-0.012,shoe);heel.material=upperM;
  for(var i=0;i<3;i++){var lace=box(0.075,0.022,0.014,0xffffff,0,0.03+i*0.05,0.048-i*0.008,shoe);lace.material=laceM}
  shoe.traverse(function(o){if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
 });
}
/* Abs definition panel on the stomach: skin-tone canvas with six-pack
   shading whose opacity grows with fitness. Tasteful athletic look. */
function absTexture(skin){
 return canvasTex(128,160,function(g,w,h){
  g.clearRect(0,0,w,h);
  g.fillStyle=skin;
  g.beginPath();g.ellipse(w/2,h/2,w*0.46,h*0.48,0,0,7);g.fill();
  g.strokeStyle='rgba(60,30,18,0.85)';g.lineWidth=5;g.lineCap='round';
  g.beginPath();g.moveTo(w/2,14);g.lineTo(w/2,h-14);g.stroke();
  [0.30,0.52,0.74].forEach(function(f){
   g.beginPath();g.moveTo(w*0.16,h*f);g.quadraticCurveTo(w/2,h*f+10,w*0.84,h*f);g.stroke()});
  g.strokeStyle='rgba(60,30,18,0.55)';g.lineWidth=4;
  g.beginPath();g.moveTo(w*0.14,16);g.quadraticCurveTo(w*0.06,h/2,w*0.16,h-16);g.stroke();
  g.beginPath();g.moveTo(w*0.86,16);g.quadraticCurveTo(w*0.94,h/2,w*0.84,h-16);g.stroke();
  g.fillStyle='rgba(255,255,255,0.20)';
  [0.20,0.42,0.64].forEach(function(f){[-1,1].forEach(function(sd){
   g.beginPath();g.ellipse(w/2+sd*w*0.19,h*f,w*0.13,h*0.075,0,0,7);g.fill()})});
 },1,1);
}
function addAbsPanel(g,L){
 var model=g.userData.model;if(!model)return;
 var spine=model.getObjectByName('Spine1')||model.getObjectByName('Spine');if(!spine)return;
 var skin=L.being==='Ghost'?'#dfeeff':L.being==='Alien'?'#7fd8a8':L.being==='Robot'?'#b9c4ce':L.being==='Vampire'?'#f2e2da':L.skin;
 var fit=clamp(L.fitness===undefined?35:L.fitness,0,100);
 var m=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.27),
  new THREE.MeshStandardMaterial({map:absTexture(skin),transparent:true,
   opacity:clamp((fit-20)/85,0,1),roughness:0.75,polygonOffset:true,polygonOffsetFactor:-2}));
 m.position.set(0,0.01,0.166);m.rotation.x=-0.06;m.frustumCulled=false;
 spine.add(m);g.userData.absPanel=m;
}
function applyFitness(g,fit){
 fit=clamp(fit,0,100);g.userData.fitness=fit;
 if(g.userData.absPanel)g.userData.absPanel.material.opacity=clamp((fit-20)/85,0,1);
 if(g.userData.model&&g.userData.baseScale){
  var f0=g.userData.fitness0===undefined?fit:g.userData.fitness0;
  var sx=g.userData.baseScale.x*(1+(fit-35)*0.0016)/(1+(f0-35)*0.0016);
  g.userData.model.scale.x=sx;g.userData.model.scale.z=sx;
 }
}
function storeBones(g){
 var model=g.userData.model;if(!model)return;
 g.userData.bones={
  footL:model.getObjectByName('LeftFoot'),footR:model.getObjectByName('RightFoot'),
  toeL:model.getObjectByName('LeftToeBase'),toeR:model.getObjectByName('RightToeBase'),
  handL:model.getObjectByName('LeftHand'),handR:model.getObjectByName('RightHand'),
  foreL:model.getObjectByName('LeftForeArm'),foreR:model.getObjectByName('RightForeArm')};
 g.userData.groundLift=0;
}
function setPersonClip(g,name,rate){
 var u=g.userData;if(!u.mixer||u.clipName===name)return;
 var clip=u.clips[name]||u.clips.idle;if(!clip)return;
 if(u.action)u.action.fadeOut(0.18);
 u.action=u.mixer.clipAction(clip);u.action.reset().fadeIn(0.18).play();
 u.clipName=name;
}
function addBeingTraits(g,L){
 var trait=new THREE.Group();g.add(trait);g.userData.trait=trait;
 var headY=1.72;
 if(L.being==='Angel'||L.being==='Fairy'||L.being==='Dragonkin'){
  [-1,1].forEach(function(s){
   var wing=ellipsoid(0.34,L.being==='Dragonkin'?'#7a2a3a':L.being==='Fairy'?'#bfeaff':'#ffffff',
    0.34*s,1.42,-0.20,trait,1.5,0.62,0.10);
   wing.rotation.z=s*0.55;
   if(s<0)g.userData.parts.wingL=wing;else g.userData.parts.wingR=wing;
  });
 }
 if(L.being==='Alien'){[-1,1].forEach(function(s){
  var an=cyl(0.006,0.006,0.16,'#7fd8a8',0.05*s,headY+0.10,0,trait,7);an.rotation.z=-s*0.3;
  ellipsoid(0.02,'#2affc8',0.075*s,headY+0.19,0,trait);})}
 if(L.being==='Dragonkin'){[-1,1].forEach(function(s){
  var hn=cone(0.022,0.17,'#e8dcc0',0.08*s,headY+0.06,-0.03,trait,9);
  hn.rotation.z=-s*0.45;hn.rotation.x=-0.35;})}
 if(L.being==='Robot'){[-1,1].forEach(function(s){
  var disc=cyl(0.04,0.04,0.02,'#39434e',0.11*s,headY-0.05,0,trait,16);disc.rotation.z=Math.PI/2;});
  cyl(0.005,0.005,0.14,'#39434e',0,headY+0.14,0,trait,7);
  ellipsoid(0.018,'#35e0ff',0,headY+0.23,0,trait);}
 if(L.acc==='Cap'||L.acc==='Hat'){
  cyl(0.115,0.125,0.07,L.top,0,headY+0.075,0,trait,18);
  if(L.acc==='Cap')box(0.16,0.02,0.12,L.top,0,headY+0.045,0.15,trait);
  else cyl(0.20,0.20,0.015,L.top,0,headY+0.045,0,trait,20);
 }
 if(L.acc==='Glasses'||L.acc==='Sunglasses'){
  var gm=L.acc==='Sunglasses'?'#14181e':'#2a2a33';
  [-1,1].forEach(function(s){box(0.055,0.04,0.012,gm,0.042*s,headY-0.02,0.105,trait)});
  box(0.03,0.008,0.01,gm,0,headY-0.015,0.105,trait);
 }
 if(L.acc==='Backpack')box(0.30,0.42,0.16,L.bottom,0,1.28,-0.22,trait);
}
function makePerson(L){
 L=Object.assign({},look,L||{});
 var g=new THREE.Group();g.userData.look=L;
 g.userData.phase=rand(0,6.28);g.userData.height=1.78;g.userData.lastT=0;
 // compatible dummy parts (punch/snout/wing code paths)
 var dummy=function(){return new THREE.Group()};
 g.userData.parts={legL:{hip:dummy(),knee:dummy()},legR:{hip:dummy(),knee:dummy()},
  armL:{sh:dummy(),el:dummy()},armR:{sh:dummy(),el:dummy()},
  torso:dummy(),head:dummy(),snout:dummy()};
 g.userData.parts.snout.visible=false;
 loadHumanModels();
 if(humanModels.woman||humanModels.man||humanModels.error)attachHumanModel(g,L);
 else humanWaiters.push(function(){attachHumanModel(g,L)});
 return g;
}

function animatePerson(p,t,speed){
 var pt=p.userData.parts;if(!pt)return;
 if(p.userData.mixer){
  var dt=Math.min(0.05,Math.max(0,t-(p.userData.lastT||t)));p.userData.lastT=t;
  var clip=speed>3.4?'run':speed>0.25?'walk':'idle';
  setPersonClip(p,clip);
  if(p.userData.action)p.userData.action.timeScale=clip==='walk'?clamp(speed/1.7,0.6,1.7):clip==='run'?clamp(speed/5.5,0.7,1.5):1;
  p.userData.mixer.update(dt);
  groundClampFeet(p,dt);
  if(pt.wingL&&pt.wingR){var flap=Math.sin(t*6.5+p.userData.phase)*0.30;
   pt.wingL.rotation.z=0.55+flap;pt.wingR.rotation.z=-0.55-flap}
  return;
 }
 var run=clamp(speed/7,0,1.6),ph=t*(4.4+run*4.6)+p.userData.phase;
 var sw=speed>0.25?Math.sin(ph)*0.58*clamp(run,0.35,1.2):0;
 pt.legL.hip.rotation.x=sw;pt.legR.hip.rotation.x=-sw;
 pt.legL.knee.rotation.x=Math.max(0,-Math.cos(ph))*0.85*clamp(run,0,1.2);
 pt.legR.knee.rotation.x=Math.max(0,Math.cos(ph))*0.85*clamp(run,0,1.2);
 pt.armL.sh.rotation.x=-sw*0.8;pt.armR.sh.rotation.x=sw*0.8;
 pt.armL.el.rotation.x=-0.18-Math.max(0,Math.cos(ph))*0.55*run;
 pt.armR.el.rotation.x=-0.18-Math.max(0,-Math.cos(ph))*0.55*run;
 pt.torso.position.y=0.97+(speed>0.25?Math.abs(Math.sin(ph))*0.035:Math.sin(t*1.6+p.userData.phase)*0.006);
 pt.torso.rotation.y=sw*0.12;pt.torso.rotation.x=speed>0.25?0.06*run:0;
 pt.head.rotation.y=Math.sin(t*0.55+p.userData.phase)*0.10;
 pt.head.rotation.x=speed>0.25?-0.04:Math.sin(t*0.8+p.userData.phase)*0.02;
 if(pt.wingL){var flap=Math.sin(t*6.5+p.userData.phase)*0.38;
  pt.wingL.rotation.z=flap;pt.wingR.rotation.z=-flap}
}


/* Foot/ground collision: after the walk/run/idle clip poses the legs, check
   the lowest toe/ankle against the group's ground plane and lift the model
   just enough that soles never sink or clip through the floor. Lift only —
   airborne run frames are never pulled down. Smoothed + capped. */
var _fv=new THREE.Vector3();
function groundClampFeet(p,dt){
 var b=p.userData.bones,model=p.userData.model;
 if(!b||!model||!b.toeL)return;
 var lowest=1e9;
 [[b.toeL,0.058],[b.toeR,0.058],[b.footL,0.088],[b.footR,0.088]].forEach(function(pair){
  if(!pair[0])return;
  pair[0].getWorldPosition(_fv);
  lowest=Math.min(lowest,_fv.y-pair[1]);
 });
 if(lowest>1e8)return;
 var sink=p.position.y-lowest; // >0 means a sole is under the floor
 var target=sink>0.004?Math.min(0.14,sink):0;
 var cur=p.userData.groundLift||0;
 cur+=(target-cur)*Math.min(1,dt*16);
 p.userData.groundLift=cur;
 model.position.y=cur;
}
var NPC_NAMES=['Rico','Devon','Maya','Jada','Marcus','Priya','Kenji','Sofia','Omar','Lena','Diego','Aisha','Tom','Nina','Carlos','Mei','Jamal','Rosa','Ivy','Hassan','Grace','Leo','Zara','Sam'];
function randomLook(r,era){
 var L={gender:pick(GENDERS),skin:pick(SKINS.slice(0,8)),body:pick(BODIES),being:'Human',
  hair:pick(HAIRS),hairCol:pick(HAIR_COLS.slice(0,10)),eyes:pick(EYE_COLS),outfit:pick(OUTFITS.slice(0,6)),
  top:pick(CLOTH),bottom:pick(CLOTH),shoes:pick(CLOTH),acc:pick(ACCS),fitness:Math.round(rand(8,78))};
 if(era==='alien'||era==='future2500'){L.being=pick(['Alien','Human','Robot','Human']);if(L.being==='Alien')L.skin=pick(['#8ad7a8','#8ad7ff','#c9a7ff'])}
 if(['gods_war','goddess_war','myth','continuum'].indexOf(era)>=0)L.being=pick(['Angel','Fairy','Dragonkin','Human','Witch']);
 if(Math.random()<0.10)L.being=pick(['Werewolf','Vampire','Hybrid','Witch','Fairy']);
 if(era&&['dinosaur','stone','bronze','iron','wild_west','medieval'].indexOf(era)>=0){L.outfit='Era clothes';L.top=pick(['#8a6544','#6e5638','#a07a4e','#7a4a2a']);L.bottom='#5e4a30'}
 return L;
}

/* ---------- cars ---------- */
function makeCar(color,opts){
 opts=opts||{};var g=new THREE.Group();
 var bodyCol=opts.police?'#f2f4f8':opts.taxi?'#ffd23f':opts.ambulance?'#ffffff':opts.fire?'#d92323':color;
 var paintMat=PHOTO?new THREE.MeshPhysicalMaterial({color:new THREE.Color(bodyCol),metalness:0.25,roughness:0.34,clearcoat:0.8,clearcoatRoughness:0.22}):new THREE.MeshStandardMaterial({color:new THREE.Color(bodyCol),metalness:0.55,roughness:0.32});
 var glassMat=new THREE.MeshStandardMaterial({color:0x16283c,metalness:0.65,roughness:0.12});
 var trimMat=new THREE.MeshStandardMaterial({color:0x1c2028,roughness:0.7});
 function B(w,h,d,x,y,z,m){var b=box(w,h,d,bodyCol,x,y,z,g);if(m)b.material=m;return b}
 function E(r,x,y,z,sx,sy,sz,m){var e=ellipsoid(r,bodyCol,x,y,z,g,sx,sy,sz);e.material=m||paintMat;return e}
 // realistic sedan proportions: long hood, cabin set back, trunk, wheel arches
 B(1.82,0.42,4.55,0,0.52,0,paintMat);                       // lower body
 E(0.62,0,0.66,1.72,1.42,0.42,1.25);                        // rounded hood
 var hoodSlope=B(1.66,0.10,1.35,0,0.82,1.55,paintMat);hoodSlope.rotation.x=0.10;
 E(0.58,0,0.72,-1.78,1.45,0.48,0.95);                       // trunk deck
 var cabin=B(1.58,0.52,2.05,0,1.02,-0.28,glassMat);         // glasshouse
 E(0.55,0,1.24,-0.30,1.42,0.42,1.85);                       // roof
 var shield=B(1.50,0.62,0.06,0,1.02,0.78,glassMat);shield.rotation.x=-0.42;  // windshield
 var rearGlass=B(1.46,0.55,0.06,0,1.04,-1.34,glassMat);rearGlass.rotation.x=0.40;
 [-1,1].forEach(function(s){
  B(0.05,0.40,0.85,s*0.80,1.04,0.18,glassMat);             // front side glass
  B(0.05,0.40,0.78,s*0.80,1.04,-0.78,glassMat);            // rear side glass
  B(0.06,0.46,0.09,s*0.80,1.02,-0.32,paintMat);            // B-pillar
  B(0.04,0.035,0.30,s*0.93,0.82,0.30,trimMat);             // door handles
  B(0.04,0.035,0.30,s*0.93,0.82,-0.72,trimMat);
  B(0.03,0.30,0.035,s*0.925,0.62,-0.28,trimMat);           // door shut line
  var mirror=E(0.09,s*0.98,1.08,0.62,0.55,0.75,1.15);      // side mirror
  B(0.10,0.04,0.05,s*0.88,1.02,0.62,trimMat);
  // headlights / taillights with lenses
  E(0.11,s*0.62,0.68,2.24,1.55,0.72,0.45,new THREE.MeshStandardMaterial({color:0xfff3c4,emissive:0xffdf8a,emissiveIntensity:0.55,roughness:0.2}));
  E(0.10,s*0.62,0.72,-2.24,1.6,0.62,0.4,new THREE.MeshStandardMaterial({color:0xc9182a,emissive:0x8a0f1e,emissiveIntensity:0.5,roughness:0.25}));
 });
 B(1.30,0.20,0.07,0,0.52,2.27,trimMat);                     // grille
 for(var gs=-3;gs<=3;gs++)B(0.035,0.16,0.03,gs*0.17,0.52,2.31,new THREE.MeshStandardMaterial({color:0xc8d0da,metalness:0.8,roughness:0.25}));
 B(1.86,0.20,0.34,0,0.34,2.18,trimMat);B(1.86,0.20,0.34,0,0.34,-2.18,trimMat); // bumpers
 B(0.52,0.15,0.03,0,0.42,2.37,new THREE.MeshStandardMaterial({color:0xf5f5f5,roughness:0.5})); // plate
 B(0.52,0.15,0.03,0,0.48,-2.37,new THREE.MeshStandardMaterial({color:0xf5f5f5,roughness:0.5}));
 var exhaust=cyl(0.045,0.045,0.22,'#8a9098',0.62,0.24,-2.32,g,10);exhaust.rotation.x=Math.PI/2;
 var wheels=[];
 if(!opts.hover){[[-0.88,1.48],[0.88,1.48],[-0.88,-1.48],[0.88,-1.48]].forEach(function(p){
   var arch=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.055,8,20,Math.PI),trimMat);
   arch.position.set(p[0]*1.02,0.40,p[1]);arch.rotation.y=Math.PI/2;g.add(arch); // wheel arch
   var tire=cyl(0.365,0.365,0.24,'#14161c',p[0],0.365,p[1],g,24);tire.rotation.z=Math.PI/2;
   tire.material=new THREE.MeshStandardMaterial({color:0x14161c,roughness:0.95});
   var rim=cyl(0.205,0.205,0.25,'#c8d0da',p[0],0.365,p[1],g,18);rim.rotation.z=Math.PI/2;
   rim.material=new THREE.MeshStandardMaterial({color:0xc8d0da,metalness:0.85,roughness:0.28});
   for(var spoke=0;spoke<5;spoke++){var sp=box(0.26,0.055,0.16,'#9aa4ae',p[0],0.365,p[1],g);
     sp.rotation.x=spoke/5*Math.PI*2;sp.material=rim.material;wheels.push(sp)}
   wheels.push(tire,rim)});}
 else{[-1.5,0,1.5].forEach(function(z){var glow=cyl(0.55,0.7,0.1,'#5ff2ff',0,0.16,z,g,18);glow.material=mat('#5ff2ff',{emissive:0x1a9ec9,emissiveIntensity:1.4})});
   B(2.3,0.09,0.7,0,0.85,-2.15,paintMat)}
 if(opts.classic){E(0.5,0,0.78,1.85,1.55,0.5,1.0);[-0.78,0.78].forEach(function(x){ellipsoid(0.13,'#e8ecf2',x,0.80,2.28,g,1,1,0.6)});
   B(1.9,0.10,0.18,0,0.42,2.32,new THREE.MeshStandardMaterial({color:0xd8dee6,metalness:0.9,roughness:0.2}))}
 if(opts.police){B(1.84,0.26,4.57,0,0.60,0,new THREE.MeshStandardMaterial({color:0x1c3a7e,metalness:0.4,roughness:0.4}));
   B(0.52,0.13,0.36,-0.30,1.42,-0.28,new THREE.MeshStandardMaterial({color:0xff2a2a,emissive:0xaa1020,emissiveIntensity:0.9}));
   B(0.52,0.13,0.36,0.30,1.42,-0.28,new THREE.MeshStandardMaterial({color:0x2a6eff,emissive:0x1040aa,emissiveIntensity:0.9}));
   var s=textSprite('POLICE','#ffffff',0.8);s.position.set(0,1.95,0);g.add(s)}
 if(opts.taxi){B(0.66,0.20,0.32,0,1.44,-0.28,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffe9a8,emissiveIntensity:0.35}));
   var s2=textSprite('TAXI','#222222',0.7);s2.position.set(0,1.95,0);g.add(s2)}
 if(opts.ambulance){B(1.84,0.18,4.57,0,0.58,0,new THREE.MeshStandardMaterial({color:0xe23b3b,roughness:0.4}));
   B(0.16,0.5,0.05,0,0.78,2.30,new THREE.MeshStandardMaterial({color:0xe23b3b}));
   B(0.5,0.16,0.05,0,0.78,2.30,new THREE.MeshStandardMaterial({color:0xe23b3b}))}
 if(opts.fire){B(1.78,0.85,2.7,0,1.02,-0.85,paintMat);
   for(var rung=0;rung<8;rung++)B(0.46,0.035,0.06,0,1.56,-2.0+rung*0.42,new THREE.MeshStandardMaterial({color:0xe8ecf2,metalness:0.7,roughness:0.3}));
   [-0.24,0.24].forEach(function(x){B(0.05,0.06,3.3,x,1.56,-0.55,new THREE.MeshStandardMaterial({color:0xe8ecf2,metalness:0.7,roughness:0.3}))})}
 g.userData={wheels:wheels,hover:!!opts.hover,police:!!opts.police,taxi:!!opts.taxi,ambulance:!!opts.ambulance,fire:!!opts.fire,
   speed:0,angle:0,damage:0,smoke:0,color:bodyCol};
 return g;
}

function makeDino(scale,color){
 // sauropod-like: barrel body, tapered neck/tail segments, jaw, teeth, toes
 var g=new THREE.Group();
 var hide=new THREE.MeshStandardMaterial({color:new THREE.Color(color),roughness:0.92});
 var belly=new THREE.MeshStandardMaterial({color:new THREE.Color(color).multiplyScalar(1.25),roughness:0.95});
 function E(r,x,y,z,sx,sy,sz,m){var e=ellipsoid(r,color,x,y,z,g,sx,sy,sz);e.material=m||hide;return e}
 E(1.35,0,2.05,-0.2,0.92,0.88,1.75);                 // barrel torso
 E(1.05,0,1.78,0.15,0.88,0.78,1.55,belly);           // belly
 E(0.95,0,2.25,1.55,0.85,0.85,0.95);                 // shoulders
 for(var n=0;n<5;n++){var t=n/4;                     // rising tapered neck
  var seg=cyl(0.52-t*0.24,0.60-t*0.24,0.95,color,0,2.65+t*1.55,2.05+t*1.15,g,13);
  seg.rotation.x=0.62;seg.material=hide}
 var headG=new THREE.Group();headG.position.set(0,4.42,3.55);g.add(headG);
 var skull=ellipsoid(0.42,color,0,0,0.1,headG,0.72,0.78,1.45);skull.material=hide;
 var jaw=ellipsoid(0.34,color,0,-0.24,0.28,headG,0.66,0.45,1.35);jaw.material=belly;
 [-1,1].forEach(function(s){
  ellipsoid(0.085,'#f2ead8',0.24*s,0.14,0.38,headG,0.7,1,1);
  ellipsoid(0.045,'#141210',0.27*s,0.14,0.44,headG,0.6,1,1);
  ellipsoid(0.035,'#2e2a24',0.10*s,0.10,0.68,headG,1,0.7,0.7); // nostril
  cone(0.09,0.30,'#e8dcc0',0.20*s,0.38,-0.12,headG,8);          // brow hornlet
 });
 for(var tooth=0;tooth<7;tooth++)[-1,1].forEach(function(s){
  var tt=cone(0.028,0.11,'#f7f2e2',0.17*s,-0.20,0.05+tooth*0.11,headG,6);tt.rotation.x=Math.PI});
 for(var tl=0;tl<6;tl++){var tt2=tl/5;               // long tapering tail
  var tseg=cyl(0.55-tt2*0.42,0.62-tt2*0.44,1.05,color,0,2.15-tt2*0.85,-2.15-tt2*2.6,g,12);
  tseg.rotation.x=Math.PI/2-0.28;tseg.material=hide}
 [[-0.78,1.35],[0.78,1.35],[-0.82,-1.55],[0.82,-1.55]].forEach(function(p){
  var upper=cyl(0.46,0.36,1.25,color,p[0],1.35,p[1],g,13);upper.material=hide;
  var lower=cyl(0.34,0.30,0.95,color,p[0],0.52,p[1],g,13);lower.material=hide;
  ellipsoid(0.34,color,p[0],0.16,p[1]+0.10,g,1,0.5,1.25).material=hide; // foot
  for(var toe=-1;toe<=1;toe++)cone(0.07,0.22,'#e8dcc0',p[0]+toe*0.20,0.10,p[1]+0.48,g,7).rotation.x=Math.PI/2.3;
 });
 for(var i=0;i<7;i++)cone(0.20,0.5,'#e8dcc0',0,3.18-i*0.10,1.55-i*0.62,g,8); // back plates
 for(var spot=0;spot<14;spot++)ellipsoid(rand(0.12,0.26),color,rand(-1,1),rand(2.2,3.0),rand(-1.8,1.6),g,1,0.35,1).material=belly;
 g.scale.setScalar(scale||1);return g;
}
/* Realistic quadruped animals: dog / cat with chest, neck, muzzle, ears,
   four jointed legs with paws, curved tail. No ball pets. */
/* Realistic quadruped animals: dog / cat with chest, neck, muzzle, ears,
   four jointed legs with paws, curved tail. No ball pets. */
function makeAnimal(species,coat,accent){
 species=species||'dog';coat=coat||'#8a5a33';accent=accent||'#f2e4d2';
 var cat=species==='cat';
 var g=new THREE.Group();
 var fur=new THREE.MeshStandardMaterial({color:new THREE.Color(coat),roughness:0.72});
 var cream=new THREE.MeshStandardMaterial({color:new THREE.Color(accent),roughness:0.72});
 function E(r,x,y,z,sx,sy,sz,m,parent){var e=ellipsoid(r,coat,x,y,z,parent||g,sx,sy,sz);e.material=m||fur;return e}
 var bodyY=cat?0.40:0.56, bodyL=cat?0.62:0.98;
 E(cat?0.23:0.31,0,bodyY,0,0.82,0.86,cat?1.45:bodyL/0.29*0.5);                    // ribcage / torso
 E(cat?0.21:0.28,0,bodyY+0.02,bodyL*0.34,0.88,0.92,0.98);                // chest/shoulders
 E(cat?0.20:0.27,0,bodyY+0.03,-bodyL*0.36,0.92,0.94,0.95);               // hips
 E(cat?0.17:0.22,0,bodyY-0.10,0.02,0.72,0.72,1.55,cream);                // belly
 if(!cat)E(0.20,0,bodyY+0.10,bodyL*0.30,0.8,0.75,1.0,cream);    // dog chest patch
 var neck=cyl(cat?0.085:0.115,cat?0.11:0.15,cat?0.22:0.30,coat,0,bodyY+0.17,bodyL*0.52,g,12);
 neck.rotation.x=0.65;neck.material=fur;
 var headG=new THREE.Group();headG.position.set(0,bodyY+(cat?0.30:0.38),bodyL*0.66);g.add(headG);
 E(cat?0.138:0.172,0,0,0,0.92,0.94,1.02,null,headG);            // skull
 E(cat?0.088:0.112,0,-0.042,cat?0.098:0.15,0.84,0.72,1.22,cream,headG); // muzzle
 E(0.038,0,-0.014,cat?0.178:0.272,1.08,0.74,0.65,
   new THREE.MeshStandardMaterial({color:0x1c1512,roughness:0.35}),headG); // nose
 box(cat?0.042:0.06,0.007,0.012,'#3a2620',0,-0.078,cat?0.168:0.245,headG);   // mouth
 [-1,1].forEach(function(s){
  ellipsoid(cat?0.027:0.031,'#f7f2e8',0.070*s,0.042,cat?0.110:0.136,headG,1,1.08,0.6);
  ellipsoid(cat?0.018:0.020,cat?'#7ac86a':'#3a2413',0.070*s,0.042,cat?0.128:0.156,headG,cat?0.55:1,1.08,0.5);
  ellipsoid(0.009,'#0d0b09',0.070*s,0.042,cat?0.138:0.166,headG,cat?0.4:1,1.08,0.5);
  ellipsoid(0.005,'#ffffff',0.078*s,0.055,cat?0.142:0.172,headG,1,1,0.5); // eye glint
  if(cat){var ear=cone(0.055,0.135,coat,0.084*s,0.155,-0.01,headG,9);ear.rotation.z=-s*0.18;ear.material=fur;
   cone(0.031,0.085,'#e8a8b8',0.084*s,0.15,0.014,headG,8).rotation.z=-s*0.18;
   for(var w=0;w<3;w++){var wh=cyl(0.0018,0.0018,0.16,'#ffffff',0.10*s,-0.03+w*0.018,0.13,headG,4);
    wh.rotation.z=s*(1.25-w*0.18);wh.rotation.y=-s*0.35}
  }else{var flop=E(0.092,0.138*s,0.052,-0.02,0.44,1.38,0.76,null,headG);flop.rotation.z=s*0.28} // floppy dog ear
 });
 var legs=[];
 [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(function(p){
  var hip=new THREE.Group();hip.position.set((cat?0.105:0.135)*p[0],bodyY-0.06,(bodyL*0.36)*p[1]);g.add(hip);
  var upper=cyl(cat?0.040:0.058,cat?0.030:0.042,cat?0.17:0.26,coat,0,cat?-0.085:-0.13,0,hip,11);upper.material=fur;
  E(cat?0.045:0.065,0,cat?-0.05:-0.07,-0.01,0.85,1.5,0.95,null,hip); // shoulder/thigh muscle
  var knee=new THREE.Group();knee.position.y=cat?-0.17:-0.26;hip.add(knee);
  var lower=cyl(cat?0.026:0.036,cat?0.020:0.027,cat?0.14:0.20,coat,0,cat?-0.07:-0.10,0,knee,10);lower.material=fur;
  E(cat?0.032:0.045,0,cat?-0.155:-0.215,0.035,0.9,0.55,1.55,cream,knee); // paw
  for(var toe=-1;toe<=1;toe++)ellipsoid(0.011,accent,toe*0.024,cat?-0.17:-0.23,0.085,knee,1,0.7,1.3).material=cream;
  legs.push({hip:hip,knee:knee,front:p[1]>0,side:p[0]});
 });
 var tail=new THREE.Group();tail.position.set(0,bodyY+0.10,-bodyL*0.55);g.add(tail);
 for(var ts=0;ts<4;ts++){
  var tseg=cyl((cat?0.026:0.034)-ts*0.004,(cat?0.030:0.040)-ts*0.004,cat?0.16:0.15,coat,
    0,ts*(cat?0.10:0.055),-ts*0.105,tail,9);
  tseg.rotation.x=cat?0.55:1.05-ts*0.22;tseg.material=ts===3?cream:fur;
 }
 // Sims-pet markings: saddle patch, cheek fluff, forehead blaze
 E(cat?0.16:0.20,0,bodyY+0.16,-0.05,0.78,0.42,1.35,cream);
 [-1,1].forEach(function(s){E(cat?0.055:0.070,0.105*s,-0.055,0.055,0.55,1.05,0.85,cream,headG)});
 E(cat?0.045:0.055,0,0.075,cat?0.105:0.13,0.55,1.15,0.45,cream,headG);
 if(!cat){var collar=new THREE.Mesh(new THREE.TorusGeometry(0.145,0.020,8,20),mat('#c9183a'));
  collar.position.set(0,bodyY+0.20,bodyL*0.50);collar.rotation.x=1.15;g.add(collar);
  ellipsoid(0.028,'#ffd23f',0,bodyY+0.06,bodyL*0.58,g,1,1.15,0.4)}
 g.userData={species:species,legs:legs,tail:tail,head:headG,phase:rand(0,6.28)};
 return g;
}
function animateAnimal(a,t,speed){
 var u=a.userData;if(!u||!u.legs)return;
 var trot=clamp(speed/4,0,1.4),ph=t*(5+trot*5)+u.phase;
 u.legs.forEach(function(l){
  var diag=(l.front?1:-1)*l.side; // diagonal trot pairs
  var sw=speed>0.2?Math.sin(ph)*diag*0.5*clamp(trot,0.3,1.2):0;
  l.hip.rotation.x=sw;
  l.knee.rotation.x=speed>0.2?Math.max(0,Math.cos(ph)*diag)*0.55*trot:0;
 });
 u.tail.rotation.y=Math.sin(t*7+u.phase)*(speed>0.2?0.55:0.3);
 u.head.rotation.y=Math.sin(t*0.7+u.phase)*0.14;
 u.head.rotation.x=speed>0.2?Math.sin(ph*2)*0.04:Math.sin(t*1.3+u.phase)*0.03;
}

/* ---------- REAL animal models (rigged GLB, license-safe) ----------
   Quaternius Ultimate Animated Animals + dinosaurs (CC0 1.0), cat by
   Poly by Google (CC-BY 3.0, static), bear by madtrollstudio (CC-BY 3.0,
   static), hawk by Sherkiz (CC-BY 3.0, rigged Fly). Embedded gzip+base64
   in js/models/animals-a.js + animals-b.js, clips pruned to
   idle/walk/gallop/run/eat/fly, decoded lazily per species and cached.
   No bot-looking procedural animals are presented as realistic; the old
   procedural makeAnimal remains only as a load-error fallback.
   Species with no license-safe rigged model found (rabbit, pig, sheep,
   perched songbird) are honestly not included. See ASSETS-LICENSE.md. */
var ANIMAL_SPECIES=[
 {id:'shiba',name:'Shiba Inu dog',h:0.78,speed:2.6,habitat:'city'},
 {id:'husky',name:'Husky dog',h:0.86,speed:2.8,habitat:'city'},
 {id:'cat',name:'Cat',h:0.44,speed:1.8,habitat:'city',static:true,yawOff:-Math.PI/2},
 {id:'rat',name:'Rat',h:0.30,speed:1.6,habitat:'city'},
 {id:'fox',name:'Fox',h:0.64,speed:2.6,habitat:'wild'},
 {id:'wolf',name:'Wolf',h:0.96,speed:3.0,habitat:'wild'},
 {id:'deer',name:'Deer',h:1.48,speed:2.8,habitat:'wild'},
 {id:'stag',name:'Stag',h:1.92,speed:2.8,habitat:'wild'},
 {id:'bear',name:'Bear',h:1.28,speed:2.0,habitat:'wild',static:true,yawOff:-Math.PI/2},
 {id:'horse',name:'Horse',h:1.86,speed:3.4,habitat:'farm'},
 {id:'whitehorse',name:'White horse',h:1.86,speed:3.4,habitat:'farm'},
 {id:'donkey',name:'Donkey',h:1.38,speed:2.2,habitat:'farm'},
 {id:'alpaca',name:'Alpaca',h:1.72,speed:2.4,habitat:'farm'},
 {id:'cow',name:'Cow',h:1.56,speed:1.8,habitat:'farm'},
 {id:'bull',name:'Bull',h:1.66,speed:2.2,habitat:'farm'},
 {id:'hawk',name:'Hawk',h:0.58,speed:6.5,habitat:'fly',fly:true,yawOff:Math.PI},
 {id:'trex',name:'T-Rex',h:3.4,speed:2.6,habitat:'dino'},
 {id:'raptor',name:'Velociraptor',h:1.7,speed:3.6,habitat:'dino'},
 {id:'triceratops',name:'Triceratops',h:2.4,speed:1.9,habitat:'dino'},
 {id:'stegosaurus',name:'Stegosaurus',h:2.6,speed:1.7,habitat:'dino'},
 {id:'apatosaurus',name:'Apatosaurus',h:4.2,speed:1.5,habitat:'dino'},
 {id:'parasaurolophus',name:'Parasaurolophus',h:2.8,speed:2.2,habitat:'dino'}
];
function speciesById(id){return ANIMAL_SPECIES.filter(function(a){return a.id===id})[0]||ANIMAL_SPECIES[0]}
var animalModels={},animalWaiters={};
function loadAnimalModel(id,cb){
 if(animalModels[id]){cb(animalModels[id]);return}
 if(animalWaiters[id]){animalWaiters[id].push(cb);return}
 animalWaiters[id]=[cb];
 var done=function(gltf){animalModels[id]=gltf||{error:true};
  var w=animalWaiters[id]||[];delete animalWaiters[id];
  w.forEach(function(fn){fn(animalModels[id])})};
 if(!window.ARMY_ANIMAL_MODELS||!window.ARMY_ANIMAL_MODELS[id]||!THREE.GLTFLoader){done(null);return}
 try{
  new THREE.GLTFLoader().parse(decodeModel(window.ARMY_ANIMAL_MODELS[id]),'',done,function(){done(null)});
 }catch(e){done(null)}
}
/* Build a real-animal instance: wrapper group (position/heading/ground),
   inner model normalised to species height, feet at y=0, centred. */
function makeRealAnimal(id,opts){
 opts=opts||{};
 var sp=speciesById(id);
 var g=new THREE.Group();
 g.userData={species:sp.id,speciesName:sp.name,sp:sp,phase:rand(0,6.28),clipName:null,lastT:0,ready:false};
 loadAnimalModel(sp.id,function(gltf){
  if(!gltf||gltf.error){ // honest fallback only if the real model fails
   var fb=makeAnimal(sp.id==='cat'?'cat':'dog','#8a5a33','#f2e4d2');g.add(fb);
   g.userData.fallback=fb;g.userData.ready=true;return;
  }
  var inner=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(gltf.scene):gltf.scene.clone(true);
  inner.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false}});
  var box3=new THREE.Box3().setFromObject(inner);
  var size=box3.getSize(new THREE.Vector3());
  var sc=sp.h/Math.max(size.y,0.001);
  inner.scale.setScalar(sc);
  var box2=new THREE.Box3().setFromObject(inner);
  inner.position.x=-(box2.min.x+box2.max.x)/2;
  inner.position.z=-(box2.min.z+box2.max.z)/2;
  inner.position.y=-box2.min.y;
  var holder=new THREE.Group();holder.add(inner);
  holder.rotation.y=sp.yawOff||0;
  g.add(holder);
  g.userData.inner=holder;g.userData.ready=true;
  if(gltf.animations&&gltf.animations.length){
   var mixer=new THREE.AnimationMixer(inner);
   var clips={};
   gltf.animations.forEach(function(c){clips[c.name.toLowerCase()]=c});
   g.userData.mixer=mixer;g.userData.clips=clips;
   setAnimalClip(g,sp.fly?'fly':'idle');
  }
  if(opts.bonded)addBondedTraits(g,sp);
 });
 return g;
}
function addBondedTraits(g,sp){
 // bonded-creature traits on the realistic base: red collar + gold tag + name
 var collar=new THREE.Mesh(new THREE.TorusGeometry(Math.max(0.13,sp.h*0.17),0.022,8,22),mat(0xc9183a));
 collar.position.set(0,sp.h*0.78,sp.h*0.30);collar.rotation.x=1.15;collar.castShadow=true;g.add(collar);
 var tag=ellipsoid(0.035,'#ffd23f',0,sp.h*0.60,sp.h*0.42,g,1,1.15,0.4);
 tag.material=mat(0xffd23f,{metalness:0.7,roughness:0.25});
 var label=textSprite('🐾 '+sp.name,'#ffd9ec',0.26);label.position.y=sp.h+0.20;g.add(label);
}
function animalClipFor(g,want){
 var clips=g.userData.clips||{};var names=Object.keys(clips);
 var pats={idle:/idle/,walk:/walk/,run:/(gallop|run)/,eat:/eating/,fly:/fly/};
 var pat=pats[want]||/idle/;
 var hit=names.filter(function(n){return pat.test(n)}).sort(function(a,b){return a.length-b.length})[0];
 return hit?clips[hit]:null;
}
function setAnimalClip(g,want){
 var u=g.userData;if(!u.mixer||u.clipName===want)return;
 var clip=animalClipFor(g,want)||animalClipFor(g,'idle')||animalClipFor(g,'fly');
 if(!clip)return;
 if(u.action)u.action.fadeOut(0.2);
 u.action=u.mixer.clipAction(clip);u.action.reset().fadeIn(0.2).play();
 u.clipName=want;
}
function animateRealAnimal(a,t,speed){
 var u=a.userData;if(!u)return;
 if(u.fallback){animateAnimal(u.fallback,t,speed);return}
 if(u.mixer){
  var dt=Math.min(0.05,Math.max(0,t-(u.lastT||t)));u.lastT=t;
  var sp=u.sp;
  var want=sp.fly?'fly':speed>sp.speed*1.45?'run':speed>0.25?'walk':(u.grazing?'eat':'idle');
  setAnimalClip(a,want);
  if(u.action)u.action.timeScale=want==='walk'?clamp(speed/Math.max(0.6,sp.speed*0.55),0.6,1.8):
   want==='run'?clamp(speed/Math.max(1,sp.speed*1.7),0.7,1.6):1;
  u.mixer.update(dt);
 }else if(u.inner){
  // static real models (cat/bear): gentle breathing + trot bob, no fake rig
  var bob=speed>0.25?Math.abs(Math.sin(t*7+u.phase))*0.045:Math.sin(t*1.8+u.phase)*0.008;
  u.inner.position.y=bob;
  u.inner.rotation.x=speed>0.25?Math.sin(t*7+u.phase)*0.05:0;
 }
}
function makePet(){return makeRealAnimal(look.pet||'shiba',{bonded:true})}


/* ---------- world ---------- */
var world=null,district=null,theme=null;
var buildings=[],npcs=[],cars=[],props=[],dinos=[],colliders=[],animals=[];
var portal=null,interior=null,marker=null;
var WORLD_R=118;
var roadXs=[-72,-36,0,36,72]; // shared: buildWorld + district scenery
function clearWorld(){
 if(world){scene.remove(world)}
 world=new THREE.Group();scene.add(world);
 buildings=[];npcs=[];cars=[];props=[];dinos=[];colliders=[];animals=[];portal=null;interior=null;trafficLights=[];
}
function addCollider(x,z,r){colliders.push({x:x,z:z,r:r})}
function addBoxCollider(x,z,hw,hd){colliders.push({x:x,z:z,hw:hw,hd:hd,box:true})}
/* Ground-height map matching the built surfaces, so feet rest ON roads,
   sidewalks, plaza and building pads instead of sinking through them. */
var ROAD_XS=[-72,-36,0,36,72];
function groundHeightAt(x,z){
 if(Math.hypot(x+6,z-10.5)<3.1)return 0.24; // Bear Den Gym mat top (on plaza)
 if(Math.hypot(x,z)<13)return 0.14; // plaza disc top
 for(var i=0;i<buildings.length;i++){var b=buildings[i];
  if(Math.abs(x-b.x)<b.w/2+2.5&&Math.abs(z-b.z)<b.d/2+2.5)return 0.04} // building pad
 for(var j=0;j<ROAD_XS.length;j++){var rx=ROAD_XS[j];
  if(Math.abs(Math.abs(x-rx)-7.1)<1.6||Math.abs(Math.abs(z-rx)-7.1)<1.6)return 0.04} // sidewalk top
 for(var k=0;k<ROAD_XS.length;k++){var r2=ROAD_XS[k];
  if(Math.abs(x-r2)<5.5||Math.abs(z-r2)<5.5)return 0.06} // road top
 return 0;
}
/* Shared collision resolver: circle props + AABB buildings. Pushes a
   position (with body radius) out of every collider; returns true if it
   had to push (used for car crash detection). */
function resolveCollisions(pos,radius){
 var pushed=false;
 for(var i=0;i<colliders.length;i++){var c=colliders[i];
  if(c.box){
   var dx=pos.x-c.x,dz=pos.z-c.z;
   var px=c.hw+radius-Math.abs(dx),pz=c.hd+radius-Math.abs(dz);
   if(px>0&&pz>0){pushed=true;
    if(px<pz)pos.x=c.x+(dx>=0?1:-1)*(c.hw+radius);
    else pos.z=c.z+(dz>=0?1:-1)*(c.hd+radius)}
  }else{
   var dx2=pos.x-c.x,dz2=pos.z-c.z,d=Math.hypot(dx2,dz2),min=c.r+radius;
   if(d<min){pushed=true;
    if(d<0.01){pos.x=c.x+min}
    else{pos.x=c.x+dx2/d*min;pos.z=c.z+dz2/d*min}}
  }
 }
 return pushed;
}
function collidesAt(x,z,radius){
 for(var i=0;i<colliders.length;i++){var c=colliders[i];
  if(c.box){if(Math.abs(x-c.x)<c.hw+radius&&Math.abs(z-c.z)<c.hd+radius)return true}
  else if(Math.hypot(x-c.x,z-c.z)<c.r+radius)return true}
 return false;
}

function buildWorld(d){
 clearWorld();district=d;theme=themeFor(d);
 var r=rng(hash(d.id));var era=d.era||(d.planet?'alien':'present');
 scene.background=new THREE.Color(theme.sky);
 scene.fog=new THREE.Fog(theme.fog,S.weather==='storm'?(MOBILE?36:60):(MOBILE?48:85),S.weather==='storm'?(MOBILE?120:200):(MOBILE?165:320));
 hemi.intensity=theme.night?0.5:0.68;sun.intensity=theme.night?0.55:1.18;
 sun.color.set(theme.night?0xbcd4ff:0xffe3b3);
 // ATMOSPHERE SYSTEM (Solo, Dec 25): lighting + weather are one system.
 // Golden hour collapses into sunken tropical storms; wet avenues mirror.
 var atmo=(d.look&&d.look.atmo)||['golden','clear','storm'][hash(d.id)%3];
 if(theme.night||theme.ancient)atmo='clear';
 S.weather=atmo;window.__rain=null;
 if(atmo==='golden'&&!theme.night){
   theme=Object.assign({},theme,{sky:0xef9a5c,fog:0xf2b183});
   sun.position.set(-95,34,55);sun.color.set(0xffab5e);sun.intensity=1.25;hemi.intensity=0.6;
 }else if(atmo==='storm'&&!theme.night){
   theme=Object.assign({},theme,{sky:0x59687a,fog:0x6d7f92});
   sun.position.set(40,80,20);sun.color.set(0xc8d4de);sun.intensity=0.5;hemi.intensity=0.5;
   var rainGeo=new THREE.BufferGeometry();var rpts=[];
   for(var ri=0;ri<(HDQ?700:380);ri++)rpts.push(rand(-120,120),rand(0,55),rand(-120,120));
   rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(rpts,3));
   var rainPts=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xbfd8ea,size:0.55,transparent:true,opacity:0.55}));
   world.add(rainPts);window.__rain=rainPts;
 }else{sun.position.set(70,95,35)}
 // gradient sky dome + sun/moon glow + drifting clouds + distant skyline
 var skyTex=canvasTex(64,256,function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);
   var top='#'+new THREE.Color(theme.sky).multiplyScalar(theme.night?0.55:0.72).getHexString();
   var mid='#'+new THREE.Color(theme.sky).getHexString();
   var bot='#'+new THREE.Color(theme.fog).getHexString();
   gr.addColorStop(0,top);gr.addColorStop(0.55,mid);gr.addColorStop(1,bot);
   g.fillStyle=gr;g.fillRect(0,0,w,h)},1,1);
 var skyDome=new THREE.Mesh(new THREE.SphereGeometry(420,24,14),
   new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));
 world.add(skyDome);
 var glowTex=canvasTex(128,128,function(g,w,h){var gr=g.createRadialGradient(64,64,2,64,64,64);
   gr.addColorStop(0,'rgba(255,246,200,1)');gr.addColorStop(0.25,'rgba(255,220,140,.75)');
   gr.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},1,1);
 var sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,fog:false}));
 sunGlow.scale.set(theme.night?46:95,theme.night?46:95,1);
 sunGlow.position.set(theme.night?-120:150,theme.night?130:105,-230);world.add(sunGlow);
 if(!theme.night||era==='alien')for(var cl=0;cl<16;cl++){
   var cloud=new THREE.Group();
   var cm=new THREE.MeshStandardMaterial({color:theme.night?0x8a7ab8:0xffffff,transparent:true,opacity:theme.night?0.35:0.88,roughness:1});
   for(var cp=0;cp<5;cp++){var puff=new THREE.Mesh(new THREE.SphereGeometry(rand(4,8.5),14,10),cm);
     puff.position.set(cp*rand(3.5,5.5)-9,rand(-1,1.2),rand(-2.5,2.5));puff.scale.y=0.42;cloud.add(puff)}
   cloud.position.set(rand(-230,230),rand(58,92),rand(-240,-70));world.add(cloud)}
 // far skyline / hills ring so the horizon is never empty
 for(var sk=0;sk<44;sk++){var sa=sk/44*Math.PI*2,sr=rand(178,215);
   var sh=theme.ancient?rand(9,24):rand(16,52);
   var sil=box(rand(10,20),sh,rand(10,18),theme.night?0x1c2440:0x7e97b4,
     Math.sin(sa)*sr,sh/2-1,Math.cos(sa)*sr,world);
   sil.rotation.y=sa;sil.castShadow=false;sil.receiveShadow=false}
 // ground, roads, sidewalks, water edge (swim)
 var ground=new THREE.Mesh(new THREE.CircleGeometry(WORLD_R+46,48),
   photoMat(TEXSET.grass,46,46,null)||new THREE.MeshStandardMaterial({map:groundTexture(theme,era),roughness:1}));
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
 var water=new THREE.Mesh(new THREE.CircleGeometry(WORLD_R+130,48),
   new THREE.MeshStandardMaterial({color:0x1478b8,transparent:true,opacity:0.9,roughness:0.14,metalness:0.35}));
 water.rotation.x=-Math.PI/2;water.position.y=-0.55;world.add(water);
 roadXs=[-72,-36,0,36,72];
 var asphaltMat=photoMat(TEXSET.asphalt,2,30,null,0.95)||new THREE.MeshStandardMaterial({map:asphaltTexture(theme,era),roughness:0.94});
 var walkMat=photoMat(TEXSET.concrete,8,8,null,0.97)||new THREE.MeshStandardMaterial({map:sidewalkTexture(theme),roughness:0.96});
 if(S.weather==='storm'){ // wet avenues turn into mirrors
   asphaltMat.roughness=0.18;asphaltMat.metalness=0.5;
   walkMat.roughness=0.3;walkMat.metalness=0.35}
 roadXs.forEach(function(x){
   var rd=box(11,0.06,WORLD_R*2,theme.road,x,0.03,0,world);rd.material=asphaltMat;rd.castShadow=false;
   var rd2=box(WORLD_R*2,0.06,11,theme.road,0,0.035,x,world);rd2.material=asphaltMat;rd2.castShadow=false;
   // raised sidewalks + curbs both sides
   [-7.1,7.1].forEach(function(off){
     var sw1=box(3.2,0.16,WORLD_R*2,theme.walk,x+off,-0.04,0,world);sw1.material=walkMat;sw1.castShadow=false;
     var sw2=box(WORLD_R*2,0.16,3.2,theme.walk,0,-0.035,x+off,world);sw2.material=walkMat;sw2.castShadow=false});
   for(var z=-WORLD_R+6;z<WORLD_R;z+=9){
     if(roadXs.some(function(rx){return Math.abs(z-rx)<8}))continue; // keep intersections clear
     box(0.32,0.09,3.2,0xf7e9a8,x,0.065,z,world).castShadow=false;
     box(3.2,0.09,0.32,0xf7e9a8,z,0.07,x,world).castShadow=false;
     box(0.18,0.085,WORLD_R*0.92,0xe8ecf2,x-5.15,0.06,0,world).castShadow=false;
     box(WORLD_R*0.92,0.085,0.18,0xe8ecf2,0,0.065,x-5.15,world).castShadow=false}
 });
 // zebra crosswalks + manholes + puddles at every intersection
 roadXs.forEach(function(cx){roadXs.forEach(function(cz){
   for(var stripe=-2;stripe<=2;stripe++){
     box(0.85,0.095,3.6,0xf4f6f8,cx+stripe*1.9,0.075,cz-8.6,world).castShadow=false;
     box(0.85,0.095,3.6,0xf4f6f8,cx+stripe*1.9,0.075,cz+8.6,world).castShadow=false;
     box(3.6,0.095,0.85,0xf4f6f8,cx-8.6,0.08,cz+stripe*1.9,world).castShadow=false;
     box(3.6,0.095,0.85,0xf4f6f8,cx+8.6,0.08,cz+stripe*1.9,world).castShadow=false}
   var mh=cyl(0.62,0.62,0.05,0x3a4048,cx+2.4,0.07,cz+2.4,world,18);mh.castShadow=false;
   if(!theme.ancient){var pud=cyl(rand(1.1,2.0),rand(1.1,2.0),0.03,0x9fd4f0,cx-3.1,0.06,cz-2.8,world,18);
     pud.material=mat(0x9fd4f0,{transparent:true,opacity:0.5,roughness:0.05,metalness:0.55});pud.castShadow=false}
 })});
 // traffic lights, street signs, bus stops (modern eras)
 if(!theme.ancient){
   [[-36,-36],[36,36],[-36,36],[36,-36],[0,-72],[0,72]].forEach(function(pt,i){
     streetProp('traffic',pt[0]+7.6,pt[1]+7.6,i%2?Math.PI:0,theme,era,d)});
   streetProp('signpost',8.4,8.4,0.5,theme,era,d);
   streetProp('signpost',-44.4,-8.4,-0.6,theme,era,d);
   streetProp('busstop',8.2,-30,Math.PI/2,theme,era,d);
   streetProp('busstop',-8.2,42,-Math.PI/2,theme,era,d);
   streetProp('billboard',-58,-104,0.25,theme,era,d);
   streetProp('billboard',66,102,Math.PI+0.2,theme,era,d);
 }
 // plaza + portal
 cyl(13,13,0.14,theme.night?theme.walk:0x9aa0a8,0,0.07,0,world,36);
 portal=new THREE.Group();portal.position.set(0,0,-16);world.add(portal);
 var ring=new THREE.Mesh(new THREE.TorusGeometry(3.1,0.22,12,40),mat(0xff4fd8,{emissive:0xc9188a,emissiveIntensity:1.5}));
 ring.position.y=3.4;portal.add(ring);
 var disc=new THREE.Mesh(new THREE.CircleGeometry(2.95,36),new THREE.MeshBasicMaterial({color:0xff8ad7,transparent:true,opacity:0.42,side:THREE.DoubleSide}));
 disc.position.y=3.4;portal.add(disc);
 var pl=textSprite('✦ TIME PORTAL ✦','#ffb8ec',1.15);pl.position.y=7.4;portal.add(pl);
 var plight=new THREE.PointLight(0xff4fd8,1.4,26);plight.position.set(0,3.4,2);portal.add(plight);
 // sky extras
 if(theme.night){var starGeo=new THREE.BufferGeometry();var pts=[];
   for(var i=0;i<700;i++){var th=r()*Math.PI*2,ph=r()*Math.PI*0.48;pts.push(Math.cos(th)*Math.cos(ph)*300,Math.sin(ph)*300+8,Math.sin(th)*Math.cos(ph)*300)}
   starGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
   world.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false})))}
 if(era==='alien'||era==='future2500'){var planet=sph(17,0xb07aff,-95,62,-150,world);planet.castShadow=false;
   var pr=new THREE.Mesh(new THREE.TorusGeometry(27,2.2,10,48),mat(0xffd9f2,{transparent:true,opacity:0.75}));
   pr.position.copy(planet.position);pr.rotation.x=1.25;world.add(pr)}
 sph(6,theme.night?0xf2f4ff:0xffdf7a,90,72,-130,world).castShadow=false;
 // buildings on blocks between roads
 var seedBase=hash(d.id);
 var spots=[];
 [-54,-18,18,54].forEach(function(x){[-54,-18,18,54].forEach(function(z){spots.push([x,z])})});
 [-90,90].forEach(function(x){[-54,-18,18,54].forEach(function(z){spots.push([x,z]);spots.push([z,x])})});
 spots.forEach(function(sp,idx){
   if(Math.abs(sp[0])<20&&Math.abs(sp[1])<20)return;
   if(theme.arch==='causeway'&&Math.abs(sp[0])>20)return; // buildings hug the causeway deck, open water either side
   var bx=sp[0]+(r()-0.5)*4,bz=sp[1]+(r()-0.5)*4;
   var type=buildingTypeFor(seedBase+idx*131,d.id);
   var name=buildingNameFor(seedBase+idx*131,type,d.id);
   var tall=theme.hover||era==='alien'?rand(16,42):era==='present'?rand(9,30):rand(6,15);
   if(theme.ancient)tall=rand(5,11);
   var w=rand(11,15),dep=rand(11,15);
   var col=theme.build[idx%theme.build.length];
   var colHex='#'+new THREE.Color(col).getHexString();
   var tex=facadeTexture(colHex,theme.glow,era);tex.repeat.set(1,Math.max(1,Math.round(tall/13)));
   var bmat;
   if(PHOTO&&!theme.ancient){var reps=Math.max(1,Math.round(tall/13));
     bmat=photoMat(TEXSET.brick,Math.max(1,Math.round(w/6)),reps,col,0.92);
     // real window insets: dark glass planes slightly proud of the brick face
     var winMat=mat(0x2a3c50,{roughness:0.12,metalness:0.55,emissive:theme.night?0xffc86e:0x101c28,emissiveIntensity:theme.night?0.7:0.35});
     for(var wy=3.4;wy<tall-1.6;wy+=3.1)for(var wx=-w/2+1.6;wx<w/2-1.2;wx+=2.35){
       box(1.25,1.7,0.07,0x2a3c50,bx+wx,wy,bz+dep/2+0.05,world).material=winMat;
       box(1.25,1.7,0.07,0x2a3c50,bx+wx,wy,bz-dep/2-0.05,world).material=winMat;
       box(0.07,1.7,1.25,0x2a3c50,bx+w/2+0.05,wy,bz+wx,world).material=winMat;
       box(0.07,1.7,1.25,0x2a3c50,bx-w/2-0.05,wy,bz+wx,world).material=winMat}}
   if(!bmat)bmat=new THREE.MeshStandardMaterial({map:tex,roughness:0.88,emissive:theme.glow?col:0x000000,emissiveIntensity:theme.glow?0.18:0});
   var b=new THREE.Mesh(new THREE.BoxGeometry(w,tall,dep),bmat);
   b.position.set(bx,tall/2,bz);b.castShadow=true;b.receiveShadow=true;world.add(b);
   // sidewalk pad + setback upper tier + cornice (not one flat box)
   var pad=box(w+5,0.16,dep+5,theme.walk,bx,-0.04,bz,world);pad.material=walkMat;pad.castShadow=false;
   if(tall>13){var tier=new THREE.Mesh(new THREE.BoxGeometry(w*0.68,tall*0.34,dep*0.68),bmat);
     tier.position.set(bx,tall+tall*0.17,bz);tier.castShadow=true;tier.receiveShadow=true;world.add(tier)}
   box(w+0.7,0.55,dep+0.7,theme.roof,bx,tall+0.2,bz,world); // cornice
   // NEON REACH Art Deco dressing: stepped crown fin, glowing cornice strip,
   // perpendicular neon blade sign, and a gritty service alley behind
   if(theme.arch==='deco'){
     var fin=new THREE.Mesh(new THREE.BoxGeometry(w*0.3,2.6,dep*0.3),bmat);
     fin.position.set(bx,tall+1.6,bz);fin.castShadow=true;world.add(fin);
     var strip=box(w+0.85,0.22,dep+0.85,theme.accent,bx,tall-1.1,bz,world);
     strip.material=mat(theme.accent,{emissive:theme.accent,emissiveIntensity:1.5});strip.castShadow=false;
     if(idx%2===0){var blade=new THREE.Mesh(new THREE.PlaneGeometry(1.5,5.2),
       new THREE.MeshBasicMaterial({map:signTexture(name.split(' ')[0],theme.signBg||'#12082e',theme.signFg||'#ff8ad7'),side:THREE.DoubleSide}));
      blade.rotation.y=Math.PI/2;blade.position.set(bx+w/2+0.9,7.6,doorZ-1);world.add(blade);
      var bglow=box(0.12,5.4,1.7,theme.accent2||0x2affc8,bx+w/2+0.85,7.6,doorZ-1,world);
      bglow.material=mat(theme.accent2||0x2affc8,{emissive:theme.accent2||0x2affc8,emissiveIntensity:1.2});bglow.castShadow=false}
     if(idx%3!==0){streetProp('dumpster',bx+w/2-1,bz-dep/2-2.2,0.3,theme,era,d);
      box(0.9,0.9,0.9,0x8a6e4a,bx-w/2+1.4,0.45,bz-dep/2-2.0,world);
      box(0.7,0.7,0.7,0x6e5638,bx-w/2+2.3,0.35,bz-dep/2-2.1,world)}
   }
   // OLD DISTRICT retro dressing: neon outline edges, top-down homage
   if(theme.arch==='retro'){
     var oc=idx%2?theme.accent:(theme.accent2||0xffd23f);
     var oe=box(w+0.8,0.2,dep+0.8,oc,bx,tall+0.45,bz,world);
     oe.material=mat(oc,{emissive:oc,emissiveIntensity:1.6});oe.castShadow=false;
     var oe2=box(w+0.8,0.16,0.16,oc,bx,3.6,bz+dep/2+0.42,world);
     oe2.material=oe.material;oe2.castShadow=false;
   }
   // balconies with rails on the street face
   if(!theme.ancient&&tall>10)for(var bf=0;bf<Math.min(4,Math.floor(tall/6));bf++){
     var by=6.4+bf*5.6;if(by>tall-2)break;
     box(w*0.72,0.22,1.5,0xd8d2c4,bx,by,bz+dep/2+0.75,world);
     box(w*0.72,0.75,0.07,0x3a4048,bx,by+0.45,bz+dep/2+1.48,world);
     for(var br2=-3;br2<=3;br2++)box(0.06,0.75,0.06,0x3a4048,bx+br2*w*0.105,by+0.45,bz+dep/2+1.48,world);
     if(r()<0.6)sph(0.42,0x2e7d32,bx+rand(-w/4,w/4),by+0.5,bz+dep/2+0.9,world)}
   // rooftop life: water tower / AC boxes / antenna
   if(r()<0.45){cyl(1.15,1.3,2.4,0x8a6544,bx+w/4,tall+1.9,bz-dep/5,world,14);
     cone(1.5,1.1,0x6e4a2e,bx+w/4,tall+3.65,bz-dep/5,world,14)}
   box(1.7,0.9,1.3,0xb8bec6,bx-w/4,tall+0.85,bz+dep/5,world);
   if(r()<0.5)cyl(0.05,0.08,4.6,0x4a505c,bx-w/3,tall+2.6,bz-dep/3,world,7);
   // roofs / era shapes
   if(theme.pyramid){var py=cone(Math.max(w,dep)*0.78,tall*0.85,col,bx,tall+tall*0.42,bz,world,4);py.rotation.y=Math.PI/4}
   else if(theme.castle){[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){cyl(1.5,1.7,tall+4,col,bx+c[0]*(w/2-1), (tall+4)/2,bz+c[1]*(dep/2-1),world,12);
     cone(2.1,3.2,0x8a2a3a,bx+c[0]*(w/2-1),tall+5.6,bz+c[1]*(dep/2-1),world,12)})}
   else if(theme.columns){for(var ci=-2;ci<=2;ci++)cyl(0.42,0.48,tall*0.92,0xffffff,bx+ci*(w/5),tall*0.46,bz+dep/2+1.1,world,12);
     var ped=cone(w*0.72,2.6,theme.roof,bx,tall+1.3,bz,world,4);ped.rotation.y=Math.PI/4;ped.scale.z=dep/w}
   else if(theme.hover||era==='alien'){cyl(0.16,0.3,rand(3,7),theme.accent,bx,tall+2,bz,world,8);
     sph(0.42,theme.accent,bx,tall+5.4,bz,world)}
   else{var roof=cone(Math.max(w,dep)*0.74,rand(2.2,4),theme.roof,bx,tall+1.5,bz,world,4);roof.rotation.y=Math.PI/4;roof.scale.z=dep/w}
   // door facing nearest road (south), awning, sign
   var doorZ=bz+dep/2+0.06;
   box(2.0,3.1,0.14,0x2a1e16,bx,1.55,doorZ,world);
   box(1.7,2.8,0.16,0x8fd4e8,bx,1.45,doorZ+0.03,world,{roughness:0.15,metalness:0.3});
   // glass storefront either side of the door, with mullions + warm interior glow
   [-3.4,3.4].forEach(function(off){
     var sf=box(4.4,2.9,0.12,0x9fd8e8,bx+off,1.55,doorZ+0.02,world,
       {roughness:0.08,metalness:0.45,emissive:theme.night?0xffc86e:0x224455,emissiveIntensity:theme.night?0.85:0.25});
     for(var mu=-1;mu<=1;mu++)box(0.09,2.9,0.16,0x2a2e36,bx+off+mu*1.45,1.55,doorZ+0.06,world);
     box(4.4,0.09,0.16,0x2a2e36,bx+off,2.95,doorZ+0.06,world)});
   box(2.3,0.16,0.9,0x8a2a3a,bx,0.1,doorZ+0.55,world); // welcome mat / step
   var awn=box(9.6,0.13,2.1,theme.accent,bx,3.55,doorZ+1.0,world);awn.rotation.x=0.24;
   awn.material=new THREE.MeshStandardMaterial({map:awningTexture('#'+new THREE.Color(theme.accent).getHexString()),roughness:0.9});
   // planters + bike / crates by the door: lived-in, not bland
   streetProp('planter',bx-w/2+1.2,doorZ+1.7,0,theme,era,d);
   if(r()<0.55)streetProp(r()<0.5?'bike':'trash',bx+w/2-1.3,doorZ+1.6,rand(-0.5,0.5),theme,era,d);
   var sign=new THREE.Mesh(new THREE.PlaneGeometry(7.6,1.65),
     new THREE.MeshBasicMaterial({map:signTexture(name,
       theme.signBg||(theme.night?'#141033':'#fff7e8'),
       theme.signFg||(theme.night?'#5ff2ff':'#7a2a3a'))}));
   sign.position.set(bx,4.7,doorZ+0.1);world.add(sign);
   buildings.push({x:bx,z:bz,w:w,d:dep,h:tall,type:type,name:name,doorX:bx,doorZ:doorZ+1.2,owned:false,price:400+idx*90,mesh:b});
   addBoxCollider(bx,bz,w/2,dep/2); // true building footprint, no corner clipping
 });
 // trees, lamps, era props
 for(var i=0;i<(MOBILE?40:70);i++){
   var px=rand(-WORLD_R,WORLD_R),pz=rand(-WORLD_R,WORLD_R);
   if(roadXs.some(function(x){return Math.abs(px-x)<8||Math.abs(pz-x)<8}))continue;
   if(buildings.some(function(b){return Math.abs(px-b.x)<11&&Math.abs(pz-b.z)<11}))continue;
   if(theme.glow&&r()<0.5){cone(rand(0.7,1.6),rand(2.5,6),pick([0x2affc8,0xff4fd8,0xb07aff,0x5ff2ff]),px,1.8,pz,world,7)}
   else{var tree=makeTree(r,theme,era);tree.position.set(px,0,pz);
     tree.rotation.y=rand(0,6.28);tree.scale.setScalar(rand(0.85,1.35));world.add(tree)}
   addCollider(px,pz,0.7);
 }
 roadXs.forEach(function(x){for(var z=-90;z<=90;z+=30){
   cyl(0.09,0.12,5.2,0x2e3440,x+6.4,2.6,z,world,8);
   var lampArm=cyl(0.05,0.05,1.7,0x2e3440,x+5.65,5.2,z,world,7);lampArm.rotation.z=Math.PI/2;
   var bulb=sph(0.3,theme.night?0xffe9a8:0xf5f0d8,x+4.9,5.1,z,world);bulb.castShadow=false;
   if(theme.night){bulb.material=mat(0xffe9a8,{emissive:0xffc86e,emissiveIntensity:1.6});
     var pool=cyl(2.6,2.6,0.03,0xffd9a0,x+4.9,0.09,z,world,20);
     pool.material=mat(0xffd9a0,{transparent:true,opacity:0.16,emissive:0xffc86e,emissiveIntensity:0.7});
     pool.castShadow=false}
 }});
 // lived-in street props along sidewalks + market stalls near plaza
 var propKinds=theme.ancient?['bench','planter','stall','trash']:
   ['bench','trash','hydrant','mailbox','planter','dumpster','bike','bench','planter'];
 for(var pi=0;pi<(MOBILE?28:46);pi++){
   var prx=pick(roadXs)+pick([-7.1,7.1]),prz=rand(-100,100);
   if(pi%2){var t2=prx;prx=prz;prz=t2}
   if(Math.hypot(prx,prz)<15)continue;
   streetProp(propKinds[pi%propKinds.length],prx,prz,rand(0,6.28),theme,era,d);
 }
 streetProp('stall',12.5,-12.5,-0.7,theme,era,d);
 streetProp('stall',-13,11,2.4,theme,era,d);
 streetProp('bench',9,13.5,Math.PI,theme,era,d);
 streetProp('bench',-9,-13.5,0,theme,era,d);
 buildDistrictScenery(d,theme,era,r);
 buildGym(theme);
 if(theme.dino){var dinoIds=['apatosaurus','triceratops','stegosaurus','parasaurolophus','trex','raptor'];
  for(var di=0;di<dinoIds.length;di++){var dn=makeRealAnimal(dinoIds[di]);
   dn.position.set(rand(-80,80),0,rand(-80,80));dn.rotation.y=rand(0,6.28);world.add(dn);
   dinos.push({g:dn,angle:dn.rotation.y,speed:speciesById(dinoIds[di]).speed*0.55,phase:rand(0,6)})}}
 if(era==='sun_kingdom'){var big=cone(20,26,0xe8c87a,-86,13,-86,world,4);big.rotation.y=Math.PI/4}
 // people
 var eraKey=era;
 for(var ni=0;ni<(MOBILE?8:14);ni++){
   var L=randomLook(r,eraKey);
   var person=makePerson(L);
   var sx=pick(roadXs)+pick([-7.5,7.5]),sz=rand(-95,95);
   if(ni%2){var tmp=sx;sx=sz;sz=tmp}
   person.position.set(sx,0,sz);world.add(person);
   var nm=eraKey==='continuum'?pick(['Young Mom','Young Dad','Future You','Future Daughter','Future Son','Future Child','Memory Keeper']):
     eraKey==='future2200'||eraKey==='future2500'?pick(['Future You','Future Grandchild','Star Captain','Sky Pilot']):pick(NPC_NAMES);
   var label=textSprite(nm,'#ffffff',0.62);label.position.y=2.02;person.add(label);
   npcs.push({g:person,name:nm,look:L,hp:60,angle:rand(0,6.28),speed:rand(1.1,2.1),state:'walk',t:rand(1,5),gang:ni<4?(d.gang||pick(['hometown_hoodrats','d_hoodrats','san_hoodrats'])):null});
   if(npcs[ni].gang){var gc={hometown_hoodrats:'#c9183a',d_hoodrats:'#2a4ad8',san_hoodrats:'#ff8a1a'}[npcs[ni].gang];
     box(0.34,0.10,0.34,gc,0,1.52,0,person)}
 }
 // ambient REAL animals by habitat (performance cap: 8 + 1 hawk)
 if(!theme.dino){
   var pool=theme.ancient?['deer','fox','horse','donkey','wolf','stag','bear','alpaca']:
     era==='wild_west'?['horse','cow','bull','donkey','deer','fox','wolf','alpaca']:
     ['shiba','husky','cat','shiba','cat','rat','husky','fox'];
   for(var ai=0;ai<8;ai++){
     var sid=pool[ai%pool.length];
     var an=makeRealAnimal(sid);
     var ax,pz2;
     if(speciesById(sid).habitat==='city'){ax=pick(roadXs)+pick([-7.4,7.4]);pz2=rand(-90,90);if(ai%2){var at=ax;ax=pz2;pz2=at}}
     else{ax=rand(-95,95);pz2=rand(-95,95);
       if(roadXs.some(function(x){return Math.abs(ax-x)<9||Math.abs(pz2-x)<9})){ax+=18;pz2+=18}}
     an.position.set(ax,groundHeightAt(ax,pz2),pz2);an.rotation.y=rand(0,6.28);world.add(an);
     animals.push({g:an,angle:an.rotation.y,speed:speciesById(sid).speed*0.5,t:rand(1,4),species:sid});
   }
   var hawk=makeRealAnimal('hawk');hawk.position.set(24,15,-10);world.add(hawk);
   animals.push({g:hawk,angle:0,speed:6.5,t:99,species:'hawk',fly:true,cx:0,cz:0,r:26,h:15});
 }
 // cars: parked, traffic, job vehicles, police (no cars in ancient eras)
 if(!theme.ancient){
   // mixed-era traffic (Solo, Dec 25): 90s lowriders, yellow cabs,
   // vintage exotics and modern sports cars share the same asphalt
   var carCols=[0xe23b3b,0x2a6eff,0xf5f5f5,0x222831,0xffd23f,0x37b06b,0xff7ab8,0x7a3aff,0xffc81a,0xffc81a];
   var nCars=(MOBILE?8:12)+(theme.gridlock?6:0); // Neon Reach gridlock: more cars, crawling
   for(var ci2=0;ci2<nCars;ci2++){
     var opts={hover:!!theme.hover,classic:!!theme.classic||ci2%4===1};
     var car=makeCar(pick(carCols),opts);
     var lane=pick(roadXs),along=rand(-95,95),vert=ci2%2===0;
     if(vert){car.position.set(lane+2.7,opts.hover?1.1:0,along);car.rotation.y=0}
     else{car.position.set(along,opts.hover?1.1:0,lane-2.7);car.rotation.y=Math.PI/2}
     world.add(car);
     cars.push({g:car,traffic:ci2<7,vert:vert,lane:lane,dir:vert?1:-1,
       speed:theme.gridlock?rand(2.5,5):rand(7,13),parked:ci2>=7});
   }
   // job + police vehicles near plaza
   [['taxi',10,10],['ambulance',16,10],['fire',-14,12],['police',-10,-8]].forEach(function(j){
     var o={};o[j[0]]=true;o.hover=false;var jc=makeCar(0xffffff,o);
     jc.position.set(j[1],0,j[2]);jc.rotation.y=rand(0,6.28);world.add(jc);
     cars.push({g:jc,traffic:false,parked:true,job:j[0],speed:0});
   });
 }
 buildInteriorShell();
 $('place').textContent=d.name;
 $('vibe').textContent=d.vibe;
 $('districtSel').value=d.id;
}

/* ---------- district scenery: the identity you can SEE ----------
   Solo (Dec 25): strong contrast between districts, every district
   with its own glamour. Coastal Florida-like world direction:
   neon beachfront, causeway over water to the keys, swamps and
   wetlands, beaches, glamour next to grit. All original. */
function makePalmTree(r){
 var g=new THREE.Group();
 var lean=rand(-0.06,0.06);
 for(var seg=0;seg<3;seg++){var t=cyl(0.26-seg*0.06,0.32-seg*0.06,1.7,0x6e5138,lean*seg*seg,0.85+seg*1.7,0,g,9);
  t.rotation.z=lean}
 var tx=lean*4;
 for(var i=0;i<9;i++){var a=i/9*Math.PI*2+r()*0.4;
  for(var fs=0;fs<3;fs++){var fr=box(0.13-fs*0.03,0.035,1.05,fs%2?0x2e8d46:0x37a854,
    tx+Math.sin(a)*(0.55+fs*0.82),5.35-fs*fs*0.20,Math.cos(a)*(0.55+fs*0.82),g);
   fr.rotation.y=a;fr.rotation.x=0.18+fs*0.38}}
 sph(0.16,0x6e4a2e,tx,4.95,0.2,g);sph(0.14,0x6e4a2e,tx+0.25,4.9,-0.15,g);
 return g;
}
function makeBoat(r,hullCol){
 var g=new THREE.Group();
 var hull=box(2.2,0.7,5.2,hullCol,0,0.45,0,g);hull.scale.set(1,1,1);
 box(1.9,0.5,2.2,0xf2f2f2,0,0.95,-0.6,g);
 box(0.5,0.9,0.5,0x2a3038,0,1.15,1.7,g); // outboard
 cyl(0.05,0.05,2.6,0x8a8f96,0,1.8,-1.9,g,7); // mast / pole
 return g;
}
function makeMangroveTree(r){
 var g=new THREE.Group();
 for(var rt=0;rt<5;rt++){var ra=rt/5*Math.PI*2;
  var root=cyl(0.05,0.07,1.5,0x4a3826,Math.sin(ra)*0.55,0.55,Math.cos(ra)*0.55,g,7);
  root.rotation.z=Math.sin(ra)*0.5;root.rotation.x=-Math.cos(ra)*0.5}
 cyl(0.22,0.34,2.2,0x54402a,0,1.9,0,g,9);
 for(var c=0;c<16;c++){var th=r()*Math.PI*2,ph=r()*Math.PI*0.6;
  sph(rand(0.4,0.65),pick([0x3f7031,0x4c7d35,0x5d8a3c]),
    Math.sin(ph)*Math.cos(th)*1.25,3.35+Math.cos(ph)*0.7,Math.sin(ph)*Math.sin(th)*1.25,g,1.2,0.8,1.2)}
 return g;
}
function buildDistrictScenery(d,theme,era,r){
 var arch=theme.arch;
 // sandy beach ring where the land meets the water (coastal districts)
 if(theme.coast){
  var sand=new THREE.Mesh(new THREE.RingGeometry(WORLD_R+1,WORLD_R+46,48),
    new THREE.MeshStandardMaterial({color:0xf0dcA8,roughness:1}));
  sand.rotation.x=-Math.PI/2;sand.position.y=-0.03;sand.receiveShadow=true;world.add(sand);
  for(var pm=0;pm<(MOBILE?7:12);pm++){var pa=r()*Math.PI*2,pr2=WORLD_R+rand(4,16);
   var palm=makePalmTree(r);palm.position.set(Math.sin(pa)*pr2,0,Math.cos(pa)*pr2);
   palm.rotation.y=r()*6.28;world.add(palm)}
 }
 if(arch==='beach'){ // Playa Sol boardwalk + umbrellas on the sand
  for(var bw=-60;bw<60;bw+=3.1)box(2.9,0.14,2.6,0xa87e52,bw,0.1,WORLD_R-6,world).castShadow=false;
  for(var um=0;um<5;um++){var ux=-50+um*24,uz=WORLD_R+rand(6,14);
   cyl(0.05,0.05,2.4,0xd8d2c4,ux,1.2,uz,world,7);
   cone(1.7,0.7,pick([0xe23b3b,0xff8a1a,0x2a9ed8,0xffd23f]),ux,2.5,uz,world,10)}
 }
 if(arch==='deco'){ // Neon Reach glow: three coloured light pools down the strip
  [[-36,-20,theme.accent],[0,24,theme.accent2||0x2affc8],[36,-30,theme.accent]].forEach(function(L){
   var pl2=new THREE.PointLight(L[2],1.15,34);pl2.position.set(L[0]+6,6,L[1]);world.add(pl2)});
 }
 if(arch==='causeway'){
  // the causeway itself: a long deck over open water, out to the keys
  var deck=box(19,0.7,196,0x9aa0a4,0,-0.15,168,world);deck.castShadow=false;
  var deckRoad=box(11,0.76,196,theme.road,0,-0.12,168,world);deckRoad.material=photoMat(TEXSET.asphalt,2,40,null,0.95)||deckRoad.material;deckRoad.castShadow=false;
  [-9.2,9.2].forEach(function(gx){box(0.45,0.85,196,0xd8dde2,gx,0.55,168,world).castShadow=false});
  for(var cz=86;cz<=250;cz+=27){
   cyl(0.09,0.12,5.0,0x2e3440,7.9,2.5,cz,world,8);
   var cb=sph(0.28,0xffe9a8,7.9,5.05,cz,world);cb.castShadow=false}
  for(var bt=0;bt<3;bt++){var boat=makeBoat(r,pick([0xf2f2f2,0x2a9ed8,0xe23b3b]));
   boat.position.set(bt%2?26:-30,-0.25,120+bt*46);boat.rotation.y=r()*6.28;world.add(boat)}
  // fishing pier off the deck
  for(var pp=0;pp<5;pp++)box(1.4,0.16,3.4,0x8a6e4a,13+pp*2.6,0.35,96,world).castShadow=false;
  [[13,94.5],[23.5,94.5],[13,97.5],[23.5,97.5]].forEach(function(pp2){cyl(0.09,0.09,1.1,0x6e5638,pp2[0],-0.2,pp2[1],world,7)});
  var ps=textSprite('🎣 CAUSEWAY PIER','#ffffff',0.8);ps.position.set(18,2.6,96);world.add(ps);
 }
 if(arch==='fort'){
  // Fort Aurelio: stone walls, corner towers, cannons, colours flying
  var stoneM=photoMat(TEXSET.concrete,10,2,0xb8a888,1)||mat(0xb8a888,{roughness:1});
  var FZ=-80,FS=46;
  var gravel=new THREE.Mesh(new THREE.CircleGeometry(34,28),new THREE.MeshStandardMaterial({color:0xa08c62,roughness:1}));
  gravel.rotation.x=-Math.PI/2;gravel.position.set(0,0.02,FZ);gravel.receiveShadow=true;world.add(gravel);
  function wall(w2,x2,z2,ry){var wm=box(w2,6.5,2.2,0xb8a888,x2,3.25,z2,world);wm.material=stoneM;wm.rotation.y=ry||0;return wm}
  wall(FS,0,FZ-FS/2);wall(FS,0,FZ+FS/2);
  wall(FS,-FS/2,FZ);wall(FS,FS/2,FZ);
  [[-FS/2,-FS/2],[FS/2,-FS/2],[-FS/2,FS/2],[FS/2,FS/2]].forEach(function(cn){
   cyl(3.1,3.5,10,0xb8a888,cn[0],5,FZ+cn[1],world,12).material=stoneM;
   cone(3.9,2.8,0x6e4a2e,cn[0],11.4,FZ+cn[1],world,12)});
  for(var cn2=-1;cn2<=1;cn2++){ // cannons watching the harbor
   box(1.1,0.6,1.6,0x4a3826,cn2*9,0.35,FZ+FS/2+2.6,world);
   var bar=cyl(0.16,0.2,2.6,0x23262c,cn2*9,0.95,FZ+FS/2+3.6,world,10);bar.rotation.x=Math.PI/2.25}
  cyl(0.12,0.16,13,0x8a8f96,0,6.5,FZ,world,9);
  var flag=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.1),
   new THREE.MeshBasicMaterial({map:canvasTex(128,76,function(g,w,h){
     g.fillStyle='#14100e';g.fillRect(0,0,w,h);g.fillStyle='#c9183a';g.fillRect(0,0,w,h/2);
     g.fillStyle='#ffd9ec';g.font='bold 30px system-ui';g.textAlign='center';g.fillText('🐻',w/2,h/2+22)},1,1),side:THREE.DoubleSide}));
  flag.position.set(1.85,12,FZ);world.add(flag);
  var fs2=textSprite('🏰 FORT AURELIO · EST. 1847','#ffd98a',1.0);fs2.position.set(0,8.6,FZ+FS/2+3);world.add(fs2);
 }
 if(arch==='strip'){
  // The Strip: one big hot parking lot out front + a tall pylon sign
  var lot=new THREE.Mesh(new THREE.BoxGeometry(64,0.07,20),
   photoMat(TEXSET.asphalt,10,3,null,0.97)||new THREE.MeshStandardMaterial({color:0x3a4048,roughness:0.97}));
  lot.position.set(0,0.055,26);lot.receiveShadow=true;world.add(lot);
  for(var ln=-28;ln<=28;ln+=4)box(0.22,0.09,15,0xf7e9a8,ln,0.1,26,world).castShadow=false;
  for(var pk=0;pk<5;pk++){var pc2=makeCar(pick([0xe23b3b,0x2a6eff,0xf5f5f5,0x222831,0xffd23f]),{});
   pc2.position.set(-24+pk*11,0,29);pc2.rotation.y=Math.PI;world.add(pc2)}
  cyl(0.28,0.36,10.5,0x4a505c,-14,5.25,17,world,10);
  var py=new THREE.Mesh(new THREE.PlaneGeometry(11,4.6),
   new THREE.MeshBasicMaterial({map:billboardTexture('THE STRIP','#ffb84f','#c9183a'),side:THREE.DoubleSide}));
  py.position.set(-14,11.6,17);world.add(py);
  box(11.2,4.8,0.2,0x2e3440,-14,11.6,16.85,world);
  var py2=textSprite('PAWN · PAYDAY · LAUNDRY · GROCER','#ffd9a8',0.72);py2.position.set(-14,8.6,17);world.add(py2);
 }
 if(arch==='retro'){
  // rail yard: twin tracks, sleepers, freight containers, a switch tower
  for(var rt2=-1;rt2<=1;rt2+=2){
   box(0.18,0.12,150,0x8a8f96,-52+rt2*0.8,0.1,-30,world).castShadow=false}
  for(var sl=-100;sl<44;sl+=3)box(2.6,0.07,0.7,0x5e4a30,-52,0.05,sl,world).castShadow=false;
  var contCols=[0xb5763f,0x2a6eff,0x37b06b,0x8a2a3a,0x707880];
  for(var fc=0;fc<6;fc++){var fcb=box(6,2.6,2.4,pick(contCols),-58+(fc%2)*7,1.35,-64+Math.floor(fc/2)*9,world);fcb.rotation.y=0.06*fc}
  box(3,5,3,0x707880,-44,2.5,-70,world);
  var rt3=textSprite('🚂 OLD DISTRICT RAIL YARD','#2affc8',0.85);rt3.position.set(-50,6.4,-58);world.add(rt3);
 }
 if(arch==='liberty'){
  // elevated train: pillars + beam + a waiting train, over the avenue
  for(var ep=-96;ep<=96;ep+=16)cyl(0.32,0.38,7.4,0x4a505c,-11.5,3.7,ep,world,10);
  box(3.4,0.7,196,0x3a4048,-11.5,7.6,0,world);
  box(0.14,0.1,196,0x8a8f96,-12.4,8.0,0,world).castShadow=false;
  box(0.14,0.1,196,0x8a8f96,-10.6,8.0,0,world).castShadow=false;
  for(var tc=0;tc<3;tc++){var trb=box(2.9,2.6,11,0xb8bec6,-11.5,9.4,-30+tc*11.6,world);
   box(2.95,0.8,10.6,0x2a5f9e,-11.5,10.1,-30+tc*11.6,world)}
  // steel suspension bridge towers at the south water edge
  [-14,14].forEach(function(bx2){box(2.2,17,2.2,0x5a6672,bx2,8.5,104,world);box(2.2,17,2.2,0x5a6672,bx2,8.5,128,world);
   box(0.5,0.5,26,0x39434e,bx2,15.5,116,world)});
  box(9,0.7,30,0x4a505c,0,0.4,116,world);
  var lt=textSprite('🌉 LIBERTY COAST','#ffc81a',0.9);lt.position.set(0,12,100);world.add(lt);
 }
 if(arch==='basin'){
  // hills ringing the basin, mansions on the slopes, lowrider row at the plaza
  for(var hl=0;hl<10;hl++){var ha=hl/10*Math.PI*2+0.3;
   var hill=cone(rand(26,40),rand(13,22),hl%2?0x9aa86a:0xb89a68,Math.sin(ha)*150,0,Math.cos(ha)*150,world,18);
   hill.castShadow=false;
   if(hl%3===0){box(6,3.5,5,0xf5e9d2,Math.sin(ha)*132,7.5,Math.cos(ha)*132,world);
    box(6.6,0.5,5.6,0xa85a3a,Math.sin(ha)*132,9.4,Math.cos(ha)*132,world)}}
  [0xff2a6e,0x7a3aff,0x2affc8].forEach(function(lc,i2){
   var lr=makeCar(lc,{classic:true});lr.position.set(-8+i2*6,0,20);lr.rotation.y=Math.PI/2;world.add(lr)});
  var bt2=textSprite('🌇 WESTSIDE BASIN · LOWRIDER ROW','#ffb84f',0.85);bt2.position.set(0,3.4,22);world.add(bt2);
 }
 if(arch==='wetland'||arch==='everglades'){
  // winding water channels cut through the grass
  var chanM=new THREE.MeshStandardMaterial({color:0x2e6b7a,roughness:0.25,metalness:0.3});
  [[-40,-30,0.5,64,7],[30,20,-0.4,58,6],[0,64,0.15,70,8],[-64,44,0.9,44,5]].forEach(function(ch){
   var cw=new THREE.Mesh(new THREE.BoxGeometry(ch[3],0.05,ch[4]),chanM);
   cw.position.set(ch[0],0.045,ch[1]);cw.rotation.y=ch[2];cw.receiveShadow=true;world.add(cw)});
  for(var mg=0;mg<(MOBILE?7:12);mg++){var mx=rand(-95,95),mz=rand(-95,95);
   if(roadXs.some(function(x){return Math.abs(mx-x)<8||Math.abs(mz-x)<8}))continue;
   var mt=makeMangroveTree(r);mt.position.set(mx,0,mz);mt.rotation.y=r()*6.28;world.add(mt);
   addCollider(mx,mz,0.8)}
 }
 if(arch==='everglades'){
  // tall sawgrass clumps crowding the channels and backroads
  var bladeM=mat(0x7a9a3e,{roughness:1}),bladeM2=mat(0x9ab84e,{roughness:1});
  for(var sg=0;sg<(MOBILE?42:70);sg++){
   var sx2=rand(-105,105),sz2=rand(-105,105);
   if(roadXs.some(function(x){return Math.abs(sx2-x)<6.5||Math.abs(sz2-x)<6.5}))continue;
   if(buildings.some(function(b){return Math.abs(sx2-b.x)<10&&Math.abs(sz2-b.z)<10}))continue;
   var cl2=new THREE.Group();cl2.position.set(sx2,0,sz2);
   for(var bl=0;bl<7;bl++){var bd=cone(0.09,rand(1.5,2.4),bl%2?0x7a9a3e:0x9ab84e,
     rand(-0.55,0.55),0.95,rand(-0.55,0.55),cl2,5);bd.material=bl%2?bladeM:bladeM2;bd.castShadow=false}
   world.add(cl2)}
  // muddy off-road tracks: twin dirt ruts wandering off the grid
  var mudM=new THREE.MeshStandardMaterial({color:0x6b4e2c,roughness:1});
  [[-58,58,0.7],[58,-52,-0.6],[-20,-78,0.25]].forEach(function(tr){
   for(var seg2=0;seg2<7;seg2++){[-1.1,1.1].forEach(function(off){
    var rut=new THREE.Mesh(new THREE.BoxGeometry(7.5,0.05,0.85),mudM);
    var tt=seg2/6-0.5;
    rut.position.set(tr[0]+Math.sin(tr[2])*tt*44+Math.cos(tr[2])*off,0.05,
      tr[1]+Math.cos(tr[2])*tt*44-Math.sin(tr[2])*off);
    rut.rotation.y=tr[2];rut.receiveShadow=true;world.add(rut)})}});
  // airboat dock: wooden pier + flat-bottom airboat with its big fan
  var dk=new THREE.Group();dk.position.set(34,0,58);dk.rotation.y=-0.4;world.add(dk);
  for(var dp=0;dp<6;dp++)box(3.4,0.16,1.5,0x8a6e4a,0,0.42,dp*1.55-3.8,dk).castShadow=false;
  [[-1.5,-3.8],[1.5,-3.8],[-1.5,3.9],[1.5,3.9]].forEach(function(dp2){cyl(0.09,0.09,1.2,0x6e5638,dp2[0],-0.1,dp2[1],dk,7)});
  var ab=new THREE.Group();ab.position.set(0,0.1,10.5);dk.add(ab);
  box(3.0,0.55,5.6,0xd8d2c4,0,0.3,0,ab);
  box(2.2,0.5,1.1,0x2a3038,0,1.0,-1.2,ab);
  var fan=cyl(1.05,1.05,0.22,0x39434e,0,1.75,-2.35,ab,20);fan.rotation.x=Math.PI/2;
  var cage=new THREE.Mesh(new THREE.TorusGeometry(1.18,0.045,8,24),mat(0x8a8f96));cage.position.set(0,1.75,-2.5);ab.add(cage);
  for(var fb=-2;fb<=2;fb++){var fbl=cyl(0.035,0.035,2.1,0xb8bec6,fb*0.38,1.75,-2.42,ab,6);fbl.rotation.z=fb*0.42}
  var ds=textSprite('🌀 AIRBOAT DOCKS','#d8ffa8',0.85);ds.position.set(0,3.1,2);dk.add(ds);
 }
}

/* Bear Den Gym: outdoor workout spot by the plaza — mat, bench, dumbbell
   rack, barbell, sign. Press T here (or anywhere) to work out. */
var gymSpot={x:-6,z:10.5};
function buildGym(theme){
 var g=new THREE.Group();g.position.set(gymSpot.x,0.14,gymSpot.z);g.rotation.y=0.2;world.add(g);
 var matMesh=box(5.2,0.10,4.2,0x232a3a,0,0.05,0,g);matMesh.castShadow=false;
 box(5.2,0.11,0.28,0xc9183a,0,0.055,2.0,g).castShadow=false;
 box(5.2,0.11,0.28,0xc9183a,0,0.055,-2.0,g).castShadow=false;
 // bench
 box(1.9,0.14,0.55,0x8a2a3a,-1.4,0.55,-1.2,g);
 box(0.12,0.5,0.5,0x39434e,-2.1,0.28,-1.2,g);box(0.12,0.5,0.5,0x39434e,-0.7,0.28,-1.2,g);
 // dumbbell rack with graded dumbbells
 box(2.4,0.12,0.6,0x39434e,1.5,0.62,-1.5,g);box(2.4,0.12,0.6,0x39434e,1.5,0.22,-1.5,g);
 [-1,1].forEach(function(sd){box(0.12,0.72,0.55,0x2a3038,1.5+sd*1.1,0.36,-1.5,g)});
 for(var i=0;i<4;i++){var dx=0.75+i*0.5,dr=0.13+i*0.035;
  var bar=cyl(0.03,0.03,0.42,0xb8bec6,dx,0.78,-1.5,g,8);bar.rotation.x=Math.PI/2;
  [-1,1].forEach(function(sd){var plate=cyl(dr,dr,0.09,0x1c2028,dx,0.78,-1.5+sd*0.17,g,14);plate.rotation.x=Math.PI/2})}
 // barbell on the mat
 var bb=cyl(0.035,0.035,2.3,0xb8bec6,0.6,0.34,1.35,g,9);bb.rotation.z=Math.PI/2;
 [-1,1].forEach(function(sd){[0.30,0.24].forEach(function(pr,pi){
  var pl=cyl(pr,pr,0.10,pi?0xc9183a:0x1c2028,0.6+sd*(0.95+pi*0.11),0.34,1.35,g,18);pl.rotation.z=Math.PI/2})});
 // sign
 cyl(0.06,0.06,2.6,0x39434e,-2.3,1.3,1.8,g,8);
 var sign=new THREE.Mesh(new THREE.PlaneGeometry(3.4,0.85),
  new THREE.MeshBasicMaterial({map:signTexture('💪 BEAR DEN GYM','#141033','#ffd9ec'),side:THREE.DoubleSide}));
 sign.position.set(-2.3,2.75,1.8);sign.rotation.y=0.5;g.add(sign);
 var tip=textSprite('Press T to work out','#ffffff',0.6);tip.position.set(0,1.7,0);g.add(tip);
 addCollider(gymSpot.x+1.5,gymSpot.z-1.5,0.9);
}
function buildInteriorShell(){
 interior=new THREE.Group();interior.position.set(0,-60,0);world.add(interior);
 var floor=box(26,0.2,20,0xc9a87a,0,-0.1,0,interior);floor.castShadow=false;
 box(26,7,0.4,0xf2e4cc,0,3.5,-10,interior);box(0.4,7,20,0xe8d8bc,-13,3.5,0,interior);box(0.4,7,20,0xe8d8bc,13,3.5,0,interior);
 box(26,7,0.4,0xf2e4cc,0,3.5,10,interior);
 for(var i=0;i<5;i++){box(3.6,2.2,1.1,pick([0xe23b3b,0x2a6eff,0x37b06b,0xffd23f,0xff7ab8]),-9+i*4.5,1.1,-6.5,interior);
   for(var j=0;j<6;j++)box(0.42,0.55,0.42,pick(CLOTH),-10.2+i*4.5+j*0.55,2.5,-6.5,interior)}
 box(7,1.15,1.6,0x6e4a2e,0,0.58,2.5,interior); // counter
 box(3,1.4,2.2,0x8fd4e8,-8,0.7,5,interior);box(3.4,0.9,1.6,0xc94f6e,8,0.45,5.5,interior);
 var lamp=new THREE.PointLight(0xffe9c8,1.1,34);lamp.position.set(0,5.6,0);interior.add(lamp);
 var exit=textSprite('EXIT →','#7dff9a',1);exit.position.set(0,3.4,9.4);interior.add(exit);
 var keeper=makePerson(randomLook(Math.random,district.era||'present'));
 keeper.position.set(0,0,0.6);keeper.rotation.y=Math.PI;interior.add(keeper);
 interior.userData.keeper=keeper;
}

/* ---------- player & game state ---------- */
var player=null,pet=null;
var S={mode:'creator',districtId:'centro',money:500,hp:100,wanted:0,hero:0,takeover:0,businesses:0,properties:0,
  yaw:0.6,pitch:0.34,camDist:MOBILE?6.4:9,velY:0,onGround:true,transformed:false,flying:false,swimming:false,
  inCar:null,inside:null,mission:null,clock:10*60,ability:'Super Speed',punchT:0,robCd:0,workout:null,pets:['shiba']};
try{var gs=JSON.parse(localStorage.getItem('armyverse3d-state')||'null');if(gs)Object.assign(S,gs,{mode:'creator',inCar:null,inside:null,mission:null,workout:null})}catch(e){}
function saveState(){try{localStorage.setItem('armyverse3d-state',JSON.stringify({money:S.money,hero:S.hero,takeover:S.takeover,businesses:S.businesses,properties:S.properties,districtId:S.districtId,pets:S.pets}));
 localStorage.setItem('armyverse3d-jobs',JSON.stringify(jobState))}catch(e){}}
function rebuildPlayer(){
 var pos=player?player.position.clone():new THREE.Vector3(4,0,8);
 var rot=player?player.rotation.y:0;
 if(player)scene.remove(player);
 player=makePerson(look);player.position.copy(pos);player.rotation.y=rot;scene.add(player);
 var label=textSprite(look.name||'Solo','#ffd23f',0.7);label.position.y=2.05;player.add(label);
 if(!pet||pet.userData.species!==(look.pet||'shiba')){
   var pp=pet?pet.position.clone():new THREE.Vector3(2,0,10);
   if(pet)scene.remove(pet);
   pet=makePet();pet.position.copy(pp);scene.add(pet);
 }
}
function setPetSpecies(id,announce){
 look.pet=id;
 if(S.pets.indexOf(id)<0)S.pets.push(id);
 rebuildPlayer();refreshCreator();saveState();
 if(announce)toast('🐾 Bonded pet: '+speciesById(id).name+'! Collection '+S.pets.length+'/'+ANIMAL_SPECIES.length+' species. Press P to switch pet.');
}
var toastTimer=null;
function toast(msg,ms){var t=$('toast');t.textContent=msg;t.classList.remove('hidden');
 clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.add('hidden')},ms||3400)}
function objective(msg){var o=$('objective');if(!msg){o.classList.add('hidden');return}o.innerHTML=msg;o.classList.remove('hidden')}
function addWanted(n,why){S.wanted=clamp(S.wanted+n,0,5);if(why)toast(why+'  '+'★'.repeat(Math.ceil(S.wanted)))}
function earn(n,why){S.money+=n;toast((why||'Earned')+' +$'+n+'  ·  $'+S.money);saveState()}
function hurt(n,why){S.hp=clamp(S.hp-n,0,100);if(why)toast(why);
 if(S.hp<=0){S.hp=65;S.money=Math.max(0,S.money-120);S.wanted=0;player.position.set(4,0,8);S.inCar=null;
  toast('You woke up at the clinic. -$120. Take it easy, Solo.',4600)}}

/* ---------- missions / jobs / paths ---------- */
var markerMesh=null;
function setMarker(x,z,color){
 if(markerMesh)scene.remove(markerMesh);
 markerMesh=new THREE.Group();
 var beam=cyl(1.6,1.6,26,color||0xffd23f,0,13,0,markerMesh,20);
 beam.material=mat(color||0xffd23f,{transparent:true,opacity:0.34,emissive:color||0xffd23f,emissiveIntensity:0.8});
 var ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,0.16,10,32),mat(color||0xffd23f,{emissive:color||0xffd23f,emissiveIntensity:1.2}));
 ring.rotation.x=Math.PI/2;ring.position.y=0.25;markerMesh.add(ring);
 markerMesh.position.set(x,0,z);scene.add(markerMesh);
}
function clearMarker(){if(markerMesh){scene.remove(markerMesh);markerMesh=null}}
function randomSpot(){return{x:pick([-72,-36,0,36,72])+rand(-3,3),z:rand(-90,90)}}
var missionCycle=0;
function startMission(){
 if(S.mission){toast('Finish your current mission first: '+S.mission.title);return}
 missionCycle++;
 var kinds=['job','job','race','heist','hero','job','takeover','delivery'];
 var kind=kinds[missionCycle%kinds.length];
 if(kind==='job'||kind==='delivery'){
   var job=pick(JOBS);var st=jobState[job.id]||{done:0,rank:0};
   var spot=randomSpot();
   S.mission={kind:'job',job:job,stage:0,x:spot.x,z:spot.z,
     title:job.title+' — '+job.ranks[st.rank]};
   setMarker(spot.x,spot.z,0x37e08b);
   objective('💼 <b>'+job.title+'</b> ('+job.ranks[st.rank]+', $'+job.pay[st.rank]+'/shift)<br>Duty 1/3: '+job.duties[0]+' — follow the green beam.');
   toast('New shift: '+job.title+'. Real duties, real pay, promotions as you work.');
 }else if(kind==='race'){
   var spot2=randomSpot();S.mission={kind:'race',stage:0,legs:4,x:spot2.x,z:spot2.z,time:0,title:'Street Race'};
   setMarker(spot2.x,spot2.z,0xff7a1a);
   objective('🏁 <b>Street Race</b> — checkpoint 1/4. Get in a car and drive through the orange beam!');
 }else if(kind==='heist'){
   var bank=buildings.filter(function(b){return b.type==='bank'||b.type==='store'})[0]||buildings[0];
   S.mission={kind:'heist',stage:0,x:bank.doorX,z:bank.doorZ,building:bank,title:'Heist: '+bank.name};
   setMarker(bank.doorX,bank.doorZ,0xff2a2a);
   objective('💰 <b>Heist</b> — get to '+bank.name+', go inside, then press <b>U</b> at the counter to rob it. Escape the police after!');
 }else if(kind==='hero'){
   var spot3=randomSpot();S.mission={kind:'hero',stage:0,x:spot3.x,z:spot3.z,title:'Hero Rescue'};
   setMarker(spot3.x,spot3.z,0x5ff2ff);
   objective('🦸 <b>Hero Rescue</b> — someone needs help! Reach the blue beam, then press <b>Y</b>.');
 }else{
   var spot4=randomSpot();S.mission={kind:'takeover',stage:0,x:spot4.x,z:spot4.z,title:'Takeover'};
   setMarker(spot4.x,spot4.z,0xb07aff);
   objective('👑 <b>Takeover</b> — claim this block for your empire. Reach the purple beam, press <b>U</b>.');
 }
}
function completeMissionStage(){
 var m=S.mission;if(!m)return;
 if(m.kind==='job'){
   var job=m.job,st=jobState[job.id]||{done:0,rank:0};
   m.stage++;
   if(m.stage<3){var s=randomSpot();m.x=s.x;m.z=s.z;setMarker(s.x,s.z,0x37e08b);
     objective('💼 <b>'+job.title+'</b><br>Duty '+(m.stage+1)+'/3: '+job.duties[m.stage]);toast('Good work. Next duty.');return}
   var pay=job.pay[st.rank];st.done++;
   var promoted=false;
   if(st.done>=2&&st.rank<3){st.rank++;st.done=0;promoted=true}
   jobState[job.id]=st;S.mission=null;clearMarker();objective(null);
   earn(pay,job.title+' shift complete');
   if(promoted)setTimeout(function(){toast('🎉 PROMOTED! You are now '+job.ranks[st.rank]+' — $'+job.pay[st.rank]+'/shift.',5200)},600);
   S.hero+=2;saveState();return;
 }
 if(m.kind==='race'){
   m.stage++;if(m.stage<m.legs){var s2=randomSpot();m.x=s2.x;m.z=s2.z;setMarker(s2.x,s2.z,0xff7a1a);
     objective('🏁 Checkpoint '+(m.stage+1)+'/'+m.legs+' — keep going!');return}
   S.mission=null;clearMarker();objective(null);earn(350,'Race won');return;
 }
}
function checkEndings(){
 if(S.hero>=60&&!S.heroEnding){S.heroEnding=true;
   toast('🌟 HERO ENDING: San Aurelio is safer, kinder and brighter because of you. The city names a plaza after '+(look.name||'Solo')+'. You can keep playing.',9000)}
 if(S.takeover>=60&&!S.takeoverEnding){S.takeoverEnding=true;
   toast('👑 TAKEOVER ENDING: Every district answers to '+(look.name||'Solo')+'. You rule Armyverse — now choose what kind of ruler to be. You can keep playing.',9000)}
}

/* ---------- interactions ---------- */
function nearest(list,maxD,fn){var best=null,bd=maxD;list.forEach(function(o){var p=fn(o);var d=Math.hypot(p.x-player.position.x,p.z-player.position.z);if(d<bd){bd=d;best=o}});return best}
function currentPrompt(){
 if(S.mode!=='play')return'';
 if(S.inside)return'E — leave building · U — rob the counter · Y — help out / buy something';
 if(S.inCar)return'E — get out'+(S.inCar.g.userData.hover?' · H — hover / land':'')+' · G — garage customize (near garage)';
 var npc=nearest(npcs,3.2,function(n){return n.g.position});
 if(npc)return'E — talk to '+npc.name+' · F — punch';
 var an=nearest(animals.filter(function(a){return !a.fly}),3.6,function(a){return a.g.position});
 if(an)return'E — bond with the '+speciesById(an.species).name+' (make it your pet)';
 if(nearGym())return'T — work out at Bear Den Gym (push-ups / sit-ups / weights)';
 var b=nearest(buildings,4.2,function(x){return{x:x.doorX,z:x.doorZ}});
 if(b)return'E — enter '+b.name+' · B — buy '+(b.type==='home'||b.type==='apartment'?'property':'business')+' ($'+b.price+')';
 var car=nearest(cars,4.4,function(c){return c.g.position});
 if(car)return'E — drive'+(car.job?' the '+car.job:'')+(car.g.userData.hover?' hover car':' car');
 if(portal&&Math.hypot(portal.position.x-player.position.x,portal.position.z-player.position.z)<4.5)return'Walk into the portal for the next era!';
 return'';
}
var talkLines=['Beautiful day in San Aurelio, right?','I heard the portal hums at night.','You look like a hero. Or trouble.','Rent is due, but the diner pie helps.','My cousin swears she saw a dinosaur.','Hover traffic is wild in 2099.','The gangs keep to their blocks lately.','You should visit the alien planet.'];
function doInteract(){
 if(S.inside){exitBuilding();return}
 if(S.inCar){exitCar();return}
 var npc=nearest(npcs,3.4,function(n){return n.g.position});
 if(npc){npc.g.rotation.y=Math.atan2(player.position.x-npc.g.position.x,player.position.z-npc.g.position.z);
   toast(npc.name+': “'+pick(talkLines)+'”');S.hero+=0.2;return}
 var an=nearest(animals.filter(function(a){return !a.fly}),3.8,function(a){return a.g.position});
 if(an){setPetSpecies(an.species,true);S.hero+=1;return}
 var b=nearest(buildings,4.6,function(x){return{x:x.doorX,z:x.doorZ}});
 if(b){enterBuilding(b);return}
 var car=nearest(cars,4.8,function(c){return c.g.position});
 if(car){enterCar(car);return}
 toast('Nothing here. Walk to a person, door or car.');
}
function enterBuilding(b){
 S.inside=b;player.position.set(0,-60,7.5);player.rotation.y=Math.PI;
 toast('Inside '+b.name+' ('+b.type+'). Explore, talk to the keeper, U rob · Y help/buy · E leave.');
 if(S.mission&&S.mission.kind==='heist'&&S.mission.building===b)objective('💰 You are inside '+b.name+'. Press <b>U</b> at the counter to rob it!');
}
function exitBuilding(){var b=S.inside;S.inside=null;player.position.set(b.doorX,0,b.doorZ+2);toast('Back outside '+b.name+'.')}
function enterCar(car){
 S.inCar=car;car.parked=true;car.traffic=false;
 player.visible=false;
 toast(car.job?('Driving the '+car.job+'. Press M for a '+car.job+' shift, E to get out.'):'Driving! WASD to drive, Space brake, E get out.'+(car.g.userData.hover?' H hover.':''));
 if(car.job){var j=JOBS.filter(function(x){return x.id===car.job})[0];
   if(j&&!S.mission){missionCycle=0;startMissionForce(j)}}
}
function startMissionForce(job){
 var st=jobState[job.id]||{done:0,rank:0};var s=randomSpot();
 S.mission={kind:'job',job:job,stage:0,x:s.x,z:s.z,title:job.title};
 setMarker(s.x,s.z,0x37e08b);
 objective('💼 <b>'+job.title+'</b> ('+job.ranks[st.rank]+', $'+job.pay[st.rank]+'/shift)<br>Duty 1/3: '+job.duties[0]);
}
function exitCar(){
 var c=S.inCar;S.inCar=null;player.visible=true;
 player.position.set(c.g.position.x+2.4,0,c.g.position.z);player.rotation.y=c.g.rotation.y;
 toast('Out of the car.');
}
function punch(){
 S.punchT=0.32;
 var npc=nearest(npcs,2.6,function(n){return n.g.position});
 if(npc){npc.hp-=22;npc.state='flee';npc.t=4;
   npc.g.position.x+=Math.sin(player.rotation.y)*1.6;npc.g.position.z+=Math.cos(player.rotation.y)*1.6;
   if(npc.hp<=0){npc.hp=60;npc.g.position.set(rand(-80,80),0,rand(-80,80));earn(25,'You knocked out '+npc.name+' and took their cash')}
   else toast('Pow! '+npc.name+' is hurt and running!');
   addWanted(1,'Witnesses saw that punch!');S.takeover+=1;checkEndings()}
 else toast('Whoosh! (punch)');
}
function rob(){
 if(S.inside){
   var b=S.inside;var loot=b.type==='bank'?rand(600,1200):rand(120,420);
   earn(Math.round(loot),'Robbed '+b.name);addWanted(b.type==='bank'?3:2,'Alarm! Police are coming!');
   S.takeover+=4;
   if(S.mission&&S.mission.kind==='heist'){S.mission=null;clearMarker();
     objective('🚨 <b>Escape!</b> Lose the police — hide, change era through the portal, or outrun them.');setTimeout(function(){objective(null)},9000)}
   checkEndings();saveState();return;
 }
 if(S.mission&&S.mission.kind==='takeover'&&Math.hypot(S.mission.x-player.position.x,S.mission.z-player.position.z)<5){
   S.mission=null;clearMarker();objective(null);S.takeover+=10;S.businesses++;
   earn(200,'Block claimed for your empire');addWanted(1,'Rival gangs noticed.');checkEndings();saveState();return;
 }
 toast('Rob inside a store or bank (enter with E, then U at the counter).');
}
function heroAct(){
 if(S.inside){if(S.money>=15){S.money-=15;S.hp=clamp(S.hp+35,0,100);S.hero+=3;
   toast('You bought food, tipped well and helped out. +health, hero +3.');checkEndings();saveState()}
   else toast('You need $15 to buy something here.');return}
 if(S.mission&&S.mission.kind==='hero'&&Math.hypot(S.mission.x-player.position.x,S.mission.z-player.position.z)<6){
   S.mission=null;clearMarker();objective(null);S.hero+=10;earn(120,'Hero rescue complete');checkEndings();saveState();return}
 var npc=nearest(npcs,4,function(n){return n.g.position});
 if(npc){S.hero+=2;toast('You helped '+npc.name+' carry their bags. Hero +2. The city feels better.');checkEndings();saveState()}
 else toast('Hero act: help a nearby person, rescue (M), or help inside a building.');
}
function buyHere(){
 var b=nearest(buildings,6,function(x){return{x:x.doorX,z:x.doorZ}});
 if(!b){toast('Stand at a building door to buy it.');return}
 if(b.owned){toast('You already own '+b.name+'. It pays you rent/income over time.');return}
 if(S.money<b.price){toast(b.name+' costs $'+b.price+'. You have $'+S.money+'. Do jobs (M) or… other things.');return}
 S.money-=b.price;b.owned=true;
 if(b.type==='home'||b.type==='apartment'){S.properties++;toast('🏠 Property bought: '+b.name+'! Rent will come in.')}
 else{S.businesses++;S.takeover+=3;toast('🏢 Business bought: '+b.name+'! Your empire grows. Income over time.')}
 checkEndings();saveState();
}
var carColors=[0xe23b3b,0x2a6eff,0xffd23f,0x37b06b,0xff4fd8,0x19d8e9,0xf5f5f5,0x222831];
function garage(){
 if(!S.inCar){toast('Garage: get in a car first, then press G to customize + repair it ($80).');return}
 if(S.money<80){toast('Customizing costs $80.');return}
 S.money-=80;var c=S.inCar;var col=pick(carColors);
 c.g.children[0].material=mat(col,{metalness:0.4,roughness:0.3});
 c.g.userData.damage=0;c.g.userData.smoke=0;c.g.rotation.z=0;
 toast('🔧 Garage: new paint, repaired, tuned. Looking sharp!');saveState();
}
function ability(){
 var being=look.being;
 if(being==='Fairy'||being==='Angel'||being==='Dragonkin'||S.transformed){S.flying=!S.flying;
   toast(S.flying?'🪽 Flying! WASD + Space up / Shift down.':'Landed.');return}
 // superhero dash + glow burst
 var dx=Math.sin(player.rotation.y),dz=Math.cos(player.rotation.y);
 player.position.x+=dx*7;player.position.z+=dz*7;S.velY=5;
 toast('🦸 Superhero dash! ('+being+' power)');
 var npc=nearest(npcs,5,function(n){return n.g.position});
 if(npc&&npc.state==='flee'){S.hero+=2;toast('You scared off trouble and kept '+npc.name+' safe. Hero +2.')}
}
function transform(){
 S.transformed=!S.transformed;
 var pt=player.userData.parts;if(pt&&pt.snout)pt.snout.visible=S.transformed&&(look.being==='Werewolf'||look.being==='Hybrid');
 toast(S.transformed?('🐺 Transformed! '+look.being+' form — faster, stronger, V to fly/dash.'):'Back to normal form.');
}


/* ---------- workout / fitness / abs ---------- */
var workoutCycle=0;
var EXERCISES=['push-ups','sit-ups','weights'];
function nearGym(){return !S.inside&&Math.hypot(player.position.x-gymSpot.x,player.position.z-gymSpot.z)<7}
function startWorkout(){
 if(S.mode!=='play'||S.inCar||S.inside||S.workout)return;
 var kind=EXERCISES[workoutCycle++%EXERCISES.length];
 S.workout={kind:kind,t:0,dur:6,reps:0,atGym:nearGym()};
 player.rotation.y=Math.atan2(-player.position.x,-player.position.z)+Math.PI;
 toast('💪 '+kind+'! '+(S.workout.atGym?'Bear Den Gym bonus. ':'')+'Fitness '+(look.fitness||0)+' — keep going…');
 attachDumbbells(kind==='weights');
}
function attachDumbbells(show){
 var b=player.userData.bones;if(!b)return;
 [b.handL,b.handR].forEach(function(hand){
  if(!hand)return;
  if(hand.userData.dumbbell){hand.userData.dumbbell.visible=!!show;return}
  if(!show)return;
  var d=new THREE.Group();
  var bar=cyl(0.016,0.016,0.30,0xb8bec6,0,0,0,d,8);bar.rotation.x=Math.PI/2;
  [-1,1].forEach(function(sd){var pl=cyl(0.085,0.085,0.055,0x1c2028,0,0,sd*0.11,d,14);pl.rotation.x=Math.PI/2;
   var pl2=cyl(0.065,0.065,0.045,0xc9183a,0,0,sd*0.16,d,14);pl2.rotation.x=Math.PI/2});
  d.position.set(0,-0.05,0.03);
  hand.add(d);hand.userData.dumbbell=d;
 });
}
function updateWorkout(dt){
 var w=S.workout;if(!w)return 0;
 w.t+=dt;
 var model=player.userData.model;
 var repPhase=w.t*1.15;
 var reps=Math.floor(repPhase);
 if(reps>w.reps){w.reps=reps}
 if(model){
  if(w.kind==='push-ups'){
   model.rotation.x=1.32+Math.sin(repPhase*Math.PI*2)*0.10;
   player.position.y=groundHeightAt(player.position.x,player.position.z)+0.30+Math.abs(Math.sin(repPhase*Math.PI*2))*0.05;
  }else if(w.kind==='sit-ups'){
   model.rotation.x=-1.30+Math.max(0,Math.sin(repPhase*Math.PI*2))*0.85;
   player.position.y=groundHeightAt(player.position.x,player.position.z)+0.16;
  }else{ // weights: standing curls + squat bob
   model.rotation.x=0;
   player.position.y=groundHeightAt(player.position.x,player.position.z)+Math.abs(Math.sin(repPhase*Math.PI*2))*0.07;
   var b=player.userData.bones;
   if(b&&b.foreL){var curl=Math.max(0,Math.sin(repPhase*Math.PI*2))*1.15;
    b.foreL.rotation.x-=curl;b.foreR.rotation.x-=curl}
  }
 }
 if(w.t>=w.dur){
  var gain=w.atGym?3:2;
  look.fitness=clamp((look.fitness||0)+gain,0,100);
  applyFitness(player,look.fitness);
  if(model)model.rotation.x=0;
  player.position.y=groundHeightAt(player.position.x,player.position.z);
  attachDumbbells(false);
  S.workout=null;S.hp=clamp(S.hp+8,0,100);
  toast('💪 Workout done! '+w.reps+' reps of '+w.kind+'. Fitness '+look.fitness+'/100'+
   (look.fitness>=60?' — abs are showing! 🔥':look.fitness>=35?' — abs definition growing.':' — keep training for abs!'));
  refreshCreator();saveState();
 }
 return 0;
}

/* ---------- input ---------- */
var keys={},joyVec={x:0,y:0};
addEventListener('keydown',function(e){
 keys[e.key.toLowerCase()]=true;
 if(e.key==='Tab')e.preventDefault();
 if(S.mode!=='play')return;
 var k=e.key.toLowerCase();
 if(k==='e')doInteract();
 if(k==='f'&&!S.inCar)punch();
 if(k==='v')ability();
 if(k==='x')transform();
 if(k==='m')startMission();
 if(k==='b')buyHere();
 if(k==='g')garage();
 if(k==='u')rob();
 if(k==='y')heroAct();
 if(k==='t'&&!S.inCar)startWorkout();
 if(k==='p'){var ids=ANIMAL_SPECIES.map(function(a){return a.id});
   var nxt=ids[(ids.indexOf(look.pet||'shiba')+1)%ids.length];setPetSpecies(nxt,true)}
 if(k==='h'&&S.inCar&&S.inCar.g.userData.hover){S.inCar.hovering=!S.inCar.hovering;toast(S.inCar.hovering?'Hovering! Space up, Shift down.':'Landing.')}
 if(k>='1'&&k<='9'){var idx=[5,21,22,25,26,20,38,39,16][+k-1];if(DISTRICTS[idx])travelTo(DISTRICTS[idx].id)}
});
addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=false});
var dragging=false,lastMX=0,lastMY=0;
var cvs=$('c');
cvs.addEventListener('pointerdown',function(e){dragging=true;lastMX=e.clientX;lastMY=e.clientY});
addEventListener('pointerup',function(){dragging=false});
addEventListener('pointermove',function(e){if(!dragging)return;
 S.yaw-=(e.clientX-lastMX)*0.005;S.pitch=clamp(S.pitch+(e.clientY-lastMY)*0.004,0.05,1.15);
 lastMX=e.clientX;lastMY=e.clientY});
cvs.addEventListener('wheel',function(e){S.camDist=clamp(S.camDist+e.deltaY*0.01,5,16)});
var joy=$('joy'),knob=$('knob'),joyId=null;
joy.addEventListener('pointerdown',function(e){joyId=e.pointerId;joy.setPointerCapture(joyId)});
joy.addEventListener('pointermove',function(e){if(e.pointerId!==joyId)return;
 var r=joy.getBoundingClientRect();var dx=e.clientX-(r.left+59),dy=e.clientY-(r.top+59);
 var m=Math.hypot(dx,dy);if(m>42){dx*=42/m;dy*=42/m}
 knob.style.left=(36+dx)+'px';knob.style.top=(36+dy)+'px';joyVec.x=dx/42;joyVec.y=dy/42});
function joyEnd(){joyId=null;joyVec.x=joyVec.y=0;knob.style.left='36px';knob.style.top='36px'}
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
document.querySelectorAll('#touchBtns button').forEach(function(b){b.addEventListener('click',function(){
 if(b.dataset.k==='use')doInteract();if(b.dataset.k==='jump')keys[' ']=true,setTimeout(function(){keys[' ']=false},180);
 if(b.dataset.k==='ability')ability();if(b.dataset.k==='workout')startWorkout()})});

/* ---------- creator UI ---------- */
function optRow(id,items,key){
 var el=$(id);el.innerHTML='';
 items.forEach(function(it){var b=document.createElement('button');b.className='opt'+(look[key]===it?' on':'');b.textContent=it;
  b.onclick=function(){look[key]=it;rebuildPlayer();refreshCreator()};el.appendChild(b)});
}
function swRow(id,items,key){
 var el=$(id);el.innerHTML='';
 items.forEach(function(it){var b=document.createElement('button');b.className='sw'+(look[key]===it?' on':'');b.style.background=it;b.title=it;
  b.onclick=function(){look[key]=it;rebuildPlayer();refreshCreator()};el.appendChild(b)});
}
function refreshCreator(){
 $('pname').value=look.name;
 optRow('optGender',GENDERS,'gender');swRow('swSkin',SKINS,'skin');optRow('optBody',BODIES,'body');
 optRow('optBeing',BEINGS,'being');optRow('optHair',HAIRS,'hair');swRow('swHair',HAIR_COLS,'hairCol');
 swRow('swEyes',EYE_COLS,'eyes');optRow('optOutfit',OUTFITS,'outfit');swRow('swTop',CLOTH,'top');
 swRow('swBottom',CLOTH,'bottom');swRow('swShoes',CLOTH,'shoes');optRow('optAcc',ACCS,'acc');
 var petEl=$('optPet');if(petEl){petEl.innerHTML='';
  ANIMAL_SPECIES.forEach(function(sp){var b=document.createElement('button');
   b.className='opt'+(look.pet===sp.id?' on':'');b.textContent=sp.name;
   b.onclick=function(){setPetSpecies(sp.id,false);toast('🐾 Pet: '+sp.name)};petEl.appendChild(b)})}
 var fr=$('fitRange');if(fr){fr.value=look.fitness||0;$('fitVal').textContent=(look.fitness||0)+' / 100'}
 try{localStorage.setItem('armyverse3d-look',JSON.stringify(look))}catch(e){}
}
$('pname').addEventListener('input',function(){look.name=this.value||'Solo';rebuildPlayer()});
if($('fitRange'))$('fitRange').addEventListener('input',function(){
 look.fitness=+this.value;$('fitVal').textContent=look.fitness+' / 100';
 applyFitness(player,look.fitness);
 try{localStorage.setItem('armyverse3d-look',JSON.stringify(look))}catch(e){}});
$('btnRandom').onclick=function(){
 look.gender=pick(GENDERS);look.skin=pick(SKINS);look.body=pick(BODIES);look.being=pick(BEINGS);
 look.hair=pick(HAIRS);look.hairCol=pick(HAIR_COLS);look.eyes=pick(EYE_COLS);look.outfit=pick(OUTFITS);
 look.top=pick(CLOTH);look.bottom=pick(CLOTH);look.shoes=pick(CLOTH);look.acc=pick(ACCS);
 rebuildPlayer();refreshCreator();toast('New look! '+look.being+', '+look.hair.toLowerCase()+' hair, '+look.outfit.toLowerCase()+'.')};
$('btnPlay').onclick=function(){S.mode='play';$('creator').classList.add('hidden');
 toast('Welcome to '+district.name+', '+(look.name||'Solo')+'! WASD move, E talk/enter/drive, M missions & jobs.',5200)};
$('btnCreator').onclick=function(){S.mode='creator';$('creator').classList.remove('hidden');
 player.position.set(4,0,8);player.rotation.y=0.4;S.yaw=0.4};
$('btnClassic').onclick=function(){location.href='index.html'};
var sel=$('districtSel');
DISTRICTS.forEach(function(d){var o=document.createElement('option');o.value=d.id;o.textContent=d.name;sel.appendChild(o)});
function travelTo(id){
 var d=districtForMap(id)||DISTRICTS[5];
 S.districtId=d.id;S.inside=null;S.inCar=null;player.visible=true;
 buildWorld(d);player.position.set(4,0,8);pet.position.set(2,0,10);
 toast('✦ '+d.name+' — '+d.vibe,4600);saveState();
}
sel.onchange=function(){travelTo(sel.value)};

/* ---------- police ---------- */
var police=[];
function updatePolice(dt){
 var want=Math.ceil(S.wanted);
 while(police.length<want){
   var pc=makeCar(0xffffff,{police:true});pc.position.set(player.position.x+rand(-40,40),0,player.position.z+rand(-40,40));
   scene.add(pc);police.push({g:pc,speed:0});
 }
 while(police.length>want){var p=police.pop();scene.remove(p.g)}
 police.forEach(function(p){
   var dx=player.position.x-p.g.position.x,dz=player.position.z-p.g.position.z;
   var dist=Math.hypot(dx,dz);var target=Math.atan2(dx,dz);
   var diff=((target-p.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
   p.g.rotation.y+=clamp(diff,-1.6*dt,1.6*dt);
   var sp=dist>7?17:0;p.g.position.x+=Math.sin(p.g.rotation.y)*sp*dt;p.g.position.z+=Math.cos(p.g.rotation.y)*sp*dt;
   p.g.userData.wheels.forEach(function(w){w.rotation.x+=sp*dt*2});
   if(dist<4.2&&!S.inCar){hurt(14*dt,'Police are grabbing you! Run!')}
   if(dist<3&&S.wanted>0){S.wanted=Math.max(0,S.wanted-dt*0.25);S.money=Math.max(0,S.money-Math.round(9*dt))}
 });
 if(S.wanted>0&&Math.random()<dt*0.012){S.wanted=Math.max(0,S.wanted-0.5);
   if(S.wanted===0)toast('You lost the police. Wanted cleared.')}
}

/* ---------- main loop ---------- */
var clockT=new THREE.Clock(),elapsed=0,incomeT=0,portalCd=0;
var params=new URLSearchParams(location.search);
function animate(){
 requestAnimationFrame(animate);
 var dt=Math.min(clockT.getDelta(),0.05);elapsed+=dt;
 S.clock=(S.clock+dt*2)%(24*60);
 if(portal){portal.children[0].rotation.z+=dt*0.7;portal.children[1].rotation.z-=dt*0.4}
 trafficLights.forEach(function(tl){var cyc=(elapsed+tl.phase)%9;
   var on=cyc<4?2:cyc<5?1:0; // green, amber, red
   tl.bulbs.forEach(function(b,i){b.material.emissiveIntensity=i===on?2.2:0.12})});
 if(markerMesh)markerMesh.rotation.y+=dt*1.4;
 dinos.forEach(function(d){d.angle+=Math.sin(elapsed*0.3+d.phase)*dt*0.25;
   d.g.rotation.y=d.angle;d.g.position.x+=Math.sin(d.angle)*d.speed*dt;d.g.position.z+=Math.cos(d.angle)*d.speed*dt;
   d.g.position.y=groundHeightAt(d.g.position.x,d.g.position.z);
   resolveCollisions(d.g.position,1.6);
   animateRealAnimal(d.g,elapsed,d.speed);
   if(Math.hypot(d.g.position.x,d.g.position.z)>105)d.angle+=Math.PI});
 // NPCs walk / flee
 npcs.forEach(function(n){
   n.t-=dt;
   if(n.state==='flee'){var dx=n.g.position.x-player.position.x,dz=n.g.position.z-player.position.z;
     n.angle=Math.atan2(dx,dz);if(n.t<=0)n.state='walk'}
   else if(n.t<=0){n.angle=rand(0,6.28);n.t=rand(2,6)}
   var sp=n.state==='flee'?4.6:n.speed;
   n.g.position.x+=Math.sin(n.angle)*sp*dt;n.g.position.z+=Math.cos(n.angle)*sp*dt;
   n.g.rotation.y=n.angle;
   if(Math.hypot(n.g.position.x,n.g.position.z)>108)n.angle+=Math.PI;
   resolveCollisions(n.g.position,0.42);
   cars.forEach(function(c){if(c===S.inCar)return;
     var dx=n.g.position.x-c.g.position.x,dz=n.g.position.z-c.g.position.z,d=Math.hypot(dx,dz);
     if(d<1.85&&d>0.01){n.g.position.x=c.g.position.x+dx/d*1.85;n.g.position.z=c.g.position.z+dz/d*1.85}});
   n.g.position.y+=(groundHeightAt(n.g.position.x,n.g.position.z)-n.g.position.y)*Math.min(1,dt*12);
   animatePerson(n.g,elapsed,sp);
 });
 if(interior&&interior.userData.keeper)animatePerson(interior.userData.keeper,elapsed,0);
 // traffic
 animals.forEach(function(a){
   if(a.fly){ // hawk circles overhead, wings flapping
     a.angle+=dt*0.35;
     a.g.position.set(a.cx+Math.sin(a.angle)*a.r,a.h+Math.sin(elapsed*0.7)*1.6,a.cz+Math.cos(a.angle)*a.r);
     a.g.rotation.y=a.angle+Math.PI/2;
     animateRealAnimal(a.g,elapsed,a.speed);return;
   }
   a.t-=dt;
   if(a.t<=0){a.t=rand(2.5,7);
     a.g.userData.grazing=Math.random()<0.35;
     if(!a.g.userData.grazing)a.angle=rand(0,6.28)}
   var asp=a.g.userData.grazing?0:a.speed;
   a.g.position.x+=Math.sin(a.angle)*asp*dt;
   a.g.position.z+=Math.cos(a.angle)*asp*dt;
   a.g.position.x=clamp(a.g.position.x,-105,105);a.g.position.z=clamp(a.g.position.z,-105,105);
   resolveCollisions(a.g.position,0.45);
   a.g.position.y=groundHeightAt(a.g.position.x,a.g.position.z);
   var targetYaw=a.angle;
   var ydiff=((targetYaw-a.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
   a.g.rotation.y+=ydiff*Math.min(1,dt*5);
   animateRealAnimal(a.g,elapsed,asp);
 });
 cars.forEach(function(c){
   if(c===S.inCar)return;
   if(c.traffic){
     var sp=c.speed;
     if(c.vert){c.g.position.z+=c.dir*sp*dt;if(Math.abs(c.g.position.z)>112)c.dir*=-1;c.g.rotation.y=c.dir>0?0:Math.PI}
     else{c.g.position.x+=c.dir*sp*dt;if(Math.abs(c.g.position.x)>112)c.dir*=-1;c.g.rotation.y=c.dir>0?Math.PI/2:-Math.PI/2}
     if(c.g.userData.hover)c.g.position.y=1.1+Math.sin(elapsed*2+c.g.position.x*0.1)*0.15;
     c.g.userData.wheels.forEach(function(w){w.rotation.x+=sp*dt*2.4});
     // traffic can hurt player
     if(!S.inCar&&!S.inside&&Math.hypot(c.g.position.x-player.position.x,c.g.position.z-player.position.z)<2.2&&sp>5){
       hurt(18,'Hit by a car! Watch the road.');player.position.x+=rand(-4,4);player.position.z+=rand(-4,4)}
   }
   if(c.g.userData.smoke>0&&Math.random()<0.4){
     var puff=sph(rand(0.25,0.5),0x555c66,c.g.position.x,1.5,c.g.position.z,scene);
     puff.material=mat(0x555c66,{transparent:true,opacity:0.55});puff.castShadow=false;
     setTimeout(function(){scene.remove(puff)},900);
   }
 });
 var moveSpeed=0;
 if(S.mode==='creator'){
   player.position.y=groundHeightAt(player.position.x,player.position.z);
   player.rotation.y+=dt*0.55;animatePerson(player,elapsed,0);
   if(pet){pet.rotation.set(0,0.6,0);
     pet.position.set(player.position.x-1.5,groundHeightAt(player.position.x-1.5,player.position.z+0.8),player.position.z+0.8);
     animateRealAnimal(pet,elapsed,0)}
   // full-body framing: head AND shoes always in frame
   var cd=4.15;camera.position.set(player.position.x+Math.sin(S.yaw)*cd,player.position.y+1.58,player.position.z+Math.cos(S.yaw)*cd);
   camera.lookAt(player.position.x,player.position.y+0.92,player.position.z);
 }else if(S.inCar){
   var c=S.inCar,u=c.g.userData;
   var accel=(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0);
   var steer=(keys['a']||keys['arrowleft']?1:0)-(keys['d']||keys['arrowright']?1:0);
   u.speed+=accel*22*dt;u.speed-=u.speed*0.55*dt;
   if(keys[' '])u.speed-=u.speed*3.2*dt;
   u.speed=clamp(u.speed,-14,34);
   c.g.rotation.y+=steer*dt*1.55*clamp(Math.abs(u.speed)/9,0,1)*(u.speed<0?-1:1);
   var ox=c.g.position.x,oz=c.g.position.z;
   c.g.position.x+=Math.sin(c.g.rotation.y)*u.speed*dt;
   c.g.position.z+=Math.cos(c.g.rotation.y)*u.speed*dt;
   if(u.hover&&c.hovering){c.g.position.y=clamp(c.g.position.y+((keys[' ']?7:0)-(keys['shift']?7:0))*dt,1.1,26)}
   else if(u.hover)c.g.position.y=Math.max(0.55,c.g.position.y-9*dt);
   u.wheels.forEach(function(w){w.rotation.x+=u.speed*dt*2.4});
   moveSpeed=Math.abs(u.speed);
   // wreck into buildings/props (AABB footprints + circle props)
   if(!u.hover&&collidesAt(c.g.position.x,c.g.position.z,1.35)){
     if(Math.abs(u.speed)>4){u.damage+=Math.abs(u.speed)*1.6;u.smoke=u.damage>45?1:0;
       hurt(Math.abs(u.speed)*0.55,'Crash! The car is wrecked'+(u.damage>80?' and smoking badly':'')+'.');
       c.g.position.x=ox;c.g.position.z=oz;c.g.rotation.z=clamp(u.damage/300,0,0.22);u.speed*=-0.25}
     else resolveCollisions(c.g.position,1.35);
   }
   if(!u.hover)c.g.position.y=groundHeightAt(c.g.position.x,c.g.position.z);
   // run over people
   npcs.forEach(function(n){if(Math.abs(u.speed)>5&&Math.hypot(n.g.position.x-c.g.position.x,n.g.position.z-c.g.position.z)<2.1){
     n.hp-=45;n.state='flee';n.t=5;n.g.position.x+=Math.sin(c.g.rotation.y)*4;n.g.position.z+=Math.cos(c.g.rotation.y)*4;
     addWanted(2,'You ran someone over!');S.takeover+=2;checkEndings()}});
   player.position.copy(c.g.position);
   var back=(MOBILE?8:11)+Math.abs(u.speed)*0.12;
   camera.position.set(c.g.position.x-Math.sin(c.g.rotation.y+S.yaw*0)*back,4.6+c.g.position.y,c.g.position.z-Math.cos(c.g.rotation.y)*back);
   // smooth follow behind car unless user dragged
   camera.position.x=lerp(camera.position.x,c.g.position.x-Math.sin(c.g.rotation.y)*back,0.12);
   camera.position.z=lerp(camera.position.z,c.g.position.z-Math.cos(c.g.rotation.y)*back,0.12);
   camera.lookAt(c.g.position.x,1.6+c.g.position.y,c.g.position.z);
 }else{
   var ix=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0)+joyVec.x;
   var iz=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0)+joyVec.y;
   var mag=Math.hypot(ix,iz);
   var run=keys['shift']?1.75:1;if(S.transformed)run*=1.35;
   var speed=(S.swimming?3.2:5.2)*run;
   if(S.workout){mag=0;updateWorkout(dt)}
   if(mag>0.12){
     ix/=Math.max(1,mag);iz/=Math.max(1,mag);
     var sin=Math.sin(S.yaw),cos=Math.cos(S.yaw);
     var wx=ix*cos-iz*sin,wz=-ix*sin-iz*cos;
     // camera-relative: forward is away from camera
     wx=ix*Math.cos(S.yaw)+iz*Math.sin(S.yaw);
     wz=-ix*Math.sin(S.yaw)+iz*Math.cos(S.yaw);
     player.position.x+=wx*speed*dt;player.position.z+=wz*speed*dt;
     var targetA=Math.atan2(wx,wz);
     var diff=((targetA-player.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
     player.rotation.y+=diff*Math.min(1,dt*11);
     moveSpeed=speed;
   }
   // jump / fly / swim / gravity — ground height follows the real surface
   var groundY=S.inside?-60:groundHeightAt(player.position.x,player.position.z);
   var distC=Math.hypot(player.position.x,player.position.z);
   S.swimming=!S.inside&&distC>WORLD_R+8;
   if(S.swimming)groundY=-0.9;
   if(S.flying){player.position.y+=((keys[' ']?7:0)-(keys['shift']?7:0))*dt;
     player.position.y=clamp(player.position.y,groundY,30)}
   else if(!S.workout){
     if(keys[' ']&&S.onGround&&!S.swimming){S.velY=7.2;S.onGround=false}
     S.velY-=21*dt;player.position.y+=S.velY*dt;
     if(player.position.y<=groundY){
       // step smoothly onto curbs/pads/plaza instead of snapping or sinking
       player.position.y+=(groundY-player.position.y)*Math.min(1,dt*18);
       if(Math.abs(groundY-player.position.y)<0.012)player.position.y=groundY;
       S.velY=0;S.onGround=true}
     else S.onGround=false;
   }
   if(!S.inside){
     if(player.position.y<groundY+3)resolveCollisions(player.position,0.42);
     // parked/slow cars are solid: push out instead of walking through
     cars.forEach(function(c){if(c===S.inCar)return;
       var dx=player.position.x-c.g.position.x,dz=player.position.z-c.g.position.z,d=Math.hypot(dx,dz);
       if(d<1.9&&d>0.01&&player.position.y<groundY+1.6){
         player.position.x=c.g.position.x+dx/d*1.9;player.position.z=c.g.position.z+dz/d*1.9}});
     player.position.x=clamp(player.position.x,-WORLD_R-34,WORLD_R+34);
     player.position.z=clamp(player.position.z,-WORLD_R-34,WORLD_R+34);
   }else{
     player.position.x=clamp(player.position.x,-11.8,11.8);player.position.z=clamp(player.position.z,-60-8.8,-60+8.8);
   }
   animatePerson(player,elapsed,S.swimming?2.2:moveSpeed);
   if(S.punchT>0){S.punchT-=dt;var pt=player.userData.parts;pt.armR.sh.rotation.x=-1.7;pt.armR.el.rotation.x=-0.1}
   // bonded real-animal pet follows you (idle/walk/gallop clips, tail wag
   // is in the rigged clips); hawk pet flies beside you
   if(pet){pet.visible=!S.inside;
     if(!S.inside){var sp=pet.userData.sp||speciesById('shiba');
     var back=1.9+sp.h*0.55;
     var px=player.position.x-Math.sin(player.rotation.y)*back+Math.cos(player.rotation.y)*(0.9+sp.h*0.3),
         pz=player.position.z-Math.cos(player.rotation.y)*back-Math.sin(player.rotation.y)*(0.9+sp.h*0.3);
     var petDist=Math.hypot(px-pet.position.x,pz-pet.position.z);
     if(petDist>34){pet.position.x=px;pet.position.z=pz;petDist=0}
     var petSpeed=clamp(petDist*1.9,0,sp.speed*2.6);
     if(petDist>0.25){
       var pdx=(px-pet.position.x)/petDist,pdz=(pz-pet.position.z)/petDist;
       pet.position.x+=pdx*petSpeed*dt;pet.position.z+=pdz*petSpeed*dt;
       var pYaw=Math.atan2(pdx,pdz);
       var pdiff=((pYaw-pet.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
       pet.rotation.y+=pdiff*Math.min(1,dt*7);
     }
     resolveCollisions(pet.position,0.4);
     pet.position.y=sp.fly?player.position.y+2.3+Math.sin(elapsed*2.2)*0.25
       :groundHeightAt(pet.position.x,pet.position.z);
     animateRealAnimal(pet,elapsed,petDist>0.25?petSpeed:0);
     }}
   // camera third-person orbit
   var cd2=S.camDist;
   camera.position.set(player.position.x+Math.sin(S.yaw)*Math.cos(S.pitch)*cd2,
     player.position.y+1.7+Math.sin(S.pitch)*cd2,
     player.position.z+Math.cos(S.yaw)*Math.cos(S.pitch)*cd2);
   camera.lookAt(player.position.x,player.position.y+1.55,player.position.z);
   // portal travel
   portalCd-=dt;
   if(!S.inside&&portal&&portalCd<=0&&Math.hypot(portal.position.x-player.position.x,portal.position.z-player.position.z)<3.4){
     var idx=DISTRICTS.indexOf(district);var next=DISTRICTS[(idx+1)%DISTRICTS.length];
     portalCd=3;travelTo(next.id);
   }
   // mission arrival
   if(S.mission&&(S.mission.kind==='job'||S.mission.kind==='race')){
     if(Math.hypot(S.mission.x-player.position.x,S.mission.z-player.position.z)<4.2)completeMissionStage();
   }
   if(S.mission&&S.mission.kind==='race')S.mission.time+=dt;
 }
 updatePolice(S.mode==='play'?dt:0);
 // business/property income
 incomeT+=dt;
 if(incomeT>45){incomeT=0;var inc=S.businesses*45+S.properties*30;
   if(inc>0)earn(inc,'Business/property income')}
 // HUD
 $('hp').style.width=S.hp+'%';$('money').textContent='$'+S.money;
 $('stars').textContent=S.wanted>0?'★'.repeat(Math.ceil(S.wanted)):'';
 $('paths').textContent='🦸 Hero '+Math.floor(S.hero)+' · 👑 Takeover '+Math.floor(S.takeover)+' · 💪 Fitness '+(look.fitness||0)+' · 🐾 '+(S.pets?S.pets.length:1)+'/'+ANIMAL_SPECIES.length+' pets';
 var hh=Math.floor(S.clock/60),mm=Math.floor(S.clock%60);
 $('clock').textContent=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
 // realistic day cycle: sun angle + warm dawn/dusk, cool night (photo pass)
 if(PHOTO&&!theme.night){var dayFrac=(S.clock%(24*60))/(24*60),sunA=(dayFrac-0.25)*Math.PI*2;
  var elev=Math.sin(sunA);sun.position.set(Math.cos(sunA)*90,Math.max(14,elev*95),38);
  var warm=elev<0.32?0xff9a4a:0xffe3b3;sun.color.set(warm);
  sun.intensity=clamp(0.35+elev*1.05,0.3,1.35);hemi.intensity=clamp(0.34+elev*0.4,0.3,0.72)}
 $('mode').textContent=S.inside?'Inside '+S.inside.name:S.inCar?'Driving':S.swimming?'Swimming':S.flying?'Flying':S.transformed?'Transformed':'On foot';
 var pr=currentPrompt();var pe=$('prompt');
 if(pr){pe.textContent=pr;pe.classList.remove('hidden')}else pe.classList.add('hidden');
 // SOCIAL LAYER (Solo, Dec 25): the world talks back - short-form
 // livestreams, police-scanner clips and posts that react to chaos.
 if(S.mode==='play'&&!S.shot){
  if(S.wanted>(S._lastWanted||0)&&S.wanted>=1){
   toast(pick(['🚔 Scanner: "Units, suspect making noise in '+district.name+'."',
     '🚔 Scanner: "All cars, eyes open around '+district.name+'."',
     '📱 LIVE @AurelioWatch: "something is GOING DOWN in '+district.name+' 👀"']),3600)}
  S._lastWanted=S.wanted;
  S._socT=(S._socT||0)+dt;
  if(S._socT>52){S._socT=0;
   var posts=['📱 @SanAurelioLocal: golden hour over '+district.name+' tonight, unreal 🌅',
     '📱 @KeyRunner: causeway is CLEAR, boats out, water like glass',
     '🎫 City notice: extra patrols posted for '+district.name+' this weekend',
     '📱 LIVE @BearDenFan: streaming from '+district.name+', come say hi 🐻',
     '🚔 Scanner: "Quiet night so far. Keep it that way, '+district.name+'."'];
   if(S.wanted>=2)posts.push('📱 @AurelioWatch: "police everywhere in '+district.name+' rn, filming 🎥"');
   if(S.weather==='storm')posts.push('📱 @StormWatchSA: tropical storm cell sitting on '+district.name+', streets are mirrors 🌧️');
   toast(pick(posts),3800)}
 }
 drawMinimap();
 if(window.__rain)window.__rain.position.y=-((elapsed*17)%9); // storm rain falls
 if(S.shot)updateShot(dt);
 renderer.render(scene,camera);
 if(params.get('shot')&&!window.__shotReady){window.__shotReady=true;document.title='SHOT-READY'}
}
function drawMinimap(){
 var cv=$('minimap'),g=cv.getContext('2d');g.clearRect(0,0,132,132);
 g.fillStyle='rgba(20,30,50,.9)';g.beginPath();g.arc(66,66,64,0,7);g.fill();
 function dot(x,z,col,r){g.fillStyle=col;g.beginPath();g.arc(66+x/WORLD_R*58,66+z/WORLD_R*58,r,0,7);g.fill()}
 buildings.forEach(function(b){dot(b.x,b.z,b.owned?'#ffd23f':'#8aa4c0',2.4)});
 npcs.forEach(function(n){dot(n.g.position.x,n.g.position.z,'#ffffff',1.8)});
 cars.forEach(function(c){dot(c.g.position.x,c.g.position.z,c.g.userData.police?'#5ff2ff':'#ffb84f',2.2)});
 if(portal)dot(portal.position.x,portal.position.z,'#ff4fd8',4);
 if(S.mission)dot(S.mission.x,S.mission.z,'#37e08b',4.5);
 dot(player.position.x,player.position.z,'#ff2a2a',4);
 g.fillStyle='#fff';g.font='bold 10px system-ui';g.textAlign='center';g.fillText('N',66,14);
 // district identity on the map: accent ring + name label (Solo, Dec 25)
 if(district){var ac='#'+new THREE.Color(theme&&theme.accent!==undefined?theme.accent:0xffd23f).getHexString();
  g.strokeStyle=ac;g.lineWidth=2.5;g.beginPath();g.arc(66,66,62,0,7);g.stroke();
  g.fillStyle=ac;g.font='bold 8.5px system-ui';
  g.fillText(district.name.toUpperCase(),66,124)}
}


/* ---------- screenshot staging (?shot=feet|creator|workout|abs|dog|animals|animals2) ---------- */
var shotPeople=[],shotAnimals=[];
function setupShot(kind){
 S.mode='play';$('creator').classList.add('hidden');$('hud').classList.add('hidden');
 $('topbar').classList.add('hidden');$('help').classList.add('hidden');$('minimap').classList.add('hidden');
 S.shot=kind;
 var gy=groundHeightAt(0,4);
 function personAt(gender,x,z,fitness,shoes,top){
  var L=Object.assign({},look,{gender:gender,fitness:fitness,shoes:shoes,top:top,being:'Human',acc:'None'});
  var pr=makePerson(L);pr.position.set(x,groundHeightAt(x,z),z);pr.rotation.y=0.25;scene.add(pr);
  shotPeople.push(pr);return pr;
 }
 function animalAt(id,x,z,ry){
  var an=makeRealAnimal(id,{bonded:id===(look.pet||'shiba')});
  an.position.set(x,groundHeightAt(x,z),z);an.rotation.y=ry===undefined?0.55:ry;scene.add(an);
  shotAnimals.push(an);return an;
 }
 if(kind==='feet'){
  personAt('Woman',-0.85,4,55,'#e23b3b','#e23b3b');
  personAt('Man',0.85,4,70,'#2a6eff','#222831');
  animalAt('shiba',0,5.6,0.4);
  player.position.set(30,0,30);if(pet)pet.position.set(32,0,32);
  S.shotCam={x:0,y:1.28,z:8.4,lx:0,ly:0.88,lz:4};
 }else if(kind==='abs'){
  personAt('Woman',-0.85,4,96,'#e23b3b','#e23b3b');
  personAt('Man',0.85,4,96,'#2a6eff','#37b06b');
  player.position.set(30,0,30);if(pet)pet.position.set(32,0,32);
  S.shotCam={x:0,y:1.45,z:7.4,lx:0,ly:1.05,lz:4};
 }else if(kind==='workout'){
  player.position.set(gymSpot.x,groundHeightAt(gymSpot.x,gymSpot.z),gymSpot.z);
  player.rotation.y=0.7;look.fitness=Math.max(look.fitness||0,72);applyFitness(player,look.fitness);
  S.workout={kind:'push-ups',t:0.4,dur:9999,reps:0,atGym:true};
  animalAt('husky',gymSpot.x+2.6,gymSpot.z+1.6,-0.5);
  if(pet)pet.position.set(32,0,32);
  S.shotCam={x:gymSpot.x+4.6,y:1.7,z:gymSpot.z+4.8,lx:gymSpot.x,ly:0.55,lz:gymSpot.z};
 }else if(kind==='dog'){
  personAt('Woman',-1.15,4,55,'#e23b3b','#e23b3b');
  animalAt('shiba',0.55,4.6,0.75);
  animalAt('husky',1.85,3.9,0.35);
  player.position.set(30,0,30);if(pet)pet.position.set(32,0,32);
  S.shotCam={x:0.2,y:1.22,z:8.2,lx:0.2,ly:0.75,lz:4.2};
 }else if(kind==='animals'||kind==='animals2'){
  var ids=kind==='animals'?['shiba','husky','cat','fox','wolf','deer','horse','cow']:
    ['stag','alpaca','donkey','bull','bear','rat','trex','raptor'];
  ids.forEach(function(id,i){
   var x=(i-(ids.length-1)/2)*2.55;
   animalAt(id,x,6,0.6);
  });
  var hawk=animalAt('hawk',5.5,6,0.6);hawk.position.y=3.4;
  player.position.set(40,0,40);if(pet)pet.position.set(42,0,42);
  S.shotCam={x:0,y:2.3,z:16.2,lx:0,ly:0.95,lz:6};
 }else if(kind==='mstreet'){
  // close-up street: low camera at the kerb, player + car + facades in frame
  S.mode='play';$('creator').classList.add('hidden');
  player.position.set(2.2,groundHeightAt(2.2,14),14);player.rotation.y=Math.PI+0.35;S.yaw=0.35;
  if(pet)pet.position.set(3.4,groundHeightAt(3.4,13),13);
  var sc=makeCar(0x2a6eff,{});sc.position.set(-2.7,0,4);sc.rotation.y=0;world.add(sc);
  $('hud').classList.remove('hidden');$('minimap').classList.remove('hidden');
  shotPeople.push(player);
  S.shotCam={x:6.4,y:1.35,z:19.5,lx:-0.5,ly:1.1,lz:9};
 }else if(kind==='dstreet'){
  // district identity shot: framed per district so Solo can judge the look
  S.mode='play';$('creator').classList.add('hidden');
  $('hud').classList.remove('hidden');$('minimap').classList.remove('hidden');
  shotPeople.push(player);
  if(district.id==='causeway'){
   player.position.set(2.5,0.35,150);player.rotation.y=Math.PI;
   if(pet)pet.position.set(3.8,0.35,149);
   S.shotCam={x:3,y:3,z:118,lx:0,ly:1.2,lz:210};
  }else if(district.id==='fort'){
   player.position.set(2,groundHeightAt(2,-30),-30);player.rotation.y=Math.PI;
   if(pet)pet.position.set(3.6,groundHeightAt(3.6,-29),-29);
   S.shotCam={x:12,y:4.5,z:-28,lx:0,ly:4,lz:-80};
  }else if(district.id==='mangrove'||district.id==='marisma'){
   player.position.set(2.2,groundHeightAt(2.2,44),44);player.rotation.y=Math.PI+0.3;
   if(pet)pet.position.set(3.4,groundHeightAt(3.4,43),43);
   S.shotCam={x:10,y:2.6,z:28,lx:34,ly:1.2,lz:58};
  }else if(district.id==='old_district'){
   player.position.set(2.2,groundHeightAt(2.2,14),14);player.rotation.y=Math.PI+0.35;
   if(pet)pet.position.set(3.4,groundHeightAt(3.4,13),13);
   S.shotCam={x:-30,y:2.2,z:-16,lx:-52,ly:2.5,lz:-56};
  }else if(district.id==='liberty'){
   player.position.set(2.2,groundHeightAt(2.2,14),14);player.rotation.y=Math.PI+0.35;
   if(pet)pet.position.set(3.4,groundHeightAt(3.4,13),13);
   S.shotCam={x:4,y:1.8,z:26,lx:-11.5,ly:6.5,lz:-24};
  }else if(district.id==='westside'){
   player.position.set(2.2,groundHeightAt(2.2,14),14);player.rotation.y=Math.PI+0.35;
   if(pet)pet.position.set(3.4,groundHeightAt(3.4,13),13);
   S.shotCam={x:8,y:2.0,z:30,lx:-4,ly:2.0,lz:20};
  }else if(district.id==='strip'){
   player.position.set(2.2,groundHeightAt(2.2,14),14);player.rotation.y=Math.PI+0.35;
   if(pet)pet.position.set(3.4,groundHeightAt(3.4,13),13);
   S.shotCam={x:7,y:1.8,z:24,lx:-8,ly:2.2,lz:16};
  }else{
   player.position.set(2.2,groundHeightAt(2.2,14),14);player.rotation.y=Math.PI+0.35;S.yaw=0.35;
   if(pet)pet.position.set(3.4,groundHeightAt(3.4,13),13);
   var sc2=makeCar(0xff4fd8,{});sc2.position.set(-2.7,0,4);sc2.rotation.y=0;world.add(sc2);
   S.shotCam={x:6.4,y:1.35,z:19.5,lx:-0.5,ly:1.1,lz:9};
  }
 }else if(kind==='mdrive'){
  S.mode='play';$('creator').classList.add('hidden');
  $('hud').classList.remove('hidden');$('minimap').classList.remove('hidden');
  var dc=makeCar(0xe23b3b,{});dc.position.set(2.7,0,20);dc.rotation.y=0;world.add(dc);
  S.inCar={g:dc,traffic:false,parked:false,vert:true,lane:0,dir:1,speed:0,damage:0};cars.push(S.inCar);
  player.visible=false;player.position.copy(dc.position);
  S.shot=null;S.shotCam=null;
 }else if(kind==='creator'){
  S.mode='creator';$('creator').classList.remove('hidden');
  player.position.set(4,groundHeightAt(4,8),8);player.rotation.y=0.4;S.yaw=0.4;
 }
}
function updateShot(dt){
 shotPeople.forEach(function(pr){animatePerson(pr,elapsed,0)});
 shotAnimals.forEach(function(an){animateRealAnimal(an,elapsed,0)});
 if(S.shot==='workout'&&S.workout){S.workout.t+=dt*0.55;updateWorkout(0)}
 if(S.shotCam){camera.position.set(S.shotCam.x,S.shotCam.y,S.shotCam.z);
  camera.lookAt(S.shotCam.lx,S.shotCam.ly,S.shotCam.lz)}
}

/* ---------- boot ---------- */
rebuildPlayer();
var startDistrict=params.get('district')||S.districtId||'centro';
buildWorld(districtForMap(startDistrict)||DISTRICTS[5]);
player.position.set(4,0,8);player.rotation.y=0.4;
refreshCreator();
if(params.get('play')){S.mode='play';$('creator').classList.add('hidden');
 player.position.set(7,groundHeightAt(7,17),17);player.rotation.y=Math.PI+0.5;S.yaw=0.5;S.pitch=0.30;S.camDist=MOBILE?6.4:10.5}
if(params.get('mgym')){S.mode='play';$('creator').classList.add('hidden');
 player.position.set(gymSpot.x,groundHeightAt(gymSpot.x,gymSpot.z),gymSpot.z);player.rotation.y=0.7;
 look.fitness=Math.max(look.fitness||0,72);applyFitness(player,look.fitness);
 S.workout={kind:'push-ups',t:0.4,dur:9999,reps:0,atGym:true};S.yaw=0.7+Math.PI;S.camDist=MOBILE?5.2:8}
if(params.get('shot'))setupShot(params.get('shot'));
if(params.get('people')){S.mode='creator';$('creator').classList.remove('hidden');S.yaw=0.25}
window.Armyverse3D={scene:scene,player:function(){return player},pet:function(){return pet},state:S,travelTo:travelTo,
 districts:DISTRICTS,jobs:JOBS,makePerson:makePerson,makeAnimal:makeAnimal,makeRealAnimal:makeRealAnimal,
 animalSpecies:ANIMAL_SPECIES,setPetSpecies:setPetSpecies,startWorkout:startWorkout,
 groundHeightAt:groundHeightAt,resolveCollisions:resolveCollisions,collidesAt:collidesAt,
 makeCar:makeCar,makeTree:makeTree,look:look,startMission:startMission};
animate();
(function(){var qb=document.getElementById('qBtn');if(!qb)return;
 function lbl(){return 'Q: '+(QPARAM==='auto'?(HDQ?'Auto·HD':'Auto·Mobile'):QPARAM.toUpperCase())}
 qb.textContent=lbl();
 qb.addEventListener('click',function(){var order=['auto','hd','mobile'];
  var nxt=order[(order.indexOf(QPARAM)+1)%3];var u=new URL(location.href);
  u.searchParams.set('quality',nxt);location.href=u.toString()});
})();
})();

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
   patterned clothes, freckles/lashes/lips, natural idle/walk. Original art,
   inspired-by open-world feel only. Honest scope: stylized, not AAA/GTA6
   photorealism. Classic 2D game untouched. */
(function(){
var $=function(id){return document.getElementById(id)};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var lerp=function(a,b,t){return a+(b-a)*t};
var rand=function(a,b){return a+Math.random()*(b-a)};
var pick=function(a){return a[Math.floor(Math.random()*a.length)]};
function rng(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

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
var look={name:'Solo',gender:'Woman',skin:SKINS[4],body:'Curvy',being:'Human',hair:'Dreadlocks',hairCol:'#17110d',eyes:'#3a2413',outfit:'Hoodie & pants',top:'#e23b3b',bottom:'#222831',shoes:'#f5f5f5',acc:'Glasses'};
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
  present:{sky:0x6fa8dc,fog:0xa8cdea,ground:0x3d7a38,road:0x2e343e,walk:0x9aa2ac,build:[0xe8dcc8,0xd9b48f,0xb8c9d9,0xe6b8a2,0xcfe0c8],roof:0x8a4a3a,tree:0x2e7d32,accent:0xffd23f,night:0},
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
 return t;
}

/* ---------- three setup ---------- */
var renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if(THREE.ACESFilmicToneMapping!==undefined)renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.0;
/* keep legacy encoding: sRGB output washed colours out in screenshots */
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(58,1,0.1,600);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
var hemi=new THREE.HemisphereLight(0xcfe6ff,0x5a6e46,0.95);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xffe3b3,1.35);sun.position.set(70,95,35);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-115;sun.shadow.camera.right=115;sun.shadow.camera.top=115;sun.shadow.camera.bottom=-115;sun.shadow.bias=-0.0006;scene.add(sun);scene.add(sun.target);

var matCache={};
function mat(color,opts){var k=color+JSON.stringify(opts||{});if(!matCache[k])matCache[k]=new THREE.MeshStandardMaterial(Object.assign({color:color,roughness:0.82,metalness:0.04},opts||{}));return matCache[k]}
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
 tx.repeat.set(rx||1,ry||1);tx.anisotropy=4;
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
  if(pattern==='stripes'){g.fillStyle='rgba(255,255,255,.75)';
   for(var y=10;y<h;y+=26)g.fillRect(0,y,w,7)}
  if(pattern==='plaid'){g.fillStyle='rgba(255,255,255,.35)';
   for(var i=8;i<w;i+=30){g.fillRect(i,0,6,h);g.fillRect(0,i,w,6)}
   g.fillStyle='rgba(0,0,0,.25)';for(var j=22;j<w;j+=30){g.fillRect(j,0,3,h);g.fillRect(0,j,w,3)}}
  if(pattern==='denim'){g.strokeStyle='rgba(255,200,120,.8)';g.lineWidth=2;g.setLineDash([5,4]);
   g.beginPath();g.moveTo(18,0);g.lineTo(18,h);g.moveTo(w-18,0);g.lineTo(w-18,h);g.stroke();g.setLineDash([])}
  if(pattern==='dots'){g.fillStyle='rgba(255,255,255,.8)';
   for(var y2=14;y2<h;y2+=28)for(var x2=14;x2<w;x2+=28){g.beginPath();g.arc(x2,y2,4,0,7);g.fill()}}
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
 cyl(0.16,0.30,palm?4.6:2.4,0x6e4a2e,0,(palm?4.6:2.4)/2,0,g,9);
 if(palm){for(var i=0;i<8;i++){var a=i/8*Math.PI*2;
   var fr=box(0.16,0.05,2.5,0x2e9e4f,Math.sin(a)*1.15,4.85,Math.cos(a)*1.15,g);
   fr.rotation.y=a;fr.rotation.x=0.5}}
 else if(pine){cone(1.5,3.4,0x1e5e36,0,3.6,0,g,12);cone(1.1,2.6,0x2e7d46,0,5.0,0,g,12)}
 else{ // branching trunk + layered varied canopy
  for(var b=0;b<4;b++){var br=cyl(0.05,0.09,1.5,0x6e4a2e,Math.sin(b*1.7)*0.55,2.75,Math.cos(b*1.7)*0.55,g,7);
   br.rotation.z=Math.sin(b*1.7)*0.65;br.rotation.x=Math.cos(b*1.7)*0.65}
  var greens=[0x1e6e2e,0x2e7d32,0x357a38,0x43a047,0x2f6b33];
  for(var c=0;c<7;c++){var cr=rand(0.72,1.28);
   sph(cr,greens[c%greens.length],rand(-0.95,0.95),3.75+rand(0,1.1),rand(-0.95,0.95),g,1,0.88,1)}
  if(r()<0.4)for(var f=0;f<7;f++)sph(0.09,pick([0xff8ad7,0xffd23f,0xff6e6e]),rand(-1.4,1.4),rand(2.9,4.5),rand(-1.4,1.4),g);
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

/* ---------- detailed people ---------- */
function makePerson(L){
 L=Object.assign({},look,L||{});
 var g=new THREE.Group();g.userData.look=L;
 var bodyW={Slim:0.82,Average:1,Curvy:1.14,Muscular:1.18,Big:1.34}[L.body]||1;
 var fem=L.gender==='Woman', masc=L.gender==='Man';
 var skin=L.being==='Ghost'?'#e8f4ff':L.being==='Robot'?'#b8c4d0':L.being==='Alien'&&L.skin===look.skin?'#8ad7a8':L.skin;
 var top=L.outfit==='Hero suit'?'#c9183a':L.top, bottom=L.bottom;
 var topMat=new THREE.MeshStandardMaterial({map:fabricTexture(top,L.outfit==='Tee & jeans'?'stripes':L.outfit==='Dress'?'dots':L.outfit==='Sporty'?'stripes':'plain'),roughness:0.92});
 var botMat=new THREE.MeshStandardMaterial({map:fabricTexture(bottom,'denim'),roughness:0.95});
 var skinMat=new THREE.MeshStandardMaterial({color:new THREE.Color(skin),roughness:0.62});
 function paint(mesh,m){mesh.material=m;return mesh}
 var parts={};
 // legs with hip pivots, knees, shoes
 function leg(side){
  var hip=new THREE.Group();hip.position.set(0.17*side*bodyW,0.98,0);g.add(hip);
  var thigh=paint(cyl(0.115*bodyW,0.095*bodyW,0.48,bottom,0,-0.24,0,hip),botMat);
  var knee=new THREE.Group();knee.position.set(0,-0.48,0);hip.add(knee);
  var shinCol=(L.outfit==='Dress'||L.outfit==='Sporty')?skin:bottom;
  cyl(0.085*bodyW,0.07*bodyW,0.44,shinCol,0,-0.22,0,knee);
  var shoe=box(0.17,0.1,0.34,L.shoes,0,-0.45,0.07,knee);box(0.18,0.045,0.36,'#ffffff',0,-0.5,0.07,knee);for(var lc=0;lc<3;lc++)box(0.11,0.018,0.03,'#ffffff',0,-0.405,0.02+lc*0.07,knee);
  return{hip:hip,knee:knee};
 }
 parts.legL=leg(-1);parts.legR=leg(1);
 // hips + torso (tapered, chest, belly/jacket)
 var hips=paint(sph(0.30, bottom,0,1.02,0,g,bodyW*(fem?1.12:1),0.72,0.78),botMat);
 var torso=new THREE.Group();torso.position.y=1.08;g.add(torso);parts.torso=torso;
 var chest=paint(cyl(0.30*bodyW*(masc?1.08:1),0.235*bodyW,0.62,top,0,0.31,0,torso,18),topMat);chest.scale.z=0.72;
 if(fem&&L.outfit!=='Suit'){paint(sph(0.105,top,-0.12*bodyW,0.42,0.16,torso,1,0.8,0.45),topMat);paint(sph(0.105,top,0.12*bodyW,0.42,0.16,torso,1,0.8,0.45),topMat)}
 if(L.outfit==='Hoodie & pants'){box(0.34,0.22,0.06,'#6e0f20',0,0.14,0.22,torso);var hood=sph(0.24,top,0,0.66,-0.16,torso,1.15,0.8,0.7)}
 if(L.outfit==='Suit'){box(0.2,0.5,0.03,'#ffffff',0,0.34,0.225,torso);box(0.07,0.42,0.035,'#c9183a',0,0.3,0.245,torso)}
 if(L.outfit==='Hero suit'){sph(0.13,'#ffd23f',0,0.42,0.23,torso,1,1,0.35);var cape=box(0.62,0.95,0.04,'#7a1028',0,0.05,-0.27,torso);cape.rotation.x=0.12}
 if(L.outfit==='Dress'){var skirt=cone(0.46*bodyW,0.62,top,0,-0.08,0,torso,20);skirt.rotation.x=Math.PI}
 if(L.outfit==='Work uniform'){box(0.4,0.08,0.03,'#ffd23f',0,0.36,0.23,torso);box(0.4,0.08,0.03,'#c0c8d0',0,0.2,0.23,torso)}
 // arms: shoulder, upper, elbow, forearm, hand with fingers hint
 function arm(side){
  var sh=new THREE.Group();sh.position.set(0.36*side*bodyW,0.56,0);torso.add(sh);
  paint(sph(0.105*bodyW,top,0,0,0,sh),topMat);
  paint(cyl(0.095*bodyW,0.08*bodyW,0.36,top,0,-0.2,0,sh),topMat);
  var el=new THREE.Group();el.position.y=-0.4;sh.add(el);
  cyl(0.075*bodyW,0.062*bodyW,0.34,(L.outfit==='Tee & jeans'||L.outfit==='Dress'||L.outfit==='Sporty')?skin:top,0,-0.17,0,el);
  var hand=paint(sph(0.085,skin,0,-0.4,0,el,0.85,1.15,0.9),skinMat);
  for(var f=0;f<4;f++)cyl(0.016,0.014,0.09,skin,(f-1.5)*0.035,-0.5,0.01,el,6);
  sh.rotation.z=side*0.10;el.rotation.x=-0.18;
  return{sh:sh,el:el};
 }
 parts.armL=arm(-1);parts.armR=arm(1);
 // neck + head + face
 cyl(0.09,0.105,0.18,skin,0,0.72,0,torso);
 var head=new THREE.Group();head.position.y=0.98;torso.add(head);parts.head=head;
 var skull=paint(sph(0.228,skin,0,0.03,0,head,0.90,1.10,0.95),skinMat); // smaller, human-proportioned head
 paint(sph(0.17,skin,0,-0.13,0.05,head,0.9,0.8,0.85),skinMat); // jaw/cheeks
 paint(sph(0.075,skin,-0.14,-0.06,0.16,head,1,0.8,0.6),skinMat);paint(sph(0.075,skin,0.14,-0.06,0.16,head,1,0.8,0.6),skinMat); // cheekbones
 var nose=paint(cone(0.045,0.13,skin,0,-0.03,0.25,head,10),skinMat);nose.rotation.x=Math.PI/2.25;
 sph(0.035,skin,-0.245,0.0,0,head,0.45,0.8,0.65);sph(0.035,skin,0.245,0.0,0,head,0.45,0.8,0.65); // ears (scaled below)
 head.children[head.children.length-1].scale.set(0.5,1.4,0.8);head.children[head.children.length-2].scale.set(0.5,1.4,0.8);
 [-1,1].forEach(function(s){
   sph(0.052,'#ffffff',0.095*s,0.06,0.205,head,1,0.82,0.55);              // eye white
   sph(0.030,L.eyes,0.095*s,0.06,0.245,head,1,1,0.5);                    // iris
   sph(0.015,'#0a0a12',0.095*s,0.06,0.262,head,1,1,0.5);                 // pupil
   sph(0.007,'#ffffff',0.105*s,0.075,0.272,head,1,1,0.5);                // glint
   var brow=box(0.11,0.022,0.025,L.hairCol,0.095*s,0.145,0.225,head);brow.rotation.z=-s*0.12;
   if(fem){var lash=box(0.105,0.014,0.02,'#14100e',0.095*s,0.105,0.235,head);lash.rotation.z=s*0.08;
     sph(0.045,'#ff9ecb',0.155*s,-0.075,0.185,head,1,0.65,0.35)}        // blush
 });
 var mouth=sph(0.055,fem?'#c94f6e':'#9a5a52',0,-0.155,0.205,head,1.25,0.42,0.45);
 box(0.07,0.012,0.012,'#ffffff',0,-0.148,0.235,head);
 sph(0.012,'#6e4a3a',-0.028,-0.075,0.272,head);sph(0.012,'#6e4a3a',0.028,-0.075,0.272,head); // nostrils
 if(Math.random()<0.65)for(var fk=0;fk<9;fk++)sph(0.008,'#8a5a3a',rand(-0.13,0.13),rand(-0.09,-0.03),0.215,head,1,1,0.4); // freckles
 sph(0.05,fem?'#e87a9a':'#b87a6e',0,-0.175,0.20,head,1.15,0.4,0.4); // lower lip
 if(L.being==='Vampire'||L.being==='Hybrid'){[-1,1].forEach(function(s){var f=cone(0.016,0.07,'#ffffff',0.045*s,-0.19,0.225,head,6);f.rotation.x=Math.PI})}
 // hair
 var hair=new THREE.Group();head.add(hair);parts.hair=hair;
 function hairCap(y,s){var c=sph(0.26,L.hairCol,0,y||0.10,-0.035,hair,0.98,0.92,1);c.scale.multiplyScalar(s||1);return c}
 if(L.hair!=='Bald')hairCap();
 if(L.hair==='Long'){box(0.46,0.85,0.13,L.hairCol,0,-0.32,-0.20,hair);box(0.1,0.6,0.1,L.hairCol,-0.24,-0.2,0.05,hair);box(0.1,0.6,0.1,L.hairCol,0.24,-0.2,0.05,hair)}
 if(L.hair==='Ponytail'){var pt=cyl(0.07,0.045,0.72,L.hairCol,0,-0.25,-0.30,hair);pt.rotation.x=0.25;sph(0.09,'#e23b3b',0,0.16,-0.24,hair)}
 if(L.hair==='Dreadlocks'){for(var i=0;i<14;i++){var a=(i/13-0.5)*2.2;var d=cyl(0.032,0.026,rand(0.55,0.85),L.hairCol,Math.sin(a)*0.23,-0.28,Math.cos(a)*-0.16-0.06,hair,7);d.rotation.z=Math.sin(a)*0.18}
   var band=cyl(0.255,0.255,0.07,'#e23b3b',0,0.17,-0.02,hair,20)}
 if(L.hair==='Curly'||L.hair==='Afro'){var n=L.hair==='Afro'?26:18,rr=L.hair==='Afro'?0.30:0.25;
   for(var i=0;i<n;i++){var th=rand(0,Math.PI*2),ph=rand(-0.4,1.1);sph(rand(0.07,0.11),L.hairCol,Math.cos(th)*rr*Math.cos(ph),0.10+Math.sin(ph)*rr*0.75,Math.sin(th)*rr*Math.cos(ph)-0.03,hair)}}
 if(L.hair==='Bun'){sph(0.13,L.hairCol,0,0.34,-0.12,hair)}
 if(L.hair==='Spikes'){for(var i=0;i<9;i++)cone(0.055,0.24,L.hairCol,(i-4)*0.055,0.34,-0.03+Math.abs(i-4)*-0.012,hair,7)}
 if(L.hair==='Mohawk'){for(var i=0;i<8;i++)box(0.05,0.26,0.11,L.hairCol,0,0.36,0.16-i*0.055,hair)}
 // accessories
 if(L.acc==='Glasses'||L.acc==='Sunglasses'){var gc=L.acc==='Glasses'?'#e23b3b':'#101018';
   [-1,1].forEach(function(s){var ring=new THREE.Mesh(new THREE.TorusGeometry(0.075,0.014,8,20),mat(gc));ring.position.set(0.098*s,0.06,0.25);head.add(ring);
     if(L.acc==='Sunglasses')sph(0.068,'#101018',0.098*s,0.06,0.245,head,1,0.9,0.3)});
   box(0.06,0.018,0.018,gc,0,0.085,0.25,head)}
 if(L.acc==='Cap'){sph(0.27,top,0,0.17,-0.02,head,1,0.62,1);box(0.3,0.035,0.22,top,0,0.13,0.30,head)}
 if(L.acc==='Hat'){cyl(0.34,0.36,0.035,'#3a2a1a',0,0.20,0,head,22);cyl(0.20,0.22,0.22,'#3a2a1a',0,0.31,0,head,22)}
 if(L.acc==='Chain'){var ch=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.028,8,24),mat('#ffd23f',{metalness:0.75,roughness:0.3}));ch.position.set(0,0.52,0.10);ch.rotation.x=1.15;torso.add(ch)}
 if(L.acc==='Earrings'){sph(0.03,'#ffd23f',-0.26,-0.09,0,head);sph(0.03,'#ffd23f',0.26,-0.09,0,head)}
 if(L.acc==='Backpack'){box(0.44,0.58,0.24,'#2a5f9e',0,0.34,-0.34,torso)}
 // being traits
 var trait=new THREE.Group();g.add(trait);parts.trait=trait;
 if(['Fairy','Angel','Dragonkin','Vampire','Hybrid'].indexOf(L.being)>=0){
   [-1,1].forEach(function(s){var w=box(0.72,0.42,0.03,L.being==='Angel'?'#ffffff':L.being==='Fairy'?'#a8f0ff':'#4e2a5e',0.48*s,1.62,-0.30,trait,{transparent:true,opacity:0.88});
     w.rotation.z=s*0.5;w.rotation.y=-s*0.35;parts['wing'+(s<0?'L':'R')]=w})}
 if(['Werewolf','Hybrid','Dragonkin'].indexOf(L.being)>=0){[-1,1].forEach(function(s){cone(0.07,0.2,L.hairCol,0.15*s,2.06,0,trait,8)});
   var tail=cyl(0.045,0.025,0.62,L.hairCol,0,0.82,-0.42,trait);tail.rotation.x=0.9}
 if(L.being==='Alien'){[-1,1].forEach(function(s){var an=cyl(0.016,0.016,0.3,skin,0.12*s,2.12,0,trait,6);an.rotation.z=-s*0.35;sph(0.045,'#2affc8',0.17*s,2.28,0,trait)})}
 if(L.being==='Dragonkin'||L.being==='Witch'){[-1,1].forEach(function(s){var hn=cone(0.05,0.26,'#e8dcc0',0.17*s,2.08,-0.03,trait,8);hn.rotation.z=-s*0.4})}
 if(L.being==='Mermaid'){var fin=cone(0.34,0.55,'#19b8c9',0,0.32,-0.12,trait,14);fin.rotation.x=0.5}
 if(L.being==='Ghost'){g.traverse(function(o){if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=0.72}})}
 // transform snout (hidden until X)
 var snout=new THREE.Group();snout.position.set(0,-0.08,0.24);head.add(snout);snout.visible=false;parts.snout=snout;
 box(0.2,0.14,0.26,'#6e5638',0,0,0.1,snout);sph(0.045,'#14100e',0,0.03,0.25,snout);
 g.userData.parts=parts;g.userData.phase=rand(0,6.28);
 return g;
}
function animatePerson(p,t,speed){
 var pt=p.userData.parts;if(!pt)return;
 var run=clamp(speed/7,0,1.6),ph=t*(4+run*5)+p.userData.phase;
 var sw=speed>0.25?Math.sin(ph)*0.62*clamp(run,0.35,1.25):0;
 pt.legL.hip.rotation.x=sw;pt.legR.hip.rotation.x=-sw;
 pt.legL.knee.rotation.x=Math.max(0,-Math.cos(ph))*0.75*clamp(run,0,1.2);
 pt.legR.knee.rotation.x=Math.max(0,Math.cos(ph))*0.75*clamp(run,0,1.2);
 pt.armL.sh.rotation.x=-sw*0.85;pt.armR.sh.rotation.x=sw*0.85;
 pt.armL.el.rotation.x=-0.25-Math.max(0,Math.cos(ph))*0.5*run;
 pt.armR.el.rotation.x=-0.25-Math.max(0,-Math.cos(ph))*0.5*run;
 pt.torso.position.y=1.08+(speed>0.25?Math.abs(Math.sin(ph))*0.055:Math.sin(t*1.7+p.userData.phase)*0.012);
 pt.torso.rotation.y=sw*0.14;pt.head.rotation.y=Math.sin(t*0.6+p.userData.phase)*0.12;
 if(pt.wingL){pt.wingL.rotation.z=-0.5-Math.sin(t*7)*0.35;pt.wingR.rotation.z=0.5+Math.sin(t*7)*0.35}
}
var NPC_NAMES=['Rico','Devon','Maya','Jada','Marcus','Priya','Kenji','Sofia','Omar','Lena','Diego','Aisha','Tom','Nina','Carlos','Mei','Jamal','Rosa','Ivy','Hassan','Grace','Leo','Zara','Sam'];
function randomLook(r,era){
 var L={gender:pick(GENDERS),skin:pick(SKINS.slice(0,8)),body:pick(BODIES),being:'Human',
  hair:pick(HAIRS),hairCol:pick(HAIR_COLS.slice(0,10)),eyes:pick(EYE_COLS),outfit:pick(OUTFITS.slice(0,6)),
  top:pick(CLOTH),bottom:pick(CLOTH),shoes:pick(CLOTH),acc:pick(ACCS)};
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
 var body=box(1.9,0.55,4.3,bodyCol,0,0.55,0,g,{metalness:0.35,roughness:0.35});
 box(1.7,0.5,2.1,opts.hover?'#12263e':'#1c2c40',0,1.05,-0.15,g,{metalness:0.4,roughness:0.2}); // cabin glass
 box(1.74,0.09,2.2,bodyCol,0,1.33,-0.15,g);
 box(1.92,0.22,0.5,'#222831',0,0.38,2.05,g);box(1.92,0.22,0.5,'#222831',0,0.38,-2.05,g);
 [-0.72,0.72].forEach(function(x){sph(0.13,'#fff6c8',x,0.62,2.16,g,1,0.8,0.4);sph(0.11,'#ff2a2a',x,0.62,-2.16,g,1,0.8,0.4)});
 var wheels=[];
 if(!opts.hover){[[-0.95,1.45],[0.95,1.45],[-0.95,-1.45],[0.95,-1.45]].forEach(function(p){
   var w=cyl(0.37,0.37,0.26,'#14161c',p[0],0.37,p[1],g,18);w.rotation.z=Math.PI/2;
   var hub=cyl(0.17,0.17,0.28,'#c8d0da',p[0],0.37,p[1],g,12);hub.rotation.z=Math.PI/2;wheels.push(w,hub)});}
 else{[-1.5,0,1.5].forEach(function(z){var glow=cyl(0.55,0.7,0.1,'#5ff2ff',0,0.16,z,g,18);glow.material=mat('#5ff2ff',{emissive:0x1a9ec9,emissiveIntensity:1.4})});
   box(2.3,0.09,0.7,bodyCol,0,0.85,-2.15,g)}
 if(opts.classic){box(1.6,0.34,0.9,bodyCol,0,0.78,1.85,g);[-0.85,0.85].forEach(function(x){sph(0.16,'#e8ecf2',x,0.78,2.25,g)})}
 if(opts.police){box(1.72,0.3,4.32,'#1c3a7e',0,0.62,0,g);box(0.5,0.16,0.34,'#ff2a2a',-0.32,1.48,-0.15,g);box(0.5,0.16,0.34,'#2a6eff',0.32,1.48,-0.15,g);
   var s=textSprite('POLICE','#ffffff',0.8);s.position.set(0,1.9,0);g.add(s)}
 if(opts.taxi){box(0.7,0.22,0.34,'#ffffff',0,1.5,-0.15,g);var s2=textSprite('TAXI','#222222',0.7);s2.position.set(0,1.95,0);g.add(s2)}
 if(opts.ambulance){box(0.16,0.5,0.05,'#e23b3b',0,0.72,2.18,g);box(0.5,0.16,0.05,'#e23b3b',0,0.72,2.18,g)}
 if(opts.fire){box(1.7,0.7,2.6,'#d92323',0,1.0,-0.8,g);var lad=box(0.5,0.1,3.4,'#e8ecf2',0,1.55,-0.5,g)}
 g.userData={wheels:wheels,hover:!!opts.hover,police:!!opts.police,taxi:!!opts.taxi,ambulance:!!opts.ambulance,fire:!!opts.fire,
   speed:0,angle:0,damage:0,smoke:0,color:bodyCol};
 return g;
}
function makeDino(scale,color){
 var g=new THREE.Group();
 sph(1.5,color,0,2.1,0,g,1,0.85,1.9);
 var neck=cyl(0.42,0.62,2.4,color,0,3.4,2.6,g,12);neck.rotation.x=0.6;
 box(0.85,0.7,1.5,color,0,4.45,3.7,g);sph(0.1,'#ffffff',-0.34,4.62,4.25,g);sph(0.1,'#ffffff',0.34,4.62,4.25,g);
 sph(0.05,'#101010',-0.34,4.62,4.34,g);sph(0.05,'#101010',0.34,4.62,4.34,g);
 var tail=cone(0.62,3.6,color,0,2.0,-3.6,g,12);tail.rotation.x=-Math.PI/2.25;
 [[-0.9,1.5],[0.9,1.5],[-0.9,-1.5],[0.9,-1.5]].forEach(function(p){cyl(0.42,0.36,2.1,color,p[0],1.05,p[1],g,12)});
 for(var i=0;i<6;i++)cone(0.24,0.55,'#e8dcc0',0,3.25-i*0.12,1.7-i*0.65,g,8);
 g.scale.setScalar(scale||1);return g;
}
function makePet(){
 var g=new THREE.Group();
 sph(0.34,'#ff4f8a',0,0.36,0,g,1,0.92,1);
 sph(0.09,'#ffffff',-0.13,0.46,0.28,g);sph(0.09,'#ffffff',0.13,0.46,0.28,g);
 sph(0.04,'#101018',-0.13,0.46,0.36,g);sph(0.04,'#101018',0.13,0.46,0.36,g);
 cone(0.1,0.24,'#ff8ad7',-0.18,0.68,0,g,8);cone(0.1,0.24,'#ff8ad7',0.18,0.68,0,g,8);
 sph(0.12,'#ffd23f',0,0.2,0.3,g,1,0.7,0.5);
 return g;
}

/* ---------- world ---------- */
var world=null,district=null,theme=null;
var buildings=[],npcs=[],cars=[],props=[],dinos=[],colliders=[];
var portal=null,interior=null,marker=null;
var WORLD_R=118;
function clearWorld(){
 if(world){scene.remove(world)}
 world=new THREE.Group();scene.add(world);
 buildings=[];npcs=[];cars=[];props=[];dinos=[];colliders=[];portal=null;interior=null;trafficLights=[];
}
function addCollider(x,z,r){colliders.push({x:x,z:z,r:r})}
function buildWorld(d){
 clearWorld();district=d;theme=themeFor(d);
 var r=rng(hash(d.id));var era=d.era||(d.planet?'alien':'present');
 scene.background=new THREE.Color(theme.sky);
 scene.fog=new THREE.Fog(theme.fog,85,320);
 hemi.intensity=theme.night?0.6:0.82;sun.intensity=theme.night?0.6:1.22;
 sun.color.set(theme.night?0xbcd4ff:0xffe3b3);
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
   new THREE.MeshStandardMaterial({map:groundTexture(theme,era),roughness:1}));
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
 var water=new THREE.Mesh(new THREE.CircleGeometry(WORLD_R+130,48),
   new THREE.MeshStandardMaterial({color:0x1478b8,transparent:true,opacity:0.9,roughness:0.14,metalness:0.35}));
 water.rotation.x=-Math.PI/2;water.position.y=-0.55;world.add(water);
 var roadXs=[-72,-36,0,36,72];
 var asphaltMat=new THREE.MeshStandardMaterial({map:asphaltTexture(theme,era),roughness:0.94});
 var walkMat=new THREE.MeshStandardMaterial({map:sidewalkTexture(theme),roughness:0.96});
 roadXs.forEach(function(x){
   var rd=box(11,0.06,WORLD_R*2,theme.road,x,0.03,0,world);rd.material=asphaltMat;rd.castShadow=false;
   var rd2=box(WORLD_R*2,0.06,11,theme.road,0,0.035,x,world);rd2.material=asphaltMat;rd2.castShadow=false;
   // raised sidewalks + curbs both sides
   [-7.1,7.1].forEach(function(off){
     var sw1=box(3.2,0.22,WORLD_R*2,theme.walk,x+off,0.11,0,world);sw1.material=walkMat;sw1.castShadow=false;
     var sw2=box(WORLD_R*2,0.22,3.2,theme.walk,0,0.115,x+off,world);sw2.material=walkMat;sw2.castShadow=false});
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
   var bx=sp[0]+(r()-0.5)*4,bz=sp[1]+(r()-0.5)*4;
   var type=buildingTypeFor(seedBase+idx*131,d.id);
   var name=buildingNameFor(seedBase+idx*131,type,d.id);
   var tall=theme.hover||era==='alien'?rand(16,42):era==='present'?rand(9,30):rand(6,15);
   if(theme.ancient)tall=rand(5,11);
   var w=rand(11,15),dep=rand(11,15);
   var col=theme.build[idx%theme.build.length];
   var colHex='#'+new THREE.Color(col).getHexString();
   var tex=facadeTexture(colHex,theme.glow,era);tex.repeat.set(1,Math.max(1,Math.round(tall/13)));
   var bmat=new THREE.MeshStandardMaterial({map:tex,roughness:0.88,emissive:theme.glow?col:0x000000,emissiveIntensity:theme.glow?0.18:0});
   var b=new THREE.Mesh(new THREE.BoxGeometry(w,tall,dep),bmat);
   b.position.set(bx,tall/2,bz);b.castShadow=true;b.receiveShadow=true;world.add(b);
   // sidewalk pad + setback upper tier + cornice (not one flat box)
   var pad=box(w+5,0.24,dep+5,theme.walk,bx,0.12,bz,world);pad.material=walkMat;pad.castShadow=false;
   if(tall>13){var tier=new THREE.Mesh(new THREE.BoxGeometry(w*0.68,tall*0.34,dep*0.68),bmat);
     tier.position.set(bx,tall+tall*0.17,bz);tier.castShadow=true;tier.receiveShadow=true;world.add(tier)}
   box(w+0.7,0.55,dep+0.7,theme.roof,bx,tall+0.2,bz,world); // cornice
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
     new THREE.MeshBasicMaterial({map:signTexture(name,theme.night?'#141033':'#fff7e8',theme.night?'#5ff2ff':'#7a2a3a')}));
   sign.position.set(bx,4.7,doorZ+0.1);world.add(sign);
   buildings.push({x:bx,z:bz,w:w,d:dep,h:tall,type:type,name:name,doorX:bx,doorZ:doorZ+1.2,owned:false,price:400+idx*90,mesh:b});
   addCollider(bx,bz,Math.max(w,dep)*0.62);
 });
 // trees, lamps, era props
 for(var i=0;i<70;i++){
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
 for(var pi=0;pi<46;pi++){
   var prx=pick(roadXs)+pick([-7.1,7.1]),prz=rand(-100,100);
   if(pi%2){var t2=prx;prx=prz;prz=t2}
   if(Math.hypot(prx,prz)<15)continue;
   streetProp(propKinds[pi%propKinds.length],prx,prz,rand(0,6.28),theme,era,d);
 }
 streetProp('stall',12.5,-12.5,-0.7,theme,era,d);
 streetProp('stall',-13,11,2.4,theme,era,d);
 streetProp('bench',9,13.5,Math.PI,theme,era,d);
 streetProp('bench',-9,-13.5,0,theme,era,d);
 if(theme.dino){for(var di=0;di<6;di++){var dn=makeDino(rand(0.8,1.5),pick([0x4e9e4a,0x6eb86a,0x3e8d5a,0x8ab86a]));
   dn.position.set(rand(-80,80),0,rand(-80,80));dn.rotation.y=rand(0,6.28);world.add(dn);
   dinos.push({g:dn,angle:dn.rotation.y,speed:rand(0.7,1.6),phase:rand(0,6)})}}
 if(era==='sun_kingdom'){var big=cone(20,26,0xe8c87a,-86,13,-86,world,4);big.rotation.y=Math.PI/4}
 // people
 var eraKey=era;
 for(var ni=0;ni<20;ni++){
   var L=randomLook(r,eraKey);
   var person=makePerson(L);
   var sx=pick(roadXs)+pick([-7.5,7.5]),sz=rand(-95,95);
   if(ni%2){var tmp=sx;sx=sz;sz=tmp}
   person.position.set(sx,0,sz);world.add(person);
   var nm=eraKey==='continuum'?pick(['Young Mom','Young Dad','Future You','Future Daughter','Future Son','Future Child','Memory Keeper']):
     eraKey==='future2200'||eraKey==='future2500'?pick(['Future You','Future Grandchild','Star Captain','Sky Pilot']):pick(NPC_NAMES);
   var label=textSprite(nm,'#ffffff',0.62);label.position.y=2.55;person.add(label);
   npcs.push({g:person,name:nm,look:L,hp:60,angle:rand(0,6.28),speed:rand(1.1,2.1),state:'walk',t:rand(1,5),gang:ni<4?(d.gang||pick(['hometown_hoodrats','d_hoodrats','san_hoodrats'])):null});
   if(npcs[ni].gang){var gc={hometown_hoodrats:'#c9183a',d_hoodrats:'#2a4ad8',san_hoodrats:'#ff8a1a'}[npcs[ni].gang];
     box(0.5,0.16,0.5,gc,0,2.02,0,person)}
 }
 // cars: parked, traffic, job vehicles, police (no cars in ancient eras)
 if(!theme.ancient){
   var carCols=[0xe23b3b,0x2a6eff,0xf5f5f5,0x222831,0xffd23f,0x37b06b,0xff7ab8,0x7a3aff];
   for(var ci2=0;ci2<12;ci2++){
     var opts={hover:!!theme.hover,classic:!!theme.classic};
     var car=makeCar(pick(carCols),opts);
     var lane=pick(roadXs),along=rand(-95,95),vert=ci2%2===0;
     if(vert){car.position.set(lane+2.7,opts.hover?1.1:0,along);car.rotation.y=0}
     else{car.position.set(along,opts.hover?1.1:0,lane-2.7);car.rotation.y=Math.PI/2}
     world.add(car);
     cars.push({g:car,traffic:ci2<7,vert:vert,lane:lane,dir:vert?1:-1,speed:rand(7,13),parked:ci2>=7});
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
  yaw:0.6,pitch:0.34,camDist:9,velY:0,onGround:true,transformed:false,flying:false,swimming:false,
  inCar:null,inside:null,mission:null,clock:10*60,ability:'Super Speed',punchT:0,robCd:0};
try{var gs=JSON.parse(localStorage.getItem('armyverse3d-state')||'null');if(gs)Object.assign(S,gs,{mode:'creator',inCar:null,inside:null,mission:null})}catch(e){}
function saveState(){try{localStorage.setItem('armyverse3d-state',JSON.stringify({money:S.money,hero:S.hero,takeover:S.takeover,businesses:S.businesses,properties:S.properties,districtId:S.districtId}));
 localStorage.setItem('armyverse3d-jobs',JSON.stringify(jobState))}catch(e){}}
function rebuildPlayer(){
 var pos=player?player.position.clone():new THREE.Vector3(4,0,8);
 var rot=player?player.rotation.y:0;
 if(player)scene.remove(player);
 player=makePerson(look);player.position.copy(pos);player.rotation.y=rot;scene.add(player);
 var label=textSprite(look.name||'Solo','#ffd23f',0.7);label.position.y=2.6;player.add(label);
 if(!pet){pet=makePet();scene.add(pet);pet.position.set(2,0,10)}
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
 if(b.dataset.k==='ability')ability()})});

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
 try{localStorage.setItem('armyverse3d-look',JSON.stringify(look))}catch(e){}
}
$('pname').addEventListener('input',function(){look.name=this.value||'Solo';rebuildPlayer()});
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
   d.g.position.y=Math.abs(Math.sin(elapsed*2.2+d.phase))*0.14;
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
   colliders.forEach(function(c){var dx=n.g.position.x-c.x,dz=n.g.position.z-c.z;var d=Math.hypot(dx,dz);
     if(d<c.r+0.5&&d>0.01){n.g.position.x=c.x+dx/d*(c.r+0.5);n.g.position.z=c.z+dz/d*(c.r+0.5)}});
   animatePerson(n.g,elapsed,sp);
 });
 if(interior&&interior.userData.keeper)animatePerson(interior.userData.keeper,elapsed,0);
 // traffic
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
   player.rotation.y+=dt*0.55;animatePerson(player,elapsed,0);if(pet){pet.rotation.set(0,0.6,0);pet.position.set(player.position.x-1.6,0,player.position.z+0.8)}
   var cd=5.2;camera.position.set(player.position.x+Math.sin(S.yaw)*cd,2.1,player.position.z+Math.cos(S.yaw)*cd);
   camera.lookAt(player.position.x,1.35,player.position.z);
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
   // wreck into buildings/props
   colliders.forEach(function(col){var dx=c.g.position.x-col.x,dz=c.g.position.z-col.z;var d=Math.hypot(dx,dz);
     if(d<col.r+1.6&&Math.abs(u.speed)>4){u.damage+=Math.abs(u.speed)*1.6;u.smoke=u.damage>45?1:0;
       hurt(Math.abs(u.speed)*0.55,'Crash! The car is wrecked'+(u.damage>80?' and smoking badly':'')+'.');
       c.g.position.x=ox;c.g.position.z=oz;c.g.rotation.z=clamp(u.damage/300,0,0.22);u.speed*=-0.25}});
   // run over people
   npcs.forEach(function(n){if(Math.abs(u.speed)>5&&Math.hypot(n.g.position.x-c.g.position.x,n.g.position.z-c.g.position.z)<2.1){
     n.hp-=45;n.state='flee';n.t=5;n.g.position.x+=Math.sin(c.g.rotation.y)*4;n.g.position.z+=Math.cos(c.g.rotation.y)*4;
     addWanted(2,'You ran someone over!');S.takeover+=2;checkEndings()}});
   player.position.copy(c.g.position);
   var back=11+Math.abs(u.speed)*0.12;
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
   // jump / fly / swim / gravity
   var groundY=S.inside?-60:0;
   var distC=Math.hypot(player.position.x,player.position.z);
   S.swimming=!S.inside&&distC>WORLD_R+8;
   if(S.swimming)groundY=-0.9;
   if(S.flying){groundY=0;player.position.y+=((keys[' ']?7:0)-(keys['shift']?7:0))*dt;
     player.position.y=clamp(player.position.y,0,30)}
   else{
     if(keys[' ']&&S.onGround&&!S.swimming){S.velY=7.2;S.onGround=false}
     S.velY-=21*dt;player.position.y+=S.velY*dt;
     if(player.position.y<=groundY){player.position.y=groundY;S.velY=0;S.onGround=true}
   }
   if(!S.inside){
     colliders.forEach(function(col){var dx=player.position.x-col.x,dz=player.position.z-col.z;var d=Math.hypot(dx,dz);
       if(d<col.r+0.55&&d>0.01&&player.position.y<3){player.position.x=col.x+dx/d*(col.r+0.55);player.position.z=col.z+dz/d*(col.r+0.55)}});
     player.position.x=clamp(player.position.x,-WORLD_R-34,WORLD_R+34);
     player.position.z=clamp(player.position.z,-WORLD_R-34,WORLD_R+34);
   }else{
     player.position.x=clamp(player.position.x,-11.8,11.8);player.position.z=clamp(player.position.z,-60-8.8,-60+8.8);
   }
   animatePerson(player,elapsed,S.swimming?2.2:moveSpeed);
   if(S.punchT>0){S.punchT-=dt;var pt=player.userData.parts;pt.armR.sh.rotation.x=-1.7;pt.armR.el.rotation.x=-0.1}
   // pet follows + spins like a little ball when you run
   if(pet&&!S.inside){var px=player.position.x-Math.sin(player.rotation.y)*2.2,pz=player.position.z-Math.cos(player.rotation.y)*2.2;
     pet.position.x=lerp(pet.position.x,px,dt*4);pet.position.z=lerp(pet.position.z,pz,dt*4);
     pet.position.y=player.position.y+Math.abs(Math.sin(elapsed*6))*0.22;
     pet.rotation.x+=moveSpeed*dt*1.9;pet.rotation.y=player.rotation.y}
   else if(pet)pet.visible=!S.inside;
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
 $('paths').textContent='🦸 Hero '+Math.floor(S.hero)+' · 👑 Takeover '+Math.floor(S.takeover)+' · 🏢 '+S.businesses+' · 🏠 '+S.properties;
 var hh=Math.floor(S.clock/60),mm=Math.floor(S.clock%60);
 $('clock').textContent=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
 $('mode').textContent=S.inside?'Inside '+S.inside.name:S.inCar?'Driving':S.swimming?'Swimming':S.flying?'Flying':S.transformed?'Transformed':'On foot';
 var pr=currentPrompt();var pe=$('prompt');
 if(pr){pe.textContent=pr;pe.classList.remove('hidden')}else pe.classList.add('hidden');
 drawMinimap();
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
}

/* ---------- boot ---------- */
rebuildPlayer();
var startDistrict=params.get('district')||S.districtId||'centro';
buildWorld(districtForMap(startDistrict)||DISTRICTS[5]);
player.position.set(4,0,8);player.rotation.y=0.4;
refreshCreator();
if(params.get('play')||params.get('shot')){S.mode='play';$('creator').classList.add('hidden');
 player.position.set(7,0,17);player.rotation.y=Math.PI+0.5;S.yaw=0.5;S.pitch=0.30;S.camDist=10.5}
if(params.get('people')){S.mode='creator';$('creator').classList.remove('hidden');S.yaw=0.25}
window.Armyverse3D={scene:scene,player:function(){return player},state:S,travelTo:travelTo,
 districts:DISTRICTS,jobs:JOBS,makePerson:makePerson,look:look,startMission:startMission};
animate();
})();

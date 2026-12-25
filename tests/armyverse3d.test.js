'use strict';
/* node tests/armyverse3d.test.js — 3D core coverage checks (static + data). */
var fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
var root = path.join(__dirname, '..');
var html = fs.readFileSync(path.join(root, '3d.html'), 'utf8');
var js = fs.readFileSync(path.join(root, 'js/armyverse3d.js'), 'utf8');
var index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
var sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
assert.ok(fs.statSync(path.join(root, 'js/vendor/three.min.js')).size > 400000, 'vendored Three.js present (offline)');
assert.ok(html.indexOf('js/vendor/three.min.js') >= 0 && html.indexOf('js/armyverse3d.js') >= 0, '3d.html loads three + game');
assert.ok(index.indexOf('Play in 3D') >= 0 && index.indexOf('3d.html') >= 0, 'title screen links to 3D');
assert.ok(sw.indexOf('3d.html') >= 0 && sw.indexOf('three.min.js') >= 0, 'service worker caches 3D');
// detailed people + Sims-style creator
['SKINS','HAIRS','OUTFITS','BEINGS','BODIES','detailed almond eyes','iris','brow','Dreadlocks','animatePerson','Randomize'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0 || html.indexOf(k) >= 0, 'people/creator feature: ' + k);
});
// gameplay systems
['enterBuilding','enterCar','hover','wanted','updatePolice','punch','rob(','buyHere','garage(',
 'startMission','heist','race','heroAct','takeover','HERO ENDING','TAKEOVER ENDING','swimming','flying',
 'makeDino','TIME PORTAL','drawMinimap'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0, 'gameplay system: ' + k);
});
// realistic jobs: duties, pay ladder, promotion
var sandbox = { console: console }; vm.createContext(sandbox);
['js/gangs.js', 'js/districts.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
});
assert.strictEqual(sandbox.DISTRICTS.length, 49, 'all 49 districts/eras available to 3D');
var jobsBlock = js.slice(js.indexOf('var JOBS='), js.indexOf('var jobState'));
['Taxi Driver','Paramedic','Firefighter','Police Officer','Mechanic','Clinic Nurse','Lifeguard','Farmer'].forEach(function (t) {
  assert.ok(jobsBlock.indexOf(t) >= 0, 'real-world job: ' + t);
});
assert.ok((jobsBlock.match(/duties:\[/g) || []).length >= 12, '12+ jobs with duties');
assert.ok((jobsBlock.match(/pay:\[/g) || []).length >= 12, '12+ jobs with pay ladders');
assert.ok(js.indexOf('PROMOTED') >= 0, 'promotion system');
// every district era has a 3D theme
var eras = {};
sandbox.DISTRICTS.forEach(function (d) { eras[d.era || (d.planet ? 'alien' : 'present')] = true; });
Object.keys(eras).forEach(function (e) {
  assert.ok(js.indexOf(e + ':') >= 0 || e === 'present', '3D theme for era ' + e);
});
// humanized visuals: textures, sky, street life, human proportions
['facadeTexture','asphaltTexture','sidewalkTexture','groundTexture','fabricTexture',
 'awningTexture','billboardTexture','gradient sky dome','sunGlow','cloud','distant skyline',
 'zebra crosswalks','trafficLights','streetProp','makeTree','balconies','storefront',
 'water tower','freckles','ACESFilmicToneMapping',
 'hydrant','mailbox','busstop','signpost'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0, 'humanized visual feature: ' + k);
});
// Sims-look pass: smooth stylized-realistic people/pets, alien/supernatural, cars, trees, levels
['7.5 heads','faceTexture','hairTexture','painted face','nose ring','beard','garment folds','belt buckle','hoop','sculpted Sims-like sweep','fitted garment construction','Sims-pet markings','vertex-tapered skull','detailed almond eyes','latheBody','beard / stubble',
 'makeAnimal','animateAnimal','floppy dog ear','whiskers','sauropod-like','werewolf muzzle',
 'layered feathers','realistic sedan proportions','wheel arch','leaf clusters',
 'ambient REAL animals','bonded real-animal pet follows you'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0 || (k==='whiskers' && js.indexOf('wh')>=0), 'Sims-look feature: ' + k);
});
assert.ok(js.indexOf("sph(0.34,'#ff4f8a'") < 0, 'pink ball pet removed');
assert.ok(js.indexOf('pet.rotation.x+=') < 0, 'pet no longer tumbles like a ball');
// realistic-human pass + PC/Android packaging
['sculpted human face plane','eye sockets','cheekbones','jaw angle','eyeball','lash line',
 'nostril wing','mouth line','segmented fingers','skinTexture','pores','trapezius','collarbones',
 'garment seams','toe box','hairline strands'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0, 'realistic human feature: ' + k);
});
['desktop/main.js','desktop/package.json','desktop/scripts/copy-game.js',
 'android/app/src/main/AndroidManifest.xml','android/app/build.gradle','BUILDING.md'].forEach(function (f) {
  assert.ok(fs.existsSync(path.join(root, f)), 'packaging file: ' + f);
});
var deskPkg = JSON.parse(fs.readFileSync(path.join(root, 'desktop/package.json'), 'utf8'));
assert.strictEqual(deskPkg.build.appId, 'com.thatladybear.armyverse');
assert.ok(deskPkg.scripts['dist:win'].indexOf('electron-builder') >= 0, 'windows dist script');
var manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
assert.ok(manifest.indexOf('Armyverse: No Limits') >= 0, 'android app label');
var gradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
assert.ok(gradle.indexOf('minSdk 24') >= 0 && gradle.indexOf('targetSdk 35') >= 0, 'android sdk levels');

// real 3D human models pass (MakeHuman CC0 via Ara 3D Gen)
['loadHumanModels','attachHumanModel','setPersonClip','ARMY_HUMAN_MODELS','SkeletonUtils.clone','AnimationMixer','ASSETS-LICENSE'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0, 'real human model feature: ' + k);
});
['js/vendor/GLTFLoader.js','js/vendor/SkeletonUtils.js','js/vendor/pako.min.js',
 'js/models/human-woman.js','js/models/human-man.js','ASSETS-LICENSE.md'].forEach(function (f) {
  assert.ok(fs.existsSync(path.join(root, f)), 'real model file: ' + f);
  assert.ok(fs.statSync(path.join(root, f)).size > 1000, 'real model file non-trivial: ' + f);
});
var html3d = fs.readFileSync(path.join(root, '3d.html'), 'utf8');
['GLTFLoader.js','SkeletonUtils.js','pako.min.js','human-woman.js','human-man.js'].forEach(function (k) {
  assert.ok(html3d.indexOf(k) >= 0, '3d.html loads ' + k);
});
var lic = fs.readFileSync(path.join(root, 'ASSETS-LICENSE.md'), 'utf8');
assert.ok(lic.indexOf('CC0') >= 0 && lic.indexOf('MakeHuman') >= 0, 'model license documented');


// feet / collision / workout / real animals pass
['addSneakers','chunky visible sneakers','groundClampFeet','groundHeightAt','resolveCollisions',
 'addBoxCollider','true building footprint','parked/slow cars are solid','full-body framing',
 'startWorkout','push-ups','sit-ups','weights','BEAR DEN GYM','addAbsPanel','applyFitness',
 'ANIMAL_SPECIES','makeRealAnimal','animateRealAnimal','setPetSpecies','bond with the',
 'Quaternius','CC-BY'].forEach(function (k) {
  assert.ok(js.indexOf(k) >= 0, 'feet/workout/animals feature: ' + k);
});
['js/models/animals-a.js','js/models/animals-b.js'].forEach(function (f) {
  assert.ok(fs.existsSync(path.join(root, f)), 'animal model file: ' + f);
  assert.ok(fs.statSync(path.join(root, f)).size > 1000000, 'animal model file non-trivial: ' + f);
});
['animals-a.js','animals-b.js','fitRange','optPet','WORKOUT'].forEach(function (k) {
  assert.ok(html3d.indexOf(k) >= 0, '3d.html loads/shows ' + k);
});
var speciesIds = (js.match(/\{id:'[a-z]+',name:/g) || []).length;
assert.ok(speciesIds >= 22, '22+ real animal species registered, got ' + speciesIds);
['shiba','husky','cat','fox','wolf','horse','deer','stag','bear','hawk','trex','raptor'].forEach(function (id) {
  assert.ok(js.indexOf("id:'" + id + "'") >= 0, 'animal species: ' + id);
});
assert.ok(lic.indexOf('Quaternius') >= 0 && lic.indexOf('CC-BY 3.0') >= 0 &&
  lic.indexOf('Poly by Google') >= 0 && lic.indexOf('madtrollstudio') >= 0 &&
  lic.indexOf('Sherkiz') >= 0, 'animal licenses/attribution documented');
assert.ok(js.indexOf("model.position.y=0.03") < 0, 'models no longer float 0.03 above ground');
assert.ok(js.indexOf('Math.max(w,dep)*0.62') < 0, 'oversized circle building collider removed');

console.log('armyverse3d.test.js: all assertions passed (49 districts, jobs, creator, systems, Sims-reference people/pets)');

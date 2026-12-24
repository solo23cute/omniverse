'use strict';
/* Deep-time eras, young parents/future family, abilities, bonded
   creatures, beings/transformation. node tests/eras-abilities-beings.test.js */
var fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
var sandbox = { console: console, Math: Math, JSON: JSON };
sandbox.window = sandbox; vm.createContext(sandbox);
['js/data.js','js/gangs.js','js/districts.js','js/manifest.js','js/engine.js'].forEach(function(f){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'), sandbox, {filename:f}); });
sandbox.save = { money: 100000, outfit:{shirt:'#111',pants:'#222',skin:'#c98f6a'},
  weapons:{owned:['fists','pistol'],weapon:'pistol',ammo:{pistol:48},custom:{}},
  character: sandbox.defaultCharacter(), pets:{owned:[],active:null}, era:'present', rebirths:0,
  abilities:{unlocked:[],active:null}, bond:{creature:null,level:0}, familyChoice:null,
  stats:{earned:0,dist:0,time:0,kills:0}, settings:{difficulty:'normal'} };
sandbox.S = { player:{x:1000,y:1000,angle:0,hp:60,maxhp:100,armor:0,weapon:'pistol',veh:null,look:sandbox.defaultCharacter()},
  world: sandbox.buildWorld(sandbox.MAPS[0]), enemies:[], peds:[], vehicles:[], bullets:[], particles:[],
  pickups:[], markers:[], cam:{x:1000,y:1000,shake:0}, time:0, streak:0, wanted:0, heat:0, inside:null, mapId:'solara', dark:0.8 };
sandbox.input = {}; sandbox.joy = {x:0,y:0};
sandbox.toast = function(){}; sandbox.sfx = function(){}; sandbox.saveGame = function(){};
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js/game.js'),'utf8'), sandbox, {filename:'js/game.js'});

/* eras + portal chain */
['continuum_age','dinosaur_age','myth_age','gods_war','goddess_war'].forEach(function(id){
  assert.ok(sandbox.MAPS.some(function(m){return m.id===id;}), id);
  assert.ok(sandbox.districtForMap(id), 'district '+id);
  var W = sandbox.buildWorld(sandbox.MAPS.filter(function(m){return m.id===id;})[0]);
  assert.ok(W.blds.length > 0 && W.blds.every(function(b){return b.enterable;}), 'enterable '+id);
});
assert.strictEqual(sandbox.PORTALS.plataforma_9.to,'continuum_age');
assert.strictEqual(sandbox.PORTALS.continuum_age.to,'dinosaur_age');
assert.strictEqual(sandbox.PORTALS.dinosaur_age.to,'myth_age');
assert.strictEqual(sandbox.PORTALS.myth_age.to,'gods_war');
assert.strictEqual(sandbox.PORTALS.gods_war.to,'goddess_war');
assert.strictEqual(sandbox.PORTALS.goddess_war.to,'san_aurelio_1925');
assert.strictEqual(sandbox.eraForMap('dinosaur_age'),'dinosaur');
assert.ok(sandbox.ERA_MISSIONS.length >= 14);
['continuum','dinosaur','myth','gods_war','goddess_war'].forEach(function(e){
  assert.ok(sandbox.ERA_MISSIONS.some(function(m){return m.era===e;}), 'mission '+e); });

/* no cars in ancient ages; creatures/people spawn there */
sandbox.S.world = sandbox.buildWorld(sandbox.MAPS.filter(function(m){return m.id==='dinosaur_age';})[0]);
assert.strictEqual(sandbox.spawnTrafficCar(0, 5000), null);
assert.strictEqual(sandbox.spawnFreeCar(0, 5000), null);
sandbox.spawnParkedCars(); assert.strictEqual(sandbox.S.vehicles.length, 0);
var sawCreature = false, sawNamed = false;
sandbox.S.world = sandbox.buildWorld(sandbox.MAPS.filter(function(m){return m.id==='continuum_age';})[0]);
for (var i = 0; i < 300; i++) { var p = sandbox.spawnPed(0, 2000); if (p && p.name) sawNamed = true; }
sandbox.S.world = sandbox.buildWorld(sandbox.MAPS.filter(function(m){return m.id==='dinosaur_age';})[0]);
for (i = 0; i < 300; i++) { p = sandbox.spawnPed(0, 2000); if (p && p.creature) sawCreature = true; }
assert.ok(sawCreature, 'dinosaurs spawn'); assert.ok(sawNamed, 'young parents/future family spawn');

/* family choice affects rebirth; future advice follows choices/endings */
assert.ok(sandbox.applyFamilyChoice('kindness'));
assert.strictEqual(sandbox.save.rebirthBonus.armor, 25);
var adv = sandbox.futureAdvice(sandbox.save);
assert.ok(adv.length >= 4 && adv[0].who === 'Future You');
assert.ok(adv.some(function(a){return a.who === 'Future Daughter';}));
assert.ok(adv[0].text.indexOf('kind note') >= 0);
sandbox.save.sagaEnding = 'x';
assert.ok(sandbox.futureAdvice(sandbox.save)[1].text.indexOf('ending') >= 0);

/* abilities unlock/use + bonded creature gift */
assert.ok(sandbox.ABILITIES.length >= 12);
['flight','speed','strength','teleport','invisibility','healing','fire','ice','lightning'].forEach(function(id){
  assert.ok(sandbox.abilityDef(id), id); });
assert.ok(sandbox.unlockAbility('healing'));
var hp0 = sandbox.S.player.hp; assert.ok(sandbox.useAbility()); assert.ok(sandbox.S.player.hp > hp0);
assert.ok(sandbox.unlockAbility('flight')); sandbox.useAbility(); assert.strictEqual(sandbox.S.player.flying, true);
sandbox.useAbility(); assert.strictEqual(sandbox.S.player.flying, false);
assert.ok(sandbox.bondCreature('storm_dragon'));
assert.ok(sandbox.hasAbility('lightning'), 'bonded gift shared');
sandbox.cycleAbility(); assert.ok(sandbox.save.abilities.active);

/* beings: creator options, transform, weakness */
['werewolf','vampire','hybrid','witch','fairy','ghost','dragonkin'].forEach(function(id){
  assert.ok(sandbox.CHARACTER_OPTIONS.species.some(function(s){return s[0]===id;}), id);
  assert.ok(sandbox.beingDef(id).weakness && sandbox.beingDef(id).gift, id); });
sandbox.save.character.species = 'werewolf';
assert.strictEqual(sandbox.transformBeing(), true);
assert.ok(sandbox.hasAbility('strength'), 'werewolf gift');
assert.strictEqual(sandbox.transformBeing(), false);
sandbox.save.character.species = 'vampire'; sandbox.S.dark = 0; sandbox.S.player.hp = 80;
sandbox.input = {}; sandbox.updatePlayerOnFoot(1);
assert.ok(sandbox.S.player.hp < 80, 'vampire sunlight weakness');

assert.strictEqual(sandbox.TIMELINE[0].id,'continuum');
assert.strictEqual(sandbox.TIMELINE[sandbox.TIMELINE.length-1].id,'alien');
for (i = 1; i < sandbox.TIMELINE.length; i++) assert.ok(sandbox.TIMELINE[i].year > sandbox.TIMELINE[i-1].year, 'timeline in order');
assert.ok(sandbox.TIMELINE.some(function(e){return e.when.indexOf('BC')>=0;}));
assert.ok(sandbox.TIMELINE.some(function(e){return e.when==='AD 2099';}));
console.log('eras-abilities-beings.test.js: all checks passed (' + sandbox.MAPS.length + ' districts, ' +
  sandbox.ABILITIES.length + ' abilities, ' + sandbox.BOND_CREATURES.length + ' bonded creatures, ' +
  sandbox.BEINGS.length + ' beings)');

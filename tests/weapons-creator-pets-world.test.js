'use strict';
/* Weapons, creator, pets, alien planet, hover cars, time travel. */
var fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
var sandbox = { console: console, Math: Math, JSON: JSON };
sandbox.window = sandbox;
vm.createContext(sandbox);
['js/data.js','js/puffle-pets.js','js/gangs.js','js/districts.js','js/manifest.js','js/engine.js'].forEach(function(f){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'), sandbox, {filename:f});
});
sandbox.save = { money: 100000, outfit:{shirt:'#111111',pants:'#222222',skin:'#c98f6a'},
  weapons:{ owned:['fists','pistol'], weapon:'pistol', ammo:{pistol:48}, custom:{} },
  character: sandbox.defaultCharacter(), pets:{owned:[],active:null}, era:'present', rebirths:0,
  stats:{earned:0,dist:0,time:0,kills:0}, settings:{difficulty:'normal'} };
sandbox.S = { player:{x:1000,y:1000,angle:0,hp:100,maxhp:100,armor:0,weapon:'pistol',veh:null},
  world: sandbox.buildWorld(sandbox.MAPS[0]), enemies:[], peds:[], vehicles:[], bullets:[], particles:[],
  pickups:[], markers:[], cam:{x:1000,y:1000,shake:0}, time:0, streak:0, wanted:0, heat:0, inside:null, mapId:'solara' };
sandbox.input = {}; sandbox.joy = {x:0,y:0};
sandbox.toast = function(){}; sandbox.sfx = function(){}; sandbox.saveGame = function(){};
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js/game.js'),'utf8'), sandbox, {filename:'js/game.js'});

/* weapons: 40 original, all categories, upgrades/tints/streaks */
assert.strictEqual(sandbox.WEAPONS.length, 40);
sandbox.WEAPON_CATS.forEach(function(c){ assert.ok(sandbox.weaponsInCat(c.id).length >= 2, c.id); });
['bat','revolver','akimbo_pistols','burst_rifle','tactical_rifle','lmg','marksman','crossbow','throwing_knife','claymore','c4','flashbang','smoke','minigun','rpg','arc_cannon'].forEach(function(id){
  assert.ok(sandbox.WEAPONS.some(function(w){return w.id===id;}), id);
});
sandbox.save.weapons.custom.rifle = { tint:'gold', up:{dmg:2,scope:1,suppressor:1,extmag:1} };
var st = sandbox.weaponStats('rifle');
assert.ok(st.dmg > 22 && st.quiet && st.color === '#ffd23f' && st.ammoMax > 240, 'upgrades apply');
assert.ok(sandbox.WEAPON_UPGRADES.length >= 8 && sandbox.WEAPON_TINTS.length >= 8 && sandbox.STREAKS.length === 4);

/* creator: woman/man, species, alien colors, random, normalize */
assert.strictEqual(sandbox.CHARACTER_OPTIONS.gender.map(function(g){return g[0];}).join(','), 'woman,man');
assert.ok(sandbox.CHARACTER_OPTIONS.species.some(function(s){return s[0]==='alien';}));
assert.ok(sandbox.CHARACTER_OPTIONS.species.some(function(s){return s[0]==='creature';}));
var rc = sandbox.randomCharacter();
assert.ok(rc.gender && rc.species && rc.hairStyle && rc.skin, 'random character');
assert.strictEqual(sandbox.normalizeCharacter({gender:'man',species:'alien',skin:'#7ae68a',trait:'antennae'}).species, 'alien');

/* pets: adopt/feed/play, alien pets */
assert.ok(sandbox.PET_TYPES.length >= 12);
assert.strictEqual(sandbox.PUFFLE_PET_CATALOG.length, 751, 'all imported Puffle and companion records');
assert.strictEqual(new Set(sandbox.PUFFLE_PET_CATALOG.map(function(p){return p.source_id;})).size, 751, 'stable source IDs stay unique');
assert.strictEqual(sandbox.PET_TYPES.filter(function(p){return p.puffle;}).length, 751, 'every imported record is adoptable');
assert.ok(sandbox.PET_TYPES.some(function(p){return p.id==='puffle_comp_dripple_classic' && p.puffle;}), 'companion Puffle is adoptable');
assert.ok(sandbox.PET_TYPES.some(function(p){return p.id==='alien_dragon';}));
assert.ok(sandbox.adoptPet('dog'));
var puffleType = sandbox.PET_TYPES.filter(function(p){return p.puffle;})[0];
var puffle = sandbox.adoptPet(puffleType.id, 'My Puffle');
assert.ok(puffle && puffle.sourceId === puffleType.sourceId && puffle.color === puffleType.bodyColor, 'Puffle adoption keeps source identity and palette');
var pet = sandbox.activePet(); assert.ok(pet && sandbox.S.pet, 'pet follows');
var h0 = pet.hunger; pet.hunger = 40; sandbox.feedPet(); assert.ok(pet.hunger > 40);
var hp0 = pet.happy; sandbox.playPet(); assert.ok(pet.happy >= hp0);

/* alien planet + eras + portals */
['xeno_prime','crystal_wastes','nebula_port','glow_forest','san_aurelio_1925','san_aurelio_2099'].forEach(function(id){
  assert.ok(sandbox.MAPS.some(function(m){return m.id===id;}), id);
  assert.ok(sandbox.districtForMap(id), 'district ' + id);
});
assert.strictEqual(sandbox.eraForMap('xeno_prime'), 'alien');
assert.strictEqual(sandbox.eraForMap('san_aurelio_1925'), 'past');
assert.strictEqual(sandbox.eraForMap('san_aurelio_2099'), 'future');
assert.strictEqual(sandbox.PORTALS.centro.to, 'xeno_prime');
assert.strictEqual(sandbox.PORTALS.plataforma_9.to, 'continuum_age');

/* hover car: drives on road, flies over buildings, lands */
assert.ok(sandbox.VEHICLES.hover.hover && sandbox.VEHICLES.classic);
var W = sandbox.buildWorld(sandbox.MAPS.filter(function(m){return m.id==='xeno_prime';})[0]);
var v = sandbox.makeVehicle('hover', 600, 600, 0);
sandbox.driveVehicle(v, 0.5, 1, 0, false, W); assert.ok(v.x > 600, 'road driving');
v.alt = 90; v.x = W.blds[0].x + 20; v.y = W.blds[0].y + 20; v.vx = 200; v.vy = 0;
sandbox.driveVehicle(v, 0.2, 1, 0, false, W);
assert.ok(v.x > W.blds[0].x + 20, 'flies over building without crash-stop');
sandbox.S.player.veh = v; v.hoverMode = true; sandbox.toggleHover(); assert.strictEqual(v.hoverMode, false, 'land toggle');

console.log('weapons-creator-pets-world.test.js: all checks passed (40 weapons, creator, pets, alien planet, eras, hover)');

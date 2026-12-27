'use strict';
/* =========================================================
   OMNIVERSE game logic: state, AI, combat, missions, jobs
   Depends on: data.js, engine.js. Uses globals from ui.js:
   save, S, input, joy, toast(), sfx(), saveGame()
   ========================================================= */

var SKINS = ['#c98f6a', '#e0b48a', '#8d5a3c', '#f0c9a0', '#6f4a30', '#d9a47a'];
var SHIRTS = ['#3d7fd6', '#d65a5a', '#e0a83a', '#4fae6a', '#8e5ad6', '#d6d6d6', '#3ab8b0', '#d67ab0', '#e07a3a', '#5a6478'];
var PANTS = ['#2b2f3a', '#3a4458', '#4a3a2f', '#22252c', '#54606e', '#3d3a55'];
var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
var worldCache = {};
var TOAST_T = { t: -10, s: '' };

for (var _si = 0; _si < STORY.length; _si++) STORY[_si].idx = _si;
for (var _ti = 0; _ti < SALT.length; _ti++) SALT[_ti].idx = _ti;

function diffCfg() { return DIFFICULTY[(save.settings && save.settings.difficulty) || 'normal'] || DIFFICULTY.normal; }
function rollWeather(def) {
  var list = WEATHER_BY_THEME[THEMES[def.theme] ? def.theme : 'solara'] || ['clear'];
  S.weather = list[Math.floor(Math.random() * list.length)];
  S.weatherT = 80 + Math.random() * 80;
}

function randPick(a) { return a[Math.floor(Math.random() * a.length)]; }
function ipos(at) {
  var W = S.world;
  var ix = clamp(at[0], 0, W.n), iy = clamp(at[1], 0, W.n);
  return { x: ix * W.B, y: iy * W.B };
}
function weaponDef(id) { for (var i = 0; i < WEAPONS.length; i++) if (WEAPONS[i].id === id) return WEAPONS[i]; return WEAPONS[0]; }
function weaponCustom(id) {
  if (!save.weapons.custom) save.weapons.custom = {};
  if (!save.weapons.custom[id]) save.weapons.custom[id] = { tint: 'stock', up: {} };
  if (!save.weapons.custom[id].up) save.weapons.custom[id].up = {};
  return save.weapons.custom[id];
}
function weaponTint(id) {
  var c = (save && save.weapons.custom && save.weapons.custom[id]) ? save.weapons.custom[id].tint : 'stock';
  for (var i = 0; i < WEAPON_TINTS.length; i++) if (WEAPON_TINTS[i].id === c) return WEAPON_TINTS[i];
  return WEAPON_TINTS[0];
}
/* Effective stats with custom upgrades/attachments + tint/camo. */
function weaponStats(id) {
  var w = weaponDef(id), c = weaponCustom(id), up = c.up, out = {}, k;
  for (k in w) out[k] = w[k];
  out.dmg = Math.round(w.dmg * (1 + 0.12 * (up.dmg || 0)));
  out.rate = w.rate * Math.pow(0.9, up.rate || 0);
  out.ammoMax = Math.round((w.ammoMax || 0) * (1 + 0.25 * (up.mag || 0)) * (1 + 0.4 * (up.extmag || 0)));
  if (out.spread) out.spread = w.spread * Math.pow(0.75, up.grip || 0) * Math.pow(0.8, up.scope || 0);
  if (out.range) out.range = Math.round(w.range * (1 + 0.15 * (up.scope || 0)));
  if (up.suppressor) out.quiet = true;
  var t = weaponTint(id);
  if (t.color) out.color = t.color;
  out.tintName = t.name;
  return out;
}
function weaponAmmoMax(id) { return weaponStats(id).ammoMax; }
function weaponsInCat(cat) { return WEAPONS.filter(function (w) { return w.cat === cat; }); }
function switchWeaponCat(cat) {
  var list = weaponsInCat(cat), i, owned = save.weapons.owned;
  var cur = owned.indexOf(save.weapons.weapon) >= 0 && weaponDef(save.weapons.weapon).cat === cat;
  var start = 0;
  if (cur) { for (i = 0; i < list.length; i++) if (list[i].id === save.weapons.weapon) start = i + 1; }
  for (i = 0; i < list.length; i++) {
    var w = list[(start + i) % list.length];
    if (w.id === 'fists' || (owned.indexOf(w.id) >= 0 && (save.weapons.ammo[w.id] || 0) > 0)) { switchWeapon(w.id); return w.id; }
  }
  toast('No ' + cat + ' weapon with ammo. Buy one in Gear.', 'bad');
  return null;
}
/* Streak rewards: count defeats since death; T uses best ready. */
function streakReady() {
  var n = (S && S.streak) || 0, best = null, i;
  for (i = 0; i < STREAKS.length; i++) if (n >= STREAKS[i].need) best = STREAKS[i];
  return best;
}
function useStreak() {
  var P = S.player, r = streakReady(), i, e;
  if (!r) { toast('Streak: ' + ((S && S.streak) || 0) + ' defeats. Next reward at ' + STREAKS[0].need + '.', ''); return false; }
  S.streak = 0;
  if (r.id === 'supply') {
    var id = P.weapon === 'fists' ? 'pistol' : P.weapon;
    save.weapons.ammo[id] = weaponAmmoMax(id); save.money += 250; save.stats.earned += 250;
    toast('Supply Drop: full ' + weaponDef(id).name + ' ammo + $250.', 'gold');
  } else if (r.id === 'armor') {
    P.armor = 100; P.hp = P.maxhp; toast('Armor Drop: full armor and health.', 'gold');
  } else if (r.id === 'support') {
    toast('Street Support!', 'gold');
    for (i = S.enemies.length - 1; i >= 0; i--) { e = S.enemies[i]; if (!e.dead && dist(e.x, e.y, P.x, P.y) < 420) { e.stunT = 4; e.hp -= 45; e.hitT = 0.2; if (e.hp <= 0) killEnemy(e, true); } }
    burst(P.x, P.y, '#ffd23f', 24, 260, 4);
  } else {
    toast('Air Strike!', 'gold'); S.cam.shake = Math.max(S.cam.shake, 10);
    var targets = S.enemies.filter(function (x) { return !x.dead && dist(x.x, x.y, P.x, P.y) < 900; }).slice(0, 5);
    if (!targets.length) explodeAt(P.x + Math.cos(P.angle) * 320, P.y + Math.sin(P.angle) * 320, 150, 110, 'p');
    targets.forEach(function (x) { explodeAt(x.x, x.y, 140, 110, 'p'); });
  }
  sfx('win'); saveGame(); return true;
}
function normalizeCharacter(c) {
  var d = defaultCharacter(), out = {}, k;
  c = c || {};
  for (k in d) out[k] = (c[k] === undefined || c[k] === null || c[k] === '') ? d[k] : c[k];
  return out;
}
function syncCharacter() {
  save.character = normalizeCharacter(save.character);
  var c = save.character;
  save.outfit = { shirt: c.topColor, pants: c.bottomColor, skin: c.skin };
  if (S && S.player) { S.player.look = c; S.player.outfit = save.outfit; }
  return c;
}
function randomCharacter() {
  var c = defaultCharacter(), k, list;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  for (k in CHARACTER_OPTIONS) c[k] = pick(CHARACTER_OPTIONS[k])[0];
  c.skin = pick(CHARACTER_COLORS.skin); c.hairColor = pick(CHARACTER_COLORS.hair);
  c.eyeColor = pick(CHARACTER_COLORS.eyes); c.topColor = pick(CHARACTER_COLORS.top);
  c.bottomColor = pick(CHARACTER_COLORS.bottom); c.shoes = pick(CHARACTER_COLORS.shoes);
  c.accessoryColor = pick(CHARACTER_COLORS.accessory);
  if (c.species === 'human' && Math.random() < 0.7) c.trait = 'none';
  if (c.species !== 'human' && c.trait === 'none') c.trait = pick(['antenna', 'horns', 'ears', 'tail', 'wings', 'fins', 'spots']);
  return c;
}
function normalizePets() {
  if (!save.pets || !save.pets.owned) save.pets = { owned: [], active: null };
  return save.pets;
}
function activePet() {
  var ps = normalizePets(), i;
  for (i = 0; i < ps.owned.length; i++) if (ps.owned[i].uid === ps.active) return ps.owned[i];
  return null;
}
function adoptPet(typeId, name) {
  var t = petType(typeId), ps = normalizePets();
  if (save.money < t.price) { toast('Not enough money to adopt a ' + t.name + '.', 'bad'); return null; }
  save.money -= t.price;
  var pet = { uid: 'pet' + Date.now() + Math.floor(Math.random() * 9999), type: t.id,
    name: name || t.name, color: t.puffle ? (t.bodyColor || '#8FC9F2') : PET_COLORS[ps.owned.length % PET_COLORS.length],
    accent: t.puffle ? (t.accentColor || '#FFD36E') : '#ffd23f', sourceId: t.sourceId || '',
    family: t.family || '', familyName: t.familyName || '', finish: t.finish || '', accessory: 'collar', hunger: 80, happy: 80, level: 1, xp: 0, home: false };
  ps.owned.push(pet); ps.active = pet.uid;
  spawnPetEntity();
  toast('Adopted ' + pet.name + ' the ' + t.name + '! Feed and play in the Pets tab.', 'good');
  sfx('win'); saveGame(); return pet;
}
function spawnPetEntity() {
  if (!S) return;
  var pet = activePet();
  if (!pet || pet.home) { S.pet = null; return; }
  var P = S.player;
  S.pet = { x: P.x - 34, y: P.y + 20, angle: 0, walk: 0, moving: false, uid: pet.uid };
}
function feedPet() {
  var pet = activePet();
  if (!pet) { toast('No pet with you. Adopt one in the Pets tab.', 'bad'); return; }
  if (save.money < 10) { toast('Pet food is $10.', 'bad'); return; }
  save.money -= 10; pet.hunger = Math.min(100, pet.hunger + 35); pet.happy = Math.min(100, pet.happy + 8);
  pet.xp += 4; if (pet.xp >= pet.level * 30) { pet.level++; pet.xp = 0; toast(pet.name + ' leveled up to ' + pet.level + '!', 'gold'); }
  toast('Fed ' + pet.name + '. Hunger ' + Math.round(pet.hunger) + '%.', 'good'); sfx('cash'); saveGame();
}
function playPet() {
  var pet = activePet();
  if (!pet) { toast('No pet with you.', 'bad'); return; }
  pet.happy = Math.min(100, pet.happy + 25); pet.hunger = Math.max(0, pet.hunger - 5); pet.xp += 6;
  if (pet.xp >= pet.level * 30) { pet.level++; pet.xp = 0; toast(pet.name + ' leveled up to ' + pet.level + '!', 'gold'); }
  else toast('Played with ' + pet.name + '. Happy ' + Math.round(pet.happy) + '%!', 'good');
  if (S.pet) burst(S.pet.x, S.pet.y, '#ff8ad7', 10, 110, 3);
  sfx('pickup'); saveGame();
}
function updatePet(dt) {
  var pet = activePet();
  if (!pet || pet.home) { S.pet = null; return; }
  if (!S.pet || S.pet.uid !== pet.uid) spawnPetEntity();
  if (!S.pet) return;
  pet.hunger = Math.max(0, pet.hunger - dt * 0.12);
  pet.happy = Math.max(0, pet.happy - dt * 0.06);
  var P = S.player, e = S.pet, t = petType(pet.type);
  var tx = P.x - Math.cos(P.angle) * 38, ty = P.y - Math.sin(P.angle) * 38;
  var d = dist(e.x, e.y, tx, ty);
  if (d > 700 || (P.veh && d > 260)) { e.x = tx; e.y = ty; return; }
  e.moving = d > 14;
  if (e.moving) {
    var spd = Math.min(t.speed + (P.veh ? 260 : 0) + pet.level * 4, 120 + d * 1.6);
    e.x += (tx - e.x) / d * spd * dt; e.y += (ty - e.y) / d * spd * dt;
    e.angle = Math.atan2(ty - e.y, tx - e.x);
    e.walk = (e.walk || 0) + dt * (t.hop ? 16 : 12);
    if (!t.fly && !S.inside) resolveCircle(e, 8, S.world);
  }
}
function normCustom(m) {
  return {
    id: m.id, name: m.name || 'Custom map', theme: THEMES[m.theme] ? m.theme : 'solara',
    rows: m.rows.slice(), safe: m.safe || [1, 1], spray: m.spray || [6, 2],
    bizAt: m.bizAt || [[2, 2], [5, 2], [2, 5], [5, 5]], custom: true
  };
}
function getMapDef(id) {
  var i;
  for (i = 0; i < MAPS.length; i++) if (MAPS[i].id === id) return MAPS[i];
  if (save && save.customMaps) {
    for (i = 0; i < save.customMaps.length; i++) if (save.customMaps[i].id === id) return normCustom(save.customMaps[i]);
  }
  return null;
}
function allMaps() {
  var arr = MAPS.slice(), i;
  if (save && save.customMaps) for (i = 0; i < save.customMaps.length; i++) arr.push(normCustom(save.customMaps[i]));
  return arr;
}
function worldFor(mapDef) {
  var key = mapDef.id + '|' + mapDef.theme + '|' + (mapDef.rows ? mapDef.rows.join('') : '') + '|' + (mapDef.bizAt ? mapDef.bizAt.join(';') : '');
  if (!worldCache[key]) worldCache[key] = buildWorld(mapDef);
  return worldCache[key];
}
function clearWorldCache() { worldCache = {}; venueCache = {}; }

/* ---------------- vehicles ---------------- */

function makeVehicle(type, x, y, angle) {
  var D = VEHICLES[type] || VEHICLES.sedan;
  var C = D.colors[Math.floor(Math.random() * D.colors.length)];
  return {
    type: type, def: D, x: x, y: y, angle: angle || 0, vx: 0, vy: 0, spd: 0,
    r: Math.max(D.w, D.h) * 0.42, hp: D.hp, maxhp: D.hp,
    color: D.cop ? '#eef1f5' : C, ai: null, parked: true, dead: false, deadT: 0,
    mission: false, cop: !!D.cop, crash: 0, fireT: 0, deployed: false, stuckT: 0, unstuck: 0, alt: 0, hoverMode: false
  };
}

function spotFree(x, y, r) {
  var W = S.world, i, rc;
  for (i = 0; i < W.solids.length; i++) {
    rc = W.solids[i];
    if (x > rc.x - r && x < rc.x + rc.w + r && y > rc.y - r && y < rc.y + rc.h + r) return false;
  }
  for (i = 0; i < S.vehicles.length; i++) {
    if (dist2(S.vehicles[i].x, S.vehicles[i].y, x, y) < (r + 30) * (r + 30)) return false;
  }
  return true;
}

function parkCarNear(x, y, type, angle) {
  var W = S.world, a = angle || 0, tries, px, py;
  for (tries = 0; tries < 10; tries++) {
    px = x + (tries ? (Math.random() - 0.5) * 60 : 0);
    py = y + (tries ? (Math.random() - 0.5) * 60 : 0);
    if (spotFree(px, py, 22)) {
      var v = makeVehicle(type, px, py, a);
      S.vehicles.push(v);
      return v;
    }
  }
  return null;
}

function setTrafficLeg(v, from, to, t) {
  var a = v.ai;
  a.from = from; a.to = to; a.t = t || 0; a.len = S.world.B;
  a.dx = to[0] - from[0]; a.dy = to[1] - from[1];
  a.angle = Math.atan2(a.dy, a.dx);
}
function trafficPos(v) {
  var a = v.ai, B = S.world.B;
  var px = -a.dy, py = a.dx;
  v.x = (a.from[0] + a.dx * a.t) * B + px * a.lane;
  v.y = (a.from[1] + a.dy * a.t) * B + py * a.lane;
  v.angle = a.angle;
  v.vx = Math.cos(a.angle) * a.cur; v.vy = Math.sin(a.angle) * a.cur; v.spd = a.cur;
}
var ANCIENT_ERAS = ['continuum','dinosaur','stone','bronze','sun_kingdom','myth','iron','gods_war','goddess_war','marble_coast','eagle_empire','medieval','renaissance','wild_west','victorian']; /* no cars before cars existed */
function isFutureEra(def) { return !!(def && def.era && def.era.indexOf('future') === 0); }
function isClassicEra(def) { return !!(def && (def.era === 'past' || def.era === 'fifties' || def.era === 'eighties')); }
function isAncientEra() { return !!(S.world && S.world.def && ANCIENT_ERAS.indexOf(S.world.def.era) >= 0); }
function spawnTrafficCar(minD, maxD) {
  if (isAncientEra()) return null; /* no cars before cars existed */
  var W = S.world, n = W.n, B = W.B, P = S.player, tries, ix, iy, d, dx, dy, jx, jy, lane, x, y, dp;
  for (tries = 0; tries < 10; tries++) {
    ix = Math.floor(Math.random() * (n + 1)); iy = Math.floor(Math.random() * (n + 1));
    d = Math.floor(Math.random() * 4); dx = DIRS[d][0]; dy = DIRS[d][1];
    jx = ix + dx; jy = iy + dy;
    if (jx < 0 || jx > n || jy < 0 || jy > n) continue;
    lane = 25;
    x = ix * B + (-dy) * lane; y = iy * B + dx * lane;
    dp = dist(x, y, P.x, P.y);
    if (dp < minD || dp > maxD) continue;
    if (!spotFree(x, y, 30)) continue;
    var def2 = W.def || {};
    var type = (def2.planet || isFutureEra(def2)) ? randPick(['hover','hover','hover','sports','suv'])
      : isClassicEra(def2) ? randPick(['classic','classic','classic','sedan'])
      : randPick(['sedan', 'sedan', 'sedan', 'sedan', 'suv', 'suv', 'muscle', 'sports', 'bike', 'truck']);
    var v = makeVehicle(type, x, y, Math.atan2(dy, dx));
    v.parked = false; if (type === 'hover') { v.hoverMode = true; v.alt = 70; }
    v.ai = { traffic: true, from: [ix, iy], to: [jx, jy], t: 0, len: B, dx: dx, dy: dy, angle: Math.atan2(dy, dx), lane: lane, base: 64 + Math.random() * 56, cur: 40 };
    v.hp = v.maxhp = 90;
    S.vehicles.push(v);
    return v;
  }
  return null;
}
function updateTraffic(v, dt) {
  var a = v.ai, P = S.player, i, o, blocked = false;
  var ax = v.x + Math.cos(a.angle) * 58, ay = v.y + Math.sin(a.angle) * 58;
  for (i = 0; i < S.vehicles.length; i++) {
    o = S.vehicles[i];
    if (o === v || o.dead) continue;
    if (dist2(o.x, o.y, ax, ay) < 38 * 38) { blocked = true; break; }
  }
  if (!blocked && !P.veh && dist2(P.x, P.y, ax, ay) < 42 * 42) blocked = true;
  a.cur += ((blocked ? 0 : a.base) - a.cur) * Math.min(1, dt * 4);
  a.t += a.cur * dt / a.len;
  if (a.t >= 1) {
    var opts = [], d, ndx, ndy, nx, ny, w;
    for (d = 0; d < 4; d++) {
      ndx = DIRS[d][0]; ndy = DIRS[d][1];
      if (ndx === -a.dx && ndy === -a.dy) continue;
      nx = a.to[0] + ndx; ny = a.to[1] + ndy;
      if (nx < 0 || nx > S.world.n || ny < 0 || ny > S.world.n) continue;
      w = (ndx === a.dx && ndy === a.dy) ? 0.55 : 0.225;
      opts.push({ x: nx, y: ny, w: w });
    }
    if (!opts.length) {
      setTrafficLeg(v, a.to, a.from, a.t - 1);
    } else {
      var r = Math.random(), acc = 0, pick = opts[opts.length - 1];
      for (i = 0; i < opts.length; i++) { acc += opts[i].w; pick = opts[i]; if (r <= acc) break; }
      setTrafficLeg(v, a.to, [pick.x, pick.y], a.t - 1);
    }
  }
  trafficPos(v);
}

function spawnParkedCars() {
  if (isAncientEra()) return;
  var W = S.world, i, k, j, c, types = isFutureEra(W.def) ? ['hover','hover','sports','suv'] : isClassicEra(W.def) ? ['classic','classic','sedan'] : ['sedan', 'sedan', 'suv', 'sports', 'muscle', 'bike', 'truck', 'sedan'];
  for (i = 0; i < W.parkings.length; i++) {
    c = W.parkings[i];
    var count = 2 + Math.floor(Math.random() * 2);
    for (k = 0; k < count; k++) {
      j = Math.floor(Math.random() * 6);
      if (j < 3) parkCarNear(c.x + 56 + j * 54, c.y + 34, randPick(types), Math.PI / 2);
      else parkCarNear(c.x + 56 + (j - 3) * 54, c.y + c.h - 34, randPick(types), -Math.PI / 2);
    }
  }
}

function spawnFreeCar(minD, maxD) {
  if (isAncientEra()) return null;
  var W = S.world, B = W.B, n = W.n, P = S.player, tries, ang, d, x, y, ix, iy, horiz, off;
  for (tries = 0; tries < 8; tries++) {
    ang = Math.random() * TAU; d = minD + Math.random() * (maxD - minD);
    x = P.x + Math.cos(ang) * d; y = P.y + Math.sin(ang) * d;
    ix = Math.round(x / B); iy = Math.round(y / B);
    horiz = Math.random() < 0.5;
    if (horiz) { iy = clamp(iy, 0, n); y = iy * B + (Math.random() < 0.5 ? 25 : -25); x = clamp(x, 80, W.size - 80); }
    else { ix = clamp(ix, 0, n); x = ix * B + (Math.random() < 0.5 ? 25 : -25); y = clamp(y, 80, W.size - 80); }
    if (dist(x, y, P.x, P.y) < 200) continue;
    if (!spotFree(x, y, 30)) continue;
    var def3 = W.def || {};
    var type = (def3.planet || isFutureEra(def3)) ? randPick(['hover','hover','sports'])
      : isClassicEra(def3) ? 'classic'
      : randPick(['sedan', 'sedan', 'suv', 'muscle', 'sports', 'bike', 'truck']);
    var v = makeVehicle(type, x, y, horiz ? (Math.random() < 0.5 ? 0 : Math.PI) : (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2));
    S.vehicles.push(v);
    return v;
  }
  return null;
}
function spawnMissionVehicle(type, x, y) {
  var W = S.world, ang = Math.random() < 0.5 ? 0 : Math.PI / 2;
  var v = makeVehicle(type, x, y, ang);
  if (!spotFree(x, y, 26)) {
    // nudge to free spot near the intersection
    for (var t = 0; t < 24; t++) {
      var px = x + (Math.random() - 0.5) * 130, py = y + (Math.random() - 0.5) * 130;
      if (spotFree(px, py, 26)) { v.x = px; v.y = py; break; }
    }
  }
  S.vehicles.push(v);
  return v;
}

function explodeVehicle(v) {
  if (v.dead) return;
  v.dead = true; v.deadT = 0; v.hp = 0; v.ai = null;
  burst(v.x, v.y, '#ffb347', 16, 260, 7);
  burst(v.x, v.y, '#5a5a5a', 8, 140, 9);
  S.cam.shake = Math.max(S.cam.shake, 10);
  sfx('boom');
  var P = S.player, i, d;
  if (P.veh === v) { killPlayer('Wasted'); return; }
  if (dist(P.x, P.y, v.x, v.y) < 115) hurtPlayer(35);
  for (i = 0; i < S.enemies.length; i++) {
    var e = S.enemies[i];
    if (!e.dead && dist(e.x, e.y, v.x, v.y) < 105) { e.hp -= 70; e.hitT = 0.2; if (e.hp <= 0) killEnemy(e, true); }
  }
  for (i = 0; i < S.peds.length; i++) {
    var pd = S.peds[i];
    if (!pd.dead && dist(pd.x, pd.y, v.x, v.y) < 80) killPed(pd, false);
  }
  if (!v.cop && !(v.ai && v.ai.traffic !== undefined) && dist(P.x, P.y, v.x, v.y) < 320) addWanted(0.75);
  void d;
}

/* ---------------- player ---------------- */

function hurtPlayer(dmg) {
  var P = S.player;
  if (S.invuln > 0 || S.pendingDeath) return;
  dmg *= diffCfg().dmg;
  if (P.armor > 0) {
    var absorb = Math.min(P.armor, dmg * 0.6);
    P.armor -= absorb; dmg -= absorb;
  }
  P.hp -= dmg;
  S.cam.shake = Math.max(S.cam.shake, 4);
  if (P.hp <= 0) { P.hp = 0; killPlayer('Wasted'); }
}
function killPlayer(reason) {
  if (S.pendingDeath) return;
  S.pendingDeath = reason || 'Wasted';
}
function doPlayerDeath(reason) {
  var P = S.player, i, v;
  S.inside = null; S.streak = 0;
  save.stats.deaths++;
  var lost = Math.floor(save.money * 0.05);
  save.money -= lost;
  if (S.mission) failMission('', true);
  for (i = 0; i < S.vehicles.length; i++) {
    v = S.vehicles[i];
    if (v === P.veh) { S.vehicles.splice(i, 1); i--; }
  }
  P.veh = null;
  P.hp = P.maxhp; P.armor = 0;
  S.enemies.length = 0; S.bullets.length = 0;
  S.wanted = 0; S.heat = 0;
  for (i = S.vehicles.length - 1; i >= 0; i--) {
    if (S.vehicles[i].cop) { S.vehicles.splice(i, 1); }
  }
  var def = S.world.def, sp = def.safe || [1, 1], B = S.world.B;
  P.x = sp[0] * B + 72; P.y = sp[1] * B + 22; P.angle = 0;
  resolveCircle(P, 10, S.world);
  S.cam.x = P.x; S.cam.y = P.y;
  S.invuln = 2.5;
  toast((reason || 'Wasted') + (lost > 0 ? ' — the hospital took $' + lost : ''), 'bad');
  sfx('fail');
}

function enterVehicle(v) {
  var P = S.player;
  if (P.veh || v.dead) return;
  P.veh = v; v.ai = null; v.parked = false; v.copStay = v.cop;
  P.x = v.x; P.y = v.y;
  sfx('click');
}
function exitVehicle() {
  var P = S.player, v = P.veh;
  if (!v) return;
  if ((v.alt || 0) > 12) { toast('Land first (H / HOVER) before getting out.', 'bad'); return; }
  P.veh = null;
  var side = v.angle + Math.PI / 2;
  P.x = v.x + Math.cos(side) * (v.r + 16);
  P.y = v.y + Math.sin(side) * (v.r + 16);
  resolveCircle(P, 10, S.world);
  v.ai = null;
  v.parked = Math.abs(v.spd) < 40;
  if (v.parked) { v.vx = 0; v.vy = 0; v.spd = 0; }
}

function toggleHover() {
  var P = S.player, v = P.veh;
  if (!v) { toast('Get in a hover car first. Buy one in Garage, or find one on the alien planet / 2099.', 'bad'); return; }
  if (!v.def.hover) { toast('This car cannot fly. Hover cars can drive on roads AND fly.', 'bad'); return; }
  v.hoverMode = !v.hoverMode;
  toast(v.hoverMode ? 'Hover mode ON: flying! Press H again to land.' : 'Landing... back to road driving.', 'good');
  sfx('click');
}
function eraForMap(mapId) {
  var def = getMapDef(mapId);
  if (!def) return 'present';
  if (def.planet) return 'alien';
  return def.era || 'present';
}
function usePortal(portal) {
  if (S.mission) { toast('Finish your mission before using the portal.', 'bad'); return; }
  var dest = getMapDef(portal.to);
  save.era = eraForMap(portal.to);
  save.rebirths = save.rebirths || 0;
  if (travelTo(portal.to)) {
    burst(S.player.x, S.player.y, '#ff5fd2', 30, 260, 5);
    toast('Through the portal: ' + (dest ? dest.name : portal.to) + '!', 'good');
    saveGame();
  }
}
function switchWeapon(id) {
  var w = weaponDef(id);
  if (id !== 'fists' && save.weapons.owned.indexOf(id) < 0) { toast('You do not own the ' + w.name + '.', 'bad'); return; }
  save.weapons.weapon = id;
  S.player.weapon = id;
  toast(w.name + (weaponTint(id).id !== 'stock' ? ' (' + weaponTint(id).name + ')' : '') + (w.melee ? '' : '  ·  ' + (save.weapons.ammo[id] || 0) + ' rounds'), '');
}

function cycleWeapon(dir) {
  var owned = save.weapons.owned, cur = save.weapons.weapon, idx = owned.indexOf(cur);
  for (var n = 1; n <= owned.length; n++) {
    var id = owned[(idx + dir * n + owned.length * 4) % owned.length];
    if (id === 'fists' || (save.weapons.ammo[id] || 0) > 0) { switchWeapon(id); return; }
  }
  switchWeapon('fists');
}

/* ---- abilities, bonded creatures, family choice (Solo) ---- */
function ensureAbilitySave() {
  if (!save.abilities || !save.abilities.unlocked) save.abilities = { unlocked: [], active: null };
  if (!save.bond) save.bond = { creature: null, level: 0 };
  return save.abilities;
}
function hasAbility(id) { ensureAbilitySave(); return save.abilities.unlocked.indexOf(id) >= 0; }
function unlockAbility(id, free) {
  var def = abilityDef(id); if (!def) return false; ensureAbilitySave();
  if (hasAbility(id)) { save.abilities.active = id; return true; }
  if (!free) { if (save.money < def.price) { toast('Not enough money for ' + def.name + '.', 'bad'); return false; } save.money -= def.price; }
  save.abilities.unlocked.push(id); save.abilities.active = id;
  toast(def.icon + ' Ability unlocked: ' + def.name + ' (press V)', 'good'); sfx('cash'); saveGame(); return true;
}
function bondCreature(id) {
  var def = bondCreatureDef(id); if (!def) return false; ensureAbilitySave();
  if (save.bond.creature === id) { save.bond.level++; toast(def.icon + ' ' + def.name + ' bond level ' + save.bond.level + '!', 'good'); saveGame(); return true; }
  if (save.money < def.price) { toast('Not enough money to bond with ' + def.name + '.', 'bad'); return false; }
  save.money -= def.price; save.bond = { creature: id, level: 1 };
  toast(def.icon + ' Bonded with ' + def.name + '! It shares ' + abilityDef(def.gift).name + '.', 'good');
  unlockAbility(def.gift, true); saveGame(); return true;
}
function cycleAbility() {
  ensureAbilitySave(); var u = save.abilities.unlocked;
  if (!u.length) { toast('No abilities yet. Unlock one in the Pets tab.', 'bad'); return; }
  var i = u.indexOf(save.abilities.active);
  save.abilities.active = u[(i + 1) % u.length];
  toast(abilityDef(save.abilities.active).icon + ' ' + abilityDef(save.abilities.active).name + ' ready (V)', ''); saveGame();
}
function abilityBlast(color, dmg, stun, knock) {
  var P = S.player, i, e, d;
  burst(P.x, P.y, color, 34, 340, 6);
  for (i = 0; i < S.enemies.length; i++) { e = S.enemies[i]; if (e.dead) continue; d = dist(P.x, P.y, e.x, e.y);
    if (d < 240) { e.hp -= dmg; e.hitT = 0.3; e.stunT = Math.max(e.stunT || 0, stun); e.x += (e.x - P.x) / (d || 1) * knock; e.y += (e.y - P.y) / (d || 1) * knock; if (e.hp <= 0 && typeof killEnemy === 'function') killEnemy(e); } }
  for (i = 0; i < S.peds.length; i++) { e = S.peds[i]; if (e.dead) continue; d = dist(P.x, P.y, e.x, e.y);
    if (d < 240) { e.stunT = Math.max(e.stunT || 0, stun); e.fleeT = 3; e.fx = P.x; e.fy = P.y; } }
}
function useAbility() {
  ensureAbilitySave(); var id = save.abilities.active, P = S.player;
  if (!id || !hasAbility(id)) { toast('No ability equipped. Unlock one in the Pets tab.', 'bad'); return false; }
  var def = abilityDef(id);
  if (id === 'flight') { P.flying = !P.flying; toast(P.flying ? '🪽 Flying! Press V to land.' : 'Landed.', 'good'); }
  else if (id === 'speed') { P.speedT = 6; burst(P.x, P.y, '#5ff2ff', 18, 260, 4); toast('💨 Super Speed!', 'good'); }
  else if (id === 'strength') { P.armor = Math.min(100, (P.armor || 0) + 40); abilityBlast('#ffd23f', 35, 1.2, 90); toast('💪 Super Strength!', 'good'); }
  else if (id === 'healing') { P.hp = Math.min(P.maxhp, P.hp + 45); burst(P.x, P.y, '#56d97a', 26, 200, 5); toast('💚 Healing Light!', 'good'); }
  else if (id === 'teleport') { burst(P.x, P.y, '#b07aff', 24, 260, 5); P.x += Math.cos(P.angle) * 240; P.y += Math.sin(P.angle) * 240;
    P.x = clamp(P.x, 30, S.world.size - 30); P.y = clamp(P.y, 30, S.world.size - 30); if (!P.flying) resolveCircle(P, 10, S.world); burst(P.x, P.y, '#b07aff', 24, 260, 5); toast('🌀 Teleported!', 'good'); }
  else if (id === 'invisibility') { P.invisT = 10; S.heat = 0; toast('👻 Invisible for a little while.', 'good'); }
  else if (id === 'fire') { abilityBlast('#ff7a2a', 45, 0.8, 60); toast('🔥 Fire Blast!', 'good'); }
  else if (id === 'ice') { abilityBlast('#7ad7ff', 20, 3.5, 20); toast('❄️ Ice Nova!', 'good'); }
  else if (id === 'lightning') { abilityBlast('#ffe94a', 55, 2, 40); S.cam.shake = Math.max(S.cam.shake, 8); toast('⚡ Lightning Strike!', 'good'); }
  else if (id === 'earth') { P.armor = 100; burst(P.x, P.y, '#a88a64', 26, 220, 7); toast('🪨 Earth Shield: full armor!', 'good'); }
  else if (id === 'water') { abilityBlast('#3ab8e0', 15, 1.5, 130); P.hp = Math.min(P.maxhp, P.hp + 15); toast('🌊 Water Wave!', 'good'); }
  else if (id === 'time_slow') { P.slowT = 8; toast('⏳ Time slows for everyone else.', 'good'); }
  sfx('click'); return true;
}
function transformBeing() {
  var c = normalizeCharacter(save.character), b = beingDef(c.species), P = S.player;
  P.transformed = !P.transformed;
  if (P.transformed) {
    unlockAbility(b.gift, true);
    if (b.id === 'fairy' || b.id === 'vampire' || b.id === 'dragonkin' || b.id === 'angel') P.flying = true;
    if (b.id === 'werewolf' || b.id === 'hybrid') { P.speedT = 12; P.armor = Math.min(100, (P.armor || 0) + 25); }
    if (b.id === 'ghost' || b.id === 'vampire') P.invisT = Math.max(P.invisT || 0, 6);
    burst(P.x, P.y, '#ffd23f', 30, 300, 6);
    toast(b.icon + ' ' + b.transform + '! Gift: ' + abilityDef(b.gift).name + ' (V). Weakness: ' + b.weakness, 'good');
  } else { P.flying = false; toast('Back to your everyday form.', ''); }
  sfx('click'); return P.transformed;
}
function applyFamilyChoice(id) {
  var fc = familyChoice(id); if (!fc) return false;
  save.familyChoice = id;
  save.rebirthBonus = { armor: fc.armor, money: fc.money, luck: fc.luck };
  toast('💛 ' + fc.name + '. Rebirth gift: ' + fc.rebirth, 'good'); sfx('cash'); saveGame(); return true;
}
function updatePlayerOnFoot(dt) {
  var P = S.player, W = S.world, i, v, d;
  var mx = (input.right ? 1 : 0) - (input.left ? 1 : 0) + joy.x;
  var my = (input.down ? 1 : 0) - (input.up ? 1 : 0) + joy.y;
  var mag = Math.sqrt(mx * mx + my * my);
  if (mag > 1) { mx /= mag; my /= mag; mag = 1; }
  P.moving = mag > 0.12;
  var being = beingDef(normalizeCharacter(save.character).species);
  if ((being.id === 'vampire' || being.id === 'hybrid') && S.dark < 0.25 && (P.invisT || 0) <= 0 && !S.inside) { P.hp = Math.max(5, P.hp - dt * (being.id === 'vampire' ? 0.7 : 0.35)); }
  if ((being.id === 'werewolf' || being.id === 'hybrid') && S.dark > 0.6) P.speedT = Math.max(P.speedT || 0, 0.2);
  P.speedT = Math.max(0, (P.speedT || 0) - dt); P.invisT = Math.max(0, (P.invisT || 0) - dt); P.slowT = Math.max(0, (P.slowT || 0) - dt);
  if (mag > 0.12) {
    var spd = (input.sprint ? 255 : 158) * (P.speedT > 0 ? 1.9 : 1) * (P.flying ? 1.7 : 1);
    P.x += mx * spd * dt; P.y += my * spd * dt;
    if (!S.aimTarget) P.angle = Math.atan2(my, mx);
    P.walk = (P.walk || 0) + dt * (input.sprint ? 15 : 11);
    save.stats.dist += spd * dt * 0.05;
  }
  if (P.flying) { P.x = clamp(P.x, 20, W.size - 20); P.y = clamp(P.y, 20, W.size - 20); }
  else resolveCircle(P, 10, W);
  for (i = 0; i < S.vehicles.length; i++) {
    v = S.vehicles[i];
    if (v.dead) continue;
    d = dist(P.x, P.y, v.x, v.y);
    if (d < v.r + 9 && d > 0.01) {
      P.x += (P.x - v.x) / d * (v.r + 9 - d);
      P.y += (P.y - v.y) / d * (v.r + 9 - d);
    }
  }
}

function updateAim() {
  var P = S.player, i, e, best = null, laser = (weaponCustom(P.weapon).up.laser || 0), bd = (480 + laser * 140) * (480 + laser * 140);
  if (S.inside) { S.aimTarget = null; return; }
  for (i = 0; i < S.enemies.length; i++) {
    e = S.enemies[i];
    if (e.dead) continue;
    var d2 = dist2(P.x, P.y, e.x, e.y);
    if (d2 < bd) { bd = d2; best = e; }
  }
  S.aimTarget = best;
}

function damagePed(p, dmg, knock, ang, stun) {
  if (!p || p.dead) return;
  if (p.hp === undefined) p.hp = 40;
  p.hp -= dmg; p.hitT = 0.18;
  if (knock) { p.x += Math.cos(ang) * knock * 0.12; p.y += Math.sin(ang) * knock * 0.12; }
  if (stun) { p.stunT = Math.max(p.stunT || 0, stun); p.fleeT = 0; }
  else { p.fleeT = 5; p.fx = S.player.x; p.fy = S.player.y; }
  if (p.hp <= 0) killPed(p, false);
  else addWanted(stun ? 0.25 : 0.5);
}
function damageEnemy(e, dmg, knock, ang, stun) {
  if (!e || e.dead) return;
  e.hp -= dmg; e.hitT = 0.16;
  if (knock) { e.x += Math.cos(ang) * knock * 0.08; e.y += Math.sin(ang) * knock * 0.08; resolveCircle(e, 10, S.world); }
  if (stun) e.stunT = Math.max(e.stunT || 0, stun);
  burst(e.x, e.y, stun ? '#7ad7ff' : '#ff6a5a', 3, 90, 2.5);
  if (e.hp <= 0) killEnemy(e, true);
}
function explodeAt(x, y, radius, dmg, team, burn, smoke, stun) {
  var P = S.player, i, o, d, f;
  burst(x, y, smoke ? '#c8ccd2' : '#ffb04a', 26, 300, 5);
  burst(x, y, smoke ? '#9aa0a8' : '#ff6a3a', 16, 200, 4);
  S.cam.shake = Math.max(S.cam.shake, 7);
  sfx('shotgun');
  if (burn) { S.fires = S.fires || []; S.fires.push({ x: x, y: y, r: radius * 0.8, life: burn }); }
  if (smoke) { S.smokes = S.smokes || []; S.smokes.push({ x: x, y: y, r: radius, life: smoke }); if (dist(x, y, P.x, P.y) < radius + 160) { S.wanted = Math.max(0, S.wanted - 0.7); toast('Smoke cover: police lose sight of you.', 'good'); } }
  for (i = S.enemies.length - 1; i >= 0; i--) {
    o = S.enemies[i]; if (o.dead) continue;
    d = dist(o.x, o.y, x, y);
    if (d < radius + 14) { f = 1 - d / (radius + 40); damageEnemy(o, Math.max(stun ? 2 : 8, dmg * f), 180 * f, Math.atan2(o.y - y, o.x - x), stun); }
  }
  for (i = S.peds.length - 1; i >= 0; i--) {
    o = S.peds[i]; if (o.dead) continue;
    d = dist(o.x, o.y, x, y);
    if (d < radius + 11) { f = 1 - d / (radius + 40); damagePed(o, Math.max(stun ? 2 : 8, dmg * f), 180 * f, Math.atan2(o.y - y, o.x - x), stun); }
  }
  for (i = 0; i < S.vehicles.length; i++) {
    o = S.vehicles[i]; if (o.dead || o.mission) continue;
    d = dist(o.x, o.y, x, y);
    if (d < radius + o.r) { o.hp -= dmg * (1 - d / (radius + o.r + 40)); if (o.hp <= 0) { o.pCause = team === 'p'; explodeVehicle(o); } }
  }
  d = dist(P.x, P.y, x, y);
  if (d < radius && !smoke) hurtPlayer(Math.max(4, dmg * 0.35 * (1 - d / radius)));
  if (team === 'p' && !smoke) { addWanted(stun ? 0.4 : 1.2); alertPeds(x, y, 520); }
}
function tryFire(dt) {
  var P = S.player;
  P.fireCd -= dt;
  if (!input.fire || P.fireCd > 0) return;
  var id = P.weapon, W = weaponStats(id);
  /* Remote charge: fire again to detonate placed charges. */
  if (W.remote && S.charges && S.charges.length) {
    P.fireCd = 0.45;
    var ch = S.charges.splice(0, S.charges.length);
    ch.forEach(function (c) { explodeAt(c.x, c.y, c.blast, c.dmg, 'p'); });
    return;
  }
  if (!W.melee && (save.weapons.ammo[id] || 0) <= 0) {
    var owned = save.weapons.owned, found = null, k;
    for (k = owned.length - 1; k >= 0; k--) if (weaponDef(owned[k]).melee || (save.weapons.ammo[owned[k]] || 0) > 0) { found = owned[k]; break; }
    if (found && found !== id) { switchWeapon(found); P.fireCd = 0.35; return; }
    P.fireCd = 0.5;
    if (S.time - TOAST_T.t > 2.5) { TOAST_T.t = S.time; toast('No ammo for the ' + W.name + '. Open Gear to buy rounds.', 'bad'); }
    return;
  }
  P.aimT = 0.7;
  if (S.inside) { fireInside(W); return; }
  var tgt = S.aimTarget, ang;
  if (tgt && !tgt.dead) { ang = Math.atan2(tgt.y - P.y, tgt.x - P.x); if (!P.veh) P.angle = ang; }
  else ang = P.angle;
  if (W.melee) {
    P.fireCd = W.rate;
    if (P.veh) return;
    var best = null, bestPed = null, bd = W.range + 24, i, e, d;
    for (i = 0; i < S.enemies.length; i++) { e = S.enemies[i]; if (!e.dead && (d = dist(P.x, P.y, e.x, e.y)) < bd) { bd = d; best = e; } }
    for (i = 0; i < S.peds.length; i++) { e = S.peds[i]; if (!e.dead && (d = dist(P.x, P.y, e.x, e.y)) < bd) { bd = d; bestPed = e; best = null; } }
    var hit = best || bestPed;
    if (hit) {
      P.angle = Math.atan2(hit.y - P.y, hit.x - P.x);
      if (best) damageEnemy(best, W.dmg, W.knock, P.angle, W.stun);
      else damagePed(bestPed, W.dmg, W.knock, P.angle, W.stun);
      sfx('hit');
    } else sfx('click');
    return;
  }
  save.weapons.ammo[id]--;
  P.fireCd = W.rate;
  var shots = W.burst || 1, side = W.akimbo ? ((P.akimboSide = !(P.akimboSide)) ? 1 : -1) : 0;
  for (var bIdx = 0; bIdx < shots; bIdx++) {
    var bang = ang + (W.burst ? (bIdx - 1) * 0.012 : 0);
    var mx = P.x + Math.cos(bang) * 20 - Math.sin(bang) * side * 9;
    var my = P.y + Math.sin(bang) * 20 + Math.cos(bang) * side * 9;
    for (var p = 0; p < W.pellets; p++) {
      fireBullet(mx, my, bang + (Math.random() - 0.5) * W.spread * 2,
        W.speed * (0.94 + Math.random() * 0.12), W.dmg, 'p', W.color, W.range * 1.05, W);
    }
  }
  S.cam.shake = Math.max(S.cam.shake, W.blast ? 6 : (W.cat === 'shotgun' ? 5 : 2));
  if (!W.quiet) { alertPeds(P.x, P.y, W.cat === 'heavy' ? 620 : 340); if (W.blast || W.cat === 'heavy') addWanted(0.35); }
  sfx(W.cat === 'shotgun' || W.blast ? 'shotgun' : 'shot');
}
/* Hit / shoot people inside buildings too. */
function fireInside(W) {
  var P = S.player, I = S.inside, i, n, best = null, bd = W.melee ? W.range + 26 : 520, d;
  P.fireCd = W.rate;
  for (i = 0; i < I.npcs.length; i++) {
    n = I.npcs[i]; if (n.gone) continue;
    d = dist(P.x, P.y, n.x, n.y);
    if (d < bd) { bd = d; best = n; }
  }
  if (!W.melee) save.weapons.ammo[W.id]--;
  if (!best) { sfx('click'); return; }
  P.angle = Math.atan2(best.y - P.y, best.x - P.x);
  if (best.hp === undefined) best.hp = 50;
  best.hp -= W.dmg;
  burst(best.x, best.y, W.stun ? '#7ad7ff' : '#ff6a5a', 4, 90, 3);
  addWanted(W.stun ? 0.4 : 1);
  for (i = 0; i < I.npcs.length; i++) if (!I.npcs[i].gone) I.npcs[i].flee = 6 + Math.random() * 2;
  if (best.hp <= 0) { best.gone = true; save.stats.kills++; S.streak = (S.streak || 0) + 1; toast(best.name + ' is down. People saw you!', 'bad'); }
  else toast(best.name + (W.stun ? ' is stunned!' : ' runs for the door!'), 'bad');
  if (W.blast) { S.cam.shake = Math.max(S.cam.shake, 6); }
  sfx(W.melee ? 'hit' : 'shot');
  saveGame();
}
function fireBullet(x, y, ang, speed, dmg, team, color, range, W) {
  W = W || {};
  S.bullets.push({
    x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
    life: W.fuse || (range / speed), dmg: dmg, team: team, color: color,
    blast: W.blast || 0, burn: W.burn || 0, smoke: W.smoke || 0, stun: W.stun || 0,
    knock: W.knock || 0, pierce: W.pierce || 0, thrown: !!W.thrown,
    mine: !!W.mine, remote: !!W.remote, wid: W.id || ''
  });
}

/* ---------------- wanted level and police ---------------- */

function setWanted(n) {
  S.wanted = clamp(n, 0, WANTED_MAX);
  S.heat = 0;
  if (S.wanted === 0) clearCops();
}
function addWanted(n) {
  if (n <= 0) return;
  var before = Math.floor(S.wanted);
  S.wanted = clamp(S.wanted + n, 0, WANTED_MAX);
  S.heat = 0;
  if (Math.floor(S.wanted) > before && before < WANTED_MAX) sfx('click');
}
function clearCops() {
  var i, keep = [];
  for (i = 0; i < S.enemies.length; i++) {
    var e = S.enemies[i];
    if (e.kind !== 'cop') keep.push(e);
  }
  S.enemies = keep;
  for (i = 0; i < S.vehicles.length; i++) {
    var v = S.vehicles[i];
    if (v.cop && S.player.veh !== v) {
      v.cop = false; v.ai = { leaving: true }; v.parked = false;
    }
  }
}

function spawnCopCar() {
  var W = S.world, n = W.n, B = W.B, P = S.player, tries, ix, iy, d, dx, dy, jx, jy, x, y, dp;
  for (tries = 0; tries < 14; tries++) {
    ix = Math.floor(Math.random() * (n + 1)); iy = Math.floor(Math.random() * (n + 1));
    d = Math.floor(Math.random() * 4); dx = DIRS[d][0]; dy = DIRS[d][1];
    jx = ix + dx; jy = iy + dy;
    if (jx < 0 || jx > n || jy < 0 || jy > n) continue;
    var t = Math.random() * 0.75;
    x = (ix + dx * t) * B; y = (iy + dy * t) * B;
    dp = dist(x, y, P.x, P.y);
    if (dp < 620 || dp > 1200) continue;
    if (!spotFree(x, y, 34)) continue;
    var v = makeVehicle('police', x, y, Math.atan2(dy, dx));
    v.parked = false;
    v.ai = { cop: true };
    S.vehicles.push(v);
    return v;
  }
  return null;
}

function updateCopCar(v, dt) {
  var P = S.player, d = dist(v.x, v.y, P.x, P.y);
  var tx = P.x, ty = P.y;
  if (P.veh && Math.abs(P.veh.spd) > 60) { tx += P.veh.vx * 0.35; ty += P.veh.vy * 0.35; }
  var ang = Math.atan2(ty - v.y, tx - v.x);
  var diff = angDiff(ang, v.angle);
  var steer = clamp(diff * 2.4, -1, 1);
  var thr = Math.abs(diff) > 1.45 ? 0.45 : 1;
  if (d < 125 && !P.veh) thr = -1;
  if (v.unstuck > 0) { v.unstuck -= dt; thr = -1; steer = -steer; }
  driveVehicle(v, dt, thr, steer, false, S.world);
  if (Math.abs(v.spd) < 22 && thr > 0) { v.stuckT += dt; if (v.stuckT > 1.1) { v.unstuck = 0.9; v.stuckT = 0; } }
  else v.stuckT = Math.max(0, v.stuckT - dt);
  v.fireT -= dt;
  if (S.wanted >= 2 && d < 460 && d > 70 && v.fireT <= 0 && Math.abs(diff) < 0.6) {
    v.fireT = 0.55 + Math.random() * 0.45;
    var sx = v.x + Math.cos(v.angle) * 26, sy = v.y + Math.sin(v.angle) * 26;
    fireBullet(sx, sy, ang + (Math.random() - 0.5) * 0.2, 760, 7, 'e', '#ff9a5a', 520);
    sfx('shot');
  }
  if (!v.deployed && d < 130 && S.wanted >= 2) {
    v.deployed = true;
    var nD = S.wanted >= 3 ? 2 : 1;
    for (var i = 0; i < nD; i++) {
      var a = v.angle + (i === 0 ? 1.5 : -1.5);
      spawnEnemy(v.x + Math.cos(a) * 42, v.y + Math.sin(a) * 42, 'cop', S.wanted >= 4 ? 'smg' : 'pistol');
    }
  }
  // siren noise now and then when close
  S.sirenT -= dt;
  if (S.sirenT <= 0 && d < 620) { S.sirenT = 1.4; sfx('siren'); }
}

function spawnCopFoot() {
  var P = S.player, tries, x, y, a, r, d;
  for (tries = 0; tries < 10; tries++) {
    a = Math.random() * TAU; r = 560 + Math.random() * 320;
    x = P.x + Math.cos(a) * r; y = P.y + Math.sin(a) * r;
    var W = S.world;
    if (x < 30 || y < 30 || x > W.size - 30 || y > W.size - 30) continue;
    // snap to a sidewalk line
    var k = Math.round(x / W.B), k2 = Math.round(y / W.B), off = W.HR + 16;
    if (Math.random() < 0.5) x = clamp(k, 0, W.n) * W.B + (Math.random() < 0.5 ? off : -off);
    else y = clamp(k2, 0, W.n) * W.B + (Math.random() < 0.5 ? off : -off);
    var e = spawnEnemy(x, y, 'cop', S.wanted >= 4 ? 'smg' : 'pistol');
    resolveCircle(e, 10, W);
    if (W.solids) { /* resolveCircle pushed it out */ }
    d = dist(e.x, e.y, P.x, P.y);
    if (d > 350 && d < 1100) return e;
    S.enemies.splice(S.enemies.indexOf(e), 1);
  }
  return null;
}

function updateWanted(dt) {
  if (S.wanted <= 0) return;
  var P = S.player, i, near = false;
  for (i = 0; i < S.enemies.length; i++) {
    if (S.enemies[i].kind === 'cop' && !S.enemies[i].dead && dist(S.enemies[i].x, S.enemies[i].y, P.x, P.y) < 650) { near = true; break; }
  }
  if (!near) {
    for (i = 0; i < S.vehicles.length; i++) {
      var v = S.vehicles[i];
      if (v.cop && v.ai && !v.dead && dist(v.x, v.y, P.x, P.y) < 720) { near = true; break; }
    }
  }
  if (!near) {
    S.heat += dt * (P.invisT > 0 ? 3 : 1);
    var need = Math.max(6, 17 - S.wanted * 2.2);
    if (save.ghost) need *= 0.65;
    if (S.heat >= need) {
      S.heat = 0;
      S.wanted = Math.max(0, S.wanted - 1);
      if (Math.floor(S.wanted) === S.wanted) S.wanted = Math.floor(S.wanted);
      if (S.wanted < 0.05) { S.wanted = 0; }
      if (S.wanted === 0) { clearCops(); toast('You lost the cops.', 'good'); }
      else toast('Heat is dropping...', '');
      sfx('pickup');
    }
  } else S.heat = 0;
}

/* ---------------- peds ---------------- */

function spawnPed(minD, maxD) {
  var W = S.world, P = S.player, tries, a, r, x, y, k, off;
  off = W.HR + 16;
  for (tries = 0; tries < 8; tries++) {
    a = Math.random() * TAU; r = minD + Math.random() * (maxD - minD);
    x = P.x + Math.cos(a) * r; y = P.y + Math.sin(a) * r;
    if (x < 40 || y < 40 || x > W.size - 40 || y > W.size - 40) continue;
    if (Math.random() < 0.5) { k = clamp(Math.round(y / W.B), 0, W.n); y = k * W.B + (Math.random() < 0.5 ? off : -off); }
    else { k = clamp(Math.round(x / W.B), 0, W.n); x = k * W.B + (Math.random() < 0.5 ? off : -off); }
    var alienLocal = W.def && W.def.planet;
    var eraId = W.def ? W.def.era : null;
    var eraLook = null, creature = null, pedName = null, shirtC = null, pantsC = null;
    var roll = Math.random();
    if (eraId === 'dinosaur') { shirtC = randPick(['#8a6544','#6e5638','#a07a4e']); pantsC = '#5e4a30';
      eraLook = { species:'human', body:'athletic', hairStyle:'long', hairColor:'#241c17', eyes:'normal', trait:'none', accessory:'none', shoes:'#4a3826' };
      if (roll < 0.4) creature = randPick(['dino','dino','dino_big']); }
    else if (eraId === 'myth') { shirtC = randPick(['#f2ecd8','#e8dcc0','#c9b48a']); pantsC = '#8a7350';
      eraLook = { species:'creature', body:'average', hairStyle:'long', hairColor:'#5a3a1e', eyes:'normal', trait:randPick(['ears','wings','horns','none']), accessory:'chain', shoes:'#6e5638' };
      if (roll < 0.3) creature = randPick(['myth_beast','griffin']); }
    else if (eraId === 'gods_war') { shirtC = randPick(['#8a2f2f','#b8860b','#5e4a30']); pantsC = '#3e3226';
      eraLook = { species:'creature', body:'big', hairStyle:'spikes', hairColor:'#ffd23f', eyes:'glow', trait:'wings', accessory:'chain', shoes:'#2a2118' };
      if (roll < 0.35) creature = 'god'; }
    else if (eraId === 'goddess_war') { shirtC = randPick(['#7a3a8a','#b07aff','#ff8ad7']); pantsC = '#4e3a6e';
      eraLook = { species:'creature', body:'average', hairStyle:'long', hairColor:'#2a1e3e', eyes:'glow', trait:'wings', accessory:'earrings', shoes:'#34264a' };
      if (roll < 0.35) creature = 'goddess'; }
    else if (eraId === 'continuum') { shirtC = randPick(['#ff8ad7','#5ff2ff','#b07aff','#ffd23f']); pantsC = '#2a2a5e';
      eraLook = { species:'human', body:'average', hairStyle:randPick(['long','dreads','ponytail','curly']), hairColor:randPick(['#241c17','#5a3a1e','#b07aff']), eyes:'glow', trait:'none', accessory:'none', shoes:'#1c1440' };
      if (roll < 0.12) { pedName = 'Young Mom'; shirtC = '#e23b6e'; }
      else if (roll < 0.24) { pedName = 'Young Dad'; shirtC = '#2e7fd6'; }
      else if (roll < 0.34) { pedName = 'Future You'; shirtC = '#ffd23f'; }
      else if (roll < 0.44) { pedName = randPick(['Future Daughter','Future Son','Future Child']); shirtC = '#56d97a'; } }
    else if (eraId && typeof ERA_PEOPLE !== 'undefined' && ERA_PEOPLE[eraId]) { var ep = ERA_PEOPLE[eraId];
      shirtC = randPick(ep.shirts); pantsC = ep.pants;
      if (roll < 0.55) pedName = randPick(ep.names);
      eraLook = { species:'human', body:'average', hairStyle:randPick(['long','ponytail','curly','short','dreads']), hairColor:randPick(['#241c17','#5a3a1e','#8a5a2a']), eyes:'normal', trait:'none', accessory:'none', shoes:'#3a2e22' }; }
    else if ((eraId === 'future' || eraId === 'future2200' || eraId === 'future2500') && roll < 0.3) { pedName = randPick(['Future You','Future Daughter','Future Son','Future Child']); shirtC = '#ffd23f'; }
    if (!creature && !pedName && Math.random() < 0.16) {
      var nb = randPick(BEINGS.slice(3));
      pedName = nb.name;
      eraLook = { species:nb.id, body:'average', hairStyle:randPick(['long','spikes','dreads','curly']), hairColor:randPick(['#241c17','#5a3a1e','#b07aff','#e23b3b']), eyes:'glow', trait: nb.id === 'fairy' || nb.id === 'angel' || nb.id === 'dragonkin' ? 'wings' : (nb.id === 'werewolf' || nb.id === 'hybrid' ? 'ears' : (nb.id === 'mermaid' ? 'fins' : 'none')), accessory:'none', shoes:'#222831' };
      if (nb.id === 'werewolf' || nb.id === 'hybrid') creature = 'werewolf';
      if (nb.id === 'vampire') shirtC = '#3a0e1e';
      if (nb.id === 'ghost') shirtC = '#dfe8f2';
    }
    var p = { x: x, y: y, angle: Math.random() * TAU, shirt: shirtC || randPick(SHIRTS), pants: pantsC || randPick(PANTS), creature: creature, name: pedName,
      skin: alienLocal ? randPick(['#7ae68a','#6ac2e0','#b07aff','#ff8ad7','#9aa5b1']) : randPick(SKINS),
      look: eraLook || (alienLocal ? { species:'alien', body:'average', hairStyle:'spikes', hairColor:'#2affc8', eyes:'alien', eyeColor:'#5ff2ff', trait:randPick(['antenna','ears','spots','fins']), accessory:'none', shoes:'#222831' } : null), speed: 40 + Math.random() * 20, dead: false, deadT: 0, tx: x, ty: y, fleeT: 0, fx: 0, fy: 0, cash: 15 + Math.floor(Math.random() * 80), robbed: false, walk: 0, moving: false, hp: 40, stunT: 0, hitT: 0 };
    var tx = p.x, ty = p.y;
    resolveCircle(p, 8, W);
    if (dist(p.x, p.y, tx, ty) > 2) continue;
    return p;
  }
  return null;
}
function pedNewTarget(p) {
  var W = S.world, B = W.B, off = W.HR + 16, k, base;
  if (Math.random() < 0.5) {
    k = Math.round(p.y / B); base = k * B + (p.y > k * B ? off : -off);
    p.ty = base; p.tx = clamp(p.x + (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 220), 20, W.size - 20);
  } else {
    k = Math.round(p.x / B); base = k * B + (p.x > k * B ? off : -off);
    p.tx = base; p.ty = clamp(p.y + (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 220), 20, W.size - 20);
  }
}
function alertPeds(x, y, r) {
  for (var i = 0; i < S.peds.length; i++) {
    var p = S.peds[i];
    if (p.dead) continue;
    if (dist2(p.x, p.y, x, y) < r * r) { p.fleeT = 3.5 + Math.random() * 2; p.fx = x; p.fy = y; }
  }
}
function killPed(p, byCar) {
  if (p.dead) return;
  p.dead = true; p.deadT = 0;
  burst(p.x, p.y, '#b83a3a', 5, 120, 4);
  addWanted(1);
  alertPeds(p.x, p.y, 320);
  sfx('hit');
  void byCar;
}
function updatePeds(dt) {
  var P = S.player, W = S.world, i, p, dx, dy, d, spd;
  for (i = S.peds.length - 1; i >= 0; i--) {
    p = S.peds[i];
    if (p.dead) { p.deadT += dt; if (p.deadT > 0.7) S.peds.splice(i, 1); continue; }
    if (dist2(p.x, p.y, P.x, P.y) > 2000 * 2000) { S.peds.splice(i, 1); continue; }
    p.hitT = Math.max(0, (p.hitT || 0) - dt);
    if (p.stunT > 0) { p.stunT -= dt; p.moving = false; continue; }
    if (p.fleeT > 0) {
      p.fleeT -= dt;
      dx = p.x - p.fx; dy = p.y - p.fy; d = Math.sqrt(dx * dx + dy * dy) || 1;
      spd = 150;
      p.x += dx / d * spd * dt; p.y += dy / d * spd * dt;
      p.angle = Math.atan2(dy, dx);
      p.walk = (p.walk || 0) + dt * 14; p.moving = true;
      resolveCircle(p, 8, W);
    } else {
      dx = p.tx - p.x; dy = p.ty - p.y; d = Math.sqrt(dx * dx + dy * dy);
      if (d < 9) { pedNewTarget(p); }
      else {
        p.x += dx / d * p.speed * dt; p.y += dy / d * p.speed * dt;
        p.angle = Math.atan2(dy, dx);
        p.walk = (p.walk || 0) + dt * 9; p.moving = true;
        resolveCircle(p, 8, W);
      }
    }
  }
}

/* ---------------- enemies ---------------- */

function spawnEnemy(x, y, kind, gun) {
  var gun2 = gun || 'pistol';
  var hp = kind === 'cop' ? 70 : (gun2 === 'rifle' ? 85 : (gun2 === 'smg' ? 70 : 55));
  var e = {
    x: x, y: y, angle: 0, hp: hp, maxhp: hp, gun: gun2, kind: kind,
    cd: 0.7 + Math.random() * 0.9, dead: false, deadT: 0, hitT: 0, stunT: 0,
    shirt: kind === 'cop' ? '#2f4a7d' : (kind === 'boss' ? '#5a1f1f' : '#8a2f2f'),
    pants: kind === 'cop' ? '#1c2436' : '#262a33', skin: randPick(SKINS),
    spd: kind === 'cop' ? 118 : 104, wt: Math.random() * 10
  };
  S.enemies.push(e);
  return e;
}

function enemyShoot(e) {
  var P = S.player, d = dist(e.x, e.y, P.x, P.y);
  if (d > 560) return;
  var tx = P.x, ty = P.y;
  if (P.veh) { tx += P.veh.vx * (d / 780) * 0.7; ty += P.veh.vy * (d / 780) * 0.7; }
  var ang = Math.atan2(ty - e.y, tx - e.x);
  var cfg = e.gun === 'smg' ? { dmg: 6, spread: 0.15, n: 1, cd: 0.2 } :
    e.gun === 'rifle' ? { dmg: 12, spread: 0.07, n: 1, cd: 0.6 } :
      e.gun === 'shotgun' ? { dmg: 6, spread: 0.22, n: 4, cd: 1.0 } : { dmg: 8, spread: 0.13, n: 1, cd: 0.9 };
  for (var k = 0; k < cfg.n; k++) {
    fireBullet(e.x + Math.cos(ang) * 15, e.y + Math.sin(ang) * 15, ang + (Math.random() - 0.5) * cfg.spread * 2, 760, cfg.dmg, 'e', '#ff8f6a', 560);
  }
  e.cd = cfg.cd + Math.random() * 0.35;
  sfx('shot');
}

function updateEnemy(e, dt) {
  var P = S.player, W = S.world;
  if (e.dead) { e.deadT += dt; return; }
  e.hitT = Math.max(0, e.hitT - dt);
  if (e.stunT > 0) { e.stunT -= dt; e.cd = Math.max(e.cd, 0.4); return; }
  var tx = P.x, ty = P.y, d = dist(e.x, e.y, tx, ty);
  var want = e.kind === 'cop' ? 150 : 185, mvx, mvy, ml, sw = Math.sin(S.time * 1.3 + e.wt);
  if (d > 0.01) {
    mvx = (tx - e.x) / d; mvy = (ty - e.y) / d;
    if (d > want) { /* advance */ }
    else if (d < want * 0.6 && e.kind !== 'boss') { mvx = -mvx * 0.7; mvy = -mvy * 0.7; }
    else { mvx = 0; mvy = 0; }
    mvx += -(ty - e.y) / d * sw * 0.55;
    mvy += (tx - e.x) / d * sw * 0.55;
    ml = Math.sqrt(mvx * mvx + mvy * mvy) || 1;
    e.x += mvx / ml * e.spd * dt; e.y += mvy / ml * e.spd * dt;
    resolveCircle(e, 10, W);
    e.angle = Math.atan2(ty - e.y, tx - e.x);
  }
  e.cd -= dt;
  if (e.cd <= 0 && d < 500) enemyShoot(e);
}

function killEnemy(e, byPlayer) {
  if (e.dead) return;
  e.dead = true; e.deadT = 0; e.hp = 0;
  burst(e.x, e.y, e.kind === 'cop' ? '#6fa8ff' : '#ff7a5a', 5, 130, 4);
  if (!byPlayer) return;
  save.stats.kills++; S.streak = (S.streak || 0) + 1;
  var _sr = streakReady(); if (_sr && S.streak === _sr.need) toast('Streak ready: ' + _sr.name + ' — press T.', 'gold');
  if (e.kind === 'cop') { save.stats.copKills++; addWanted(1.5); }
  else addWanted(0.7);
  if (e.kind === 'cop') dropPickup(e.x, e.y, (Math.random() < 0.5 ? 'cash' : 'ammo'), e.kind === 'cop' ? 25 : 0);
  else dropPickup(e.x, e.y, 'cash', 20 + Math.floor(Math.random() * 50));
  sfx('hit');
}
function dropPickup(x, y, type, value) {
  S.pickups.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14, type: type, value: value || 0, life: 45 });
}

/* ---------------- bullets, pickups, particles ---------------- */

function updateBullets(dt) {
  var P = S.player, i, j, b, o;
  /* fire patches + smoke + placed mines/charges */
  S.fires = S.fires || []; S.smokes = S.smokes || []; S.mines = S.mines || []; S.charges = S.charges || [];
  for (i = S.fires.length - 1; i >= 0; i--) {
    var f = S.fires[i]; f.life -= dt;
    if (Math.random() < 0.5) burst(f.x + (Math.random() - 0.5) * f.r, f.y + (Math.random() - 0.5) * f.r, '#ff8a3a', 1, 40, 4);
    for (j = S.enemies.length - 1; j >= 0; j--) { o = S.enemies[j]; if (!o.dead && dist(o.x, o.y, f.x, f.y) < f.r) damageEnemy(o, 14 * dt * 4, 0, 0); }
    for (j = S.peds.length - 1; j >= 0; j--) { o = S.peds[j]; if (!o.dead && dist(o.x, o.y, f.x, f.y) < f.r) damagePed(o, 12 * dt * 4, 0, 0); }
    if (dist(P.x, P.y, f.x, f.y) < f.r) hurtPlayer(10 * dt * 3);
    if (f.life <= 0) S.fires.splice(i, 1);
  }
  for (i = S.smokes.length - 1; i >= 0; i--) {
    var sm = S.smokes[i]; sm.life -= dt;
    if (Math.random() < 0.4) burst(sm.x + (Math.random() - 0.5) * sm.r, sm.y + (Math.random() - 0.5) * sm.r, '#c8ccd2', 1, 25, 7);
    if (sm.life <= 0) S.smokes.splice(i, 1);
  }
  for (i = S.mines.length - 1; i >= 0; i--) {
    var mn = S.mines[i], boom = false;
    for (j = 0; j < S.enemies.length; j++) if (!S.enemies[j].dead && dist(S.enemies[j].x, S.enemies[j].y, mn.x, mn.y) < 78) boom = true;
    if (boom) { S.mines.splice(i, 1); explodeAt(mn.x, mn.y, mn.blast, mn.dmg, 'p'); }
  }
  for (i = S.bullets.length - 1; i >= 0; i--) {
    b = S.bullets[i];
    if (b.thrown) { b.vx *= Math.pow(0.25, dt); b.vy *= Math.pow(0.25, dt); }
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0) {
      if (b.mine) S.mines.push({ x: b.x, y: b.y, blast: b.blast, dmg: b.dmg });
      else if (b.remote) { S.charges.push({ x: b.x, y: b.y, blast: b.blast, dmg: b.dmg }); toast('Charge placed. Fire again to detonate.', ''); }
      else if (b.blast || b.burn || b.smoke || b.stun) explodeAt(b.x, b.y, b.blast || 90, b.dmg, b.team, b.burn, b.smoke, b.stun);
      S.bullets.splice(i, 1); continue;
    }
    if (b.x < 0 || b.y < 0 || b.x > S.world.size || b.y > S.world.size) { S.bullets.splice(i, 1); continue; }
    var hit = false, ang = Math.atan2(b.vy, b.vx);
    if (b.team === 'p') {
      for (j = 0; j < S.enemies.length; j++) {
        o = S.enemies[j];
        if (o.dead) continue;
        if (dist2(o.x, o.y, b.x, b.y) < 14 * 14) {
          if (b.blast || b.smoke) explodeAt(b.x, b.y, b.blast || 90, b.dmg, 'p', b.burn, b.smoke, b.stun);
          else damageEnemy(o, b.dmg, b.knock, ang, b.stun);
          hit = b.pierce > 0 ? false : true;
          if (b.pierce > 0) b.pierce--;
          break;
        }
      }
      if (!hit && b.pierce === 0) {
        for (j = 0; j < S.peds.length; j++) {
          o = S.peds[j];
          if (o.dead) continue;
          if (dist2(o.x, o.y, b.x, b.y) < 11 * 11) {
            if (b.blast || b.smoke) explodeAt(b.x, b.y, b.blast || 90, b.dmg, 'p', b.burn, b.smoke, b.stun);
            else damagePed(o, b.dmg, b.knock, ang, b.stun);
            hit = true; break;
          }
        }
      }
      if (!hit) {
        for (j = 0; j < S.vehicles.length; j++) {
          o = S.vehicles[j];
          if (o.dead || o.mission || o === P.veh) continue;
          if (dist2(o.x, o.y, b.x, b.y) < o.r * o.r) {
            if (b.blast) explodeAt(b.x, b.y, b.blast, b.dmg, 'p', b.burn);
            else {
              o.hp -= b.dmg * (o.cop ? 1 : 0.8);
              burst(b.x, b.y, '#ffd27a', 2, 70, 2);
              if (o.hp <= 0) { o.pCause = true; explodeVehicle(o); }
            }
            hit = true; break;
          }
        }
      }
    } else {
      if (P.veh) {
        if (dist2(P.veh.x, P.veh.y, b.x, b.y) < P.veh.r * P.veh.r) {
          P.veh.hp -= b.dmg * 0.6;
          if (Math.random() < 0.3) hurtPlayer(b.dmg * 0.5);
          if (P.veh.hp <= 0) explodeVehicle(P.veh);
          hit = true;
        }
      } else if (dist2(P.x, P.y, b.x, b.y) < 13 * 13) {
        hurtPlayer(b.dmg); hit = true;
      }
    }
    if (hit) S.bullets.splice(i, 1);
  }
}

function updatePickups(dt) {
  var P = S.player, i, p;
  for (i = S.pickups.length - 1; i >= 0; i--) {
    p = S.pickups[i];
    p.life -= dt;
    if (p.life <= 0) { S.pickups.splice(i, 1); continue; }
    if (dist2(p.x, p.y, P.x, P.y) < 30 * 30) {
      if (p.type === 'cash') { save.money += p.value; save.stats.earned += p.value; toast('+$' + p.value, 'good'); }
      else if (p.type === 'health') { P.hp = Math.min(P.maxhp, P.hp + 30); toast('+30 health', 'good'); }
      else {
        var wid = P.weapon === 'fists' ? 'pistol' : P.weapon, wd = weaponDef(wid);
        save.weapons.ammo[wid] = Math.min(weaponAmmoMax(wid), (save.weapons.ammo[wid] || 0) + Math.ceil(weaponAmmoMax(wid) * 0.2));
        toast('+ ammo (' + wd.name + ')', 'good');
      }
      sfx(p.type === 'cash' ? 'cash' : 'pickup');
      S.pickups.splice(i, 1);
    }
  }
}
function burst(x, y, color, n, speed, size) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * TAU, s = speed * (0.3 + Math.random() * 0.7);
    S.particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.35 + Math.random() * 0.35, maxlife: 0.7, color: color, size: size * (0.6 + Math.random() * 0.7) });
  }
}
function updateParticles(dt) {
  for (var i = S.particles.length - 1; i >= 0; i--) {
    var p = S.particles[i];
    p.life -= dt;
    if (p.life <= 0) { S.particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= Math.pow(0.12, dt); p.vy *= Math.pow(0.12, dt);
  }
}

/* ---------------- vehicles loop ---------------- */

function updateVehicles(dt) {
  var P = S.player, W = S.world, pv = P.veh, i, j, v;
  for (i = S.vehicles.length - 1; i >= 0; i--) {
    v = S.vehicles[i];
    if (v.dead) { v.deadT += dt; if (v.deadT > 2.2) S.vehicles.splice(i, 1); continue; }
    var dp = dist(v.x, v.y, P.x, P.y);
    if (v !== pv) {
      if (v.ai && v.ai.traffic !== undefined) { if (dp > 2700) { S.vehicles.splice(i, 1); continue; } }
      else if (v.ai && v.ai.cop) { if (dp > 2800) { S.vehicles.splice(i, 1); continue; } }
      else if (v.ai && v.ai.leaving) { if (dp > 900) { S.vehicles.splice(i, 1); continue; } }
      else if (!v.parked && !v.mission && dp > 2900) { S.vehicles.splice(i, 1); continue; }
    }
    if (v === pv) {
      var thr = 0, steer = 0;
      if (input.up) thr += 1; if (input.down) thr -= 1;
      if (input.left) steer -= 1; if (input.right) steer += 1;
      if (Math.abs(joy.y) > 0.2) thr -= joy.y;
      if (Math.abs(joy.x) > 0.2) steer += joy.x;
      thr = clamp(thr, -1, 1); steer = clamp(steer, -1, 1);
      if (v.def.hover) { var targetAlt = v.hoverMode ? 90 : 0;
        v.alt = (v.alt || 0) + clamp(targetAlt - (v.alt || 0), -55 * dt, 55 * dt); }
      driveVehicle(v, dt, thr, steer, input.brake, W);
      P.x = v.x; P.y = v.y; P.angle = v.angle;
      save.stats.dist += Math.abs(v.spd) * dt * 0.05;
      if (Math.abs(v.spd) > 110 && (v.alt || 0) < 30) {
        for (j = 0; j < S.peds.length; j++) {
          var pd = S.peds[j];
          if (!pd.dead && dist2(pd.x, pd.y, v.x, v.y) < (v.r + 6) * (v.r + 6)) killPed(pd, true);
        }
        for (j = 0; j < S.enemies.length; j++) {
          var en = S.enemies[j];
          if (!en.dead && dist2(en.x, en.y, v.x, v.y) < (v.r + 6) * (v.r + 6)) {
            en.hp -= Math.abs(v.spd) * 0.35; en.hitT = 0.2;
            if (en.hp <= 0) killEnemy(en, true);
          }
        }
      }
    } else if (v.ai && v.ai.traffic !== undefined) {
      updateTraffic(v, dt);
      if (v.hp <= 0) explodeVehicle(v);
    } else if (v.ai && v.ai.cop) {
      updateCopCar(v, dt);
      if (v.hp <= 0) explodeVehicle(v);
    } else if (v.ai && v.ai.leaving) {
      driveVehicle(v, dt, 0.9, 0, false, W);
      if (v.hp <= 0) { v.hp = 1; }
    } else {
      v.vx *= Math.pow(0.02, dt); v.vy *= Math.pow(0.02, dt);
      v.x += v.vx * dt; v.y += v.vy * dt; v.spd = 0;
      collideCircleWorld(v, v.r, W);
      if (v.crash) { v.hp -= (v.crash - 120) * 0.045; v.crash = 0; }
      if (v.hp <= 0) explodeVehicle(v);
    }
  }
  // car vs car
  var list = S.vehicles, a, b, dx, dy, d, minD, nx, ny, rvx, rvy, imp, aT, bT, push, jimp, dmg;
  for (i = 0; i < list.length; i++) {
    a = list[i]; if (a.dead) continue;
    for (j = i + 1; j < list.length; j++) {
      b = list[j]; if (b.dead) continue;
      aT = !!(a.ai && a.ai.traffic !== undefined); bT = !!(b.ai && b.ai.traffic !== undefined);
      if (aT && bT) continue;
      dx = b.x - a.x; dy = b.y - a.y; d = Math.sqrt(dx * dx + dy * dy); minD = a.r + b.r;
      if (d >= minD || d < 0.01) continue;
      nx = dx / d; ny = dy / d; push = minD - d;
      if (!aT && !bT) { a.x -= nx * push * 0.5; a.y -= ny * push * 0.5; b.x += nx * push * 0.5; b.y += ny * push * 0.5; }
      else if (aT) { b.x += nx * push; b.y += ny * push; }
      else { a.x -= nx * push; a.y -= ny * push; }
      rvx = b.vx - a.vx; rvy = b.vy - a.vy;
      imp = rvx * nx + rvy * ny;
      if (imp < 0) {
        jimp = -1.25 * imp / 2;
        if (!aT) { a.vx -= nx * jimp; a.vy -= ny * jimp; }
        if (!bT) { b.vx += nx * jimp; b.vy += ny * jimp; }
        if (-imp > 140) {
          dmg = (-imp - 120) * 0.03;
          a.hp -= aT ? dmg * 2 : dmg;
          b.hp -= bT ? dmg * 2 : dmg;
          if (a.hp <= 0) explodeVehicle(a);
          if (b.hp <= 0) explodeVehicle(b);
        }
      }
    }
  }
}

/* ---------------- missions ---------------- */

function beginStep() {
  var m = S.mission, s = m.def.steps[m.i], i, e, a, r, p;
  m.t = 0; m.holdT = 0; m.targets = []; m.cpIdx = 0; m.raceOn = false;
  m.spawned = 0; m.nextWave = 0; m.hold = s.hold || 0.5;
  if (s.wanted) { S.wanted = Math.max(S.wanted, s.wanted); S.heat = 0; }
  if (s.type === 'getVehicle') {
    p = ipos(s.at);
    var ang = (s.at[0] < S.world.n && Math.random() < 0.5) ? 0 : Math.PI / 2;
    m.car = spawnMissionVehicle(s.vehicle || 'sedan', p.x + 64, p.y + 26, ang);
    m.car.mission = true;
  } else if (s.type === 'kill') {
    p = ipos(s.at);
    for (i = 0; i < s.count; i++) {
      a = (i / s.count) * TAU + Math.random() * 0.6; r = 80 + Math.random() * 70;
      e = spawnEnemy(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 'gang', s.gun || 'pistol');
      resolveCircle(e, 10, S.world);
      e.cd = 1.0 + Math.random() * 0.8;
      m.targets.push(e);
    }
  } else if (s.type === 'survive') {
    m.nextWave = 0.2;
  } else if (s.type === 'race') {
    m.raceT = s.time;
  }
}

function stepDone() {
  var m = S.mission;
  if (!m) return;
  m.i++;
  if (m.i >= m.def.steps.length) { completeMission(); return; }
  beginStep();
  if (S.mission) { toast('Next: ' + S.mission.def.steps[S.mission.i].label, 'good'); sfx('pickup'); }
}

function releaseMissionObjects(success) {
  var m = S.mission, i, idx;
  if (!m) return;
  for (i = 0; i < m.targets.length; i++) {
    idx = S.enemies.indexOf(m.targets[i]);
    if (idx >= 0) S.enemies.splice(idx, 1);
  }
  m.targets = [];
  if (m.car) {
    m.car.mission = false;
    if (!success && S.player.veh !== m.car) {
      idx = S.vehicles.indexOf(m.car);
      if (idx >= 0) S.vehicles.splice(idx, 1);
    }
    m.car = null;
  }
}

function completeMission() {
  var m = S.mission, def = m.def, reward = Math.round((def.reward || 0) * diffCfg().reward);
  releaseMissionObjects(true);
  S.mission = null;
  save.money += reward; save.stats.earned += reward; save.stats.missions++;
  if (def.job) save.stats.jobs++;
  if (def.salt) {
    if (def.idx !== undefined && def.idx >= save.salt) {
      save.salt = def.idx + 1;
      if (def.idx === SALT.length - 1) toast('The Salt Ledger is complete. Choose your ending in the Story tab.', 'gold');
    }
  } else if (def.idx !== undefined && def.idx >= save.story) {
    save.story = def.idx + 1;
    if (def.idx === STORY.length - 1) toast('STORY COMPLETE! The OMNIVERSE is yours. Endless jobs await.', 'gold');
  }
  toast('Mission complete: ' + def.name + '  +$' + reward, 'gold');
  sfx('win');
  saveGame();
}

function failMission(reason, silent) {
  var m = S.mission;
  if (!m) return;
  releaseMissionObjects(false);
  S.mission = null;
  if (!silent && reason) { toast('Mission failed: ' + reason, 'bad'); sfx('fail'); }
}

function updateMission(dt) {
  var m = S.mission;
  if (!m) return;
  var P = S.player, s = m.def.steps[m.i], pos, d, i, e, e2, a, r, v, cp, okVeh, left, alive;
  m.t += dt; m.markers = [];
  if (s.type === 'goto' || s.type === 'loot') {
    pos = ipos(s.at);
    d = dist(P.x, P.y, pos.x, pos.y);
    var inR = d < (s.r || 60);
    if (inR) m.holdT += dt; else m.holdT = Math.max(0, m.holdT - dt * 2);
    m.label = s.label; m.timer = '';
    m.markers.push({ x: pos.x, y: pos.y, label: '!', r: 60, progress: m.holdT / m.hold });
    if (inR && m.holdT >= m.hold) stepDone();
  } else if (s.type === 'getVehicle') {
    v = m.car;
    m.label = s.label; m.timer = '';
    if (v && P.veh === v) { stepDone(); return; }
    if (!v || v.dead) { failMission('The vehicle was destroyed'); return; }
    m.markers.push({ x: v.x, y: v.y, label: '!', r: 52, progress: 0 });
  } else if (s.type === 'deliver') {
    v = m.car;
    if (v && v.dead) { failMission('The cargo was destroyed'); return; }
    m.label = s.label; m.timer = '';
    pos = ipos(s.at);
    if (v && P.veh !== v) {
      m.markers.push({ x: v.x, y: v.y, label: '!', r: 52, progress: 0 });
    } else {
      m.markers.push({ x: pos.x, y: pos.y, label: '!', r: 64, progress: 0 });
      if (P.veh && dist(P.x, P.y, pos.x, pos.y) < 82) { stepDone(); return; }
    }
  } else if (s.type === 'kill') {
    for (i = m.targets.length - 1; i >= 0; i--) if (m.targets[i].dead) m.targets.splice(i, 1);
    alive = m.targets.length;
    m.label = s.label + ' (' + alive + ' left)'; m.timer = '';
    if (alive === 0) { stepDone(); return; }
    for (i = 0; i < alive; i++) {
      e = m.targets[i];
      m.markers.push({ x: e.x, y: e.y, label: '', r: 32, color: '#ff6a6a', progress: 0 });
    }
  } else if (s.type === 'survive') {
    pos = ipos(s.at);
    left = Math.max(0, s.seconds - m.t);
    m.label = s.label; m.timer = 'Survive: ' + Math.ceil(left) + 's';
    m.markers.push({ x: pos.x, y: pos.y, label: '!', r: 64, progress: 1 - left / s.seconds });
    if (m.t >= m.nextWave && m.spawned < 16) {
      var n = 2 + (m.t > s.seconds * 0.5 ? 1 : 0) + (m.spawned > 6 ? 1 : 0);
      for (i = 0; i < n && m.spawned < 16; i++) {
        a = Math.random() * TAU; r = 320 + Math.random() * 130;
        e2 = spawnEnemy(pos.x + Math.cos(a) * r, pos.y + Math.sin(a) * r, 'gang', s.gun || 'pistol');
        resolveCircle(e2, 10, S.world);
        e2.cd = 1.2 + Math.random(); e2.wt = Math.random() * 10;
        m.targets.push(e2); m.spawned++;
      }
      m.nextWave = m.t + 8.5;
    }
    if (m.t >= s.seconds) { stepDone(); return; }
  } else if (s.type === 'escape') {
    pos = ipos(s.at);
    okVeh = !s.needCar || (m.car && P.veh === m.car);
    m.label = s.label;
    m.timer = S.wanted > 0 ? 'Lose the cops first' : (okVeh ? 'Go to the drop' : 'Bring the delivery vehicle');
    m.markers.push({ x: pos.x, y: pos.y, label: '!', r: 64, progress: 0, color: (S.wanted === 0 && okVeh) ? '#56d97a' : '#ffd23f' });
    if (S.wanted === 0 && okVeh && dist(P.x, P.y, pos.x, pos.y) < (s.r || 72)) { stepDone(); return; }
  } else if (s.type === 'race') {
    if (!m.raceOn) {
      m.label = s.label + ' — get in a vehicle'; m.timer = 'Time: ' + Math.ceil(m.raceT) + 's';
    } else {
      m.raceT -= dt;
      m.label = 'Checkpoint ' + (m.cpIdx + 1) + ' / ' + s.cps.length;
      m.timer = 'Time: ' + Math.max(0, m.raceT).toFixed(1) + 's';
      if (m.raceT <= 0) { failMission('Out of time'); return; }
    }
    cp = ipos(s.cps[m.cpIdx]);
    m.markers.push({ x: cp.x, y: cp.y, label: '!', r: 70, progress: 0, color: '#ffd23f' });
    if (P.veh) {
      m.raceOn = true;
      if (dist(P.x, P.y, cp.x, cp.y) < 94) {
        m.cpIdx++;
        sfx('pickup');
        if (m.cpIdx >= s.cps.length) { stepDone(); return; }
      }
    }
  }
}

function startMission(def) {
  if (S.mission) { toast('Finish or abandon your current mission first.', 'bad'); return false; }
  S.mission = {
    def: def, i: 0, t: 0, holdT: 0, hold: 0.5, markers: [], targets: [], car: null,
    cpIdx: 0, raceT: 0, raceOn: false, spawned: 0, nextWave: 0, label: '', timer: ''
  };
  beginStep();
  toast((def.job ? 'Job: ' : 'Mission: ') + def.name, 'gold');
  sfx('click');
  return true;
}
function startStoryMission(def) {
  def = def || STORY[save.story];
  if (!def || def.map !== S.mapId || S.mission) return;
  var p = ipos(def.at);
  if (dist(S.player.x, S.player.y, p.x, p.y) > 105) return;
  startMission(def);
}
function abandonMission() {
  if (!S.mission) return;
  releaseMissionObjects(false);
  S.mission = null;
  toast('Mission abandoned.', '');
}

/* ---------------- jobs (GTA Online style, offline) ---------------- */

function jobMul() { return 1 + JOB_CFG.grow * save.story; }
function rAt() { return [Math.floor(Math.random() * (CFG.n + 1)), Math.floor(Math.random() * (CFG.n + 1))]; }
function jobReward(n) { return Math.round(n * jobMul() * diffCfg().reward / 10) * 10; }

function makeJob(kind) {
  var def = { id: 'job_' + kind, job: true, map: S.mapId, giver: 'Job Board', at: rAt(), name: '', brief: '', reward: 0, steps: [] };
  var a, b, c, i, key, seen, cps;
  if (kind === 'dispatch') {
    a = rAt();
    def.name = 'Dispatch: Clean Sweep';
    def.brief = 'A crew is holding a spot in town. Clear them out and grab the package.';
    def.reward = jobReward(JOB_CFG.dispatchBase);
    def.steps = [
      { type: 'kill', at: a, count: 4, gun: 'pistol', label: 'Clear the crew' },
      { type: 'loot', at: a, hold: 1.2, label: 'Grab the package' }
    ];
  } else if (kind === 'survival') {
    a = rAt();
    def.name = 'Survival: Hold the Line';
    def.brief = 'Waves of rivals are inbound. Stay alive for 60 seconds.';
    def.reward = jobReward(JOB_CFG.survivalBase);
    def.steps = [ { type: 'survive', at: a, seconds: 60, gun: 'smg', label: 'Survive for 60 seconds' } ];
  } else if (kind === 'trial') {
    cps = []; seen = {};
    while (cps.length < 5) {
      a = rAt(); key = a[0] + ',' + a[1];
      if (seen[key]) continue;
      seen[key] = true; cps.push(a);
    }
    def.name = 'Time Trial: City Circuit';
    def.brief = 'Hit all five checkpoints in a vehicle before the clock runs out.';
    def.reward = jobReward(JOB_CFG.trialBase);
    def.steps = [ { type: 'race', cps: cps, time: 85, label: 'City circuit' } ];
  } else if (kind === 'deathmatch') {
    a = rAt();
    def.name = 'Deathmatch: Crew War';
    def.brief = 'Eight armed rivals, one block. Take them all down.';
    def.reward = jobReward(JOB_CFG.deathBase);
    def.steps = [ { type: 'kill', at: a, count: 8, gun: 'smg', label: 'Defeat all 8 rivals' } ];
  } else if (kind === 'bank') {
    a = rAt(); b = rAt();
    def.name = 'Heist: Bank Job';
    def.brief = 'Crack the vault, shake the cops, and reach the drop.';
    def.reward = jobReward(JOB_CFG.bankBase);
    def.steps = [
      { type: 'loot', at: a, hold: 1.6, wanted: 3, label: 'Crack the vault' },
      { type: 'escape', at: b, wanted: 3, label: 'Lose the cops and reach the drop' }
    ];
  } else if (kind === 'truck') {
    a = rAt(); b = rAt();
    def.name = 'Heist: Armored Truck';
    def.brief = 'Steal the armored box truck and deliver it while the cops chase you.';
    def.reward = jobReward(JOB_CFG.truckBase);
    def.steps = [
      { type: 'getVehicle', at: a, vehicle: 'truck', label: 'Take the armored truck' },
      { type: 'escape', at: b, wanted: 2, needCar: true, label: 'Lose the cops, then deliver the truck' }
    ];
  } else {
    a = rAt(); b = rAt(); c = rAt();
    def.name = 'Heist: Docks Score';
    def.brief = 'Hit the docks crew, grab the cargo, and get out before the net closes.';
    def.reward = jobReward(JOB_CFG.docksBase);
    def.steps = [
      { type: 'kill', at: a, count: 6, gun: 'smg', label: 'Take out the docks crew' },
      { type: 'loot', at: b, hold: 1.6, wanted: 2, label: 'Grab the cargo' },
      { type: 'escape', at: c, wanted: 2, label: 'Lose the cops, then reach the exit' }
    ];
  }
  void i;
  return def;
}
function startJob(kind) {
  if (S.mission) { toast('Finish or abandon your current mission first.', 'bad'); return false; }
  var def = makeJob(kind);
  return startMission(def);
}

/* ---------------- markers, contact, businesses ---------------- */

function rebuildMarkers() {
  var W = S.world, def = W.def, P = S.player, mk = [], i, m, p, sp;
  sp = def.safe || [1, 1];
  mk.push({ kind: 'safe', x: sp[0] * W.B, y: sp[1] * W.B, label: 'S', r: 46 });
  sp = def.spray || [6, 2];
  mk.push({ kind: 'spray', x: sp[0] * W.B, y: sp[1] * W.B, label: 'P', r: 46 });
  for (i = 0; i < save.biz.length; i++) {
    var b = save.biz[i];
    if (b.map !== S.mapId) continue;
    var bd = null, BD = null;
    for (var k = 0; k < BIZ.length; k++) if (BIZ[k].id === b.id) { BD = BIZ[k]; break; }
    if (!BD) continue;
    mk.push({ kind: 'biz', x: b.at[0] * W.B, y: b.at[1] * W.B, label: BD.code, r: 46, color: BD.color, pending: b.pending });
  }
  if (!S.mission) {
    var tracks = [STORY[save.story], SALT[save.salt]];
    for (i = 0; i < tracks.length; i++) {
      m = tracks[i];
      if (m && m.map === S.mapId) {
        p = ipos(m.at);
        mk.push({ kind: 'contact', x: p.x, y: p.y, label: m.giver.charAt(0), r: 52, color: m.salt ? '#ffb347' : '#4fd2ff', def: m });
      }
    }
  } else {
    for (i = 0; i < S.mission.markers.length; i++) {
      var sm = S.mission.markers[i];
      mk.push({ kind: 'mission', x: sm.x, y: sm.y, label: sm.label, r: sm.r || 56, color: sm.color || '#ffd23f', progress: sm.progress || 0 });
    }
  }
  if (!S.inside) {
    var vlist = venuesFor(def);
    for (i = 0; i < vlist.length; i++) mk.push({ kind: 'venue', x: vlist[i].at[0] * W.B, y: vlist[i].at[1] * W.B, label: vlist[i].code, r: 48, color: vlist[i].color, venue: vlist[i] });
  }
  if (!S.inside && typeof PORTALS !== 'undefined' && PORTALS[S.mapId]) {
    mk.push({ kind: 'portal', x: 4 * W.B, y: 4 * W.B, label: 'O', r: 56, color: '#ff5fd2', portal: PORTALS[S.mapId] });
  }
  S.markers = mk;
  void P;
}

function bizIndexForSave(id) {
  for (var i = 0; i < save.biz.length; i++) if (save.biz[i].id === id) return i;
  return -1;
}
/* every map has 81 road intersections; the first 4 fronts use the map's fixed slots, the rest get a stable seeded slot */
var bizSlotCache = {};
function bizSlotFor(def, k) {
  if (def.bizAt && k < def.bizAt.length) return def.bizAt[k];
  var key = def.id + '|' + (def.rows ? def.rows.join('') : '');
  var list = bizSlotCache[key], i, j, t, r;
  if (!list) {
    var used = {}, all = [], rng = mulberry32(strSeed(key));
    if (def.bizAt) for (i = 0; i < def.bizAt.length; i++) used[def.bizAt[i][0] + ',' + def.bizAt[i][1]] = 1;
    for (i = 0; i <= CFG.n; i++) for (j = 0; j <= CFG.n; j++) if (!used[i + ',' + j]) all.push([i, j]);
    for (i = all.length - 1; i > 0; i--) { r = Math.floor(rng() * (i + 1)); t = all[i]; all[i] = all[r]; all[r] = t; }
    list = bizSlotCache[key] = all;
  }
  return list[(k - (def.bizAt ? def.bizAt.length : 0)) % list.length];
}
/* ---------------- enterable buildings and robberies ---------------- */

/* every map has five enterable venues (corner store, bar, diner, pawn shop, bank) on stable free intersections */
var venueCache = {};
function venuesFor(def) {
  var key = def.id + '|' + (def.rows ? def.rows.join('') : '');
  if (venueCache[key]) return venueCache[key];
  var used = {}, all = [], i, j, t, r = 0, at, rng = mulberry32(strSeed('venue|' + key)), list = [];
  if (def.safe) used[def.safe[0] + ',' + def.safe[1]] = 1;
  if (def.spray) used[def.spray[0] + ',' + def.spray[1]] = 1;
  if (def.bizAt) for (i = 0; i < def.bizAt.length; i++) used[def.bizAt[i][0] + ',' + def.bizAt[i][1]] = 1;
  for (i = 0; i <= CFG.n; i++) for (j = 0; j <= CFG.n; j++) if (!used[i + ',' + j]) all.push([i, j]);
  for (i = all.length - 1; i > 0; i--) { r = Math.floor(rng() * (i + 1)); t = all[i]; all[i] = all[r]; all[r] = t; }
  for (i = 0; i < VENUES.length; i++) {
    at = all[i % all.length];
    list.push({ key: def.id + ':' + i, map: def.id, type: VENUES[i].id, def: VENUES[i], name: VENUES[i].names[Math.floor(rng() * VENUES[i].names.length)], code: VENUES[i].code, color: VENUES[i].color, at: at, seed: Math.floor(rng() * 99991) });
  }
  venueCache[key] = list;
  return list;
}
function venueIsHot(v) { return !!save.venueCD && (save.venueCD[v.key] || 0) > save.stats.time; }

function makeInterior(v) {
  var VD = v.def, w = VD.w, h = VD.h, i, rng = mulberry32(v.seed);
  var I = {
    venue: v, type: v.type, w: w, h: h, t: 18, seed: v.seed, tick: 0, hot: venueIsHot(v),
    exit: { x: w / 2, y: h - 44 }, props: [], loots: [], npcs: [],
    solids: [
      { x: -40, y: -40, w: w + 80, h: 58 },
      { x: -40, y: h - 18, w: w / 2, h: 80 },
      { x: w / 2 + 40, y: h - 18, w: w / 2, h: 80 },
      { x: -40, y: -40, w: 58, h: h + 80 },
      { x: w - 18, y: -40, w: 58, h: h + 80 }
    ]
  };
  function prop(kind, x, y, ww, hh, col, noSolid) {
    I.props.push({ kind: kind, x: x, y: y, w: ww, h: hh, c: col || null, seed: Math.floor(rng() * 7) });
    if (!noSolid) I.solids.push({ x: x, y: y, w: ww, h: hh });
  }
  function loot(x, y, kind, label, min, max, hold) {
    var amt = Math.round((min + rng() * (max - min)) * diffCfg().reward / 5) * 5;
    if (I.hot) amt = 0;
    I.loots.push({ x: x, y: y, kind: kind, label: label, amount: amt, taken: I.hot, hold: hold || 0, holdT: 0 });
  }
  var NPC_NAMES = ['Marta', 'Devon', 'Priya', 'Marcus', 'Lena', 'Tomas', 'Aisha', 'Rico', 'June', 'Felix', 'Nora', 'Sam', 'Ivy', 'Omar', 'Rosa', 'Ben'];
  function npc(x, y, role) {
    var n = { x: x, y: y, angle: Math.PI / 2, role: role, name: NPC_NAMES[Math.floor(rng() * NPC_NAMES.length)],
      shirt: randPick(SHIRTS), pants: randPick(PANTS), skin: randPick(SKINS),
      flee: 0, gone: false, walk: 0, moving: false, talked: false, tx: x, ty: y, wanderT: 1 + rng() * 3 };
    I.npcs.push(n); return n;
  }
  if (v.type === 'home') {
    // Furnished residential interior with a clear route to the exit.
    prop('booth', 54, 62, 132, 48, '#657b91');
    prop('table', w * 0.56, 92, 58, 58, '#9b704b');
    prop('shelf', w - 92, 62, 42, 104, '#76553c');
    prop('booth', 58, h - 112, 104, 34, '#8b674f');
    prop('plant', w - 48, h - 88, 30, 30, null, true);
    prop('counter', w * 0.48, h - 82, 94, 20, '#8b674f');
    npc(w * 0.66, h * 0.52, 'resident');
  } else if (v.type === 'store') {
    prop('counter', w * 0.2, 62, w * 0.6, 26, '#8a5a3a');
    loot(w * 0.36, 106, 'cash', 'Rob the register', 60, 140, 0);
    loot(w * 0.64, 106, 'safe', 'Crack the counter safe', 140, 280, 1.8);
    npc(w * 0.5, 46, 'clerk');
    for (i = 0; i < 3; i++) { prop('shelf', w * 0.12, 170 + i * 54, w * 0.3, 22, '#9aa3b2'); prop('shelf', w * 0.58, 170 + i * 54, w * 0.3, 22, '#9aa3b2'); }
    npc(w * 0.48, 232, 'customer'); npc(w * 0.72, 268, 'customer');
    prop('plant', w - 42, 42, 26, 26, null, true); prop('plant', 42, h - 100, 26, 26, null, true);
  } else if (v.type === 'bar') {
    prop('counter', w * 0.12, 68, w * 0.76, 28, '#7a4530');
    loot(w * 0.32, 112, 'cash', 'Rob the till', 70, 160, 0);
    loot(w * 0.66, 112, 'cash', 'Grab the tip jar', 25, 70, 0);
    npc(w * 0.5, 48, 'barman');
    prop('table', w * 0.2, h * 0.58, 46, 46, '#c98f5a'); prop('table', w * 0.72, h * 0.58, 46, 46, '#c98f5a');
    prop('table', w * 0.36, h * 0.72, 46, 46, '#c98f5a'); prop('table', w * 0.56, h * 0.72, 46, 46, '#c98f5a');
    npc(w * 0.24, h * 0.47, 'customer'); npc(w * 0.76, h * 0.47, 'customer'); npc(w * 0.58, h * 0.6, 'customer');
  } else if (v.type === 'diner') {
    prop('counter', w * 0.12, 66, w * 0.76, 26, '#c9483f');
    loot(w * 0.34, 108, 'cash', 'Rob the register', 50, 120, 0);
    loot(w * 0.66, 108, 'cash', 'Grab the tip jar', 20, 60, 0);
    npc(w * 0.5, 46, 'cook');
    prop('booth', w * 0.1, 170, 74, 30, '#c9483f'); prop('booth', w * 0.1, 226, 74, 30, '#c9483f');
    prop('booth', w * 0.76, 170, 74, 30, '#c9483f'); prop('booth', w * 0.76, 226, 74, 30, '#c9483f');
    npc(w * 0.2, 204, 'customer'); npc(w * 0.8, 262, 'customer');
  } else if (v.type === 'pawn') {
    prop('counter', w * 0.12, 66, w * 0.76, 26, '#5a4a3a');
    prop('case', w * 0.22, 120, 96, 46, '#33405a'); prop('case', w * 0.56, 120, 96, 46, '#33405a');
    loot(w * 0.22 + 48, 184, 'case', 'Smash the left display case', 120, 240, 1.4);
    loot(w * 0.56 + 48, 184, 'case', 'Smash the right display case', 120, 240, 1.4);
    npc(w * 0.5, 48, 'clerk');
    prop('shelf', w * 0.18, h - 92, w * 0.6, 22, '#9aa3b2');
    npc(w * 0.32, h - 118, 'customer');
  } else if (v.type === 'apartment' || v.type === 'office' || v.type === 'warehouse' ||
             v.type === 'clinic' || v.type === 'gym' || v.type === 'garage' ||
             v.type === 'park' || v.type === 'plaza' || v.type === 'parking') {
    /* Procedural walk-through interior per building kind (Solo:
       every building and area, people inside, things to do). */
    var staffRole = { apartment: 'resident', office: 'manager', warehouse: 'foreman', clinic: 'nurse',
      gym: 'trainer', garage: 'mechanic', park: 'gardener', plaza: 'vendor', parking: 'attendant' }[v.type];
    var lootLabel = { apartment: 'Take the rent cash', office: 'Take the petty cash', warehouse: 'Take the cargo cash',
      clinic: 'Take the till cash', gym: 'Take the till cash', garage: 'Take the till cash',
      park: 'Take the donation tin', plaza: 'Take the stall cash', parking: 'Take the booth cash' }[v.type];
    prop('counter', w * 0.2, 62, w * 0.6, 26, '#8a7a62');
    loot(w * 0.5, 108, 'cash', lootLabel, 40, 160, 0);
    npc(w * 0.5, 46, staffRole);
    var propKind = (v.type === 'park' || v.type === 'plaza') ? 'plant' :
      (v.type === 'warehouse' || v.type === 'garage' || v.type === 'parking') ? 'case' :
      (v.type === 'gym' || v.type === 'clinic') ? 'booth' : 'table';
    for (i = 0; i < 4; i++) {
      prop(propKind, w * (0.12 + (i % 2) * 0.58), 170 + Math.floor(i / 2) * 86, 74, 40, '#8a9aa6', propKind === 'plant');
    }
    prop('shelf', w * 0.3, h - 96, w * 0.4, 22, '#9aa3b2');
    npc(w * 0.26, h * 0.58, 'customer'); npc(w * 0.74, h * 0.58, 'customer');
    npc(w * 0.5, h * 0.76, v.type === 'apartment' || v.type === 'park' ? 'neighbor' : 'worker');
  } else {
    // bank: a vault, two teller drawers and a lobby
    prop('vault', w / 2 - 56, 36, 112, 92);
    loot(w / 2, 156, 'vault', 'Crack the vault', 1200, 2600, 4.0);
    prop('counter', w * 0.08, 190, w * 0.32, 24, '#6b7280');
    prop('counter', w * 0.6, 190, w * 0.32, 24, '#6b7280');
    loot(w * 0.24, 250, 'cash', 'Rob the teller drawer', 200, 420, 0.9);
    loot(w * 0.76, 250, 'cash', 'Rob the teller drawer', 200, 420, 0.9);
    npc(w * 0.2, 172, 'teller'); npc(w * 0.8, 172, 'teller');
    npc(w * 0.44, 300, 'customer'); npc(w * 0.62, 330, 'customer');
    prop('plant', w - 44, h - 110, 28, 28, null, true); prop('plant', 44, h - 110, 28, 28, null, true);
  }
  return I;
}

function enterVenue(v) {
  var P = S.player;
  if (P.veh) { toast('Step out of the car first.', 'bad'); return; }
  if (S.mission) { toast('Finish or abandon your mission first.', 'bad'); return; }
  S.inside = makeInterior(v);
  P.x = S.inside.exit.x; P.y = S.inside.exit.y - 18; P.angle = -Math.PI / 2;
  S.cam.x = P.x; S.cam.y = P.y;
  input.fire = false;
  sfx('click');
  toast(v.name + ' — walk around, talk to people (E / USE), or rob the place. Doorway leaves.', '');
}

function leaveVenue() {
  if (!S.inside) return;
  var v = S.inside.venue, W = S.world, B = W.B;
  S.inside = null;
  S.player.x = (typeof v.doorX === 'number') ? v.doorX : v.at[0] * B;
  S.player.y = (typeof v.doorY === 'number') ? v.doorY + 24 : v.at[1] * B + 26;
  resolveCircle(S.player, 10, W);
  S.cam.x = S.player.x; S.cam.y = S.player.y;
  rebuildMarkers();
}

function insideInteraction() {
  var I = S.inside, P = S.player, i, L, d, res = null, bd = 1e9;
  if (dist(P.x, P.y, I.exit.x, I.exit.y) < 46) return { act: 'leave', label: 'Leave ' + I.venue.name };
  for (i = 0; i < I.loots.length; i++) {
    L = I.loots[i];
    if (L.taken) continue;
    d = dist(P.x, P.y, L.x, L.y);
    if (d < 64 && d < bd) { bd = d; res = { act: 'loot', label: L.label, loot: L }; }
  }
  for (i = 0; i < I.npcs.length; i++) {
    var n = I.npcs[i];
    if (n.gone || n.flee > 0) continue;
    d = dist(P.x, P.y, n.x, n.y);
    if (d < 58 && d < bd) { bd = d; res = { act: 'npc', label: npcPromptLabel(n), npc: n }; }
  }
  return res;
}

function takeLoot(L) {
  var I = S.inside, i;
  if (!I || L.taken) return;
  L.taken = true; L.holdT = 0;
  var gain = L.amount;
  save.money += gain; save.stats.earned += gain; save.stats.robbed = (save.stats.robbed || 0) + 1;
  toast('$' + gain + ' taken. ' + (L.kind === 'vault' ? 'The alarm is screaming!' : 'Someone will call the cops.'), 'gold');
  addWanted(L.kind === 'vault' ? 2 : 1);
  for (i = 0; i < I.npcs.length; i++) { I.npcs[i].flee = 6 + Math.random() * 2; }
  if (!I.hot) { I.hot = true; save.venueCD = save.venueCD || {}; save.venueCD[I.venue.key] = save.stats.time + 240; }
  sfx('cash'); saveGame();
}

function npcPromptLabel(n) {
  var type = S.inside ? S.inside.type : '';
  var staff = ['clerk', 'barman', 'cook', 'teller', 'manager', 'foreman', 'nurse', 'trainer', 'mechanic', 'vendor', 'attendant', 'gardener'].indexOf(n.role) >= 0;
  if (!staff) return 'Talk to ' + n.name;
  var verb = { store: 'Shop with', diner: 'Order food from', bar: 'Order a drink from', pawn: 'Trade with',
    bank: 'Talk to', clinic: 'Get patched up by', gym: 'Train with', garage: 'Ask about repairs: ',
    office: 'Ask for work: ', warehouse: 'Ask for work: ', plaza: 'Shop with', parking: 'Talk to', park: 'Talk to' }[type] || 'Talk to';
  return verb + ' ' + n.name + ' (' + n.role + ')';
}

var NPC_LINES = [
  'San Aurelio is home. Every street has a story.',
  'Careful out there - the gangs watch their corners.',
  'Work hard, save up, buy a place of your own. That is the dream.',
  'You look new. The diner on the corner treats people right.',
  'Drive safe. The cops here do not play around.',
  'One day this whole city will know my name.'
];

/* Talk / shop / job / heal / train with a person inside.
   One paid job or workout per person per visit, so it cannot
   be farmed by tapping; food and healing cost money. */
function interactNpc(n) {
  var P = S.player, type = S.inside.type;
  if (!n || n.gone) return;
  n.angle = Math.atan2(P.y - n.y, P.x - n.x);
  save.stats.talked = (save.stats.talked || 0) + 1;
  var staff = ['clerk', 'barman', 'cook', 'teller', 'manager', 'foreman', 'nurse', 'trainer', 'mechanic', 'vendor', 'attendant', 'gardener'].indexOf(n.role) >= 0;
  if (staff && (type === 'store' || type === 'diner' || type === 'bar' || type === 'plaza')) {
    if (save.money < 15) { toast(n.name + ': "Food is $15, friend."', 'bad'); return; }
    save.money -= 15; P.hp = Math.min(P.maxhp, P.hp + 30);
    toast(n.name + ' serves you. -$15, health up.', 'good'); sfx('cash'); saveGame(); return;
  }
  if (staff && type === 'clinic') {
    if (save.money < 50) { toast(n.name + ': "Patch-up is $50."', 'bad'); return; }
    save.money -= 50; P.hp = P.maxhp;
    toast(n.name + ' patches you up. -$50, full health.', 'good'); sfx('cash'); saveGame(); return;
  }
  if (staff && type === 'gym') {
    if (n.talked) { toast(n.name + ': "Rest up. Come back tomorrow."', ''); return; }
    if (save.money < 20) { toast(n.name + ': "Training is $20."', 'bad'); return; }
    n.talked = true; save.money -= 20; P.armor = Math.min(100, (P.armor || 0) + 15);
    toast(n.name + ' trains you hard. -$20, armor up.', 'good'); sfx('cash'); saveGame(); return;
  }
  if (staff && (type === 'office' || type === 'warehouse' || type === 'garage' || type === 'parking' || type === 'park')) {
    if (n.talked) { toast(n.name + ': "No more work today. Try another place."', ''); return; }
    n.talked = true;
    var pay = 60 + Math.floor(Math.random() * 70);
    save.money += pay; save.stats.earned += pay; save.stats.jobs = (save.stats.jobs || 0) + 1;
    toast(n.name + ' gives you a quick job. +$' + pay + '.', 'gold'); sfx('cash'); saveGame(); return;
  }
  if (staff && type === 'pawn') {
    if (n.talked) { toast(n.name + ': "Nothing more to trade today."', ''); return; }
    n.talked = true;
    var wid2 = P.weapon, wd2 = weaponStats(wid2);
    if (!wd2.melee && (save.weapons.ammo[wid2] || 0) < wd2.ammoMax && save.money >= 60) {
      save.money -= 60; save.weapons.ammo[wid2] = wd2.ammoMax;
      toast(n.name + ' refills your ' + wd2.name + ' for $60 pawn price.', 'gold');
    } else {
      var trade = 35 + Math.floor(Math.random() * 45);
      save.money += trade; save.stats.earned += trade;
      toast(n.name + ' buys your spare bits. +$' + trade + '. (Pawn refills ammo for $60.)', 'gold');
    }
    sfx('cash'); saveGame(); return;
  }
  toast(n.name + ': "' + NPC_LINES[Math.floor(Math.random() * NPC_LINES.length)] + '"', '');
  sfx('click');
}

function robPed(p) {
  var P = S.player;
  if (!p || p.dead || p.robbed) return;
  var gain = p.cash || 20;
  p.robbed = true; p.fleeT = 6; p.fx = P.x; p.fy = P.y; p.tx = p.x; p.ty = p.y;
  save.money += gain; save.stats.earned += gain; save.stats.robbed = (save.stats.robbed || 0) + 1;
  addWanted(1); alertPeds(P.x, P.y, 300);
  toast('You robbed $' + gain + ' from a passer-by. People saw you.', 'bad');
  sfx('cash'); saveGame();
}

function updateInside(dt) {
  var P = S.player, I = S.inside, i, L, n, dx, dy, d, mx, my, mag, spd, k, z, hw, hh;
  mx = (input.right ? 1 : 0) - (input.left ? 1 : 0) + joy.x;
  my = (input.down ? 1 : 0) - (input.up ? 1 : 0) + joy.y;
  mag = Math.sqrt(mx * mx + my * my);
  if (mag > 1) { mx /= mag; my /= mag; mag = 1; }
  P.moving = mag > 0.12;
  var being = beingDef(normalizeCharacter(save.character).species);
  if ((being.id === 'vampire' || being.id === 'hybrid') && S.dark < 0.25 && (P.invisT || 0) <= 0 && !S.inside) { P.hp = Math.max(5, P.hp - dt * (being.id === 'vampire' ? 0.7 : 0.35)); }
  if ((being.id === 'werewolf' || being.id === 'hybrid') && S.dark > 0.6) P.speedT = Math.max(P.speedT || 0, 0.2);
  P.speedT = Math.max(0, (P.speedT || 0) - dt); P.invisT = Math.max(0, (P.invisT || 0) - dt); P.slowT = Math.max(0, (P.slowT || 0) - dt);
  if (mag > 0.12) {
    spd = 150;
    P.x += mx * spd * dt; P.y += my * spd * dt; P.angle = Math.atan2(my, mx);
    P.walk = (P.walk || 0) + dt * 11;
  }
  for (i = 0; i < I.solids.length; i++) pushOutRect(P, 10, I.solids[i]);
  // safes, cases and the vault open while you stay close
  for (i = 0; i < I.loots.length; i++) {
    L = I.loots[i];
    if (L.taken || L.hold <= 0) continue;
    d = dist(P.x, P.y, L.x, L.y);
    if (d < 66) {
      if (L.holdT === 0) { toast(L.label + '... stay close.', ''); addWanted(1); sfx('click'); }
      L.holdT += dt;
      if (L.holdT >= L.hold) takeLoot(L);
    } else L.holdT = 0;
  }
  // people inside wander, chat and live their day
  for (i = 0; i < I.npcs.length; i++) {
    n = I.npcs[i];
    if (n.gone || n.flee > 0) continue;
    n.wanderT -= dt;
    if (n.wanderT <= 0) {
      n.wanderT = 2.5 + Math.random() * 3.5;
      n.tx = 60 + Math.random() * (I.w - 120);
      n.ty = 70 + Math.random() * (I.h - 150);
    }
    dx = n.tx - n.x; dy = n.ty - n.y; d = Math.sqrt(dx * dx + dy * dy);
    n.moving = d > 8;
    if (n.moving) {
      n.x += dx / d * 42 * dt; n.y += dy / d * 42 * dt;
      n.angle = Math.atan2(dy, dx); n.walk = (n.walk || 0) + dt * 8;
      for (var si = 0; si < I.solids.length; si++) pushOutRect(n, 9, I.solids[si]);
    }
  }
  // staff and customers run for the door
  for (i = 0; i < I.npcs.length; i++) {
    n = I.npcs[i];
    if (n.gone || n.flee <= 0) continue;
    n.flee -= dt;
    dx = I.exit.x - n.x; dy = I.exit.y - n.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
    n.x += dx / d * 115 * dt; n.y += dy / d * 115 * dt; n.angle = Math.atan2(dy, dx);
    n.walk = (n.walk || 0) + dt * 13;
    if (d < 24 || n.flee <= 0) n.gone = true;
  }
  I.tick = (I.tick || 0) + dt;
  // camera follows inside the room and stops at the walls
  k = 1 - Math.pow(0.0008, dt);
  S.cam.x = lerp(S.cam.x, P.x, k); S.cam.y = lerp(S.cam.y, P.y, k);
  z = interiorZoom(I, viewW, viewH);
  hw = viewW / (2 * z); hh = viewH / (2 * z);
  if (I.w <= hw * 2) S.cam.x = I.w / 2; else S.cam.x = clamp(S.cam.x, hw, I.w - hw);
  if (I.h <= hh * 2) S.cam.y = I.h / 2; else S.cam.y = clamp(S.cam.y, hh, I.h - hh);
}

/* apply the reward part of an ending (shared by both story sagas) */
function applyEnding(e) {
  var i, k, BD;
  if (e.cash) { save.money += e.cash; save.stats.earned += e.cash; }
  if (e.bizReady) {
    for (i = 0; i < save.biz.length; i++) {
      BD = null;
      for (k = 0; k < BIZ.length; k++) if (BIZ[k].id === save.biz[i].id) { BD = BIZ[k]; break; }
      if (BD) save.biz[i].pending = Math.min(BD.cap, save.biz[i].pending + e.bizReady);
    }
  }
  if (e.clean && S) { S.wanted = 0; S.heat = 0; clearCops(); }
  if (e.armor && S) S.player.armor = Math.max(S.player.armor || 0, e.armor);
  if (e.heal && S) S.player.hp = S.player.maxhp;
  if (e.allGuns) {
    for (i = 0; i < WEAPONS.length; i++) {
      var w = WEAPONS[i];
      if (save.weapons.owned.indexOf(w.id) < 0) save.weapons.owned.push(w.id);
      if (!w.melee) save.weapons.ammo[w.id] = weaponAmmoMax(w.id);
    }
  }
  if (e.income) save.incomeMul = Math.max(save.incomeMul || 1, 1 + e.income);
  if (e.ghost) save.ghost = 1;
}
function chooseEnding(kind) {
  if (save.salt < SALT.length || save.saltEnding) return false;
  var e = null, i;
  for (i = 0; i < SALT_ENDINGS.length; i++) if (SALT_ENDINGS[i].id === kind) e = SALT_ENDINGS[i];
  if (!e) return false;
  applyEnding(e);
  save.saltEnding = kind; sfx('win'); saveGame();
  toast('Ending: ' + e.name + '. ' + e.brief, 'gold');
  return true;
}
function chooseSagaEnding(kind) {
  if (save.story < STORY.length || save.sagaEnding) return false;
  var e = null, i;
  for (i = 0; i < SAGA_ENDINGS.length; i++) if (SAGA_ENDINGS[i].id === kind) e = SAGA_ENDINGS[i];
  if (!e) return false;
  applyEnding(e);
  save.sagaEnding = kind; sfx('win'); saveGame();
  toast('Saga ending: ' + e.name + '. ' + e.brief, 'gold');
  return true;
}
function buyBiz(k) {
  var BD = BIZ[k], W = S.world, def = W.def;
  if (bizIndexForSave(BD.id) >= 0) { toast('You already own a ' + BD.name + '.', 'bad'); return false; }
  if (save.money < BD.price) { toast('Not enough money for the ' + BD.name + '.', 'bad'); return false; }
  save.money -= BD.price;
  var at = bizSlotFor(def, k);
  save.biz.push({ id: BD.id, map: S.mapId, at: [at[0], at[1]], pending: 0 });
  toast('Bought the ' + BD.name + ' in ' + S.world.name + '. Income starts now.', 'good');
  sfx('cash');
  saveGame();
  return true;
}
function collectBiz(entry) {
  var idx = save.biz.indexOf(entry), amount = Math.floor(entry.pending);
  if (idx < 0 || amount < 1) return 0;
  entry.pending -= amount;
  save.money += amount; save.stats.earned += amount;
  toast('Collected $' + amount + ' from your business.', 'good');
  sfx('cash');
  return amount;
}
function collectAllBiz() {
  var total = 0;
  for (var i = 0; i < save.biz.length; i++) {
    var a = Math.floor(save.biz[i].pending);
    if (a >= 1) { save.biz[i].pending -= a; save.money += a; save.stats.earned += a; total += a; }
  }
  if (total > 0) { toast('Collected $' + total + ' from all businesses.', 'good'); sfx('cash'); saveGame(); }
  return total;
}
function updateBiz(dt) {
  for (var i = 0; i < save.biz.length; i++) {
    var b = save.biz[i], BD = null;
    for (var k = 0; k < BIZ.length; k++) if (BIZ[k].id === b.id) { BD = BIZ[k]; break; }
    if (BD) b.pending = Math.min(BD.cap, b.pending + BD.rate * (save.incomeMul || 1) * dt);
  }
}

/* ---------------- interactions ---------------- */

function findInteraction() {
  var P = S.player, i, m, d, v, vd = 92, vb = null, bestM = null, bestPri = 99, pp, ped = null, pd = 46;
  if (S.inside) return insideInteraction();
  if (P.veh) return { act: 'exit', label: 'Exit vehicle' };
  // if two markers overlap (a business can sit on the safehouse corner), the more specific one wins
  for (i = 0; i < S.markers.length; i++) {
    m = S.markers[i]; d = dist(P.x, P.y, m.x, m.y);
    if (d > 84) continue;
    var pri = m.kind === 'portal' ? 0 : m.kind === 'contact' ? 0 : (m.kind === 'venue' ? 1 : (m.kind === 'biz' ? 2 : (m.kind === 'spray' && S.wanted > 0 ? 3 : (m.kind === 'safe' ? 4 : 9))));
    if (pri < bestPri) { bestPri = pri; bestM = m; }
  }
  if (bestM) {
    m = bestM;
    if (m.kind === 'portal') return { act: 'portal', label: m.portal.label, portal: m.portal };
    if (m.kind === 'contact') return { act: 'mission', label: 'Start mission: ' + m.def.name, def: m.def };
    if (m.kind === 'venue') return { act: 'venue', label: 'Enter: ' + m.venue.name, venue: m.venue };
    if (m.kind === 'safe') return { act: 'safe', label: 'Rest and save' };
    if (m.kind === 'spray' && S.wanted > 0) return { act: 'spray', label: 'Respray — $200' };
    if (m.kind === 'biz') {
      var entry = null;
      for (var k = 0; k < save.biz.length; k++) {
        var b = save.biz[k];
        if (b.map === S.mapId && b.at[0] === Math.round(m.x / S.world.B) && b.at[1] === Math.round(m.y / S.world.B)) { entry = b; break; }
      }
      if (entry) {
        var pend = Math.floor(entry.pending);
        return { act: 'biz', label: (pend >= 1 ? 'Collect $' + pend : 'Collect business income'), entry: entry };
      }
    }
  }
  // Procedurally generated homes are usable destinations, not decorative shells.
  // Named businesses and mission markers retain priority above residential doors.
  var building = null, buildingDist = 86;
  for (i = 0; i < S.world.blds.length; i++) {
    var candidate = S.world.blds[i];
    if (!candidate.enterable) continue;
    d = dist(P.x, P.y, candidate.doorX, candidate.doorY);
    if (d < buildingDist) { buildingDist = d; building = candidate; }
  }
  if (building) {
    var bx = building.doorX, by = building.doorY;
    var btype = building.interiorType || 'home';
    var bdef = (typeof BUILDING_TYPES !== 'undefined' && BUILDING_TYPES[btype]) || { w: 460, h: 340, label: 'building' };
    return { act: 'venue', label: 'Enter: ' + building.interiorName + ' (' + bdef.label + ')', venue: {
      key: building.id || (S.mapId + ':bld:' + building.seed), map: S.mapId, type: btype,
      def: bdef, name: building.interiorName,
      at: [Math.round(bx / S.world.B), Math.round(by / S.world.B)],
      doorX: bx, doorY: by, seed: building.seed
    } };
  }
  // people on the street can be robbed
  for (i = 0; i < S.peds.length; i++) {
    pp = S.peds[i];
    if (pp.dead || pp.robbed) continue;
    d = dist(P.x, P.y, pp.x, pp.y);
    if (d < pd) { pd = d; ped = pp; }
  }
  if (ped) return { act: 'rob', label: 'Rob passer-by', ped: ped };
  for (i = 0; i < S.vehicles.length; i++) {
    v = S.vehicles[i];
    if (v.dead) continue;
    d = dist(P.x, P.y, v.x, v.y);
    if (d < v.r + 46 && d < vd) { vd = d; vb = v; }
  }
  if (vb) return { act: 'enter', label: 'Enter ' + vb.def.name, v: vb };
  /* Areas too: parks, plazas and parking lots are places you
     can step into, walk through and meet people in. */
  var cell = null;
  for (i = 0; i < S.world.cells.length; i++) {
    var cc = S.world.cells[i];
    if ((cc.type === 'p' || cc.type === 'x' || cc.type === 'k') &&
        P.x >= cc.x && P.x <= cc.x + cc.w && P.y >= cc.y && P.y <= cc.y + cc.h) { cell = cc; break; }
  }
  if (cell) {
    var atype = cell.type === 'p' ? 'park' : (cell.type === 'x' ? 'plaza' : 'parking');
    var adef = (typeof BUILDING_TYPES !== 'undefined' && BUILDING_TYPES[atype]) || { w: 560, h: 400, label: 'area' };
    var aname = (typeof buildingNameFor === 'function') ? buildingNameFor(cell.i * 31 + cell.j * 7, atype) : adef.label;
    return { act: 'venue', label: 'Explore: ' + aname + ' (' + adef.label + ')', venue: {
      key: S.mapId + ':area:' + cell.i + ',' + cell.j, map: S.mapId, type: atype,
      def: adef, name: aname,
      at: [cell.i, cell.j], doorX: cell.x + cell.w / 2, doorY: cell.y + cell.h - 30,
      seed: cell.i * 1000 + cell.j * 37 + 11
    } };
  }
  return null;
}

function doInteract() {
  var it = findInteraction(), P = S.player;
  if (!it) return;
  if (it.act === 'leave') { leaveVenue(); return; }
  if (it.act === 'loot') {
    if (it.loot.hold > 0) { if (it.loot.holdT <= 0) toast('Stay close until it opens.', ''); return; }
    takeLoot(it.loot); return;
  }
  if (it.act === 'npc') { interactNpc(it.npc); return; }
  if (it.act === 'venue') { enterVenue(it.venue); return; }
  if (it.act === 'rob') { robPed(it.ped); return; }
  if (it.act === 'exit') { exitVehicle(); return; }
  if (it.act === 'enter') { if (Math.abs(it.v.spd) > 160) { toast('Slow down before you get in.', 'bad'); return; } enterVehicle(it.v); return; }
  if (it.act === 'mission') { startStoryMission(it.def); return; }
  if (it.act === 'safe') { P.hp = P.maxhp; saveGame(); toast('Rested and saved.', 'good'); sfx('cash'); return; }
  if (it.act === 'spray') {
    if (save.money >= 200) {
      save.money -= 200; S.wanted = 0; S.heat = 0; clearCops();
      toast('Respray done. You are clean.', 'good'); sfx('cash'); saveGame();
    } else toast('A respray costs $200.', 'bad');
    return;
  }
  if (it.act === 'biz') { collectBiz(it.entry); return; }
  if (it.act === 'portal') { usePortal(it.portal); return; }
}

/* ---------------- spawning upkeep ---------------- */

function spawnWorldExtras() {
  var W = S.world, def = W.def, i, sp = def.safe || [1, 1];
  spawnParkedCars();
  for (i = 0; i < 9; i++) spawnTrafficCar(700, 1400);
  for (i = 0; i < 8; i++) { var p = spawnPed(520, 900); if (p) S.peds.push(p); }
  for (i = 0; i < 3; i++) spawnFreeCar(420, 780);
  S.pickups.push({ x: sp[0] * W.B + 44, y: sp[1] * W.B + 44, type: 'health', value: 0, life: 1e9 });
}

function updateSpawning(dt) {
  var W = S.world, B = W.B, P = S.player, def = W.def, i, n, v, dp;
  // traffic
  S.trafficT -= dt;
  if (S.trafficT <= 0) {
    n = 0; for (i = 0; i < S.vehicles.length; i++) if (S.vehicles[i].ai && S.vehicles[i].ai.traffic !== undefined && !S.vehicles[i].dead) n++;
    if (n < 12) spawnTrafficCar(760, 1400);
    S.trafficT = 0.35;
  }
  // peds
  S.pedT -= dt;
  if (S.pedT <= 0) {
    n = 0; for (i = 0; i < S.peds.length; i++) if (!S.peds[i].dead) n++;
    if (n < 13) { var p = spawnPed(640, 1050); if (p) S.peds.push(p); }
    S.pedT = 0.4;
  }
  // free cars near player
  S.carT -= dt;
  if (S.carT <= 0) {
    n = 0;
    for (i = 0; i < S.vehicles.length; i++) {
      v = S.vehicles[i];
      if (v.dead || v.cop || v.mission) continue;
      if (v.ai && v.ai.traffic !== undefined) continue;
      if (!v.parked && v.ai) continue;
      if (dist(v.x, v.y, P.x, P.y) < 1200) n++;
    }
    if (n < 7) spawnFreeCar(430, 800);
    S.carT = 1.4;
  }
  // police
  if (S.wanted >= 1) {
    S.copSpawnT -= dt;
    if (S.copSpawnT <= 0) {
      n = 0; for (i = 0; i < S.vehicles.length; i++) if (S.vehicles[i].ai && S.vehicles[i].ai.cop && !S.vehicles[i].dead) n++;
      if (n < Math.min(7, Math.ceil(S.wanted))) spawnCopCar();
      S.copSpawnT = Math.max(0.7, 2.4 - S.wanted * 0.26);
    }
    if (S.wanted >= 3) {
      S.footCopT -= dt;
      if (S.footCopT <= 0) {
        n = 0; for (i = 0; i < S.enemies.length; i++) if (S.enemies[i].kind === 'cop' && !S.enemies[i].dead) n++;
        if (n < Math.min(8, S.wanted)) spawnCopFoot();
        S.footCopT = 3.4;
      }
    }
  }
  // health pickup at the safehouse
  S.healthT -= dt;
  if (S.healthT <= 0) {
    var sp = def.safe || [1, 1], hx = sp[0] * B + 44, hy = sp[1] * B + 44, has = false;
    for (i = 0; i < S.pickups.length; i++) if (S.pickups[i].type === 'health' && dist2(S.pickups[i].x, S.pickups[i].y, hx, hy) < 400) { has = true; break; }
    if (!has) S.pickups.push({ x: hx, y: hy, type: 'health', value: 0, life: 1e9 });
    S.healthT = 20;
  }
  void dp;
}

/* ---------------- map load / profile ---------------- */

/* pick a starting graphics detail for this device: LOW on old or weak tablets, like the Galaxy Tab 3 */
function guessQuality() {
  try {
    var ua = navigator.userAgent || '';
    var mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0, dpr = window.devicePixelRatio || 1;
    if (/Android [0-5]\./.test(ua)) return 0.55;
    if (mem && mem <= 2) return 0.55;
    if (!mem && cores && cores <= 4 && dpr <= 1.5) return 0.55;
    if (mem >= 6 || cores >= 8) return 1;
    return 0.8;
  } catch (e) { return 0.8; }
}

function newProfile() {
  return {
    ver: 1, started: true, money: 500, story: 0, salt: 0, saltEnding: null, sagaEnding: null, ghost: 0, incomeMul: 1, map: 'solara',
    outfit: { shirt: '#2e7fd6', pants: '#2b2f3a', skin: '#c98f6a' },
    character: defaultCharacter(),
    pets: { owned: [], active: null },
    abilities: { unlocked: [], active: null }, bond: { creature: null, level: 0 },
    familyChoice: null, rebirthBonus: { armor: 0, money: 0, luck: 0 }, era: 'present', rebirths: 0,
    weapons: { owned: ['fists', 'pistol'], ammo: { pistol: 48 }, weapon: 'pistol', custom: {} },
    garage: { solara: ['sedan', 'sports'] },
    biz: [],
    venueCD: {},
    stats: { kills: 0, copKills: 0, missions: 0, jobs: 0, dist: 0, earned: 0, deaths: 0, time: 0 },
    customMaps: [],
    settings: { sound: true, quality: guessQuality(), touch: 'auto', difficulty: 'normal' }
  };
}

function nightAmount(h) {
  if (h >= 20 || h < 5) return 1;
  if (h >= 18) return (h - 18) / 2;
  if (h < 6.5) return 1 - (h - 5) / 1.5;
  return 0;
}

function formatClock(h) {
  var hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
}

function loadMap(mapId) {
  var def = getMapDef(mapId) || MAPS[0];
  var W = worldFor(def), B = W.B, sp = def.safe || [1, 1];
  S = {
    world: W, mapId: def.id, time: 0, dark: 0, dayStart: 7.5, clock: '07:30',
    player: {
      x: sp[0] * B + 72, y: sp[1] * B + 22, angle: 0, hp: 100, maxhp: 100, armor: 0,
      veh: null, weapon: save.weapons.weapon, fireCd: 0, walk: 0, aimT: 0, moving: false,
      outfit: { shirt: save.outfit.shirt, pants: save.outfit.pants, skin: save.outfit.skin }, look: normalizeCharacter(save.character)
    },
    vehicles: [], peds: [], enemies: [], bullets: [], pickups: [], particles: [], markers: [], fires: [], smokes: [], mines: [], charges: [], streak: 0, pet: null,
    cam: { x: sp[0] * B, y: sp[1] * B, shake: 0 },
    wanted: 0, heat: 0, mission: null, aimTarget: null,
    copSpawnT: 2, trafficT: 0, pedT: 0, carT: 0, healthT: 5, footCopT: 3, sirenT: 1,
    saveT: 0, invuln: 2, pendingDeath: null, inside: null
  };
  resolveCircle(S.player, 10, W);
  S.cam.x = S.player.x; S.cam.y = S.player.y;
  S.weather = 'clear'; S.weatherT = 90;
  rollWeather(def);
  spawnWorldExtras();
  rebuildMarkers();
  if (typeof spawnPetEntity === 'function') spawnPetEntity();
  save.era = eraForMap(mapId);
  if (S.world.themeId === 'neon') S.time = 120; // start Neon Bay in the evening
}

function updateDayNight() {
  var W = S.world;
  var h = (S.dayStart + S.time * 24 / 480) % 24;
  S.dark = Math.max(W.theme.darkMin || 0, nightAmount(h));
  S.clock = formatClock(h);
}

/* ---------------- main update ---------------- */

function updateGame(dt) {
  var P = S.player, i, v;
  S.time += dt; save.stats.time += dt;
  updateDayNight();
  S.weatherT -= dt;
  if (S.weatherT <= 0) {
    var prevW = S.weather;
    rollWeather(S.world.def);
    if (S.weather !== prevW) toast('Weather: ' + WEATHER_LABEL[S.weather], ''); else S.weatherT = 30;
  }
  if (S.invuln > 0) S.invuln -= dt;
  if (P.aimT > 0) P.aimT -= dt;

  // inside a building: walk, rob, leave (the street keeps running without you)
  if (S.inside) {
    updateInside(dt);
    updatePet(dt);
    updateWanted(dt);
    S.saveT += dt;
    if (S.saveT > 10) { S.saveT = 0; saveGame(); }
    return;
  }

  // player weapon sync with save
  if (P.weapon !== save.weapons.weapon) P.weapon = save.weapons.weapon;

  updateAim();
  if (input.fire) P.aimT = 0.7;
  tryFire(dt);
  if (!P.veh) updatePlayerOnFoot(dt);
  if (P.veh) P.veh.brake = input.brake;
  updateVehicles(dt);
  updatePet(dt);
  updatePeds(dt);
  for (i = 0; i < S.enemies.length; i++) updateEnemy(S.enemies[i], dt);
  for (i = S.enemies.length - 1; i >= 0; i--) {
    var e = S.enemies[i];
    if (e.dead && e.deadT > 0.7) S.enemies.splice(i, 1);
    else if (!e.dead && e.kind === 'cop' && S.wanted === 0 && dist(e.x, e.y, P.x, P.y) > 400) S.enemies.splice(i, 1);
  }
  updateBullets(dt);
  updatePickups(dt);
  updateParticles(dt);
  updateWanted(dt);
  updateSpawning(dt);
  updateMission(dt);
  updateBiz(dt);
  rebuildMarkers();

  // camera
  var tx = P.x, ty = P.y;
  if (P.veh) { tx += clamp(P.veh.vx * 0.22, -130, 130); ty += clamp(P.veh.vy * 0.22, -130, 130); }
  var k = 1 - Math.pow(0.0008, dt);
  S.cam.x = lerp(S.cam.x, tx, k); S.cam.y = lerp(S.cam.y, ty, k);
  S.cam.shake *= Math.pow(0.02, dt);
  if (S.cam.shake < 0.3) S.cam.shake = 0;

  if (S.pendingDeath) { var why = S.pendingDeath; S.pendingDeath = null; doPlayerDeath(why); }

  // autosave
  S.saveT += dt;
  if (S.saveT > 10) { S.saveT = 0; saveGame(); }
  void v;
}

function travelTo(mapId) {
  if (S && S.mission) { toast('Finish or abandon your mission before you travel.', 'bad'); return false; }
  var def = getMapDef(mapId);
  if (!def) return false;
  save.map = mapId;
  loadMap(mapId);
  saveGame();
  return true;
}

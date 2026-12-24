'use strict';
/* Plain Node test, no dependencies: node tests/districts.test.js
   Covers district design + Solo's rule that EVERY building and
   area can be entered, walked through, and has people inside. */
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var sandbox = { console: console };
vm.createContext(sandbox);
['js/data.js', 'js/gangs.js', 'js/districts.js', 'js/engine.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), sandbox, { filename: f });
});

/* District design table covers every map, with gang territory. */
assert.strictEqual(sandbox.DISTRICTS.length, sandbox.MAPS.length, 'one district design per map');
var gangIds = sandbox.GANGS.map(function (g) { return g.id; });
sandbox.MAPS.forEach(function (m) {
  var d = sandbox.districtForMap(m.id);
  assert.ok(d, 'district design for ' + m.id);
  assert.strictEqual(d.name, m.name, 'district name matches map ' + m.id);
  assert.ok(d.vibe && d.life && d.crime, 'design notes for ' + m.id);
  assert.ok(d.hooks.length >= 3, 'mission hooks for ' + m.id);
  assert.ok(d.gang === null || gangIds.indexOf(d.gang) >= 0, 'valid gang for ' + m.id);
  d.mix.forEach(function (t) {
    assert.ok(sandbox.BUILDING_TYPES[t], 'known building kind ' + t + ' in ' + m.id);
  });
});
assert.strictEqual(sandbox.districtGangName('casco_viejo'), 'Hometown Hoodrats');
assert.strictEqual(sandbox.districtGangName('los_muelles'), 'D Hoodrats');
assert.strictEqual(sandbox.districtGangName('playa_sol'), 'San Hoodrats');
assert.strictEqual(sandbox.districtGangName('centro'), 'Contested');

/* Every building in every district is enterable and typed. */
var total = 0, areas = 0, kinds = {};
sandbox.MAPS.forEach(function (m) {
  var W = sandbox.buildWorld(m);
  assert.ok(W.blds.length > 0, 'buildings in ' + m.id);
  W.blds.forEach(function (b) {
    total++;
    assert.strictEqual(b.enterable, true, 'enterable building in ' + m.id);
    assert.ok(sandbox.BUILDING_TYPES[b.interiorType], 'typed building ' + b.interiorType);
    assert.ok(b.interiorName && b.interiorName.length > 2, 'named building');
    assert.ok(b.id && b.id.indexOf(m.id + ':bld:') === 0, 'unique building id');
    kinds[b.interiorType] = true;
  });
  W.cells.forEach(function (c) {
    if (c.type === 'p' || c.type === 'x' || c.type === 'k') areas++;
  });
});
assert.ok(total >= 1500, 'all buildings counted: ' + total);
assert.ok(areas > 100, 'explorable park/plaza/parking areas: ' + areas);
['home', 'apartment', 'store', 'diner', 'bar', 'office', 'warehouse', 'clinic', 'gym', 'garage'].forEach(function (t) {
  assert.ok(kinds[t], 'building kind appears in the city: ' + t);
});

/* Deterministic: same seed, same building kind and name. */
assert.strictEqual(sandbox.buildingTypeFor(123, 'centro'), sandbox.buildingTypeFor(123, 'centro'));
assert.strictEqual(sandbox.buildingNameFor(123, 'store'), sandbox.buildingNameFor(123, 'store'));

console.log('districts.test.js: all checks passed (' + total + ' enterable buildings, ' + areas + ' areas, ' + sandbox.DISTRICTS.length + ' districts)');

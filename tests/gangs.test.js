'use strict';
/* Plain Node test, no dependencies: node tests/gangs.test.js */
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var code = fs.readFileSync(path.join(__dirname, '..', 'js', 'gangs.js'), 'utf8');
var sandbox = {};
vm.runInNewContext(code, sandbox);

assert.strictEqual(sandbox.ARMYVERSE_CITY, 'San Aurelio');
assert.strictEqual(sandbox.GANGS.length, 3);

var expected = [
  ['hometown_hoodrats', 'Hometown Hoodrats', ['red', 'black']],
  ['d_hoodrats', 'D Hoodrats', ['red', 'blue']],
  ['san_hoodrats', 'San Hoodrats', ['orange', 'gold']]
];
var seen = {};
expected.forEach(function (row, i) {
  var gang = sandbox.GANGS[i];
  assert.strictEqual(gang.id, row[0]);
  assert.strictEqual(gang.name, row[1]);
  assert.strictEqual(gang.city, 'San Aurelio');
  assert.strictEqual(gang.colorNames.join(','), row[2].join(','));
  assert.strictEqual(gang.colors.length, 2);
  gang.colors.forEach(function (c) {
    assert.ok(/^#[0-9a-f]{6}$/i.test(c), 'hex color: ' + c);
  });
  assert.ok(!seen[gang.id], 'unique id: ' + gang.id);
  seen[gang.id] = true;
  assert.strictEqual(sandbox.gangById(gang.id), gang);
});
assert.strictEqual(sandbox.gangById('no_such_gang'), null);
assert.strictEqual(sandbox.GANGS[0].home, true);

console.log('gangs.test.js: all checks passed');

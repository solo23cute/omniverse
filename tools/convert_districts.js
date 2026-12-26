#!/usr/bin/env node
/* Convert the web build's district design data (js/districts.js + js/gangs.js
   from the PR #28 branch) into the Godot port's data file:
   godot/data/districts.json — all 49 districts with the unified world
   layout baked in (mainland grid + time-era cluster + planet cluster).
   Run from the repo root of the PR #28 branch checkout:
     node tools/convert_districts.js <path-to-js/districts.js> <path-to-js/gangs.js> <out.json>
*/
const fs = require('fs');
const vm = require('vm');

const [districtsPath, gangsPath, outPath] = process.argv.slice(2);
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(gangsPath, 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(districtsPath, 'utf8'), sandbox);

const D = sandbox.DISTRICTS, BT = sandbox.BUILDING_TYPES, RG = sandbox.REGIONS,
      FT = sandbox.FACTION_TYPES, RS = sandbox.RADIO_STATIONS, G = sandbox.GANGS;

const col = (hex) => {
  if (hex === undefined || hex === null) return null;
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
};

/* Unified layout (Solo, Dec 25): Old District center, Liberty Coast north,
   Westside Basin west, Beyond Reach south coast. Pitch 150 m per district. */
const MAINLAND = {
  frost: [-1, -2], liberty: [0, -2], los_muelles: [1, -2], isla_cepo: [3, -2],
  sierra_negra: [-2, -1], westside: [-1, -1], centro: [0, -1], casco_viejo: [1, -1], plataforma_9: [3, -1],
  cantera: [-2, 0], colinas_verdes: [-1, 0], old_district: [0, 0], strip: [1, 0], fort: [2, 0],
  dust: [-2, 1], ceniza: [-1, 1], solara: [0, 1], neon: [1, 1], causeway: [2, 1],
  mangrove: [-1, 2], marisma: [0, 2], playa_sol: [1, 2], los_cayos: [3, 2]
};
const PITCH = 150;

const out = { pitch: PITCH, building_types: {}, gangs: G, regions: RG, faction_types: FT, radio: RS, districts: [] };
for (const [k, v] of Object.entries(BT)) out.building_types[k] = { label: v.label, action: v.action, names: v.names };

let eraIdx = 0, planetIdx = 0;
for (const d of D) {
  const look = d.look || {};
  const rec = {
    id: d.id, name: d.name, gang: d.gang || null,
    region: d.region || (d.planet ? 'space' : 'time'),
    vibe: d.vibe || '', life: d.life || '', crime: d.crime || '',
    mix: d.mix, hooks: d.hooks || [], factions: d.factions || [],
    planet: !!d.planet, era: d.era || null,
    look: {
      arch: look.arch || null, coast: !!look.coast,
      accent: col(look.accent), accent2: col(look.accent2),
      build: (look.build || []).map(col), roof: col(look.roof), ground: col(look.ground),
      light: col(look.light), atmo: look.atmo || null, gridlock: !!look.gridlock
    }
  };
  if (MAINLAND[d.id]) {
    const [c, r] = MAINLAND[d.id];
    rec.area = 'mainland'; rec.x = c * PITCH; rec.z = r * PITCH;
  } else if (d.planet) {
    rec.area = 'planet'; rec.x = (planetIdx - 1.5) * PITCH; rec.z = 1650; planetIdx++;
  } else {
    rec.area = 'time';
    rec.x = ((eraIdx % 11) - 5) * PITCH; rec.z = eraIdx < 11 ? -1650 : -1800; eraIdx++;
  }
  out.districts.push(rec);
}
fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log(`wrote ${outPath}: ${out.districts.length} districts ` +
  `(${out.districts.filter(d => d.area === 'mainland').length} mainland, ` +
  `${out.districts.filter(d => d.area === 'time').length} time, ` +
  `${out.districts.filter(d => d.area === 'planet').length} planet)`);

'use strict';
/* =========================================================
   Armyverse: No Limits - gangs of San Aurelio (Solo, Dec 24 2026)
   First small roadmap piece: gang data only, no gameplay yet.
   Phase 3 criminal path starts with the Hometown Hoodrats and
   can grow toward mafia leader. ES5 only, like the rest of the game.
   ========================================================= */

var ARMYVERSE_CITY = 'San Aurelio';

var GANGS = [
  {
    id: 'hometown_hoodrats', name: 'Hometown Hoodrats',
    city: 'San Aurelio', origin: 'San Aurelio', home: true,
    colorNames: ['red', 'black'], colors: ['#d92323', '#111111'],
    path: 'Start here: gang member to mafia leader'
  },
  {
    id: 'd_hoodrats', name: 'D Hoodrats',
    city: 'San Aurelio', origin: 'Dallas', home: false,
    colorNames: ['red', 'blue'], colors: ['#d92323', '#2456c8'],
    path: 'Rival Hoodrats chapter from Dallas'
  },
  {
    id: 'san_hoodrats', name: 'San Hoodrats',
    city: 'San Aurelio', origin: 'San Antonio', home: false,
    colorNames: ['orange', 'gold'], colors: ['#f07d18', '#d4a017'],
    path: 'Rival Hoodrats chapter from San Antonio'
  }
];

function gangById(id) {
  var i;
  for (i = 0; i < GANGS.length; i++) {
    if (GANGS[i].id === id) { return GANGS[i]; }
  }
  return null;
}

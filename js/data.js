'use strict';
/* =========================================================
   OMNIVERSE - data definitions
   ========================================================= */

var CFG = { n: 8, block: 520, halfRoad: 44 };

var THEMES = {
  solara: {
    label: 'Coastal city', ground: '#8d927a', road: '#3c4047', line: '#e8d98a', sidewalk: '#b7b2a2',
    beach: '#d9c89a', water: '#2f7fa8', water2: '#4aa3cc', park: '#5f9a54', park2: '#4d8646',
    tree: '#2f6b3a', tree2: '#3f844c', parking: '#585c63',
    bld: ['#b66a4a', '#d8c39a', '#8a9aa6', '#c98f5a', '#7f8f7a', '#a3553f', '#e0d2b4', '#6f7f8c'], win: '#f4e4a6', darkMin: 0
  },
  dust: {
    label: 'Desert county', ground: '#c9a36b', road: '#4a4440', line: '#f0e2b0', sidewalk: '#d8c39a',
    beach: '#e2b978', water: '#2f7c9c', water2: '#4a9fbe', park: '#9aa35a', park2: '#879250',
    tree: '#5f7a3a', tree2: '#718c46', parking: '#6a5f52',
    bld: ['#c98f5a', '#b5714a', '#d9b98a', '#a8613f', '#e0c9a0', '#8f6f52', '#c47a52', '#b9926a'], win: '#f7e6b0', darkMin: 0
  },
  frost: {
    label: 'Snow harbor', ground: '#dfe7ee', road: '#3a3f48', line: '#f2f6fa', sidewalk: '#eef2f5',
    beach: '#cfd9e2', water: '#245f86', water2: '#3f86ad', park: '#c9dbe0', park2: '#b9ced6',
    tree: '#3d5f6b', tree2: '#dfe9ef', parking: '#727a84',
    bld: ['#7f95a6', '#9fb0bd', '#5f7890', '#c9d3da', '#6a7f95', '#a8b8c4', '#4f6680', '#8a9aa8'], win: '#ffe9a8', darkMin: 0.08
  },
  neon: {
    label: 'Neon bay', ground: '#23263a', road: '#15171f', line: '#ff5fd2', sidewalk: '#3a3f55',
    beach: '#2c2f48', water: '#12203a', water2: '#1f3a66', park: '#2f5a52', park2: '#28504a',
    tree: '#1f6b5a', tree2: '#2b8a72', parking: '#1d2030',
    bld: ['#3b2f6b', '#5a2f7a', '#2f4a7a', '#7a2f6b', '#2f6b7a', '#4a3a8a', '#8a3a7a', '#2a2f5a'], win: '#5ff2ff', darkMin: 0.55
  },
  /* ---- San Aurelio district looks (from the manifest) ---- */
  casco: {
    label: 'Old town', ground: '#9b8f7a', road: '#4a4640', line: '#e8d9a8', sidewalk: '#c2b59b',
    beach: '#cbb98f', water: '#2e6f8f', water2: '#4a93b5', park: '#6e9a58', park2: '#5c864a',
    tree: '#35683c', tree2: '#457a4b', parking: '#5e5a54',
    bld: ['#c27a52', '#d9b98a', '#a8643f', '#e3d2b3', '#8f6b52', '#b9855c', '#cdb08a', '#9c7a68'], win: '#ffe7a6', darkMin: 0.1
  },
  muelles: {
    label: 'Harbor docks', ground: '#7d858c', road: '#3a3e45', line: '#f0d36a', sidewalk: '#9aa1a8',
    beach: '#b9b3a1', water: '#2b5d7a', water2: '#41809e', park: '#6f8f6a', park2: '#5e7f59',
    tree: '#3c5f46', tree2: '#4c7156', parking: '#4d5157',
    bld: ['#5f7486', '#7f8fa0', '#b5763f', '#4f6478', '#9aa8b4', '#c9a25a', '#6c5b4e', '#8a97a3'], win: '#ffe2a0', darkMin: 0.15
  },
  playa: {
    label: 'Boardwalk resort', ground: '#d6c08e', road: '#4a4e57', line: '#fff1c2', sidewalk: '#e9dcc0',
    beach: '#f0dfae', water: '#1f8fb0', water2: '#3fb6d6', park: '#67b05f', park2: '#559e4e',
    tree: '#2f8a4c', tree2: '#3fa05a', parking: '#6b6f78',
    bld: ['#f08a6a', '#f2c66a', '#6ac2e0', '#f2e6d0', '#e06a8a', '#7ad0a0', '#f5a05a', '#9a8ae0'], win: '#fff0b8', darkMin: 0
  },
  sierra: {
    label: 'Hills and forest', ground: '#7c9a6a', road: '#454a48', line: '#eef0c0', sidewalk: '#aab89c',
    beach: '#b9c29a', water: '#2f6f95', water2: '#4a92b8', park: '#4f8a52', park2: '#437a47',
    tree: '#245c34', tree2: '#327046', parking: '#5c6157',
    bld: ['#a8785a', '#c9a87a', '#8a7a62', '#d9c9a8', '#6f7a8a', '#b08a5a', '#8f9a7a', '#77685a'], win: '#ffe9b0', darkMin: 0.05
  },
  cantera: {
    label: 'Quarry', ground: '#a89a86', road: '#45433f', line: '#f2e2b0', sidewalk: '#bdb19c',
    beach: '#c2b6a0', water: '#3a7e96', water2: '#55a0b8', park: '#8a9a6a', park2: '#788a5c',
    tree: '#4f6a44', tree2: '#5f7a52', parking: '#55514c',
    bld: ['#9a8a7a', '#b5a592', '#7a6a5c', '#c9b9a5', '#8a7a8a', '#a5755a', '#6f6558', '#d0c2ae'], win: '#ffe6a8', darkMin: 0.05
  },
  ceniza: {
    label: 'Badlands and salt flats', ground: '#c9b28a', road: '#4f4a45', line: '#fff0c0', sidewalk: '#dccbaa',
    beach: '#e6d2a5', water: '#3a7f9a', water2: '#57a3bd', park: '#b0a365', park2: '#9f9358',
    tree: '#7a7442', tree2: '#8c864e', parking: '#6e6659',
    bld: ['#c9a06a', '#b5875a', '#d9be92', '#a8764a', '#e3d0aa', '#94725a', '#bd8a60', '#d0ad7a'], win: '#fff0c0', darkMin: 0
  },
  marisma: {
    label: 'Marsh', ground: '#6f7f5f', road: '#3f4440', line: '#e2e8a8', sidewalk: '#8c9682',
    beach: '#9a9f80', water: '#2f5f4f', water2: '#447f6a', park: '#5a8a52', park2: '#4c7a46',
    tree: '#2c5a3c', tree2: '#3b6f4a', parking: '#4c5048',
    bld: ['#7a8a6a', '#9aa584', '#8a7a5a', '#b0a882', '#5f6f62', '#a08060', '#6c7a6c', '#c0b48a'], win: '#f0e6a0', darkMin: 0.12
  },
  isla: {
    label: 'Prison island', ground: '#9aa0a0', road: '#43474d', line: '#f2f2e0', sidewalk: '#b4b9b9',
    beach: '#d6cba6', water: '#24607f', water2: '#3c84a4', park: '#7a9a78', park2: '#698a68',
    tree: '#3f6450', tree2: '#4f765e', parking: '#5c6064',
    bld: ['#8a8f96', '#a8adb4', '#6f757d', '#c9ccd0', '#7a7f88', '#98908a', '#5f666e', '#b5b0a5'], win: '#ffedb0', darkMin: 0.1
  },
  cayos: {
    label: 'Island keys', ground: '#d9cfa6', road: '#4b4f55', line: '#ffffff', sidewalk: '#ece2c6',
    beach: '#f2e3b6', water: '#1aa0c0', water2: '#46c6e0', park: '#62b068', park2: '#50a058',
    tree: '#2a8a50', tree2: '#3aa05e', parking: '#6d7076',
    bld: ['#f08a70', '#f5cf73', '#5fc0de', '#f7ecd8', '#e37aa0', '#7ad6a6', '#f7a65e', '#a08ee6'], win: '#fff2bc', darkMin: 0
  }
};

/* rows: 8 x 8, top row first. b=building block, p=park, k=parking, w=water, x=plaza
   safe / spray / bizAt are road intersections [ix, iy] from 0 to 8. */
var MAPS = [
  {
    id: 'solara', name: 'Port Solara', theme: 'solara', safe: [1, 1], spray: [7, 2],
    bizAt: [[3, 1], [6, 3], [2, 5], [6, 6]],
    rows: [
      'bbbbpbbb',
      'bbkbbbbb',
      'bbbbbbwb',
      'bppbbkbb',
      'bbbbbbbb',
      'bwbbpbbb',
      'bbbkbbbb',
      'bbbbbbbk'
    ]
  },
  {
    id: 'dust', name: 'Dust County', theme: 'dust', safe: [1, 1], spray: [5, 2],
    bizAt: [[4, 1], [6, 2], [3, 5], [6, 6]],
    rows: [
      'bbbbbbbb',
      'bpbkbbbb',
      'bbbbbpbb',
      'kbbbbbbk',
      'bbbpkbbb',
      'bbbbbbbw',
      'bpbkbbbb',
      'bbbbbbbb'
    ]
  },
  {
    id: 'frost', name: 'Frostbay', theme: 'frost', safe: [1, 1], spray: [7, 5],
    bizAt: [[5, 1], [6, 2], [2, 5], [6, 6]],
    rows: [
      'wbbbbbbw',
      'bbbpbbbb',
      'bbkbbbbb',
      'bbbbbpkb',
      'bpbkbbbb',
      'bbbbbbbb',
      'bbpbbkbb',
      'wbbbbbbw'
    ]
  },
  {
    id: 'neon', name: 'Neon Bay', theme: 'neon', safe: [1, 1], spray: [1, 6],
    bizAt: [[4, 1], [6, 2], [3, 5], [7, 6]],
    rows: [
      'bbbbbbbb',
      'bkbpbpbb',
      'bbbbbbbb',
      'bbkbbbbk',
      'bpbbbbpb',
      'bbbbbbbb',
      'bbpkbkbb',
      'bbbbbbbb'
    ]
  },
  /* ---- San Aurelio: the 12 districts from the manifest ---- */
  {
    id: 'casco_viejo', name: 'Casco Viejo', theme: 'casco', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: [
      'bbbbbbbb',
      'bbpbbkbb',
      'bbbbbbpb',
      'bkbbbbbb',
      'bbbbpbbb',
      'bpbbbbkb',
      'bbbkbbbb',
      'bbbbbbpb'
    ]
  },
  {
    id: 'centro', name: 'Centro', theme: 'neon', safe: [1, 1], spray: [7, 5],
    bizAt: [[4, 1], [6, 2], [1, 5], [6, 6]],
    rows: [
      'bbbxbbbb',
      'bbbbbkbb',
      'bpbbbbbb',
      'bbbbxbbb',
      'bkbbbbpb',
      'bbbbbbbb',
      'bbpbbkbb',
      'bbbbxbbb'
    ]
  },
  {
    id: 'los_muelles', name: 'Los Muelles', theme: 'muelles', safe: [1, 1], spray: [1, 6],
    bizAt: [[4, 1], [5, 3], [2, 5], [6, 5]],
    rows: [
      'wbbbbbbw',
      'wbbkbbbw',
      'bbbwbbbb',
      'bbbbbbkb',
      'bkwbbbbb',
      'bbbbbbbb',
      'wbbbkbbw',
      'wbbbbbbw'
    ]
  },
  {
    id: 'playa_sol', name: 'Playa Sol', theme: 'playa', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [5, 6]],
    rows: [
      'bbbbbbbb',
      'bpkbbbbp',
      'bbbbbbbb',
      'bbbkbbpb',
      'bbbbbbbb',
      'bppbbkbb',
      'wwwwbwww',
      'wwwwwwww'
    ]
  },
  {
    id: 'colinas_verdes', name: 'Colinas Verdes', theme: 'sierra', safe: [1, 1], spray: [5, 2],
    bizAt: [[4, 1], [6, 2], [2, 5], [6, 6]],
    rows: [
      'ppbbbppb',
      'pbkbbpbp',
      'bbbbbbbb',
      'bpkbbkpb',
      'ppbbbbpp',
      'bppkpbpb',
      'bbbbbbbb',
      'pbppppbp'
    ]
  },
  {
    id: 'cantera', name: 'Cantera', theme: 'cantera', safe: [1, 6], spray: [6, 2],
    bizAt: [[4, 1], [5, 3], [2, 5], [6, 6]],
    rows: [
      'kkbbkkbb',
      'kbbbbkbk',
      'bbwbbbbb',
      'bbbbkkbb',
      'kkwbbbbk',
      'bbbbbbkb',
      'bkbwbbkb',
      'kkbbkkbk'
    ]
  },
  {
    id: 'sierra_negra', name: 'Sierra Negra', theme: 'sierra', safe: [1, 1], spray: [6, 6],
    bizAt: [[3, 1], [6, 2], [2, 5], [4, 6]],
    rows: [
      'pbbbbbbp',
      'bpbbbbpb',
      'bbpbbpbb',
      'bbbpbbkb',
      'bkbbpbbb',
      'bbpbbbbp',
      'bpbbkbbb',
      'pbbbbbbp'
    ]
  },
  {
    id: 'ceniza', name: 'Ceniza', theme: 'ceniza', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 2], [5, 2], [2, 5], [6, 5]],
    rows: [
      'pppppppp',
      'pkkbbkkp',
      'ppbbbbpp',
      'kkbbbbkk',
      'bbppppbb',
      'kbppppbk',
      'kkbbbbkk',
      'pppppppp'
    ]
  },
  {
    id: 'marisma', name: 'Marisma', theme: 'marisma', safe: [1, 1], spray: [5, 4],
    bizAt: [[3, 1], [6, 2], [2, 5], [5, 6]],
    rows: [
      'bwbwbwbw',
      'wbbbwbkb',
      'bwbbbbwb',
      'bbwbkbbw',
      'wbbbbwbb',
      'bkwbbbwb',
      'bbwbkbbw',
      'wbwbwbwb'
    ]
  },
  {
    id: 'isla_cepo', name: 'Isla Cepo', theme: 'isla', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 2], [2, 5], [6, 6]],
    rows: [
      'wwwwwwww',
      'wbbbbbbw',
      'wbbkbbkw',
      'wbbbbbbw',
      'wbkbbbbw',
      'wbbbbbpw',
      'wbbpbbbw',
      'wwwwwwww'
    ]
  },
  {
    id: 'los_cayos', name: 'Los Cayos', theme: 'cayos', safe: [1, 4], spray: [5, 5],
    bizAt: [[3, 2], [5, 3], [2, 6], [6, 5]],
    rows: [
      'bwwbbwwb',
      'wwbpbbww',
      'wbbppbww',
      'bbbbbbww',
      'wwbbbbbb',
      'wwbppbbw',
      'wwbpbpww',
      'bwwbbwwb'
    ]
  },
  {
    id: 'plataforma_9', name: 'Plataforma 9', theme: 'muelles', safe: [1, 2], spray: [6, 2],
    bizAt: [[2, 3], [5, 3], [3, 5], [5, 5]],
    rows: [
      'wwwwwwww',
      'wwwwwwww',
      'wwbbbbww',
      'wwbbkbww',
      'wwbbbbww',
      'wwkbbkww',
      'wwwwwwww',
      'wwwwwwww'
    ]
  }
];

var WEAPONS = [
  { id: 'fists', name: 'Fists', melee: true, dmg: 16, rate: 0.38, range: 50, ammoMax: 0, color: '#ffffff' },
  { id: 'pistol', name: 'Pistol', dmg: 16, rate: 0.28, speed: 900, range: 540, spread: 0.035, pellets: 1, auto: false, ammoMax: 96, color: '#ffe27a' },
  { id: 'smg', name: 'SMG', dmg: 11, rate: 0.095, speed: 950, range: 500, spread: 0.075, pellets: 1, auto: true, ammoMax: 240, color: '#ffd24a' },
  { id: 'shotgun', name: 'Shotgun', dmg: 9, rate: 0.72, speed: 860, range: 310, spread: 0.17, pellets: 6, auto: false, ammoMax: 48, color: '#ffb04a' },
  { id: 'rifle', name: 'Rifle', dmg: 34, rate: 0.24, speed: 1200, range: 760, spread: 0.02, pellets: 1, auto: false, ammoMax: 120, color: '#ff8a5a' }
];

var VEHICLES = {
  sedan: { name: 'Sedan', w: 46, h: 24, accel: 270, max: 300, rev: 130, turn: 2.9, hp: 120, price: 2500, colors: ['#d9dde2', '#7f8fa6', '#b04a3a', '#3e6b8f', '#e7e2d3', '#4a4f57'] },
  sports: { name: 'Sports', w: 48, h: 23, accel: 400, max: 440, rev: 150, turn: 3.15, hp: 100, price: 18000, colors: ['#e23b3b', '#f2c21b', '#2e8df2', '#f5f5f5', '#8e2be2', '#1fd18a'] },
  muscle: { name: 'Muscle', w: 50, h: 25, accel: 350, max: 400, rev: 140, turn: 2.65, hp: 135, price: 9500, colors: ['#1f6f4a', '#c92f2f', '#2a2f3a', '#e8a020', '#5a2ea6'] },
  suv: { name: 'SUV', w: 52, h: 27, accel: 250, max: 300, rev: 120, turn: 2.6, hp: 160, price: 5000, colors: ['#2f3a45', '#6b6f75', '#8a3b2f', '#e6e1d5', '#38576b'] },
  bike: { name: 'Street Bike', w: 30, h: 13, accel: 360, max: 360, rev: 90, turn: 3.7, hp: 55, price: 1800, colors: ['#e23b3b', '#222831', '#f2f2f2', '#2e8df2', '#f2c21b'] },
  truck: { name: 'Box Truck', w: 66, h: 28, accel: 210, max: 250, rev: 100, turn: 2.15, hp: 240, price: 7000, colors: ['#e8e8e8', '#c98f2a', '#3b6ea5', '#7a4a2f'] },
  police: { name: 'Police Cruiser', w: 48, h: 24, accel: 360, max: 410, rev: 140, turn: 2.95, hp: 150, price: 0, colors: ['#f2f2f2'], cop: true }
};

var GUN_SHOP = [ { id: 'smg', price: 2200 }, { id: 'shotgun', price: 3200 }, { id: 'rifle', price: 5200 } ];
var AMMO_PRICE = { pistol: 2, smg: 1.2, shotgun: 5, rifle: 3 };
var ARMOR_PRICE = 300;

/* 18 business fronts: the offline version of the online business ladder (manifest F059) */
var BIZ = [
  { id: 'club', code: 'NC', name: 'Nightclub', price: 45000, rate: 12, cap: 7000, color: '#c13bd6' },
  { id: 'arcade', code: 'AR', name: 'Arcade', price: 30000, rate: 8, cap: 4500, color: '#22b8d6' },
  { id: 'warehouse', code: 'WH', name: 'Warehouse', price: 60000, rate: 17, cap: 9000, color: '#e2a43a' },
  { id: 'autoshop', code: 'AS', name: 'Auto Shop', price: 80000, rate: 22, cap: 11000, color: '#3bd67a' },
  { id: 'store', code: 'CS', name: 'Corner Store', price: 6000, rate: 2, cap: 1200, color: '#e06a6a' },
  { id: 'foodtruck', code: 'FT', name: 'Food Truck', price: 9000, rate: 3, cap: 1800, color: '#f2a93a' },
  { id: 'bikeshop', code: 'BS', name: 'Bike Shop', price: 14000, rate: 4, cap: 2400, color: '#3ad0c0' },
  { id: 'pawnshop', code: 'PS', name: 'Pawn Shop', price: 20000, rate: 6, cap: 3200, color: '#c9a05a' },
  { id: 'bar', code: 'BA', name: 'Bar', price: 26000, rate: 7, cap: 4000, color: '#e07a3a' },
  { id: 'farm', code: 'GF', name: 'Grow Farm', price: 35000, rate: 9, cap: 5000, color: '#5fc06a' },
  { id: 'printshop', code: 'PR', name: 'Print Shop', price: 42000, rate: 10, cap: 5600, color: '#8a7ae0' },
  { id: 'towyard', code: 'TY', name: 'Tow Yard', price: 50000, rate: 11, cap: 6400, color: '#d0a040' },
  { id: 'scrapyard', code: 'SY', name: 'Scrap Yard', price: 70000, rate: 14, cap: 8000, color: '#9a8a7a' },
  { id: 'bunker', code: 'BU', name: 'Bunker', price: 95000, rate: 16, cap: 10000, color: '#7a9a6a' },
  { id: 'hangar', code: 'HG', name: 'Hangar', price: 120000, rate: 18, cap: 12000, color: '#5a8ad0' },
  { id: 'office', code: 'OF', name: 'Office', price: 150000, rate: 20, cap: 14000, color: '#4aa0c0' },
  { id: 'cargoyard', code: 'CY', name: 'Cargo Yard', price: 190000, rate: 24, cap: 17000, color: '#e08a3a' },
  { id: 'casino', code: 'CA', name: 'Casino', price: 250000, rate: 30, cap: 22000, color: '#e0c04a' }
];

var JOB_CFG = { dispatchBase: 400, survivalBase: 900, trialBase: 700, deathBase: 900, bankBase: 2500, truckBase: 1800, docksBase: 3000, grow: 0.18 };

/* Story: 20 missions across 4 districts. giver.at = contact intersection. */
var STORY = [
  { id: 's01', map: 'solara', giver: 'Ray', at: [2, 1], name: 'First Shift',
    brief: 'Ray has a car that needs moving. Take it to his lockup across town.', reward: 600,
    steps: [
      { type: 'goto', at: [3, 2], label: 'Meet Ray\'s driver on the corner' },
      { type: 'getVehicle', at: [3, 2], vehicle: 'sedan', label: 'Take the loaner car' },
      { type: 'deliver', at: [6, 5], label: 'Drive the car to the lockup' }
    ] },
  { id: 's02', map: 'solara', giver: 'Ray', at: [2, 1], name: 'Corner Store',
    brief: 'The corner store owes Ray money. Collect it, then lose the cops.', reward: 900,
    steps: [
      { type: 'loot', at: [5, 1], hold: 1.4, wanted: 2, label: 'Grab the cash from the corner store' },
      { type: 'escape', at: [2, 6], wanted: 2, label: 'Lose the cops, then reach the alley' }
    ] },
  { id: 's03', map: 'solara', giver: 'Ray', at: [2, 1], name: 'Bad Neighbors',
    brief: 'The Rivas crew is muscling in on Ray\'s block. Push them out.', reward: 1200,
    steps: [
      { type: 'kill', at: [6, 2], count: 4, gun: 'pistol', label: 'Clear out the Rivas crew' },
      { type: 'loot', at: [6, 2], hold: 1.2, label: 'Search the stash' }
    ] },
  { id: 's04', map: 'solara', giver: 'Ray', at: [2, 1], name: 'Hot Wheels',
    brief: 'A sports car is parked downtown. Boost it and bring it to the docks.', reward: 1600,
    steps: [
      { type: 'getVehicle', at: [1, 6], vehicle: 'sports', label: 'Boost the sports car' },
      { type: 'escape', at: [7, 1], wanted: 3, needCar: true, label: 'Lose the cops, then deliver the car to the docks' }
    ] },
  { id: 's05', map: 'solara', giver: 'Ray', at: [2, 1], name: 'Solara Send-off',
    brief: 'One last job before you leave town. Raid the stash house and reach the boat ramp.', reward: 2500,
    steps: [
      { type: 'loot', at: [2, 3], hold: 1.4, wanted: 2, label: 'Raid the stash house' },
      { type: 'escape', at: [7, 7], wanted: 2, label: 'Reach the boat ramp' }
    ] },

  { id: 's06', map: 'dust', giver: 'Maggie', at: [2, 2], name: 'Dust Run',
    brief: 'Maggie needs cargo hauled across the county before dark.', reward: 1500,
    steps: [
      { type: 'getVehicle', at: [4, 2], vehicle: 'truck', label: 'Take the box truck' },
      { type: 'deliver', at: [7, 6], label: 'Haul the cargo across the county' }
    ] },
  { id: 's07', map: 'dust', giver: 'Maggie', at: [2, 2], name: 'Water Tower',
    brief: 'Rival hands are waiting at the water tower. Hold your ground.', reward: 1800,
    steps: [
      { type: 'survive', at: [4, 4], seconds: 40, gun: 'pistol', label: 'Survive the ambush at the tower' }
    ] },
  { id: 's08', map: 'dust', giver: 'Maggie', at: [2, 2], name: 'Coyote Pass',
    brief: 'Beat the county record in a four-corner sprint.', reward: 2200,
    steps: [
      { type: 'race', cps: [[1, 1], [7, 1], [7, 7], [1, 7]], time: 85, label: 'Win the county sprint' }
    ] },
  { id: 's09', map: 'dust', giver: 'Maggie', at: [2, 2], name: 'Claim Jumpers',
    brief: 'Claim jumpers took Maggie\'s land deed. Take it back.', reward: 2600,
    steps: [
      { type: 'kill', at: [5, 4], count: 6, gun: 'smg', label: 'Wipe out the claim jumpers' },
      { type: 'loot', at: [5, 4], hold: 1.5, label: 'Take the deed' }
    ] },
  { id: 's10', map: 'dust', giver: 'Maggie', at: [2, 2], name: 'Dust Devil',
    brief: 'Lift the muscle car and outrun the sheriff to the ridge.', reward: 3500,
    steps: [
      { type: 'getVehicle', at: [2, 5], vehicle: 'muscle', label: 'Lift the muscle car' },
      { type: 'escape', at: [7, 0], wanted: 3, needCar: true, label: 'Outrun the sheriff to the ridge' }
    ] },

  { id: 's11', map: 'frost', giver: 'Dr. Frost', at: [2, 6], name: 'Cold Open',
    brief: 'The harbor office keeps its take in a safe. Empty it, then get across the bridge.', reward: 2200,
    steps: [
      { type: 'loot', at: [4, 1], hold: 1.5, wanted: 2, label: 'Rob the harbor office' },
      { type: 'escape', at: [1, 6], wanted: 2, label: 'Escape across the bridge' }
    ] },
  { id: 's12', map: 'frost', giver: 'Dr. Frost', at: [2, 6], name: 'Ice Road',
    brief: 'Freezer crates must reach the clinic. Do not let them thaw.', reward: 2500,
    steps: [
      { type: 'getVehicle', at: [6, 1], vehicle: 'truck', label: 'Take the freezer truck' },
      { type: 'deliver', at: [1, 1], label: 'Haul the freezer crates to the clinic' }
    ] },
  { id: 's13', map: 'frost', giver: 'Dr. Frost', at: [2, 6], name: 'Frozen Assets',
    brief: 'Dock guards stand between Frost and the vault. Clear them out.', reward: 3000,
    steps: [
      { type: 'kill', at: [5, 4], count: 5, gun: 'rifle', label: 'Remove the dock guards' },
      { type: 'loot', at: [5, 4], hold: 1.4, label: 'Crack the vault' }
    ] },
  { id: 's14', map: 'frost', giver: 'Dr. Frost', at: [2, 6], name: 'Whiteout',
    brief: 'The cartel wants the yard back. Hold it until the storm passes.', reward: 3600,
    steps: [
      { type: 'survive', at: [6, 6], seconds: 50, gun: 'smg', label: 'Hold the yard against the cartel' }
    ] },
  { id: 's15', map: 'frost', giver: 'Dr. Frost', at: [2, 6], name: 'Frostbite',
    brief: 'Race the syndicate driver, then lose the heat at the docks.', reward: 4500,
    steps: [
      { type: 'race', cps: [[1, 7], [7, 7], [7, 1], [1, 1], [4, 4]], time: 95, label: 'Beat the syndicate driver' },
      { type: 'escape', at: [7, 7], wanted: 3, label: 'Lose them at the docks' }
    ] },

  { id: 's16', map: 'neon', giver: 'V', at: [2, 2], name: 'Neon Nights',
    brief: 'V needs a data drive from a syndicate den. Hit the den and bring the drive back.', reward: 3000,
    steps: [
      { type: 'kill', at: [3, 3], count: 5, gun: 'smg', label: 'Hit the syndicate den' },
      { type: 'loot', at: [3, 3], hold: 1.2, wanted: 2, label: 'Grab the data drive' },
      { type: 'escape', at: [7, 7], wanted: 2, label: 'Reach V\'s penthouse' }
    ] },
  { id: 's17', map: 'neon', giver: 'V', at: [2, 2], name: 'Power Play',
    brief: 'Deliver the supercar to V\'s buyer across the bay.', reward: 3800,
    steps: [
      { type: 'getVehicle', at: [6, 2], vehicle: 'sports', label: 'Take the supercar' },
      { type: 'escape', at: [1, 7], wanted: 3, needCar: true, label: 'Lose the cops, then deliver the supercar' }
    ] },
  { id: 's18', map: 'neon', giver: 'V', at: [2, 2], name: 'Blackout',
    brief: 'The syndicate is coming for the arcade during the blackout. Defend it.', reward: 4500,
    steps: [
      { type: 'survive', at: [4, 4], seconds: 60, gun: 'rifle', label: 'Defend the arcade during the blackout' }
    ] },
  { id: 's19', map: 'neon', giver: 'V', at: [2, 2], name: 'The Vault Job',
    brief: 'Crack the vault at the exchange, then fly to the helipad.', reward: 6000,
    steps: [
      { type: 'loot', at: [2, 1], hold: 1.7, wanted: 3, label: 'Crack the vault at the exchange' },
      { type: 'escape', at: [7, 1], wanted: 3, label: 'Lose the cops, then reach the helipad' }
    ] },
  { id: 's20', map: 'neon', giver: 'V', at: [2, 2], name: 'OMNIVERSE',
    brief: 'The syndicate boss is waiting at the tower. End this, for every city.', reward: 15000,
    steps: [
      { type: 'kill', at: [4, 4], count: 8, gun: 'rifle', label: 'Defeat the syndicate enforcers' },
      { type: 'loot', at: [4, 4], hold: 1.8, wanted: 4, label: 'Take the master key' },
      { type: 'escape', at: [1, 7], wanted: 4, label: 'Escape the city' }
    ] }
];

/* =========================================================
   The Salt Ledger: second storyline from the San Aurelio manifest.
   9 chapters, 3 acts, 3 endings. Same mission engine as STORY.
   ========================================================= */
var SALT_ACTS = ['Act I · The Paper', 'Act II · The Interest', 'Act III · The Void'];
/* 9 original Salt Ledger endings (the 3 from the manifest plus 6 more) */
var SALT_ENDINGS = [
  { id: 'cashed', name: 'Cashed Out', brief: 'Take the money and walk away. +$25,000.', cash: 25000 },
  { id: 'forward', name: 'Carried Forward', brief: 'Keep the city working. +$12,000 and +$2,500 ready at every front you own.', cash: 12000, bizReady: 2500 },
  { id: 'voided', name: 'Voided', brief: 'Erase the ledger. +$8,000, a clean record and full armor.', cash: 8000, clean: 1, armor: 100 },
  { id: 'crown', name: 'Ledger Crown', brief: 'Take the city books for yourself. Owned fronts earn 25% more from now on. +$5,000.', cash: 5000, income: 0.25 },
  { id: 'whistle', name: 'Whistleblower', brief: 'Hand the ledger to the press. +$15,000, a clean record and full armor.', cash: 15000, clean: 1, armor: 100 },
  { id: 'embers', name: 'Ash and Embers', brief: 'Burn the ledger. +$6,000 and every gun in the shop with full ammo.', cash: 6000, allGuns: 1 },
  { id: 'quiet', name: 'Quiet Ledger', brief: 'Give it all back and start fresh. +$2,000, full armor, full health and a clean record.', cash: 2000, clean: 1, armor: 100, heal: 1 },
  { id: 'partners', name: 'Partners in Salt', brief: 'Split the ledger with Mariel. +$18,000 and +$1,500 ready at every front you own.', cash: 18000, bizReady: 1500 },
  { id: 'ghost', name: 'Ghost of San Aurelio', brief: 'Vanish with the page. +$20,000, clean record, and the cops lose your trail faster from now on.', cash: 20000, clean: 1, ghost: 1 }
];
/* 3 original endings for the main OMNIVERSE saga, picked when all 20 missions are done */
var SAGA_ENDINGS = [
  { id: 'kingpin', name: 'Kingpin', brief: 'Take the whole city. +$30,000 and +$3,000 ready at every front you own.', cash: 30000, bizReady: 3000 },
  { id: 'sunset', name: 'Sunset Ride', brief: 'Drive into the sunset with the cash. +$40,000.', cash: 40000 },
  { id: 'cleanslate', name: 'Clean Slate', brief: 'Give the city back. +$10,000, a clean record, full armor and every gun with full ammo.', cash: 10000, clean: 1, armor: 100, allGuns: 1 }
];
var SALT = [
  { id: 't01', salt: true, map: 'casco_viejo', giver: 'Mariel', at: [2, 2], name: 'Paper Trail',
    brief: 'Mariel Ochoa holds your marker. A courier carries a ledger page that can clear it, or bury you.', reward: 800,
    steps: [
      { type: 'goto', at: [5, 1], label: 'Meet the courier on the corner' },
      { type: 'loot', at: [5, 1], hold: 1.3, wanted: 1, label: 'Take the ledger page' },
      { type: 'escape', at: [7, 4], wanted: 1, label: 'Reach Mariel\'s print shop' }
    ] },
  { id: 't02', salt: true, map: 'casco_viejo', giver: 'Mariel', at: [2, 2], name: 'Sight Lines',
    brief: 'The broker has lookouts on every rooftop corner. Clear the nest so Mariel can work.', reward: 1200,
    steps: [
      { type: 'kill', at: [3, 5], count: 4, gun: 'pistol', label: 'Remove the broker\'s lookouts' },
      { type: 'loot', at: [3, 5], hold: 1.0, label: 'Search the lookout post' }
    ] },
  { id: 't03', salt: true, map: 'centro', giver: 'Mariel', at: [2, 2], name: 'The Name',
    brief: 'Mariel sells your name to the exchange and hands you a courier car to deliver as proof.', reward: 1600,
    steps: [
      { type: 'getVehicle', at: [6, 2], vehicle: 'sports', label: 'Take the courier car' },
      { type: 'deliver', at: [1, 6], label: 'Deliver the courier car to the exchange' }
    ] },
  { id: 't04', salt: true, map: 'los_muelles', giver: 'Mariel', at: [2, 2], name: 'Dock Interest',
    brief: 'Bonded cargo sits on the docks with interest already owed. Clear the crew and take it.', reward: 2600,
    steps: [
      { type: 'kill', at: [4, 3], count: 5, gun: 'smg', label: 'Clear the dock crew' },
      { type: 'loot', at: [4, 3], hold: 1.5, wanted: 2, label: 'Lift the bonded cargo' },
      { type: 'escape', at: [7, 6], wanted: 2, label: 'Lose the harbor patrol' }
    ] },
  { id: 't05', salt: true, map: 'playa_sol', giver: 'Mariel', at: [2, 2], name: 'Boardwalk Shakedown',
    brief: 'The pier crew wants the ledger page back. Hold the boardwalk until they give up.', reward: 3000,
    steps: [ { type: 'survive', at: [4, 4], seconds: 45, gun: 'pistol', label: 'Survive the pier ambush' } ] },
  { id: 't06', salt: true, map: 'colinas_verdes', giver: 'Mariel', at: [2, 2], name: 'Country Club Paper',
    brief: 'A member at the hills club keeps a copy of the page in his muscle car. Lift it and deliver it.', reward: 3600,
    steps: [
      { type: 'getVehicle', at: [2, 2], vehicle: 'muscle', label: 'Lift the muscle car' },
      { type: 'escape', at: [7, 7], wanted: 2, needCar: true, label: 'Lose the cops, then deliver the muscle car' }
    ] },
  { id: 't07', salt: true, map: 'ceniza', giver: 'Mariel', at: [2, 2], name: 'Salt Flat Run',
    brief: 'The ledger is moving across the salt flats at speed. Beat the courier over the flats.', reward: 4200,
    steps: [ { type: 'race', cps: [[1, 1], [7, 1], [7, 4], [4, 7], [1, 6]], time: 85, label: 'Win the salt flat run' } ] },
  { id: 't08', salt: true, map: 'marisma', giver: 'Mariel', at: [2, 2], name: 'The Sinking Ledger',
    brief: 'The stilt vault in the marsh holds the original pages. Pull them before the tide takes them.', reward: 5200,
    steps: [
      { type: 'loot', at: [4, 2], hold: 1.6, wanted: 2, label: 'Pull the ledger from the stilt vault' },
      { type: 'escape', at: [1, 6], wanted: 2, label: 'Reach the airboat dock' }
    ] },
  { id: 't09', salt: true, map: 'casco_viejo', giver: 'Mariel', at: [2, 2], name: 'Erosion',
    brief: 'The finale. The old bank in Casco Viejo holds everyone who ever signed the ledger. Take it back.', reward: 12000,
    steps: [
      { type: 'kill', at: [4, 4], count: 8, gun: 'rifle', label: 'Defeat the enforcers at the old bank' },
      { type: 'loot', at: [4, 4], hold: 1.8, wanted: 3, label: 'Take back the ledger' },
      { type: 'escape', at: [1, 1], wanted: 3, label: 'Reach the plaza' }
    ] }
];

/* ---- system tables ---- */
var WANTED_MAX = 7;
var DIFFICULTY = {
  easy: { label: 'Easy', dmg: 0.6, reward: 0.8 },
  normal: { label: 'Normal', dmg: 1, reward: 1 },
  hard: { label: 'Hard', dmg: 1.5, reward: 1.3 }
};
var WEATHER_LABEL = { clear: 'Clear', overcast: 'Overcast', rain: 'Rain', storm: 'Storm', fog: 'Fog', snow: 'Snow', heat: 'Heat wave' };
var WEATHER_BY_THEME = {
  solara: ['clear', 'clear', 'overcast', 'rain'], dust: ['clear', 'heat', 'heat', 'overcast'], frost: ['snow', 'snow', 'overcast', 'fog'], neon: ['rain', 'fog', 'overcast', 'rain'],
  casco: ['clear', 'overcast', 'rain'], muelles: ['fog', 'overcast', 'rain'], playa: ['clear', 'heat', 'storm'], sierra: ['clear', 'fog', 'snow', 'overcast'],
  cantera: ['clear', 'heat', 'overcast'], ceniza: ['clear', 'heat', 'storm'], marisma: ['rain', 'fog', 'storm'], isla: ['overcast', 'storm', 'fog'], cayos: ['clear', 'heat', 'storm']
};

/* ---- enterable buildings: every map has one of each type. You walk in, rob it and walk out. ---- */
var VENUES = [
  { id: 'store', code: 'G', color: '#2fd6b0', label: 'corner store', w: 520, h: 360, names: ['QuickStop Market', 'Dockside Deli and Grocer', 'Sunset Mini-Mart', 'Palm Row Groceries'] },
  { id: 'bar', code: 'B', color: '#ff8a5c', label: 'bar', w: 560, h: 380, names: ['Anchor Bar', 'The Rusty Buoy', 'Casa Verde Cantina', 'Midnight Lounge'] },
  { id: 'diner', code: 'D', color: '#ffd23f', label: 'diner', w: 520, h: 360, names: ['Marlowe\'s Diner', 'Route 9 Grill', 'Blue Tile Diner', 'Harbor Skillet'] },
  { id: 'pawn', code: 'L', color: '#b58cff', label: 'pawn shop', w: 500, h: 350, names: ['Gold Coast Pawn', 'Second Chance Pawn', 'Ledger Loan and Trade', 'Old Town Pawn'] },
  { id: 'bank', code: '$', color: '#7cc0ff', label: 'bank', w: 620, h: 430, names: ['Marlowe Savings Bank', 'Casco Trust', 'San Aurelio Credit Union', 'First Harbor Bank'] }
];

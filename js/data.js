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
  causeway: {
    label: 'Causeway over water', ground: '#8d927a', road: '#3c4047', line: '#aef2ff', sidewalk: '#b7b2a2',
    beach: '#f0dcA8', water: '#1478b8', water2: '#3fa3cc', park: '#5f9a54', park2: '#4d8646',
    tree: '#2f6b3a', tree2: '#3f844c', parking: '#585c63',
    bld: ['#f2ecd8', '#d8ecf4', '#fff6da', '#c8e0d0', '#e8dcc8', '#b8d4e4', '#f7e8d8', '#d9e8dc'], win: '#fff0b8', darkMin: 0
  },
  fort: {
    label: 'Historic fort', ground: '#9a8a62', road: '#4a4640', line: '#ffd98a', sidewalk: '#b8a888',
    beach: '#cbb98f', water: '#2e6f8f', water2: '#4a93b5', park: '#6e8a58', park2: '#5c7a4a',
    tree: '#35683c', tree2: '#457a4b', parking: '#5e5a54',
    bld: ['#cfc3a5', '#bfae8e', '#d9cfb0', '#c2b498', '#a89878', '#bfb094', '#d0c4a6', '#b3a284'], win: '#ffd98a', darkMin: 0.05
  },
  mangrove: {
    label: 'Everglades flats', ground: '#55662e', road: '#5e4f36', line: '#d8ffa8', sidewalk: '#7a7a52',
    beach: '#8a8552', water: '#2e6b7a', water2: '#3f8a94', park: '#4c7d35', park2: '#3f7031',
    tree: '#3f7031', tree2: '#5d8a3c', parking: '#6b5a3a',
    bld: ['#b0a284', '#97a06b', '#c4b696', '#8a7a5e', '#a89a72', '#7d8a58', '#bfb49a', '#94865e'], win: '#ffe9a8', darkMin: 0.1
  },
  strip: {
    label: 'Strip malls', ground: '#a8a08c', road: '#3a3e45', line: '#ffd9a8', sidewalk: '#c2bcae',
    beach: '#cbb98f', water: '#2e6f8f', water2: '#4a93b5', park: '#7a9a5e', park2: '#6a8a52',
    tree: '#3c6e3e', tree2: '#4c7f4f', parking: '#4d5157',
    bld: ['#d8cfb8', '#c9bda6', '#e0d6c2', '#bfb49c', '#d0c2a2', '#c4b394', '#ddd2ba', '#b8a888'], win: '#ffd9a8', darkMin: 0.05
  },
  old_district: {
    label: 'Retro valley grid', ground: '#2c3049', road: '#1d2030', line: '#2affc8', sidewalk: '#3a3f55',
    beach: '#2c2f48', water: '#12203a', water2: '#1f3a66', park: '#2f5a52', park2: '#28504a',
    tree: '#1f6b5a', tree2: '#2b8a72', parking: '#1d2030',
    bld: ['#3a4a6e', '#4a3a5e', '#2e4a5e', '#5e4a3a', '#36486a', '#503a5e', '#2a4458', '#584636'], win: '#ffd23f', darkMin: 0.4
  },
  liberty: {
    label: 'Industrial harbor', ground: '#6e6a62', road: '#33373d', line: '#ffc81a', sidewalk: '#8a8578',
    beach: '#9a927e', water: '#24506e', water2: '#3a7194', park: '#5c7050', park2: '#4e6244',
    tree: '#3d5f46', tree2: '#4c7156', parking: '#43474d',
    bld: ['#8a5a48', '#74503e', '#96704f', '#6e4a3a', '#7d5a44', '#5f4234', '#a3744f', '#684838'], win: '#ffe2a0', darkMin: 0.2
  },
  westside: {
    label: 'Sunlit basin', ground: '#c9b183', road: '#454a52', line: '#fff1c2', sidewalk: '#ddd2ba',
    beach: '#e8d3a0', water: '#2f8fae', water2: '#4ab2cc', park: '#7fae62', park2: '#6d9c54',
    tree: '#3f844c', tree2: '#4f9c5c', parking: '#5e6266',
    bld: ['#f2e4c8', '#e8d0a8', '#d8e4ee', '#ffe8cc', '#e5cfa5', '#d5e2ea', '#f5e9d2', '#ecd9b8'], win: '#fff3c0', darkMin: 0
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
  },
  alien: { label:'Alien capital', ground:'#241a4a', road:'#120e2e', line:'#5ff2ff', sidewalk:'#3a2a6e', beach:'#2e2060', water:'#0a2a5e', water2:'#7a3aff', park:'#1a4a3a', park2:'#123a2e', tree:'#2affc8', tree2:'#ff5fd2', parking:'#1a1440', bld:['#3a2a8a','#5a2aa8','#2a4a9a','#8a2a7a','#2a7a8a','#6a3aff','#a83a8a','#243a7a'], win:'#5ff2ff', darkMin:0.45 },
  crystal: { label:'Crystal wastes', ground:'#3a2a5e', road:'#1c1440', line:'#ffb8ff', sidewalk:'#52407e', beach:'#6a5a9a', water:'#2a1a6e', water2:'#b07aff', park:'#2a5a4a', park2:'#1e463a', tree:'#c89aff', tree2:'#5ff2ff', parking:'#241a4a', bld:['#5a3aa8','#7a4ac8','#4a5ab8','#9a4ab8','#3a8ab8','#8a5aff','#b85aa8','#3a3a8a'], win:'#ffb8ff', darkMin:0.4 },
  nebula: { label:'Nebula port', ground:'#14204a', road:'#0a102e', line:'#ffd23f', sidewalk:'#243a6e', beach:'#1e2e5e', water:'#061a4a', water2:'#2a6aff', park:'#144a44', park2:'#0e3a36', tree:'#3affd2', tree2:'#ffd23f', parking:'#101a3e', bld:['#243a8a','#3a2a9a','#1a5a8a','#6a2a8a','#2a8a7a','#4a3aff','#8a3a6a','#1a2a6a'], win:'#ffd23f', darkMin:0.5 },
  glow: { label:'Glow forest', ground:'#0e2e2a', road:'#081c1a', line:'#9aff5f', sidewalk:'#1a4a42', beach:'#16403a', water:'#0a3a5e', water2:'#2affc8', park:'#145a3a', park2:'#0e4630', tree:'#2aff8a', tree2:'#ff8ad7', parking:'#0c2a26', bld:['#1a5a4a','#2a7a5a','#145a6a','#5a2a7a','#2a8a6a','#3a6aff','#7a3a8a','#123a4a'], win:'#9aff5f', darkMin:0.45 },
  past: { label:'San Aurelio 1925', ground:'#a89878', road:'#6a5f4f', line:'#e8d9a8', sidewalk:'#c2b59b', beach:'#cbb98f', water:'#2e6f8f', water2:'#4a93b5', park:'#6e9a58', park2:'#5c864a', tree:'#35683c', tree2:'#457a4b', parking:'#7a6f5f', bld:['#b08a68','#c9b08a','#9a7a5c','#d9c9a8','#8a6f52','#a8835f','#c2a878','#96765f'], win:'#ffe7a6', darkMin:0.12 },
  continuum: { label:'Beyond Space-Time', ground:'#1c1440', road:'#2a1e5e', line:'#ff8ad7', sidewalk:'#3a2a7a', beach:'#241a52', water:'#0a1a5e', water2:'#7a3aff', park:'#1e3a5e', park2:'#162e4e', tree:'#ff8ad7', tree2:'#5ff2ff', parking:'#241a52', bld:['#3a2a7a','#5a2a8a','#2a3a8a','#7a2a6a','#2a5a8a','#6a3aff','#8a3a7a','#2a2a6a'], win:'#ffd7f2', darkMin:0.42 },
  dino: { label:'Dinosaur Age', ground:'#4a6e34', road:'#7a6544', line:'#e8d9a8', sidewalk:'#5e8444', beach:'#d9c48a', water:'#2e7a8f', water2:'#46a6b5', park:'#3a6228', park2:'#2e5220', tree:'#2a5a2e', tree2:'#4a8a3a', parking:'#6e5a3e', bld:['#8a7350','#7a6544','#967f5c','#6e5a3e','#a08a64','#7f6e52','#8f7a58','#655238'], win:'#ffe7a6', darkMin:0.05 },
  myth: { label:'Myth Age', ground:'#7a8a4e', road:'#a08a64', line:'#fff2bc', sidewalk:'#c2b59b', beach:'#e3d3a6', water:'#3a8ab5', water2:'#5fb5d9', park:'#5e7a3e', park2:'#4e6834', tree:'#3a6e3e', tree2:'#6e9a4e', parking:'#9a8a6e', bld:['#e8dcc0','#d9c9a8','#c9b48a','#f2ecd8','#bfa878','#e0d0ae','#cbb990','#d5c49c'], win:'#ffedb0', darkMin:0.08 },
  gods: { label:'Gods War', ground:'#5e4a34', road:'#3e3226', line:'#ffb347', sidewalk:'#6e5a42', beach:'#8a7350', water:'#2e4a6e', water2:'#4a6e9a', park:'#4a3e2a', park2:'#3e3424', tree:'#7a5a2a', tree2:'#a87a3a', parking:'#4e4030', bld:['#8a6e4e','#6e5638','#9a7f5c','#5e4a30','#a88a64','#7a6444','#8f7350','#655238'], win:'#ffb347', darkMin:0.28 },
  goddess: { label:'Goddess War', ground:'#4e3a5e', road:'#34264a', line:'#ff8ad7', sidewalk:'#5e4a7a', beach:'#7a6496', water:'#3a2a7a', water2:'#8a5aff', park:'#3e2e52', park2:'#34264a', tree:'#b07aff', tree2:'#ff8ad7', parking:'#46365e', bld:['#7a5a9a','#5e4680','#8f6eb0','#4e3a6e','#9a7ab8','#6e5490','#8464a6','#554070'], win:'#ffd7f2', darkMin:0.3 },
  stone: { label:"Stone Age", ground:"#6e7a52", road:"#8a7350", line:"#e8d9a8", sidewalk:"#7d8a5e", beach:"#d9c48a", water:"#2e7a8f", water2:"#46a6b5", park:"#4a6e34", park2:"#3e5e2c", tree:"#2a5a2e", tree2:"#4a8a3a", parking:"#7a6544", bld:["#8a7350", "#7a6544", "#967f5c", "#6e5a3e", "#a08a64", "#7f6e52", "#8f7a58", "#655238"], win:"#ffe7a6", darkMin:0.05 },
  bronze: { label:"Bronze Age", ground:"#9a8a62", road:"#6e5a3e", line:"#ffd98a", sidewalk:"#b0a078", beach:"#e0cc96", water:"#2e6f8f", water2:"#4a93b5", park:"#6e8a4e", park2:"#5e7a42", tree:"#3a6e3e", tree2:"#568a4a", parking:"#7a6a4e", bld:["#b08a52", "#c49a5e", "#9a7644", "#d9b878", "#8a683e", "#bfa068", "#a8834f", "#96703f"], win:"#ffe2a0", darkMin:0.08 },
  sun: { label:"Sun Kingdom", ground:"#d9b878", road:"#a8834f", line:"#fff0c0", sidewalk:"#e8cc96", beach:"#f0d9a0", water:"#1f8fb0", water2:"#3fb6d6", park:"#7aa653", park2:"#68924a", tree:"#2a7a44", tree2:"#3a9455", parking:"#b59a62", bld:["#e8cc96", "#d9b878", "#c9a25a", "#f2e0ae", "#bfa068", "#e0c184", "#cdb078", "#d5b97e"], win:"#fff0b8", darkMin:0.02 },
  iron: { label:"Iron Age", ground:"#6a6e62", road:"#4a4a44", line:"#e8d9a8", sidewalk:"#7d8074", beach:"#b9b29a", water:"#2e5f7a", water2:"#447f9a", park:"#4e6e42", park2:"#425e38", tree:"#2c5230", tree2:"#3c6a42", parking:"#55584e", bld:["#7a7d74", "#8a8d82", "#666a60", "#9a9d92", "#5a5e56", "#84887c", "#74786e", "#6e7268"], win:"#ffb347", darkMin:0.15 },
  marble: { label:"Marble Coast", ground:"#8aa678", road:"#a08a64", line:"#ffffff", sidewalk:"#c9bda2", beach:"#e8dcc0", water:"#1a7ab0", water2:"#3aa6d6", park:"#5e8a52", park2:"#4e7a46", tree:"#35683c", tree2:"#457a4b", parking:"#9a8a6e", bld:["#f2ecd8", "#e8dcc0", "#d9c9a8", "#ffffff", "#c9b48a", "#e0d0ae", "#d5c49c", "#efe4cc"], win:"#ffedb0", darkMin:0.05 },
  eagle: { label:"Eagle Empire", ground:"#9a8a72", road:"#6e6252", line:"#f2e2b0", sidewalk:"#b0a088", beach:"#d9c9a0", water:"#2e6f8f", water2:"#4a93b5", park:"#6e8a58", park2:"#5e7a4c", tree:"#3a6e42", tree2:"#4a8552", parking:"#7d7262", bld:["#c9b48a", "#b59a72", "#d9c9a8", "#a88a64", "#e0d0ae", "#bf9f76", "#cbb990", "#b08a68"], win:"#ffe7a6", darkMin:0.1 },
  medieval: { label:"Castle Kingdom", ground:"#6e7f56", road:"#7a6a52", line:"#e8d9a8", sidewalk:"#8a9678", beach:"#c9bd96", water:"#2e6f8f", water2:"#4a93b5", park:"#4e7a44", park2:"#42683a", tree:"#2c5a34", tree2:"#3c7042", parking:"#6e6252", bld:["#9a8a76", "#b0a088", "#8a7a66", "#c2b59b", "#7a6a58", "#a8977d", "#94846c", "#85755f"], win:"#ffdf8a", darkMin:0.18 },
  renaissance: { label:"Art City", ground:"#a89878", road:"#6a5f4f", line:"#ffe7a6", sidewalk:"#c2b59b", beach:"#d9c9a0", water:"#2e7a9a", water2:"#4aa3b5", park:"#6e9a58", park2:"#5c864a", tree:"#35683c", tree2:"#457a4b", parking:"#7a6f5f", bld:["#c27a52", "#d9b98a", "#a8643f", "#e3d2b3", "#8f6b52", "#b9855c", "#cdb08a", "#9c7a68"], win:"#ffe7a6", darkMin:0.1 },
  west: { label:"Wild West", ground:"#c9a36b", road:"#8a6a44", line:"#f0e2b0", sidewalk:"#d8b98a", beach:"#e2b978", water:"#2f7c9c", water2:"#4a9fbe", park:"#9aa35a", park2:"#879250", tree:"#5f7a3a", tree2:"#718c46", parking:"#8a7350", bld:["#b5714a", "#c98f5a", "#a8613f", "#d9b98a", "#8f6f52", "#c47a52", "#b9926a", "#e0c9a0"], win:"#f7e6b0", darkMin:0.05 },
  victorian: { label:"Lamp City", ground:"#6a6a72", road:"#3e3e46", line:"#ffd98a", sidewalk:"#8a8a92", beach:"#b9b3a1", water:"#2b5d7a", water2:"#41809e", park:"#4e6e52", park2:"#425e46", tree:"#2c5238", tree2:"#3c6a48", parking:"#55555e", bld:["#7a6a72", "#8a7a82", "#6a5a66", "#9a8a92", "#5a4e5e", "#847482", "#746672", "#6e5e6a"], win:"#ffd98a", darkMin:0.35 },
  fifties: { label:"San Aurelio 1955", ground:"#8d927a", road:"#3c4047", line:"#ffffff", sidewalk:"#b7b2a2", beach:"#d9c89a", water:"#2f7fa8", water2:"#4aa3cc", park:"#5f9a54", park2:"#4d8646", tree:"#2f6b3a", tree2:"#3f844c", parking:"#585c63", bld:["#e08a7a", "#7ab8d9", "#f2d98a", "#a8d9a8", "#f2b8c9", "#8ad9d2", "#e8e0c9", "#c9a8d9"], win:"#fff2bc", darkMin:0.02 },
  eighties: { label:"San Aurelio 1985", ground:"#7d858c", road:"#2e3238", line:"#ff5fd2", sidewalk:"#9aa1a8", beach:"#b9b3a1", water:"#2b6d9a", water2:"#41809e", park:"#5e8a6a", park2:"#4e7a5a", tree:"#3c5f46", tree2:"#4c7156", parking:"#4d5157", bld:["#e23b8a", "#2e8df2", "#ffd23f", "#1fd18a", "#7a3aff", "#ff8a3a", "#3ab8b0", "#f2f2f2"], win:"#5ff2ff", darkMin:0.25 },
  future2050: { label:"San Aurelio 2050", ground:"#5a6a72", road:"#2a343c", line:"#5ff2ff", sidewalk:"#7d8a92", beach:"#a8b8ba", water:"#1a7ab0", water2:"#3aa6d6", park:"#3a8a62", park2:"#2e7a54", tree:"#1f6b4a", tree2:"#2b8a5e", parking:"#3e4a52", bld:["#7ab8d9", "#a8d9e8", "#5a9ab8", "#c9e8f2", "#6ab8a8", "#8ac9d9", "#9ad9c9", "#7a9ab8"], win:"#b8f2ff", darkMin:0.15 },
  future2200: { label:"San Aurelio 2200", ground:"#24304e", road:"#141c30", line:"#5ff2ff", sidewalk:"#3a4a6e", beach:"#2e3e5e", water:"#0a3a7a", water2:"#2a7aff", park:"#144a3a", park2:"#0e3a2e", tree:"#2affc8", tree2:"#3a8aff", parking:"#1c2842", bld:["#2a4a8a", "#3a2a8a", "#1a6a9a", "#6a2a8a", "#1a8a8a", "#4a3aff", "#8a3a9a", "#243a7a"], win:"#5ff2ff", darkMin:0.45 },
  future2500: { label:"San Aurelio 2500", ground:"#1c1440", road:"#120e2e", line:"#ff8ad7", sidewalk:"#3a2a6e", beach:"#2e2060", water:"#0a2a6e", water2:"#7a3aff", park:"#1a4a3a", park2:"#123a2e", tree:"#2affc8", tree2:"#ff5fd2", parking:"#1a1440", bld:["#3a2a8a", "#5a2aa8", "#2a4a9a", "#8a2a7a", "#2a7a8a", "#6a3aff", "#a83a8a", "#243a7a"], win:"#ffd7f2", darkMin:0.5 },
  future: { label:'San Aurelio 2099', ground:'#1a2438', road:'#0e1422', line:'#5ff2ff', sidewalk:'#2a3a55', beach:'#22304a', water:'#0a2a5e', water2:'#2a9aff', park:'#144a3a', park2:'#0e3a2e', tree:'#2affc8', tree2:'#3a8aff', parking:'#141e30', bld:['#2a3a6a','#3a2a7a','#1a4a7a','#5a2a6a','#1a6a7a','#3a3aff','#6a3a8a','#1a2a55'], win:'#5ff2ff', darkMin:0.4 }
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
    id: 'neon', name: 'Neon Reach', theme: 'neon', safe: [1, 1], spray: [1, 6],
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
  {
    id: 'causeway', name: 'The Causeway', theme: 'causeway', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: [
      'wwbbbbww',
      'wwbkbbww',
      'wwbbbbww',
      'wwbppbww',
      'wwbbbbww',
      'wwbbkbww',
      'wwbbbbww',
      'wwbbbpww'
    ]
  },
  {
    id: 'fort', name: 'Fort Aurelio', theme: 'fort', safe: [1, 1], spray: [6, 5],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: [
      'bbbbbbbb',
      'bbpbbkbb',
      'bbbbbbpb',
      'bkbbbkbb',
      'bbbbpbbb',
      'bpbbbbkb',
      'bbbkbbbb',
      'bbbbbbpb'
    ]
  },
  {
    id: 'mangrove', name: 'Mangrove Flats', theme: 'mangrove', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: [
      'ppbbbbpp',
      'pbkbbpbp',
      'ppbbppbb',
      'bbppbkpp',
      'pbkbbppb',
      'ppbbppbb',
      'pbpbbkpp',
      'ppbbbbpp'
    ]
  },
  {
    id: 'strip', name: 'The Strip', theme: 'strip', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: [
      'bbbbbbbb',
      'bbbbbbbb',
      'kkkkkkkk',
      'bbbbbbbb',
      'bbbbbbbb',
      'kkkkkkkk',
      'bbbbbbbb',
      'bbbbpbbb'
    ]
  },
  {
    id: 'old_district', name: 'Old District', theme: 'old_district', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: ['bbbbbbbb','bbkbbpbb','bbbbbbbb','bpbbbbkb','bbbbbbbb','bbpbbkbb','bbbbbbbb','bbbkbbbb']
  },
  {
    id: 'liberty', name: 'Liberty Coast', theme: 'liberty', safe: [1, 1], spray: [6, 5],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: ['bbbbbbbw','bbkbbpbw','bbbbbbbw','bpbbkbbw','bbbbbbbw','bbpbbkbw','bbbbbbbw','wbbbbbbw']
  },
  {
    id: 'westside', name: 'Westside Basin', theme: 'westside', safe: [1, 1], spray: [6, 2],
    bizAt: [[3, 1], [5, 3], [2, 5], [6, 6]],
    rows: ['pbbbbbbp','bbkbbpbb','pbbbbbbp','bbpbbkbb','pbbbbbbp','bbkbbpbb','pbbbbbbp','bbbbbbbb']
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
  },
  { id:'xeno_prime', name:'Xeno Prime', theme:'alien', planet:true, safe:[1,1], spray:[7,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:['bbbxbbbb','bpbbbbkb','bbbbbbbb','bkbbxbbb','bbbbbbbb','bbpkbbbb','bbbbbbpb','bbbxbbbb'] },
  { id:'crystal_wastes', name:'Crystal Wastes', theme:'crystal', planet:true, safe:[1,1], spray:[6,2], bizAt:[[4,1],[6,2],[2,5],[6,6]], rows:['ppbbbppb','pbkbbpbp','bbbbbbbb','bpkbbkpb','ppbbbbpp','bppkpbpb','bbbbbbbb','pbppppbp'] },
  { id:'nebula_port', name:'Nebula Port', theme:'nebula', planet:true, safe:[1,1], spray:[1,6], bizAt:[[4,1],[5,3],[2,5],[6,5]], rows:['wbbbbbbw','wbbkbbbw','bbbwbbbb','bbbbbbkb','bkwbbbbb','bbbbbbbb','wbbbkbbw','wbbbbbbw'] },
  { id:'glow_forest', name:'Glow Forest', theme:'glow', planet:true, safe:[1,1], spray:[6,6], bizAt:[[3,1],[6,2],[2,5],[4,6]], rows:['pbbbbbbp','bpbbbbpb','bbpbbpbb','bbbpbbkb','bkbbpbbb','bbpbbbbp','bpbbkbbb','pbbbbbbp'] },
  { id:'san_aurelio_1925', name:'San Aurelio 1925', theme:'past', era:'past', safe:[1,1], spray:[6,2], bizAt:[[3,1],[5,3],[2,5],[6,6]], rows:['bbbbbbbb','bbpbbkbb','bbbbbbpb','bkbbbbbb','bbbbpbbb','bpbbbbkb','bbbkbbbb','bbbbbbpb'] },
  { id:'continuum_age', name:'Beyond Space-Time', theme:'continuum', era:'continuum', safe:[1,1], spray:[6,6], bizAt:[[3,2],[5,3],[2,5],[6,5]], rows:['ppxbbxpp','pbppppbp','ppbbbbpp','xppbbppx','ppbbbbpp','pbppppbp','ppxbbxpp','ppwwwwpp'] },
  { id:'dinosaur_age', name:'Dinosaur Age', theme:'dino', era:'dinosaur', safe:[1,1], spray:[7,6], bizAt:[[3,2],[6,3],[2,5],[5,6]], rows:['pppppppp','ppbbppwp','ppbppppp','wwppppbb','ppppppwp','pbbppppp','ppppbbpp','wwppppww'] },
  { id:'myth_age', name:'Myth Age', theme:'myth', era:'myth', safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[5,6]], rows:['ppbbxbpp','pbppppbp','ppbbbbpp','bppxxppb','ppbbbbpp','pbppppbp','ppbbxbpp','ppwwwwpp'] },
  { id:'gods_war', name:'Gods War', theme:'gods', era:'gods_war', safe:[1,1], spray:[7,2], bizAt:[[3,2],[6,3],[2,5],[6,6]], rows:['bbppxppb','bppbbppb','ppbbbbpp','xppbbppx','ppbbbbpp','bppbbppb','bbppxppb','ppwwwwpp'] },
  { id:'goddess_war', name:'Goddess War', theme:'goddess', era:'goddess_war', safe:[1,1], spray:[6,6], bizAt:[[3,2],[5,3],[2,5],[6,5]], rows:['ppxbbxpp','pbpbbpbp','ppbbbbpp','bppxxppb','ppbbbbpp','pbpbbpbp','ppxbbxpp','ppwwwwpp'] },
  { id:'san_aurelio_2099', name:'San Aurelio 2099', theme:'future', era:'future', safe:[1,1], spray:[7,5], bizAt:[[4,1],[6,2],[1,5],[6,6]], rows:['bbbxbbbb','bbbbbkbb','bpbbbbbb','bbbbxbbb','bkbbbbpb','bbbbbbbb','bbpbbkbb','bbbbxbbb'] },
  { id:"stone_age", name:"Stone Age", theme:"stone", era:"stone", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppbbbppp", "pbkbbpbp", "bbbbbbbb", "bpkbbkpb", "ppbbbbpp", "bppkpbpb", "bbbbbbbb", "pbppppbp"] },
  { id:"bronze_age", name:"Bronze Age", theme:"bronze", era:"bronze", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbbbbbbb", "bbpbbkbb", "bbbbbbpb", "bkbbbbbb", "bbbbpbbb", "bpbbbbkb", "bbbkbbbb", "bbbbbbpb"] },
  { id:"sun_kingdom", name:"Sun Kingdom", theme:"sun", era:"sun_kingdom", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppxbbxpp", "pbppppbp", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "pbppppbp", "ppxbbxpp", "ppwwwwpp"] },
  { id:"iron_age", name:"Iron Age", theme:"iron", era:"iron", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbppxppb", "bppbbppb", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "bppbbppb", "bbppxppb", "ppwwwwpp"] },
  { id:"marble_coast", name:"Marble Coast", theme:"marble", era:"marble_coast", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppbbbppp", "pbkbbpbp", "bbbbbbbb", "bpkbbkpb", "ppbbbbpp", "bppkpbpb", "bbbbbbbb", "pbppppbp"] },
  { id:"eagle_empire", name:"Eagle Empire", theme:"eagle", era:"eagle_empire", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbbbbbbb", "bbpbbkbb", "bbbbbbpb", "bkbbbbbb", "bbbbpbbb", "bpbbbbkb", "bbbkbbbb", "bbbbbbpb"] },
  { id:"medieval", name:"Castle Kingdom", theme:"medieval", era:"medieval", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppxbbxpp", "pbppppbp", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "pbppppbp", "ppxbbxpp", "ppwwwwpp"] },
  { id:"renaissance", name:"Art City", theme:"renaissance", era:"renaissance", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbppxppb", "bppbbppb", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "bppbbppb", "bbppxppb", "ppwwwwpp"] },
  { id:"wild_west", name:"Wild West", theme:"west", era:"wild_west", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppbbbppp", "pbkbbpbp", "bbbbbbbb", "bpkbbkpb", "ppbbbbpp", "bppkpbpb", "bbbbbbbb", "pbppppbp"] },
  { id:"victorian", name:"Lamp City", theme:"victorian", era:"victorian", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbbbbbbb", "bbpbbkbb", "bbbbbbpb", "bkbbbbbb", "bbbbpbbb", "bpbbbbkb", "bbbkbbbb", "bbbbbbpb"] },
  { id:"san_aurelio_1955", name:"San Aurelio 1955", theme:"fifties", era:"fifties", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppxbbxpp", "pbppppbp", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "pbppppbp", "ppxbbxpp", "ppwwwwpp"] },
  { id:"san_aurelio_1985", name:"San Aurelio 1985", theme:"eighties", era:"eighties", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbppxppb", "bppbbppb", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "bppbbppb", "bbppxppb", "ppwwwwpp"] },
  { id:"san_aurelio_2050", name:"San Aurelio 2050", theme:"future2050", era:"future2050", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppbbbppp", "pbkbbpbp", "bbbbbbbb", "bpkbbkpb", "ppbbbbpp", "bppkpbpb", "bbbbbbbb", "pbppppbp"] },
  { id:"san_aurelio_2200", name:"San Aurelio 2200", theme:"future2200", era:"future2200", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["bbbbbbbb", "bbpbbkbb", "bbbbbbpb", "bkbbbbbb", "bbbbpbbb", "bpbbbbkb", "bbbkbbbb", "bbbbbbpb"] },
  { id:"san_aurelio_2500", name:"San Aurelio 2500", theme:"future2500", era:"future2500", safe:[1,1], spray:[6,2], bizAt:[[3,1],[6,3],[2,5],[6,6]], rows:["ppxbbxpp", "pbppppbp", "ppbbbbpp", "xppbbppx", "ppbbbbpp", "pbppppbp", "ppxbbxpp", "ppwwwwpp"] }
];

/* Original Armyverse arsenal. Generic weapon classes inspired by
   classic open-world games; no copied names, art or assets.
   cat = weapon-wheel slot. price 0 = starter / not sold. */
var WEAPON_CATS = [
  { id: 'melee', name: 'Melee', key: '1' },
  { id: 'handgun', name: 'Handguns', key: '2' },
  { id: 'smg', name: 'SMGs', key: '3' },
  { id: 'shotgun', name: 'Shotguns', key: '4' },
  { id: 'rifle', name: 'Rifles', key: '5' },
  { id: 'sniper', name: 'Snipers', key: '6' },
  { id: 'heavy', name: 'Heavy', key: '7' },
  { id: 'thrown', name: 'Thrown', key: '8' },
  { id: 'special', name: 'Special', key: '9' }
];
var WEAPONS = [
  { id: 'fists', name: 'Fists', cat: 'melee', melee: true, dmg: 16, rate: 0.38, range: 52, ammoMax: 0, price: 0, knock: 90, color: '#ffffff', desc: 'Punch people. Always ready.' },
  { id: 'bat', name: 'Baseball Bat', cat: 'melee', melee: true, dmg: 30, rate: 0.55, range: 62, ammoMax: 0, price: 250, knock: 260, color: '#e8c98a', desc: 'Big swing, big knockback.' },
  { id: 'knife', name: 'Knife', cat: 'melee', melee: true, dmg: 42, rate: 0.32, range: 50, ammoMax: 0, price: 600, knock: 60, color: '#cfd8e3', desc: 'Fast and quiet.' },
  { id: 'machete', name: 'Machete', cat: 'melee', melee: true, dmg: 55, rate: 0.5, range: 64, ammoMax: 0, price: 1400, knock: 140, color: '#b8e6c8', desc: 'Heavy jungle blade.' },
  { id: 'stun_baton', name: 'Stun Baton', cat: 'melee', melee: true, dmg: 8, rate: 0.45, range: 56, ammoMax: 0, price: 1800, knock: 80, stun: 3.5, color: '#7ad7ff', desc: 'Drops people without killing them.' },
  { id: 'pistol', name: 'Pistol', cat: 'handgun', dmg: 16, rate: 0.28, speed: 900, range: 540, spread: 0.035, pellets: 1, auto: false, ammoMax: 96, price: 900, ammoPrice: 2, color: '#ffe27a', desc: 'Reliable starter handgun.' },
  { id: 'revolver', name: 'Revolver', cat: 'handgun', dmg: 42, rate: 0.62, speed: 1050, range: 620, spread: 0.018, pellets: 1, auto: false, ammoMax: 48, price: 2400, ammoPrice: 5, knock: 120, color: '#ffd9a0', desc: 'Slow, heavy, hits like a truck.' },
  { id: 'heavy_pistol', name: 'Heavy Pistol', cat: 'handgun', dmg: 28, rate: 0.36, speed: 980, range: 580, spread: 0.025, pellets: 1, auto: false, ammoMax: 72, price: 3200, ammoPrice: 4, color: '#ffb37a', desc: 'Bigger rounds, bigger kick.' },
  { id: 'machine_pistol', name: 'Machine Pistol', cat: 'handgun', dmg: 12, rate: 0.075, speed: 920, range: 460, spread: 0.09, pellets: 1, auto: true, ammoMax: 200, price: 4200, ammoPrice: 1.5, color: '#fff0a0', desc: 'Full-auto pocket spray.' },
  { id: 'smg', name: 'SMG', cat: 'smg', dmg: 11, rate: 0.095, speed: 950, range: 500, spread: 0.075, pellets: 1, auto: true, ammoMax: 240, price: 2200, ammoPrice: 1.2, color: '#ffd24a', desc: 'Fast fire for close fights and drive-bys.' },
  { id: 'compact_smg', name: 'Compact SMG', cat: 'smg', dmg: 14, rate: 0.11, speed: 980, range: 540, spread: 0.055, pellets: 1, auto: true, ammoMax: 220, price: 4600, ammoPrice: 2, color: '#ffe98a', desc: 'Tighter spread, harder hits.' },
  { id: 'shotgun', name: 'Pump Shotgun', cat: 'shotgun', dmg: 9, rate: 0.72, speed: 860, range: 310, spread: 0.17, pellets: 6, auto: false, ammoMax: 48, price: 3200, ammoPrice: 5, knock: 160, color: '#ffb04a', desc: 'Six pellets up close.' },
  { id: 'sawn_shotgun', name: 'Sawn-Off Shotgun', cat: 'shotgun', dmg: 11, rate: 0.55, speed: 820, range: 240, spread: 0.24, pellets: 7, auto: false, ammoMax: 40, price: 3800, ammoPrice: 5, knock: 220, color: '#ff9a5a', desc: 'Wide blast, short reach.' },
  { id: 'combat_shotgun', name: 'Combat Shotgun', cat: 'shotgun', dmg: 10, rate: 0.38, speed: 900, range: 360, spread: 0.13, pellets: 6, auto: false, ammoMax: 72, price: 7600, ammoPrice: 6, knock: 150, color: '#ffc46a', desc: 'Fast pump, military punch.' },
  { id: 'auto_shotgun', name: 'Auto Shotgun', cat: 'shotgun', dmg: 8, rate: 0.22, speed: 880, range: 330, spread: 0.16, pellets: 5, auto: true, ammoMax: 90, price: 12500, ammoPrice: 7, knock: 120, color: '#ffd98a', desc: 'Hold fire and clear the room.' },
  { id: 'rifle', name: 'Assault Rifle', cat: 'rifle', dmg: 22, rate: 0.14, speed: 1150, range: 720, spread: 0.04, pellets: 1, auto: true, ammoMax: 240, price: 5200, ammoPrice: 3, color: '#ff8a5a', desc: 'Full-auto all-rounder.' },
  { id: 'carbine', name: 'Carbine Rifle', cat: 'rifle', dmg: 26, rate: 0.16, speed: 1200, range: 780, spread: 0.022, pellets: 1, auto: true, ammoMax: 220, price: 7800, ammoPrice: 3.5, color: '#ffa07a', desc: 'Accurate at long range.' },
  { id: 'battle_rifle', name: 'Battle Rifle', cat: 'rifle', dmg: 38, rate: 0.3, speed: 1300, range: 860, spread: 0.015, pellets: 1, auto: false, ammoMax: 140, price: 9800, ammoPrice: 5, pierce: 1, color: '#ffb08a', desc: 'Semi-auto, punches through one target.' },
  { id: 'marksman', name: 'Marksman Rifle', cat: 'sniper', dmg: 55, rate: 0.7, speed: 1500, range: 1050, spread: 0.006, pellets: 1, auto: false, ammoMax: 60, price: 11000, ammoPrice: 8, pierce: 1, color: '#a0e8ff', desc: 'Fast scoped shots.' },
  { id: 'sniper', name: 'Sniper Rifle', cat: 'sniper', dmg: 110, rate: 1.25, speed: 1800, range: 1400, spread: 0.002, pellets: 1, auto: false, ammoMax: 36, price: 14500, ammoPrice: 14, pierce: 2, color: '#7ad7ff', desc: 'One shot, very long reach.' },
  { id: 'lmg', name: 'Light Machine Gun', cat: 'heavy', dmg: 18, rate: 0.085, speed: 1100, range: 680, spread: 0.085, pellets: 1, auto: true, ammoMax: 400, price: 13500, ammoPrice: 2.5, color: '#ffd76a', desc: 'Huge ammo belt, heavy spray.' },
  { id: 'minigun', name: 'Minigun', cat: 'heavy', dmg: 14, rate: 0.045, speed: 1150, range: 620, spread: 0.11, pellets: 1, auto: true, ammoMax: 600, price: 32000, ammoPrice: 2, color: '#ffe14a', desc: 'A storm of bullets. Very wanted.' },
  { id: 'grenade_launcher', name: 'Grenade Launcher', cat: 'heavy', dmg: 70, rate: 0.9, speed: 620, range: 560, spread: 0.02, pellets: 1, auto: false, ammoMax: 24, price: 19000, ammoPrice: 45, blast: 95, color: '#ffb04a', desc: 'Lobbed shells that explode.' },
  { id: 'rpg', name: 'Rocket Launcher', cat: 'heavy', dmg: 120, rate: 1.4, speed: 760, range: 900, spread: 0.008, pellets: 1, auto: false, ammoMax: 16, price: 26000, ammoPrice: 90, blast: 130, color: '#ff7a4a', desc: 'Rockets. Cars fear this.' },
  { id: 'grenade', name: 'Grenade', cat: 'thrown', thrown: true, dmg: 80, rate: 0.8, speed: 520, range: 380, spread: 0.02, pellets: 1, auto: false, ammoMax: 20, price: 1500, ammoPrice: 35, blast: 105, fuse: 0.75, color: '#a8e68a', desc: 'Throw, wait, boom.' },
  { id: 'molotov', name: 'Molotov', cat: 'thrown', thrown: true, dmg: 25, rate: 0.8, speed: 500, range: 360, spread: 0.02, pellets: 1, auto: false, ammoMax: 20, price: 1200, ammoPrice: 25, blast: 70, burn: 4, fuse: 0.55, color: '#ff9a3a', desc: 'Leaves a patch of fire.' },
  { id: 'sticky', name: 'Sticky Bomb', cat: 'thrown', thrown: true, dmg: 95, rate: 0.7, speed: 540, range: 400, spread: 0.015, pellets: 1, auto: false, ammoMax: 16, price: 5200, ammoPrice: 60, blast: 110, fuse: 1.1, color: '#ff6a8a', desc: 'Sticks, then explodes.' },
  { id: 'flare', name: 'Flare Gun', cat: 'special', dmg: 20, rate: 0.8, speed: 650, range: 700, spread: 0.03, pellets: 1, auto: false, ammoMax: 24, price: 2000, ammoPrice: 12, burn: 3, color: '#ff5a3a', desc: 'Burning signal flare. Lights the night.' },
  { id: 'stun_gun', name: 'Stun Gun', cat: 'special', dmg: 5, rate: 0.9, speed: 800, range: 320, spread: 0.02, pellets: 1, auto: false, ammoMax: 30, price: 3400, ammoPrice: 10, stun: 4, color: '#7ad7ff', desc: 'Non-lethal takedown.' },
  { id: 'akimbo_pistols', name: 'Akimbo Pistols', cat: 'handgun', dmg: 14, rate: 0.16, speed: 920, range: 500, spread: 0.07, pellets: 1, auto: false, ammoMax: 160, price: 6800, ammoPrice: 2, akimbo: true, color: '#ffe98a', desc: 'One in each hand, alternating fire.' },
  { id: 'akimbo_smgs', name: 'Akimbo SMGs', cat: 'smg', dmg: 10, rate: 0.06, speed: 950, range: 470, spread: 0.12, pellets: 1, auto: true, ammoMax: 360, price: 15000, ammoPrice: 1.5, akimbo: true, color: '#ffd24a', desc: 'Double spray, wild spread.' },
  { id: 'burst_rifle', name: 'Burst Rifle', cat: 'rifle', dmg: 24, rate: 0.42, speed: 1250, range: 820, spread: 0.018, pellets: 1, burst: 3, auto: false, ammoMax: 180, price: 8900, ammoPrice: 3.5, color: '#ffa87a', desc: 'Three-round burst, very accurate.' },
  { id: 'tactical_rifle', name: 'Tactical Rifle', cat: 'rifle', dmg: 30, rate: 0.22, speed: 1280, range: 880, spread: 0.012, pellets: 1, auto: false, ammoMax: 160, price: 11800, ammoPrice: 4.5, pierce: 1, color: '#b8e6a8', desc: 'Scoped semi-auto precision rifle.' },
  { id: 'crossbow', name: 'Crossbow', cat: 'special', dmg: 75, rate: 0.9, speed: 900, range: 760, spread: 0.004, pellets: 1, auto: false, ammoMax: 36, price: 8400, ammoPrice: 9, pierce: 1, quiet: true, color: '#d8c8a0', desc: 'Silent bolts, no wanted for the shot.' },
  { id: 'throwing_knife', name: 'Throwing Knives', cat: 'thrown', thrown: true, dmg: 65, rate: 0.45, speed: 820, range: 430, spread: 0.01, pellets: 1, auto: false, ammoMax: 24, price: 2600, ammoPrice: 18, quiet: true, color: '#cfd8e3', desc: 'Silent thrown blades.' },
  { id: 'claymore', name: 'Claymore Mine', cat: 'thrown', thrown: true, mine: true, dmg: 95, rate: 0.8, speed: 260, range: 150, spread: 0, pellets: 1, auto: false, ammoMax: 12, price: 4800, ammoPrice: 55, blast: 100, color: '#8aa86a', desc: 'Place it; enemies who walk close set it off.' },
  { id: 'c4', name: 'Remote Charge', cat: 'thrown', thrown: true, remote: true, dmg: 115, rate: 0.8, speed: 420, range: 330, spread: 0.015, pellets: 1, auto: false, ammoMax: 12, price: 7200, ammoPrice: 70, blast: 125, color: '#ff8a6a', desc: 'Throw it, then fire again to detonate.' },
  { id: 'flashbang', name: 'Flashbang', cat: 'thrown', thrown: true, dmg: 2, rate: 0.8, speed: 540, range: 380, spread: 0.02, pellets: 1, auto: false, ammoMax: 16, price: 1800, ammoPrice: 30, blast: 150, stun: 5, fuse: 0.6, color: '#ffffff', desc: 'Blinds and stuns everyone nearby.' },
  { id: 'smoke', name: 'Smoke Grenade', cat: 'thrown', thrown: true, dmg: 0, rate: 0.8, speed: 520, range: 360, spread: 0.02, pellets: 1, auto: false, ammoMax: 16, price: 1600, ammoPrice: 25, blast: 130, smoke: 7, fuse: 0.6, color: '#c8ccd2', desc: 'Smoke cover; police lose sight of you.' },
  { id: 'arc_cannon', name: 'Arc Cannon', cat: 'special', dmg: 90, rate: 1.1, speed: 1700, range: 1100, spread: 0.004, pellets: 1, auto: false, ammoMax: 24, price: 42000, ammoPrice: 70, pierce: 3, blast: 55, color: '#c89aff', desc: 'Experimental rail-style cannon.' }
];
/* Custom shop: tints + upgrades, bought per weapon, saved. */
var WEAPON_TINTS = [
  { id: 'stock', name: 'Stock', color: null, price: 0 },
  { id: 'gold', name: 'Gold', color: '#ffd23f', price: 5000 },
  { id: 'pink', name: 'Hot Pink', color: '#ff5aa8', price: 1500 },
  { id: 'ice', name: 'Ice Blue', color: '#7ad7ff', price: 1500 },
  { id: 'lime', name: 'Lime', color: '#9ae64a', price: 1200 },
  { id: 'purple', name: 'Royal Purple', color: '#b07aff', price: 2000 },
  { id: 'redblack', name: 'Red & Black', color: '#e23b3b', price: 2500 },
  { id: 'rainbow', name: 'Rainbow Tracer', color: '#ff8ad7', price: 6000 }
];
var WEAPON_UPGRADES = [
  { id: 'dmg', name: 'Damage', desc: '+12% damage per level', max: 3, base: 900 },
  { id: 'rate', name: 'Rapid Fire', desc: 'Fires 10% faster per level', max: 3, base: 800 },
  { id: 'mag', name: 'Big Ammo', desc: '+25% max ammo per level', max: 3, base: 600 },
  { id: 'grip', name: 'Steady Grip', desc: '25% less spread per level', max: 3, base: 700 },
  { id: 'scope', name: 'Scope', desc: '+15% range, tighter spread per level', max: 3, base: 850 },
  { id: 'suppressor', name: 'Suppressor', desc: 'Quieter: less wanted + peds notice less', max: 1, base: 2200 },
  { id: 'extmag', name: 'Extended Mag', desc: '+40% max ammo per level', max: 2, base: 750 },
  { id: 'laser', name: 'Laser Sight', desc: 'Aim assist reaches farther', max: 2, base: 650 }
];
/* Single-player streak rewards (original): earn by defeating
   enemies without dying. Press T / STREAK to use the best ready. */
var STREAKS = [
  { id: 'supply', name: 'Supply Drop', need: 3, desc: 'Full ammo for current weapon + $250' },
  { id: 'armor', name: 'Armor Drop', need: 5, desc: 'Full armor + heal' },
  { id: 'support', name: 'Street Support', need: 8, desc: 'Blast + stun enemies around you' },
  { id: 'air', name: 'Air Strike', need: 12, desc: 'Big explosions on nearby enemies' }
];

var VEHICLES = {
  sedan: { name: 'Sedan', w: 46, h: 24, accel: 270, max: 300, rev: 130, turn: 2.9, hp: 120, price: 2500, colors: ['#d9dde2', '#7f8fa6', '#b04a3a', '#3e6b8f', '#e7e2d3', '#4a4f57'] },
  sports: { name: 'Sports', w: 48, h: 23, accel: 400, max: 440, rev: 150, turn: 3.15, hp: 100, price: 18000, colors: ['#e23b3b', '#f2c21b', '#2e8df2', '#f5f5f5', '#8e2be2', '#1fd18a'] },
  muscle: { name: 'Muscle', w: 50, h: 25, accel: 350, max: 400, rev: 140, turn: 2.65, hp: 135, price: 9500, colors: ['#1f6f4a', '#c92f2f', '#2a2f3a', '#e8a020', '#5a2ea6'] },
  suv: { name: 'SUV', w: 52, h: 27, accel: 250, max: 300, rev: 120, turn: 2.6, hp: 160, price: 5000, colors: ['#2f3a45', '#6b6f75', '#8a3b2f', '#e6e1d5', '#38576b'] },
  bike: { name: 'Street Bike', w: 30, h: 13, accel: 360, max: 360, rev: 90, turn: 3.7, hp: 55, price: 1800, colors: ['#e23b3b', '#222831', '#f2f2f2', '#2e8df2', '#f2c21b'] },
  truck: { name: 'Box Truck', w: 66, h: 28, accel: 210, max: 250, rev: 100, turn: 2.15, hp: 240, price: 7000, colors: ['#e8e8e8', '#c98f2a', '#3b6ea5', '#7a4a2f'] },
  hover: { name: 'Hover Car', w: 50, h: 26, accel: 420, max: 520, rev: 170, turn: 3.2, hp: 140, price: 45000, hover: true, colors: ['#5ff2ff','#b07aff','#ff5fd2','#2affc8','#ffd23f','#f2f2f2'] },
  classic: { name: 'Classic 1925', w: 50, h: 25, accel: 220, max: 240, rev: 90, turn: 2.4, hp: 110, price: 4000, colors: ['#2a2a2a','#5a3a2a','#3a4a3a','#6a2a2a'] },
  police: { name: 'Police Cruiser', w: 48, h: 24, accel: 360, max: 410, rev: 140, turn: 2.95, hp: 150, price: 0, colors: ['#f2f2f2'], cop: true }
};

var GUN_SHOP = WEAPONS.filter(function (w) { return w.price > 0; }).map(function (w) { return { id: w.id, price: w.price }; });
var AMMO_PRICE = {};
WEAPONS.forEach(function (w) { if (w.ammoPrice) AMMO_PRICE[w.id] = w.ammoPrice; });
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

/* Character creator (original): woman / man, human / alien /
   creature, everything customizable, saved with the profile. */
var CHARACTER_OPTIONS = {
  gender: [['woman', 'Woman'], ['man', 'Man']],
  species: [['human','Human'],['alien','Alien'],['creature','Creature'],['werewolf','Werewolf'],['vampire','Vampire'],['hybrid','Hybrid'],['witch','Witch'],['fairy','Fairy'],['ghost','Ghost'],['dragonkin','Dragonkin'],['angel','Angel'],['mermaid','Mermaid']],
  body: [['slim', 'Slim'], ['average', 'Average'], ['athletic', 'Athletic'], ['curvy', 'Curvy'], ['big', 'Big & Strong'], ['small', 'Small']],
  hairStyle: [['dreads', 'Dreadlocks'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['curly', 'Curly / Afro'], ['braids', 'Braids'], ['mohawk', 'Mohawk'], ['short', 'Short'], ['buzz', 'Buzz Cut'], ['bald', 'Bald'], ['spikes', 'Spikes']],
  face: [['friendly', 'Friendly'], ['cool', 'Cool'], ['serious', 'Serious'], ['happy', 'Happy'], ['tough', 'Tough'], ['mysterious', 'Mysterious']],
  eyes: [['round', 'Round'], ['almond', 'Almond'], ['big', 'Big'], ['narrow', 'Narrow'], ['alien', 'Alien'], ['glow', 'Glowing']],
  top: [['hoodie', 'Hoodie'], ['tee', 'T-Shirt'], ['jacket', 'Jacket'], ['dress', 'Dress'], ['suit', 'Suit'], ['tank', 'Tank Top'], ['sweater', 'Sweater'], ['armor', 'Street Armor']],
  bottom: [['pants', 'Pants'], ['jeans', 'Jeans'], ['shorts', 'Shorts'], ['skirt', 'Skirt'], ['leggings', 'Leggings'], ['cargo', 'Cargo Pants']],
  accessory: [['none', 'None'], ['glasses', 'Glasses'], ['shades', 'Sunglasses'], ['cap', 'Cap'], ['hat', 'Hat'], ['chain', 'Gold Chain'], ['earrings', 'Earrings'], ['mask', 'Mask'], ['headphones', 'Headphones']],
  trait: [['none', 'None'], ['antenna', 'Antennae'], ['horns', 'Horns'], ['ears', 'Long Ears'], ['tail', 'Tail'], ['wings', 'Wings'], ['fins', 'Fins'], ['spots', 'Spots']]
};
var CHARACTER_COLORS = {
  skin: ['#f0c9a0', '#e0b48a', '#c98f6a', '#8d5a3c', '#6f4a30', '#4a2f22', '#7ad7a0', '#4ac98a', '#7ab8ff', '#b07aff', '#ff8ad7', '#c8ccd2'],
  hair: ['#241c17', '#000000', '#5a3a22', '#a86a32', '#e8c98a', '#c92f2f', '#e23b8a', '#2e8df2', '#7a3aff', '#1fd18a', '#f2f2f2', '#ff8a3a'],
  eyes: ['#3a2a1a', '#5a3a22', '#2e6b3a', '#2e8df2', '#7ad7ff', '#b07aff', '#e23b3b', '#ffd23f'],
  top: ['#2e7fd6', '#111111', '#e23b3b', '#ff5aa8', '#7a3aff', '#1fd18a', '#ffd23f', '#f2f2f2', '#e07a3a', '#3ab8b0'],
  bottom: ['#2b2f3a', '#3a5a8a', '#111111', '#e23b3b', '#f2f2f2', '#5a3a6a', '#3a6b4a', '#c98a5a'],
  shoes: ['#ffffff', '#111111', '#e23b3b', '#2e8df2', '#ffd23f', '#ff5aa8'],
  accessory: ['#ffd23f', '#111111', '#e23b3b', '#2e8df2', '#f2f2f2', '#ff5aa8']
};
function defaultCharacter() {
  return {
    name: 'Solo', gender: 'woman', species: 'human', body: 'average',
    skin: '#c98f6a', hairStyle: 'dreads', hairColor: '#241c17',
    face: 'friendly', eyes: 'round', eyeColor: '#3a2a1a',
    top: 'hoodie', topColor: '#2e7fd6', bottom: 'pants', bottomColor: '#2b2f3a',
    shoes: '#ffffff', accessory: 'glasses', accessoryColor: '#111111', trait: 'none'
  };
}

/* Pets (original): adopt, name, color, feed, play, follow, home. */
var PET_TYPES = [
  { id: 'dog', icon: '🐶', name: 'Dog', price: 800, speed: 185, size: 11, desc: 'Loyal best friend. Follows everywhere.' },
  { id: 'cat', icon: '🐱', name: 'Cat', price: 650, speed: 175, size: 9, desc: 'Independent, naps, still follows you.' },
  { id: 'bird', icon: '🦜', name: 'Parrot', price: 900, speed: 230, size: 8, fly: true, desc: 'Flies beside you.' },
  { id: 'rabbit', icon: '🐰', name: 'Rabbit', price: 500, speed: 200, size: 8, hop: true, desc: 'Hops along happily.' },
  { id: 'fox', icon: '🦊', name: 'Fox', price: 1500, speed: 205, size: 10, desc: 'Clever orange shadow.' },
  { id: 'turtle', icon: '🐢', name: 'Turtle', price: 700, speed: 120, size: 10, desc: 'Slow, steady, adorable.' },
  { id: 'frog', icon: '🐸', name: 'Frog', price: 450, speed: 170, size: 8, hop: true, desc: 'Boing. Boing. Boing.' },
  { id: 'bear_cub', icon: '🐻', name: 'Bear Cub', price: 3500, speed: 180, size: 13, desc: 'A cuddly little cub. Tough, but cuddles.' },
  { id: 'alien_blob', icon: '👾', name: 'Alien Blob', price: 4000, speed: 190, size: 10, alien: true, desc: 'Squishy friend from the stars.' },
  { id: 'alien_dragon', icon: '🐉', name: 'Alien Dragon', price: 9000, speed: 250, size: 12, fly: true, alien: true, desc: 'Tiny dragon, big wings.' },
  { id: 'star_creature', icon: '⭐', name: 'Star Creature', price: 6500, speed: 215, size: 10, alien: true, desc: 'Glows softly at night.' },
  { id: 'robot_pet', icon: '🤖', name: 'Robot Pet', price: 7500, speed: 195, size: 10, alien: true, desc: 'Beeps, boops, follows.' }
];
var PET_COLORS = ['#c98a5a', '#8a5a3a', '#f2f2f2', '#222831', '#e8a020', '#ff8ad7', '#7ad7ff', '#7ad7a0', '#b07aff', '#e23b3b', '#ffd23f', '#3ab8b0'];
var PET_ACCESSORIES = [['none', 'None'], ['collar', 'Collar'], ['bow', 'Bow'], ['hat', 'Tiny Hat'], ['glasses', 'Glasses'], ['cape', 'Cape'], ['crown', 'Crown']];
function petType(id) { for (var i = 0; i < PET_TYPES.length; i++) if (PET_TYPES[i].id === id) return PET_TYPES[i]; return PET_TYPES[0]; }

/* Eras & portals (Solo): beyond space-time, dinosaur, myth,
   gods war, goddess war, past, present, future, alien. All original. */
var ERAS = [
  { id:'continuum', year:-1000000000000, when:'Before time itself', name:'Beyond Space-Time', map:'continuum_age', desc:'Before you existed: see your young parents, and your future self and children.' },
  { id:'dinosaur', year:-100000000, when:'100,000,000 BC', name:'Dinosaur Age', map:'dinosaur_age', desc:'Giant dinosaurs, cave homes, jungle rivers. No cars yet.' },
  { id:"stone", year:-10000, when:"10,000 BC", name:"Stone Age", map:"stone_age", desc:"First villages: cave homes, campfires, hunters and cave paintings. No cars." },
  { id:"bronze", year:-3000, when:"3000 BC", name:"Bronze Age", map:"bronze_age", desc:"First metal: bronze smiths, markets and mud-brick towns." },
  { id:"sun_kingdom", year:-2500, when:"2500 BC", name:"Sun Kingdom", map:"sun_kingdom", desc:"Ancient river kingdom of pyramids, sun temples and golden barges (original)." },
  { id:'myth', year:-1200, when:'1200 BC', name:'Myth Age', map:'myth_age', desc:'Temples, heroes and mythical beasts.' },
  { id:"iron", year:-1100, when:"1100 BC", name:"Iron Age", map:"iron_age", desc:"Iron forges, hill forts and first steel-strong tools." },
  { id:'gods_war', year:-800, when:'800 BC', name:'Gods War', map:'gods_war', desc:'Two god armies clash over sky temples. Pick a side, or stop the war.' },
  { id:'goddess_war', year:-700, when:'700 BC', name:'Goddess War', map:'goddess_war', desc:'Goddess queens, moon temples and starlight warriors.' },
  { id:"marble_coast", year:-500, when:"500 BC", name:"Marble Coast", map:"marble_coast", desc:"Ancient marble city of columns, plays, sports and sea trade (original)." },
  { id:"eagle_empire", year:-100, when:"100 BC", name:"Eagle Empire", map:"eagle_empire", desc:"Ancient empire city of roads, baths, arenas and aqueducts (original)." },
  { id:"medieval", year:1200, when:"AD 1200", name:"Castle Kingdom", map:"medieval", desc:"Castles, knights, markets and dragon tales." },
  { id:"renaissance", year:1500, when:"AD 1500", name:"Art City", map:"renaissance", desc:"Painters, inventors, printing presses and great domes." },
  { id:"wild_west", year:1880, when:"AD 1880", name:"Wild West", map:"wild_west", desc:"Dusty frontier town: horses, trains, saloons and gold rush dreams." },
  { id:"victorian", year:1895, when:"AD 1895", name:"Lamp City", map:"victorian", desc:"Gas lamps, steam trains, brick streets and invention fairs." },
  { id:'past', year:1925, when:'AD 1925', name:'1925 Past', map:'san_aurelio_1925', desc:'Old San Aurelio: classic cars, family streets.' },
  { id:"fifties", year:1955, when:"AD 1955", name:"San Aurelio 1955", map:"san_aurelio_1955", desc:"Diners, jukeboxes, classic cars and drive-in movies." },
  { id:"eighties", year:1985, when:"AD 1985", name:"San Aurelio 1985", map:"san_aurelio_1985", desc:"Arcades, neon, boomboxes and video stores." },
  { id:'present', year:2026, when:'AD 2026 (today)', name:'Today', map:'centro', desc:'San Aurelio today.' },
  { id:"future2050", year:2050, when:"AD 2050", name:"San Aurelio 2050", map:"san_aurelio_2050", desc:"Green towers, robot helpers, solar roads and early hover cars." },
  { id:'future', year:2099, when:'AD 2099', name:'2099 Future', map:'san_aurelio_2099', desc:'Hover cars, glowing towers, your future self and children.' },
  { id:"future2200", year:2200, when:"AD 2200", name:"San Aurelio 2200", map:"san_aurelio_2200", desc:"Sky cities, star elevators and your great-grandchildren's world." },
  { id:"future2500", year:2500, when:"AD 2500", name:"San Aurelio 2500", map:"san_aurelio_2500", desc:"A city among the stars: portal gates, moon gardens and star ships." },
  { id:'alien', year:3000, when:'Beyond 2099, among the stars', name:'Alien Planet', map:'xeno_prime', desc:'Xeno Prime and glowing districts beyond Earth.' }
];
var PORTALS = {
  centro:{ to:'xeno_prime', label:'Portal to Xeno Prime (alien planet)' },
  plataforma_9:{ to:'continuum_age', label:'Time machine: beyond space-time, before you existed' },
  continuum_age:{ to:'dinosaur_age', label:'Portal to the Dinosaur Age' },
  dinosaur_age:{ to:'stone_age', label:'Portal to the Stone Age (10,000 BC)' },
  stone_age:{ to:'bronze_age', label:'Portal to the Bronze Age (3000 BC)' },
  bronze_age:{ to:'sun_kingdom', label:'Portal to the Sun Kingdom (2500 BC)' },
  sun_kingdom:{ to:'myth_age', label:'Portal to the Myth Age (1200 BC)' },
  myth_age:{ to:'iron_age', label:'Portal to the Iron Age (1100 BC)' },
  iron_age:{ to:'gods_war', label:'Portal to the Gods War (800 BC)' },
  gods_war:{ to:'goddess_war', label:'Portal to the Goddess War (700 BC)' },
  goddess_war:{ to:'marble_coast', label:'Portal to the Marble Coast (500 BC)' },
  marble_coast:{ to:'eagle_empire', label:'Portal to the Eagle Empire (100 BC)' },
  eagle_empire:{ to:'medieval', label:'Portal to the Castle Kingdom (AD 1200)' },
  medieval:{ to:'renaissance', label:'Portal to Art City (AD 1500)' },
  renaissance:{ to:'wild_west', label:'Portal to the Wild West (AD 1880)' },
  wild_west:{ to:'victorian', label:'Portal to Lamp City (AD 1895)' },
  victorian:{ to:'san_aurelio_1925', label:'Time portal to 1925' },
  san_aurelio_1925:{ to:'san_aurelio_1955', label:'Time portal to 1955' },
  san_aurelio_1955:{ to:'san_aurelio_1985', label:'Time portal to 1985' },
  san_aurelio_1985:{ to:'san_aurelio_2050', label:'Time portal to 2050' },
  san_aurelio_2050:{ to:'san_aurelio_2099', label:'Time portal to 2099' },
  san_aurelio_2099:{ to:'san_aurelio_2200', label:'Time portal to 2200' },
  san_aurelio_2200:{ to:'san_aurelio_2500', label:'Time portal to 2500' },
  san_aurelio_2500:{ to:'xeno_prime', label:'Portal gate to Xeno Prime (alien planet)' },
  xeno_prime:{ to:'centro', label:'Portal back to Earth (Centro)' },
  crystal_wastes:{ to:'nebula_port', label:'Portal to Nebula Port' },
  nebula_port:{ to:'glow_forest', label:'Portal to Glow Forest' },
  glow_forest:{ to:'crystal_wastes', label:'Portal to Crystal Wastes' }
};
var ERA_MISSIONS = [
  { era:'continuum', name:'Before You Existed', desc:'Meet your young mom and dad before you were born. Be kind: choices here echo into rebirth.' },
  { era:'continuum', name:'Advice From Tomorrow', desc:'Ask your future self and future children for advice. It changes with your choices and endings.' },
  { era:'dinosaur', name:'Dinosaur Age: First Footprints', desc:'Walk with the giant dinosaurs and help the cave families.' },
  { era:'dinosaur', name:'Dinosaur Age: Egg Rescue', desc:'Carry a lost dinosaur egg back to its nest by the river.' },
  { era:'myth', name:'Myth Age: Temple of Heroes', desc:'Earn a hero name at the temple and calm a mythical beast.' },
  { era:'myth', name:'Myth Age: River Blessing', desc:'Bring river flowers to the temple steps.' },
  { era:'gods_war', name:'Gods War: Sky Truce', desc:'Carry a truce banner between the two god armies.' },
  { era:'gods_war', name:'Gods War: Storm Temple', desc:'Light the storm temple braziers to end the thunder.' },
  { era:'goddess_war', name:'Goddess War: Moon Truce', desc:'Bring moon flowers to both goddess queens.' },
  { era:'goddess_war', name:'Goddess War: Starlight Shield', desc:'Raise the starlight shield over the moon temple.' },
  { era:'past', name:'1925: First Wheels', desc:'Drive a Classic 1925 car in old San Aurelio.' },
  { era:'future', name:'2099: Sky Commute', desc:'Fly a hover car over future San Aurelio.' },
  { era:'future', name:'2099: Family Tomorrow', desc:'Visit your future self and future children in the glowing city.' },
  { era:'alien', name:'Xeno Prime Arrival', desc:'Step through the portal and meet the aliens.' },
  { era:"stone", name:"Stone Age: First Fire", desc:"Carry fire from the campfire to a cold cave home." },
  { era:"stone", name:"Stone Age: Cave Painting", desc:"Help the cave painter finish the great hunt wall." },
  { era:"bronze", name:"Bronze Age: First Bell", desc:"Help the smith cast the town's first bronze bell." },
  { era:"bronze", name:"Bronze Age: Market Day", desc:"Guard the traders' bronze from market thieves." },
  { era:"sun_kingdom", name:"Sun Kingdom: Pyramid Steps", desc:"Carry sun stones up the pyramid steps before noon." },
  { era:"sun_kingdom", name:"Sun Kingdom: Golden Barge", desc:"Ride the river barge and stop tomb robbers." },
  { era:"iron", name:"Iron Age: Hot Forge", desc:"Keep the forge fire hot while the smith works." },
  { era:"iron", name:"Iron Age: Hill Fort", desc:"Help the fort guards watch the valley road." },
  { era:"marble_coast", name:"Marble Coast: Marble Games", desc:"Race and wrestle in the marble games." },
  { era:"marble_coast", name:"Marble Coast: Sea Trade", desc:"Help sailors load olive oil for the sea trade." },
  { era:"eagle_empire", name:"Eagle Empire: Arena Day", desc:"Win the crowd in the great arena." },
  { era:"eagle_empire", name:"Eagle Empire: Aqueduct", desc:"Fix the aqueduct so water reaches the baths." },
  { era:"medieval", name:"Castle Kingdom: Knight's Quest", desc:"Ride out with the knights to clear the king's road." },
  { era:"medieval", name:"Castle Kingdom: Castle Feast", desc:"Help the bakers prepare the castle feast." },
  { era:"renaissance", name:"Art City: Great Painting", desc:"Help the painter finish the great dome painting." },
  { era:"renaissance", name:"Art City: Flying Machine", desc:"Test the inventor's flying machine over the river." },
  { era:"wild_west", name:"Wild West: Train Arrival", desc:"Guard the train when it rolls into town." },
  { era:"wild_west", name:"Wild West: Gold Rush", desc:"Pan for gold and guard your claim." },
  { era:"victorian", name:"Lamp City: Lamp Lighting", desc:"Light every gas lamp before the fog rolls in." },
  { era:"victorian", name:"Lamp City: Steam Train", desc:"Ride the steam train across Lamp City." },
  { era:"fifties", name:"1955: Drive-In Movie", desc:"Help set up the drive-in movie night." },
  { era:"fifties", name:"1955: Classic Car Show", desc:"Polish a classic car for the big show." },
  { era:"eighties", name:"1985: Arcade Championship", desc:"Beat the arcade champion's high score." },
  { era:"eighties", name:"1985: Skate Race", desc:"Race skaters through neon San Aurelio." },
  { era:"future2050", name:"2050: Robot Helper", desc:"Help a robot helper learn the city." },
  { era:"future2050", name:"2050: First Hover", desc:"Test an early hover car over the solar roads." },
  { era:"future2200", name:"2200: Star Elevator", desc:"Ride the star elevator above the clouds." },
  { era:"future2200", name:"2200: Future Family", desc:"Meet your future great-grandchildren." },
  { era:"future2500", name:"2500: Portal Gate", desc:"Open the portal gate to the stars." },
  { era:"future2500", name:"2500: Moon Garden", desc:"Plant moon flowers in the star garden." },
  { era:'present', name:'Home Again', desc:'Return to today and keep your life going.' }
];
/* Era people (Solo): who walks each age, and what they wear. */
var ERA_PEOPLE = {
  stone:{ names:["Hunter", "Gatherer", "Cave Painter", "Fire Keeper"], shirts:["#8a6544", "#6e5638", "#a07a4e"], pants:"#5e4a30" },
  bronze:{ names:["Bronze Smith", "Trader", "Town Guard", "Market Keeper"], shirts:["#b08a52", "#8a683e", "#c49a5e"], pants:"#5e4a30" },
  sun_kingdom:{ names:["Sun Priest", "Scribe", "Barge Captain", "River Farmer"], shirts:["#f2e6d0", "#e8cc96", "#ffd23f"], pants:"#a8834f" },
  iron:{ names:["Iron Smith", "Fort Guard", "Farmer", "Coal Carrier"], shirts:["#5a5e56", "#7a4a2e", "#8a8d82"], pants:"#3e3a34" },
  marble_coast:{ names:["Athlete", "Actor", "Sailor", "Thinker"], shirts:["#f2ecd8", "#ffffff", "#7ab8d9"], pants:"#8a7350" },
  eagle_empire:{ names:["Road Builder", "Bath Keeper", "Arena Star", "Coin Keeper"], shirts:["#a83a3a", "#c9b48a", "#8a2f2f"], pants:"#5e4a30" },
  medieval:{ names:["Knight", "Baker", "Blacksmith", "Bard"], shirts:["#7a3a3a", "#3a5a8a", "#8a7350"], pants:"#4a3a2a" },
  renaissance:{ names:["Painter", "Inventor", "Printer", "Sculptor"], shirts:["#7a3a6e", "#2e7a7a", "#c27a52"], pants:"#4a3a2a" },
  wild_west:{ names:["Cowhand", "Train Conductor", "Shopkeeper", "Sheriff"], shirts:["#8a5a3a", "#5a7a9a", "#a83a3a"], pants:"#4a3826" },
  victorian:{ names:["Lamp Lighter", "Inventor", "Train Driver", "Tea Keeper"], shirts:["#3a3a4a", "#6a3a5a", "#2e5a5a"], pants:"#2a2a34" },
  fifties:{ names:["Diner Cook", "Mechanic", "Dancer", "Soda Keeper"], shirts:["#e08a7a", "#7ab8d9", "#f2d98a"], pants:"#3a4a6a" },
  eighties:{ names:["Arcade Champion", "DJ", "Skater", "Video Keeper"], shirts:["#e23b8a", "#2e8df2", "#ffd23f"], pants:"#2b2f3a" },
  future2050:{ names:["Engineer", "Robot Helper", "Gardener", "Hover Tester"], shirts:["#5ff2ff", "#7ad7a0", "#f2f2f2"], pants:"#2a3a4a" },
  future2200:{ names:["Sky Pilot", "Star Engineer", "Future Grandchild", "Cloud Keeper"], shirts:["#5ff2ff", "#b07aff", "#ffd23f"], pants:"#1a2438" },
  future2500:{ names:["Star Captain", "Portal Keeper", "Moon Gardener", "Comet Trader"], shirts:["#ff8ad7", "#5ff2ff", "#b07aff"], pants:"#241a4a" }
};
/* Young-parents family story (Solo): a gentle choice made before you
   existed. It is saved, and its bonus carries into every rebirth. */
var FAMILY_CHOICES = [
  { id:'kindness', name:'Leave a kind note', desc:'Your young parents find hope on a hard day.', rebirth:'+25 armor in every new life', armor:25, money:0, luck:0 },
  { id:'courage', name:'Cheer them on', desc:'They take the brave job interview and believe in themselves.', rebirth:'+$2,500 starting money in every new life', armor:0, money:2500, luck:0 },
  { id:'luck', name:'Hide a lucky coin', desc:'A small coin waits where only family will find it.', rebirth:'Lucky finds in every new life', armor:0, money:0, luck:1 },
  { id:'quiet', name:'Just watch, quietly', desc:'Some moments are only for remembering.', rebirth:'Peaceful heart: wanted heat cools faster', armor:0, money:0, luck:0 }
];
function familyChoice(id) { for (var i = 0; i < FAMILY_CHOICES.length; i++) if (FAMILY_CHOICES[i].id === id) return FAMILY_CHOICES[i]; return null; }
/* Future selves and future children give advice based on the life
   you have lived: family choice, endings, money, rebirths. */
function futureAdvice(sv) {
  sv = sv || {};
  var lines = [];
  var fc = familyChoice(sv.familyChoice);
  lines.push({ who:'Future You', text: fc ? 'That choice you made for Mom and Dad, "' + fc.name + '", still follows us. ' + fc.rebirth + '.' : 'Go beyond space-time first. Meet Mom and Dad young, then come back and tell me what you chose.' });
  if (sv.sagaEnding || sv.saltEnding) lines.push({ who:'Future You', text:'You finished a story and picked an ending. In the next life, try the road you did not take. I remember both.' });
  else lines.push({ who:'Future You', text:'Your story is not finished yet. Finish your missions, then choose your ending with your whole heart.' });
  lines.push({ who:'Future Daughter', text: (sv.money || 0) >= 50000 ? 'You built something real. Share a little, save a little, and rest. Money is a tool, not the boss.' : 'Do not rush being rich. Small good days add up. We are proud of you already.' });
  lines.push({ who:'Future Son', text: (sv.rebirths || 0) > 0 ? 'Every rebirth, you keep your people, your pets and your heart. That is the real treasure.' : 'When you rebirth, do not be scared. You keep your character, pets, money and family choice.' });
  lines.push({ who:'Future Child', text:'Take weekends for family. The city can wait. We remember the days you were there.' });
  return lines;
}

/* Abilities & bonded creatures (Solo): human, supernatural and
   elemental abilities, unlockable with money or by bonding with a
   creature, whose gift ability you share. Press V to use the
   equipped ability, C to cycle unlocked abilities. */
var ABILITIES = [
  { id:'speed', icon:'💨', name:'Super Speed', kind:'human', price:3000, desc:'Run much faster for a burst.' },
  { id:'strength', icon:'💪', name:'Super Strength', kind:'human', price:4000, desc:'Armor up and knock back everyone nearby.' },
  { id:'healing', icon:'💚', name:'Healing Light', kind:'supernatural', price:5000, desc:'Heal yourself and nearby people.' },
  { id:'flight', icon:'🪽', name:'Flight', kind:'supernatural', price:12000, desc:'Fly over buildings. Press V again to land.' },
  { id:'teleport', icon:'🌀', name:'Teleport', kind:'supernatural', price:10000, desc:'Blink forward through space.' },
  { id:'invisibility', icon:'👻', name:'Invisibility', kind:'supernatural', price:9000, desc:'Vanish: heat cools and people lose you.' },
  { id:'fire', icon:'🔥', name:'Fire Blast', kind:'elemental', price:7000, desc:'Ring of fire around you.' },
  { id:'ice', icon:'❄️', name:'Ice Nova', kind:'elemental', price:7000, desc:'Freeze and stun everyone nearby.' },
  { id:'lightning', icon:'⚡', name:'Lightning Strike', kind:'elemental', price:9000, desc:'Call lightning on nearby enemies.' },
  { id:'earth', icon:'🪨', name:'Earth Shield', kind:'elemental', price:6000, desc:'Stone armor wraps around you.' },
  { id:'water', icon:'🌊', name:'Water Wave', kind:'elemental', price:6000, desc:'A wave pushes everyone back and heals a little.' },
  { id:'time_slow', icon:'⏳', name:'Slow Time', kind:'supernatural', price:15000, desc:'Everyone else slows down. You do not.' }
];
function abilityDef(id) { for (var i = 0; i < ABILITIES.length; i++) if (ABILITIES[i].id === id) return ABILITIES[i]; return null; }
var BOND_CREATURES = [
  { id:'baby_dino', icon:'🦕', name:'Baby Dinosaur', era:'Dinosaur Age', price:6000, gift:'strength', desc:'Loyal and strong. Shares Super Strength.' },
  { id:'griffin', icon:'🦅', name:'Myth Griffin', era:'Myth Age', price:14000, gift:'flight', desc:'Wings of the Myth Age. Shares Flight.' },
  { id:'moon_fox', icon:'🦊', name:'Moon Fox', era:'Goddess War', price:11000, gift:'invisibility', desc:'Steps between moonbeams. Shares Invisibility.' },
  { id:'storm_dragon', icon:'🐉', name:'Storm Dragon', era:'Gods War', price:16000, gift:'lightning', desc:'Thunder in a small body. Shares Lightning.' },
  { id:'goddess_owl', icon:'🦉', name:'Goddess Owl', era:'Goddess War', price:8000, gift:'healing', desc:'Gentle moonlight. Shares Healing Light.' },
  { id:'star_blob', icon:'🌟', name:'Star Blob', era:'Beyond Space-Time', price:13000, gift:'teleport', desc:'Born between moments. Shares Teleport.' },
  { id:'river_serpent', icon:'🐍', name:'River Serpent', era:'Myth Age', price:8000, gift:'water', desc:'Sings to rivers. Shares Water Wave.' },
  { id:'ember_cub', icon:'🐻', name:'Ember Bear Cub', era:'Dinosaur Age', price:9000, gift:'fire', desc:'Warm heart, warm paws. Shares Fire Blast.' }
];
function bondCreatureDef(id) { for (var i = 0; i < BOND_CREATURES.length; i++) if (BOND_CREATURES[i].id === id) return BOND_CREATURES[i]; return null; }

/* Beings (Solo): who you can be, and who walks the city. Each being
   has a gift ability, a transformation (press X) and a weakness. */
var BEINGS = [
  { id:'human', icon:'🧑', name:'Human', gift:'speed', transform:'Second Wind', weakness:'No supernatural weakness. Heart is the power.' },
  { id:'alien', icon:'👽', name:'Alien', gift:'teleport', transform:'Star Form', weakness:'Bright Earth sunlight makes eyes glow.' },
  { id:'creature', icon:'🐾', name:'Creature', gift:'strength', transform:'Wild Form', weakness:'Loud city noise is scary.' },
  { id:'werewolf', icon:'🐺', name:'Werewolf', gift:'strength', transform:'Wolf Form', weakness:'Silver hurts. Moonlight makes you faster and stronger.' },
  { id:'vampire', icon:'🧛', name:'Vampire', gift:'invisibility', transform:'Bat Form', weakness:'Sunlight drains you slowly. Stay in shadow or go invisible.' },
  { id:'hybrid', icon:'🌙', name:'Hybrid (Werewolf + Vampire)', gift:'speed', transform:'Moon Hybrid Form', weakness:'Sunlight drains a little, silver stings, moonlight boosts you.' },
  { id:'witch', icon:'🧙', name:'Witch', gift:'fire', transform:'Spell Form', weakness:'Magic needs rest between big spells.' },
  { id:'fairy', icon:'🧚', name:'Fairy', gift:'flight', transform:'Wing Form', weakness:'Iron doors and cold rain slow your wings.' },
  { id:'ghost', icon:'👻', name:'Ghost', gift:'invisibility', transform:'Spirit Form', weakness:'Bright light makes you fade.' },
  { id:'dragonkin', icon:'🐲', name:'Dragonkin', gift:'fire', transform:'Dragon Form', weakness:'Cold water puts out your fire for a bit.' },
  { id:'angel', icon:'😇', name:'Angel', gift:'healing', transform:'Halo Form', weakness:'You cannot be cruel without losing light.' },
  { id:'mermaid', icon:'🧜', name:'Mermaid', gift:'water', transform:'Wave Form', weakness:'Dry hot days make you thirsty. Drink water.' }
];
function beingDef(id) { for (var i = 0; i < BEINGS.length; i++) if (BEINGS[i].id === id) return BEINGS[i]; return BEINGS[0]; }

/* Timeline selector (Solo): BC to AD to 2099 and beyond, in order. */
var TIMELINE = ERAS.slice().sort(function(a, b) { return a.year - b.year; });
function timelineLabel(era) { return era.when + ' — ' + era.name; }

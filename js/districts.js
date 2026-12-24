'use strict';
/* =========================================================
   Armyverse: No Limits - district & building design
   (Solo, Dec 24 2026)

   Every building in San Aurelio can be entered. This file is
   the design table behind that: what each district feels
   like, which gang claims it, what kinds of buildings fill
   it, and what people inside can do with you (talk, shop,
   work, heal, train, repair - or be robbed).

   Original design only. ES5 only, like the rest of the game.
   Loaded after js/gangs.js, before js/engine.js.
   ========================================================= */

/* Building / area kinds you can walk into. w/h = interior size.
   action = what the person inside mainly offers you. */
var BUILDING_TYPES = {
  home:      { label: 'home',      w: 460, h: 340, action: 'talk',   names: ['Palm Court Apartment', 'Seabreeze House', 'Cedar Street Home', 'Harbor View Flat', 'Marigold Cottage', 'Saltwind House'] },
  apartment: { label: 'apartment', w: 500, h: 360, action: 'talk',   names: ['Aurelio Heights', 'The Lantern Rooms', 'Casa Brisa Flats', 'North Pier Apartments', 'Jacaranda Court'] },
  store:     { label: 'corner store', w: 520, h: 360, action: 'shop', names: ['QuickStop Market', 'Dockside Deli and Grocer', 'Sunset Mini-Mart', 'Palm Row Groceries', 'Corner Basket'] },
  diner:     { label: 'diner',     w: 520, h: 360, action: 'eat',    names: ['Marlowe\'s Diner', 'Route 9 Grill', 'Blue Tile Diner', 'Harbor Skillet', 'The Salt Spoon'] },
  bar:       { label: 'bar',       w: 560, h: 380, action: 'drink',  names: ['Anchor Bar', 'The Rusty Buoy', 'Casa Verde Cantina', 'Midnight Lounge', 'The Copper Cup'] },
  pawn:      { label: 'pawn shop', w: 500, h: 350, action: 'sell',   names: ['Gold Coast Pawn', 'Second Chance Pawn', 'Ledger Loan and Trade', 'Old Town Pawn'] },
  bank:      { label: 'bank',      w: 620, h: 430, action: 'bank',   names: ['Marlowe Savings Bank', 'Casco Trust', 'San Aurelio Credit Union', 'First Harbor Bank'] },
  office:    { label: 'office',    w: 540, h: 380, action: 'job',    names: ['Aurelio Shipping Office', 'Harbor Legal', 'Solano Realty', 'City Permits Office', 'Ledger & Co.'] },
  warehouse: { label: 'warehouse', w: 600, h: 420, action: 'job',    names: ['Pier 9 Storage', 'Aurelio Freight Depot', 'Saltworks Warehouse', 'North Yard Logistics'] },
  clinic:    { label: 'clinic',    w: 500, h: 360, action: 'heal',   names: ['San Aurelio Clinic', 'Harbor Health', 'Casa Verde Medical', 'Night Nurse Clinic'] },
  gym:       { label: 'gym',       w: 540, h: 380, action: 'train',  names: ['Iron Pier Gym', 'Aurelio Boxing Club', 'Salt & Sweat Fitness', 'The Yard Gym'] },
  garage:    { label: 'garage',    w: 560, h: 400, action: 'repair', names: ['Aurelio Auto Works', 'Pier Street Garage', 'Casa Motor', 'Night Shift Customs'] },
  park:      { label: 'park',      w: 560, h: 400, action: 'talk',   names: ['Jacaranda Park', 'Harbor Green', 'Marigold Square Park', 'Palm Shade Park'] },
  plaza:     { label: 'plaza',     w: 560, h: 400, action: 'talk',   names: ['Plaza Aurelio', 'Lantern Plaza', 'Market Plaza', 'Fountain Plaza'] },
  parking:   { label: 'parking lot', w: 560, h: 400, action: 'talk', names: ['North Lot', 'Harbor Parking', 'Market Street Lot', 'Pier Parking'] }
};

/* The 16 districts. gang = territory holder (see js/gangs.js),
   null = contested / nobody claims it yet.
   mix = building kinds that fill the district, weighted by
   repeating a kind. hooks = mission / life ideas for later. */
var DISTRICTS = [
  { id: 'solara', name: 'Port Solara', gang: 'hometown_hoodrats', vibe: 'Coastal starter city: safehouse, first jobs, first car.',
    life: 'Eat, sleep, shop and learn the ropes.', crime: 'Corner stores and loaner cars.',
    mix: ['home', 'apartment', 'store', 'diner', 'garage', 'office', 'clinic', 'bar'],
    hooks: ['First shift delivery', 'Meet the Hometown Hoodrats', 'Buy your first home'] },
  { id: 'dust', name: 'Dust County', gang: 'd_hoodrats', vibe: 'Desert county roads, truck stops and long drives.',
    life: 'Diners, motels and repair garages.', crime: 'Truck cargo and stash houses.',
    mix: ['home', 'diner', 'garage', 'warehouse', 'store', 'bar', 'pawn'],
    hooks: ['Freezer truck run', 'Desert race', 'D Hoodrats road crew'] },
  { id: 'frost', name: 'Frostbay', gang: null, vibe: 'Snow harbor: quiet streets, warm diners, cold water.',
    life: 'Clinic, gym and cozy bars.', crime: 'Harbor office and boat ramp escapes.',
    mix: ['home', 'apartment', 'diner', 'clinic', 'gym', 'warehouse', 'store'],
    hooks: ['Harbor payroll', 'Winter boat escape', 'Claim Frostbay for a gang'] },
  { id: 'neon', name: 'Neon Bay', gang: 'san_hoodrats', vibe: 'Neon nightlife: clubs, arcades and bright signs.',
    life: 'Bars, diners and late-night stores.', crime: 'Club tills and supercar boosts.',
    mix: ['apartment', 'bar', 'store', 'diner', 'office', 'pawn', 'gym'],
    hooks: ['Club night job', 'Supercar delivery', 'San Hoodrats nightlife'] },
  { id: 'casco_viejo', name: 'Casco Viejo', gang: 'hometown_hoodrats', vibe: 'Old town: family streets, markets and the print shop.',
    life: 'Family homes, markets and cantinas.', crime: 'Ledger pages and old debts.',
    mix: ['home', 'home', 'store', 'diner', 'bar', 'pawn', 'office', 'clinic'],
    hooks: ['Family dinner', 'Print shop favor', 'Hometown block party'] },
  { id: 'centro', name: 'Centro', gang: null, vibe: 'Downtown plazas, offices and the exchange.',
    life: 'Offices, banks and plaza crowds.', crime: 'Vaults, data drives and penthouse keys.',
    mix: ['office', 'office', 'bank', 'apartment', 'store', 'diner', 'gym', 'clinic'],
    hooks: ['Office ladder to mayor', 'Exchange vault', 'Plaza rally'] },
  { id: 'los_muelles', name: 'Los Muelles', gang: 'd_hoodrats', vibe: 'Harbor docks: cranes, cargo and warehouses.',
    life: 'Dock jobs, bars and cheap diners.', crime: 'Bonded cargo and harbor patrol chases.',
    mix: ['warehouse', 'warehouse', 'bar', 'diner', 'garage', 'office', 'store'],
    hooks: ['Dock shift', 'Cargo lift', 'D Hoodrats dock crew'] },
  { id: 'playa_sol', name: 'Playa Sol', gang: 'san_hoodrats', vibe: 'Boardwalk resort: beach, hotels and holiday crowds.',
    life: 'Beach food, gyms and gift stores.', crime: 'Tourist tills and beach getaways.',
    mix: ['apartment', 'diner', 'store', 'bar', 'gym', 'clinic', 'home'],
    hooks: ['Boardwalk job', 'Beach race', 'San Hoodrats resort crew'] },
  { id: 'colinas_verdes', name: 'Colinas Verdes', gang: null, vibe: 'Green hills: quiet homes, parks and family life.',
    life: 'Homes, parks, clinic and school-run streets.', crime: 'Quiet house jobs, low heat.',
    mix: ['home', 'home', 'apartment', 'store', 'clinic', 'gym', 'diner'],
    hooks: ['Move the family in', 'Neighborhood watch', 'Hill house party'] },
  { id: 'cantera', name: 'Cantera', gang: 'd_hoodrats', vibe: 'Quarry and yards: trucks, stone and scrap.',
    life: 'Yard jobs and work garages.', crime: 'Scrap, trucks and quarry cash.',
    mix: ['warehouse', 'garage', 'warehouse', 'diner', 'store', 'office', 'home'],
    hooks: ['Quarry shift', 'Scrap run', 'Tow yard war'] },
  { id: 'sierra_negra', name: 'Sierra Negra', gang: null, vibe: 'Dark hills and forest roads above the city.',
    life: 'Cabins, hunting diners and clinics.', crime: 'Ridge escapes and hidden stashes.',
    mix: ['home', 'home', 'diner', 'store', 'clinic', 'garage', 'bar'],
    hooks: ['Ridge hideout', 'Forest stash', 'Sheriff chase'] },
  { id: 'ceniza', name: 'Ceniza', gang: 'san_hoodrats', vibe: 'Badlands and salt flats: wide open, few witnesses.',
    life: 'Truck diners and repair yards.', crime: 'Salt vaults and airboat docks.',
    mix: ['diner', 'garage', 'warehouse', 'store', 'home', 'bar'],
    hooks: ['Salt ledger vault', 'Badlands race', 'San Hoodrats flats crew'] },
  { id: 'marisma', name: 'Marisma', gang: 'hometown_hoodrats', vibe: 'Marsh channels, stilt houses and airboats.',
    life: 'Fishing homes and marsh markets.', crime: 'Stilt vaults and channel escapes.',
    mix: ['home', 'home', 'store', 'diner', 'warehouse', 'bar', 'clinic'],
    hooks: ['Airboat job', 'Marsh family', 'Hometown channel crew'] },
  { id: 'isla_cepo', name: 'Isla Cepo', gang: null, vibe: 'Prison island: walls, guards and one way out.',
    life: 'Visiting rooms and guard offices.', crime: 'Breakouts and contraband.',
    mix: ['office', 'clinic', 'warehouse', 'diner', 'apartment', 'store'],
    hooks: ['Visit a friend inside', 'Breakout plan', 'Guard shift job'] },
  { id: 'los_cayos', name: 'Los Cayos', gang: 'san_hoodrats', vibe: 'Island keys: boats, resorts and bright water.',
    life: 'Island homes, diners and dive stores.', crime: 'Boat cargo and resort tills.',
    mix: ['home', 'apartment', 'diner', 'store', 'bar', 'garage', 'clinic'],
    hooks: ['Island delivery', 'Boat race', 'San Hoodrats keys crew'] },
  { id: 'plataforma_9', name: 'Plataforma 9', gang: null, vibe: 'Offshore platform: work crews, cranes and secrets.',
    life: 'Crew rooms, canteen and clinic.', crime: 'Platform payroll and smuggled cargo.',
    mix: ['warehouse', 'office', 'diner', 'clinic', 'apartment', 'gym'],
    hooks: ['Platform shift', 'Payroll heist', 'Alien signal teaser'] },
  { id:'xeno_prime', name:'Xeno Prime', gang:null, planet:true, vibe:'Alien capital: glowing towers, portal plaza, hover traffic.', life:'Homes, shops, diners and work.', crime:'Portal smuggling and hover boosts.', mix:['apartment','store','diner','office','clinic','gym','garage','bar'], hooks:['Portal arrival','Hover race','Meet the locals'] },
  { id:'crystal_wastes', name:'Crystal Wastes', gang:null, planet:true, vibe:'Crystal fields and glowing alien plants.', life:'Homes, shops, diners and work.', crime:'Portal smuggling and hover boosts.', mix:['apartment','store','diner','office','clinic','gym','garage','bar'], hooks:['Portal arrival','Hover race','Meet the locals'] },
  { id:'nebula_port', name:'Nebula Port', gang:null, planet:true, vibe:'Space port on a purple sea.', life:'Homes, shops, diners and work.', crime:'Portal smuggling and hover boosts.', mix:['apartment','store','diner','office','clinic','gym','garage','bar'], hooks:['Portal arrival','Hover race','Meet the locals'] },
  { id:'glow_forest', name:'Glow Forest', gang:null, planet:true, vibe:'Bioluminescent forest city.', life:'Homes, shops, diners and work.', crime:'Portal smuggling and hover boosts.', mix:['apartment','store','diner','office','clinic','gym','garage','bar'], hooks:['Portal arrival','Hover race','Meet the locals'] },
  { id:'san_aurelio_1925', name:'San Aurelio 1925', gang:null, era:'past', vibe:'A century ago: classic cars, family streets.', life:'Homes, shops, diners and work.', crime:'Portal smuggling and hover boosts.', mix:['apartment','store','diner','office','clinic','gym','garage','bar'], hooks:['Portal arrival','Hover race','Meet the locals'] },
  { id:'continuum_age', name:'Beyond Space-Time', gang:null, era:'continuum', vibe:'A dreamlike age before you existed: star paths, memory homes, young parents.', life:'Young families, memory keepers, future visitors.', crime:'No crime here. Choices echo into rebirth.', mix:['home','apartment','diner','store','clinic','office'], hooks:['Meet your young parents','Advice from your future self','Future children'] },
  { id:'dinosaur_age', name:'Dinosaur Age', gang:null, era:'dinosaur', vibe:'Jungle rivers, cave homes and giant dinosaurs walking the trails.', life:'Cave families, egg nests, river camps.', crime:'Stampedes and stolen eggs.', mix:['home','home','store','diner','clinic','warehouse'], hooks:['Egg rescue','Cave family help','Dinosaur trail'] },
  { id:'myth_age', name:'Myth Age', gang:null, era:'myth', vibe:'White temples, hero statues and mythical beasts in the gardens.', life:'Heroes, temple keepers, storytellers.', crime:'Temple treasure thieves.', mix:['home','apartment','store','diner','gym','office','clinic'], hooks:['Temple of Heroes','Calm a mythical beast','River blessing'] },
  { id:'gods_war', name:'Gods War', gang:null, era:'gods_war', vibe:'Storm temples and two god armies facing off across the plaza.', life:'Sky soldiers, storm priests, truce messengers.', crime:'War loot and broken truces.', mix:['apartment','office','gym','clinic','warehouse','diner'], hooks:['Sky truce','Storm temple','Pick a side or stop the war'] },
  { id:'goddess_war', name:'Goddess War', gang:null, era:'goddess_war', vibe:'Moon temples, starlight gardens and goddess queens at war.', life:'Moon priestesses, star warriors, flower keepers.', crime:'Stolen moon flowers.', mix:['home','apartment','store','diner','gym','clinic'], hooks:['Moon truce','Starlight shield','Moon flower delivery'] },
  { id:"stone_age", name:"Stone Age", gang:null, era:"stone", vibe:"Campfire villages under painted cliffs.", life:"Hunters, gatherers and cave painters.", crime:"Stolen food stores and rival camps.", mix:["home", "home", "store", "diner", "clinic", "warehouse"], hooks:["First fire", "Cave painting", "Mammoth trail"] },
  { id:"bronze_age", name:"Bronze Age", gang:null, era:"bronze", vibe:"Bronze bells and busy market streets.", life:"Smiths, traders and town guards.", crime:"Stolen bronze and market thieves.", mix:["home", "store", "warehouse", "diner", "gym", "office"], hooks:["Bronze bell", "Market day", "Smith's apprentice"] },
  { id:"sun_kingdom", name:"Sun Kingdom", gang:null, era:"sun_kingdom", vibe:"Golden pyramids beside a wide blue river.", life:"Priests, scribes, farmers and barge crews.", crime:"Tomb robbers and stolen gold.", mix:["home", "apartment", "store", "office", "clinic", "warehouse"], hooks:["Pyramid steps", "River barge", "Sun festival"] },
  { id:"iron_age", name:"Iron Age", gang:null, era:"iron", vibe:"Forge smoke over a hill-fort town.", life:"Iron smiths, farmers and fort guards.", crime:"Raiders and stolen iron.", mix:["home", "warehouse", "gym", "store", "diner", "clinic"], hooks:["Iron forge", "Hill fort", "First plow"] },
  { id:"marble_coast", name:"Marble Coast", gang:null, era:"marble_coast", vibe:"White columns, blue sea and olive gardens.", life:"Athletes, actors, sailors and thinkers.", crime:"Stolen statues and harbor smugglers.", mix:["apartment", "gym", "store", "diner", "office", "clinic"], hooks:["Marble games", "Sea trade", "Open-air play"] },
  { id:"eagle_empire", name:"Eagle Empire", gang:null, era:"eagle_empire", vibe:"Stone roads, red roofs and a great arena.", life:"Road builders, bath keepers and arena stars.", crime:"Smuggled coins and arena fixers.", mix:["apartment", "gym", "bank", "store", "diner", "office"], hooks:["Arena day", "Aqueduct repair", "Empire road"] },
  { id:"medieval", name:"Castle Kingdom", gang:null, era:"medieval", vibe:"Stone castle over a market village.", life:"Knights, bakers, blacksmiths and bards.", crime:"Bandits on the king's road.", mix:["home", "store", "diner", "gym", "warehouse", "clinic"], hooks:["Knight's quest", "Market fair", "Castle feast"] },
  { id:"renaissance", name:"Art City", gang:null, era:"renaissance", vibe:"Art studios and invention workshops.", life:"Painters, inventors and printers.", crime:"Stolen paintings and fake inventions.", mix:["apartment", "store", "office", "diner", "gym", "clinic"], hooks:["Great painting", "Flying machine", "Printing press"] },
  { id:"wild_west", name:"Wild West", gang:null, era:"wild_west", vibe:"Dust roads, wooden stores and a train station.", life:"Cowhands, train crews and shopkeepers.", crime:"Train robbers and claim jumpers.", mix:["home", "store", "bar", "diner", "warehouse", "clinic"], hooks:["Train arrival", "Gold rush", "Horse race"] },
  { id:"victorian", name:"Lamp City", gang:null, era:"victorian", vibe:"Fog, gas lamps and brick terraces.", life:"Inventors, lamp lighters and train crews.", crime:"Fog thieves and stolen inventions.", mix:["apartment", "store", "office", "diner", "clinic", "warehouse"], hooks:["Lamp lighting", "Steam train", "Invention fair"] },
  { id:"san_aurelio_1955", name:"San Aurelio 1955", gang:null, era:"fifties", vibe:"Pastel diners and shiny classic cars.", life:"Diner crews, mechanics and dancers.", crime:"Joyriders and diner till thieves.", mix:["home", "diner", "store", "garage", "gym", "clinic"], hooks:["Drive-in movie", "Jukebox night", "Classic car show"] },
  { id:"san_aurelio_1985", name:"San Aurelio 1985", gang:null, era:"eighties", vibe:"Neon arcades and bright street style.", life:"Arcade champions, DJs and skaters.", crime:"Arcade token thieves.", mix:["apartment", "store", "diner", "gym", "bar", "office"], hooks:["Arcade championship", "Skate race", "Boombox party"] },
  { id:"san_aurelio_2050", name:"San Aurelio 2050", gang:null, era:"future2050", vibe:"Solar towers and robot helpers.", life:"Engineers, robot helpers and gardeners.", crime:"Stolen robot parts.", mix:["apartment", "store", "office", "clinic", "garage", "gym"], hooks:["Robot helper", "Solar tower", "First hover"] },
  { id:"san_aurelio_2200", name:"San Aurelio 2200", gang:null, era:"future2200", vibe:"Towers in the clouds, sky traffic.", life:"Sky pilots, star engineers and future family.", crime:"Sky pirates and stolen star charts.", mix:["apartment", "store", "office", "clinic", "garage", "gym"], hooks:["Star elevator", "Sky city tour", "Future family"] },
  { id:"san_aurelio_2500", name:"San Aurelio 2500", gang:null, era:"future2500", vibe:"Portal gates and moon gardens.", life:"Star captains, portal keepers and moon gardeners.", crime:"Portal pirates.", mix:["apartment", "store", "office", "clinic", "garage", "gym"], hooks:["Portal gate", "Moon garden", "Star ship"] },
  { id:'san_aurelio_2099', name:'San Aurelio 2099', gang:null, era:'future', vibe:'Future city: hover cars, glowing towers.', life:'Homes, shops, diners and work.', crime:'Portal smuggling and hover boosts.', mix:['apartment','store','diner','office','clinic','gym','garage','bar'], hooks:['Portal arrival','Hover race','Meet the locals'] }
];

function districtForMap(mapId) {
  var i;
  for (i = 0; i < DISTRICTS.length; i++) {
    if (DISTRICTS[i].id === mapId) { return DISTRICTS[i]; }
  }
  return null;
}

/* Deterministic building kind for a building seed in a district,
   so the same building is the same place every visit. */
function buildingTypeFor(seed, mapId) {
  var d = districtForMap(mapId);
  var mix = d ? d.mix : ['home', 'store', 'diner', 'office'];
  return mix[Math.abs(seed) % mix.length];
}

var ERA_PLACE_NAMES = {
  continuum_age:['Memory Home','Before-You House','Young Parents Home','Star Path Diner','Continuum Clinic','Future Family House'],
  dinosaur_age:['Cave Home','Egg Nest Camp','River Cave','Bone Store','Jungle Camp','Fossil Cave'],
  myth_age:['Temple Home','Hero Hall','River Temple','Storyteller House','Beast Garden','Marble Diner'],
  gods_war:['Storm Temple','Sky Barracks','Truce Hall','Thunder Clinic','War Camp','Cloud Store'],
  goddess_war:['Moon Temple','Starlight Home','Moon Garden House','Goddess Hall','Flower Store','Night Clinic'],
  stone_age:["Cave Home", "Campfire Village", "Painted Cave", "Flint Store", "River Camp", "Bone Hut"],
  bronze_age:["Bronze Smithy", "Market House", "Mud-Brick Home", "Bell Tower", "Trader Hall", "Clay Store"],
  sun_kingdom:["Pyramid Home", "Sun Temple", "River Barge House", "Scribe Hall", "Golden Market", "Palm Court"],
  iron_age:["Iron Forge", "Hill Fort Home", "Anvil Store", "Fort Hall", "Coal House", "Guard Post"],
  marble_coast:["Column House", "Marble Gym", "Harbor Store", "Play House", "Olive Home", "Thinkers Hall"],
  eagle_empire:["Arena House", "Bath House", "Coin Bank", "Road Builders Hall", "Red Roof Home", "Aqueduct Store"],
  medieval:["Castle Home", "Knight Hall", "Village Bakery", "Blacksmith", "Bard's Tavern", "Market Stall House"],
  renaissance:["Painter Studio", "Inventor Workshop", "Print Shop", "Dome House", "Art Market", "Sculptor Hall"],
  wild_west:["Frontier Home", "Train Station", "Saloon", "Gold Store", "Horse Stable", "Sheriff Office"],
  victorian:["Lamp Lighter House", "Steam Station", "Brick Terrace", "Invention Hall", "Tea Shop", "Fog Watch Office"],
  san_aurelio_1955:["Pastel Home", "Jukebox Diner", "Drive-In", "Classic Garage", "Soda Shop", "Dance Hall"],
  san_aurelio_1985:["Neon Apartment", "Arcade", "Video Store", "Skate Shop", "Boombox Diner", "DJ Hall"],
  san_aurelio_2050:["Solar Apartment", "Robot Workshop", "Green Tower", "Hover Garage 2050", "Garden Clinic", "Tech Store"],
  san_aurelio_2200:["Sky Apartment", "Star Elevator Hall", "Cloud Store", "Sky Garage", "Star Clinic", "Future Family Home"],
  san_aurelio_2500:["Star Apartment", "Portal Gate Hall", "Moon Garden House", "Star Ship Garage", "Nebula Clinic", "Comet Store"]
};
var ALIEN_NAMES = ['Xeno Prime Tower','Nebula Nest','Crystal Dome Home','Glowshroom Market','Starlight Diner','Portal Plaza Suites','Void Clinic','Orbit Gym','Hover Garage','Comet Cantina'];
function buildingNameFor(seed, type, mapId) {
  var dd = mapId ? districtForMap(mapId) : null;
  if (dd && ERA_PLACE_NAMES[mapId]) return ERA_PLACE_NAMES[mapId][Math.abs(Math.floor(seed/7)) % ERA_PLACE_NAMES[mapId].length];
  if (dd && dd.planet) return ALIEN_NAMES[Math.abs(Math.floor(seed/7)) % ALIEN_NAMES.length];
  var def = BUILDING_TYPES[type] || BUILDING_TYPES.home;
  return def.names[Math.abs(Math.floor(seed / 7)) % def.names.length];
}

function districtGangName(mapId) {
  var d = districtForMap(mapId);
  if (!d || !d.gang) { return 'Contested'; }
  if (typeof gangById === 'function') {
    var g = gangById(d.gang);
    if (g) { return g.name; }
  }
  return d.gang;
}

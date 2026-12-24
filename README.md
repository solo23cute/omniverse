# OMNIVERSE

OMNIVERSE is an original, top-down open-world sandbox game for Android phones and tablets. It runs in the browser (HTML canvas, plain JavaScript, no build step).

All content is original: the city of San Aurelio, its districts, businesses, story, endings and art are not copied from any other game.

## Play

The game needs a static web server, because the offline service worker does not run from `file://`.

- Quick local test: `bun .freebuff/dev-server.js . 8765`, then open `http://127.0.0.1:8765/` on the computer or on a phone in the same network.
- Hosting: upload the files to any static host (GitHub Pages, Netlify, a web server). All paths are relative.

## Files

- `index.html`, `style.css` – page, HUD, menus, touch controls
- `js/data.js` – settings, themes, maps, vehicles, weapons, businesses, story, endings
- `js/gangs.js` – Armyverse gangs of San Aurelio (names, colors); test: `node tests/gangs.test.js`
- `js/districts.js` – district design, gang territory, building kinds; every building and park/plaza/parking area can be entered, with people inside to talk/shop/work/heal/train with or rob; test: `node tests/districts.test.js`
- `js/engine.js` – world builder, drawing, minimap
- `js/game.js` – game state, missions, venues and interiors, robberies, wanted stars, endings, save data
- `js/ui.js` – input, sound, menus, tabs
- `js/manifest.js`, `san-aurelio.manifest.json` – bundled San Aurelio manifest
- `sw.js`, `manifest.webmanifest`, icons – offline cache and install (PWA)

## Browser support

Target: Android 4.4 (WebView / Chrome 30+) up to Android 16. The code uses ES5 syntax only and avoids new CSS layout features. LOW quality is the default on older devices.

## Editing notes

- After you change a JS or CSS file, bump its `?v=N` number in `index.html` and `sw.js`, and bump `CACHE` in `sw.js`. This makes the service worker load the new files.
- Do not use modern syntax (arrow functions, `let`/`const`, template strings) if old Android support must stay.

## Status

Real-device testing (Galaxy Tab 3, Tab A, A14, A17, A9, Tab S8), touch controls, PWA install and Tab 3 performance have not been checked on hardware yet.

## Armyverse additions (Dec 24, 2026)

- **Cars are drivable** (enter with USE/E, drive, exit), including traffic, police, parked and garage cars. You can walk around, hit people (fists/melee) and shoot people, inside buildings too; people flee, get stunned, or fight back via wanted/police.
- **40 original weapons** in 9 wheel slots (hold Tab, keys 1-9, Q/R cycle, GUNS touch button): melee, handguns incl. akimbo, SMGs, shotguns, assault/carbine/battle/burst/tactical rifles, marksman/sniper, LMG/minigun/grenade & rocket launchers, grenades/molotov/sticky/throwing knives/claymore/remote charge/flashbang/smoke, flare/stun/crossbow/arc cannon. Custom tints/camos, attachments/upgrades (damage, rapid fire, big/extended mag, grip, scope, suppressor, laser), ammo refills in Gear and pawn shops, single-player streak rewards (T / STREAK).
- **Character Creator** tab: woman/man, human/alien/creature, body type, skin incl. alien colors, hair/dreadlocks, face, eyes, clothes, accessories, traits (antennae, horns, ears, tail, wings, fins, spots), name, random, live preview, saved.
- **Pets** tab: dog, cat, parrot, rabbit, fox, turtle, frog, bear cub, alien blob/dragon, star creature, robot pet. Adopt, follow, feed, play, level up, colors, accessories, call/send home, saved.
- **Alien planet**: Xeno Prime, Crystal Wastes, Nebula Port, Glow Forest — glowing buildings, alien sky with ringed planet, alien plants/locals, hover traffic, minimap. Pink **O** portal in Centro goes there; portals link the alien districts and back to Earth.
- **Hover cars** drive on roads AND fly: press **H** or HOVER to take off/land, altitude in HUD, fly over buildings, land before exiting. Buy in Garage; traffic flies on the alien planet and in 2099.
- **Time travel — every era**: Plataforma 9 time machine walks the whole timeline in order: **Beyond Space-Time** (young parents, future you/children), **Dinosaur Age**, **Stone Age** (10,000 BC), **Bronze Age**, **Sun Kingdom** (ancient Egypt style, original), **Myth Age**, **Iron Age**, **Gods War**, **Goddess War**, **Marble Coast** (ancient Greece style), **Eagle Empire** (ancient Rome style), **Castle Kingdom** (medieval), **Art City** (Renaissance), **Wild West**, **Lamp City** (Victorian), **1925**, **1955**, **1985**, today, **2050**, **2099**, **2200**, **2500**, then the alien planet and home. 42 districts, every building enterable, era people (knights, cowhands, pharaoh-era priests...), 2 missions per era, no cars before cars existed, classic cars in the 1900s, hover traffic in future centuries.
- **Timeline selector** in the Pets tab: Before time → 100,000,000 BC → 10,000 BC → 3000/2500/1200/1100/800/700/500/100 BC → AD 1200 → 1500 → 1880 → 1895 → 1925 → 1955 → 1985 → 2026 today → 2050 → 2099 → 2200 → 2500 → beyond, among the stars. Tap Travel on any era.
- **Abilities & bonded creatures**: unlock human/supernatural/elemental abilities (speed, strength, healing, flight, teleport, invisibility, fire, ice, lightning, earth, water, slow time) in the Pets tab, press **V** to use, **C** to cycle. Bond with a baby dinosaur, griffin, moon fox, storm dragon and more to share their gift.
- **Beings**: be a human, alien, werewolf, vampire, hybrid, witch, fairy, ghost, dragonkin, angel or mermaid in the Creator; press **X** to transform. Each being has a gift ability and a weakness (vampires drain in sunlight, werewolves boost at night). Werewolves, vampires, hybrids and other beings also walk the city as people.
- Tests: `node tests/gangs.test.js`, `node tests/districts.test.js`, `node tests/weapons-creator-pets-world.test.js`, `node tests/eras-abilities-beings.test.js`.

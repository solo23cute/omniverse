# ARMYVERSE: NO LIMITS

Armyverse is being consolidated into a **single-player native 3D game built with Godot 4.4**. The Godot project in `godot/` is the canonical gameplay implementation and the intended primary release target for PC and Android. Players should launch directly into the 3D world; the old top-down JavaScript game and separate Three.js `3d.html` build are legacy prototypes retained for reference during migration, not alternate primary game modes.

The native project already contains a substantial 3D open-world foundation: 49 data-driven districts, third-person movement, driving, traffic, NPCs, animals, enterable buildings, portals, weather, missions, progression, HUD and save support. It is **not yet a finished AAA-scale game**; see [the native 3D migration plan](docs/NATIVE_3D_PRIMARY_PLAN.md) for the remaining work and release gates.

All Armyverse content is original. The project does not use GTA maps, characters, branding or proprietary assets. Armyverse remains single-player only.

## Primary game: Godot 4.4

Open the `godot/` folder in Godot 4.4.1 and run `scenes/main.tscn`, or launch the project directly:

```sh
Godot_v4.4.1 --path godot
Godot_v4.4.1 --headless --path godot -- --smoke
```

See [docs/GODOT-MIGRATION.md](docs/GODOT-MIGRATION.md), [BUILDING.md](BUILDING.md), and [the native 3D migration plan](docs/NATIVE_3D_PRIMARY_PLAN.md) for engine status, build requirements and remaining work.

## Legacy browser prototype

The root `index.html` and `3d.html` browser experiences are retained temporarily as reference implementations and sources for feature/data migration. They are not the intended primary launch experience. Do not add new player-facing systems there unless required for migration or compatibility.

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


## Armyverse 3D (Dec 24, 2026)

Open `3d.html` (or tap **Play in 3D** on the title screen). Real 3D third-person
core — honest scope: a playable 3D core, not AAA graphics.

- Detailed procedural people: faces (eyes/iris/brows/nose/mouth/ears), hair
  styles (long, ponytail, dreadlocks, curly, afro, bun, spikes, mohawk),
  skin tones, body types, outfits, accessories, walk animation, diverse crowd.
- Sims-style creator (original): gender, skin, body, being (human, alien,
  werewolf, vampire, hybrid, witch, fairy, ghost, dragonkin, angel, mermaid,
  robot), hair, eyes, outfit, colours, accessory, randomize, live preview, saved.
- All 42 districts/eras as 3D themed places (Centro, alien Xeno Prime,
  Dinosaur Age with walking dinosaurs, pyramids, castles, Wild West, 1955,
  1985, 2050/2099/2200/2500 hover cities, Beyond Space-Time…), pink time portal.
- Enter/explore buildings and talk to the keeper, drive/wreck cars (damage,
  smoke, crash hurt), hover cars, traffic that can hit you, run people over,
  punch, rob stores/banks, wanted stars + police chase.
- Missions/jobs/heists/races (M): 12 real-world jobs (taxi, paramedic,
  firefighter, police, delivery, mechanic, diner cook, clinic nurse, office,
  warehouse, lifeguard, farmer) with 3 duties per shift, pay ladders and
  promotions; street races, bank heists, hero rescues, takeover claims.
- Buy businesses/properties (B, income over time), garage customize/repair
  (G), gangs, swimming, flying/superhero dash (V), transform (X).
- Two paths: hero (Y, help/rescue → hero ending) vs take over the world
  (rob/claim/empire → takeover ending). Both tracked in the HUD.
- Controls: WASD, drag camera, Shift run, Space jump, E interact, F punch,
  V ability, X transform, H hover, M mission, B buy, G garage, U rob/takeover,
  Y hero, 1–9 quick era. Touch joystick + buttons on phones.
- Test: `node tests/armyverse3d.test.js`. Three.js r128 vendored in
  `js/vendor/` (MIT) so 3D works offline.


## Humanized 3D pass

Armyverse 3D now has procedural facade/asphalt/sidewalk/grass/fabric textures, a gradient sky with sun glow, clouds and a distant skyline, curbs and zebra crosswalks, working traffic lights, street signs, benches, hydrants, mailboxes, market stalls and billboards, varied trees (palms, pines, layered canopies), storefronts with striped awnings, balconies, rooftop water towers, and more human-proportioned people with patterned clothes. Original art throughout — an open-world feel, honestly still stylized rather than photorealistic.

## Sims-look pass (people, animals, cars, trees, levels)

- People follow Solo's Sims 4 reference images: tall slender proportions
  (~7.5 heads tall, 1.81 units vs cars/doors), long legs/arms and a small
  head, designed originally in code with no EA assets or copied characters.
  Faces are canvas-painted textures (detailed almond eyes with lashes/liner,
  stroked brows, nose shading, gradient lips, blush, freckles, moles and
  painted beards/stubble); hair is strand-textured with a glossy sheen
  (swept fringe, side panels, wavy long hair, dreadlocks, curly styles);
  clothes are fitted with plaid/stripes/dots/knit patterns, garment folds,
  collar/hem/waistband/belt/buttons/pockets; jewelry, hoop earrings, nose
  rings, brow studs, bracelets and glasses appear across the crowd.
  No snouts on humans.
- Aliens (almond dark eyes, elongated skull, slender build), werewolves (muzzle,
  ears, claws, tail), vampires (fangs, pointed ears, bat wings), angels/fairies
  (layered feather/translucent wings), dragonkin, witch, mermaid, robot and ghost
  each have anatomically placed traits.
- Animals are chunky Sims-like quadrupeds with bigger heads/eyes, markings and
  cheek fluff: the pet is a dog (chest, neck, muzzle, floppy ears,
  four jointed legs with paws, wagging tail, collar) that trots beside you; ambient
  dogs and cats wander sidewalks; dinosaurs have barrel bodies, tapered neck/tail,
  jaw, teeth and toes.
- Cars are sedan-proportioned with hood/cabin/trunk, glasshouse, mirrors, door
  handles, grille, lights, plates, wheel arches and spoked rims.
- Trees have root flares, tapered leaning trunks, branches and many small leaf
  clusters; palms and pines are layered. Level lighting/materials are deeper and
  less washed out.
- Honest scope: smooth Sims-like stylized realism from procedural geometry,
  not photoreal AAA/GTA 6 and not EA/The Sims assets or models.

## PC + Android apps (Dec 24, 2026)

Armyverse is now packaged as a real PC game and Android game, not only a
browser game: `desktop/` is the Electron Windows app (installer + portable
exe via electron-builder) and `android/` is the Android app
(`com.thatladybear.armyverse`, "Armyverse: No Limits", minSdk 24,
targetSdk 35, touch controls). See `BUILDING.md`. The browser files remain
the shared game code both apps bundle.

# Armyverse: No Limits — roadmap (Solo, Dec 24 2026)

Core: fun to play. Live a whole life, your choices. Original implementation only — no copied GTA/Sims assets, names, or IP.

Already in code: San Aurelio city, districts, vehicles, weapons, businesses, missions, interiors, robberies, wanted stars, endings, save data, minimap (js/data.js, js/engine.js, js/game.js, js/ui.js). Godot Armyverse branches add 3D, cars, interiors, controller, save/load.

## Phase 1 — Life basics (Sims-style, simple)
Needs bars (hunger/energy/fun/hygiene), day/night clock, sleep/eat at home & stores, phone menu, big objective banner.
## Phase 2 — City life (GTA-style, original)
Traffic + pedestrians, enterable stores, buy/steal choices with wanted level, garages + car colors, taxi/delivery/racing side jobs, weather.
## Phase 3 — Careers & power paths
Jobs ladder: delivery -> business owner -> mayor/president; criminal path: gang -> mafia leader; relationships/friendships, family/household, home decorating.
## Phase 4 — No Limits endings
World ruler, alien takeover, space travel — unlockable story arcs using existing endings system.
## Phase 5 — Rebirth
Forget/rebirth: new life, keep small bonuses, relive with different choices. Mod-like feature packs (each phase = a pack toggle).

Solo picks phase order; implement one small piece per PR with tests.

City: San Aurelio (keep). Gang: Hometown Hoodrats (Solo). Criminal path can start with Hometown Hoodrats -> mafia leader.

City: San Aurelio (keep). Gang: Hometown Hoodrats (Solo). Criminal path can start with Hometown Hoodrats -> mafia leader.

Gangs in San Aurelio: Hometown Hoodrats (red/black), D Hoodrats (red/blue, Dallas), San Hoodrats (orange/gold, San Antonio).

## Level / world design (Dec 24 2026)
San Aurelio has 16 districts (12 San Aurelio + Port Solara, Dust County, Frostbay, Neon Bay), each an 8x8-block map with its own look, gang territory, building mix and mission hooks — see `js/districts.js`. Gang territory: Hometown Hoodrats (red/black), D Hoodrats (red/blue), San Hoodrats (orange/gold); Centro, Frostbay, Colinas Verdes, Sierra Negra, Isla Cepo and Plataforma 9 are contested. The minimap and HUD now name the district and its gang.

Every building can be entered and walked through (1,545 buildings across the 16 districts), plus parks, plazas and parking lots as explorable areas. Building kinds: home, apartment, corner store, diner, bar, pawn shop, bank, office, warehouse, clinic, gym, garage. People inside have names, wander, and can be talked to; staff sell food, heal, train, repair-talk, trade, or give quick paid jobs — and every place can still be robbed.

Still missing / next design choices for Solo: needs bars and sleep, relationships/family, home decorating, traffic density per district, territory takeover missions, president/mafia/world-ruler/alien/space arcs, rebirth, and whether the Godot 3D stack or this browser game is the main build.

## Single-player decision (Solo, Dec 24 2026)
Armyverse is **single-player only**, on mobile and PC. No multiplayer and **no server** — a friend advised multiplayer would need a server, and Solo does not want one. Do not build multiplayer. The old multiplayer draft PRs should be closed / not merged, but only with Solo's okay first.

## Built Dec 24, 2026 (weapons / creator / pets / alien / hover / time)
- 40-weapon original arsenal, wheel, tints, attachments, streaks; hit/shoot inside and outside.
- Character creator (woman/man, human/alien/creature) + pets incl. alien pets.
- Alien planet districts (Xeno Prime, Crystal Wastes, Nebula Port, Glow Forest) with portals.
- Hover cars: road driving + flight toggle (H/HOVER), altitude, landing, hover traffic.
- Eras: 1925 past, today, 2099 future, alien planet; time machine/portals; era missions; rebirth carry-over.
- Deep-time eras: Beyond Space-Time (young parents, family choice affecting rebirth, future selves/children advice from choices/endings), Dinosaur Age, Myth Age, Gods War, Goddess War; creatures/people, enterable caves/temples, era missions, no cars in ancient ages.
- All eras BC→AD→future centuries: Stone, Bronze, Sun Kingdom (Egypt style), Iron, Marble Coast (Greece style), Eagle Empire (Rome style), Castle Kingdom (medieval), Art City (Renaissance), Wild West, Lamp City (Victorian), 1955, 1985, 2050, 2200, 2500 — 42 districts total, chronological portal chain, era people/places/themes, 2 missions per era, classic cars in 1900s decades, hover traffic in future centuries.
- Abilities system (human/supernatural/elemental, unlockable, V use / C cycle) + bonded creatures sharing gift abilities.
- Beings: werewolf, vampire, hybrid, witch, fairy, ghost, dragonkin, angel, mermaid as creator species and NPCs; X transformation, gift abilities, weaknesses.
- Single-player only, no server (Solo's decision). Next: life basics depth, careers/power, endings, phone playtest.

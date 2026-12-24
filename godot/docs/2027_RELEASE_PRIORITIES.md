# Armyverse: San Aurelio — 2027 release priorities

## Release targets

- **Major single-player release:** Thanksgiving Day, November 25, 2027.
- **Late-year expansion/update:** Christmas Day, December 25, 2027.

These are planning targets, not guarantees. The Thanksgiving build must be a coherent, tested game with a complete core loop. The Christmas update adds depth and content after the major release. If a feature threatens stability, it moves to a later update rather than shipping broken.

## Product decisions

- **Single-player only.** No online, LAN co-op, lobby, matchmaking, or multiplayer requirement is part of the release plan.
- **Windows PC first.** Keyboard/mouse and controller are primary input paths. Android/mobile support is a separate compatibility track and is not claimed until tested on real devices.
- **Original Armyverse identity.** The visual quality target is premium, realistic and cinematic. Other games are quality references only; all characters, locations, models, textures, animations, logos, UI and stories must be original or properly licensed.
- **Preserve the browser/Pocket edition.** The existing root-level browser game remains available while the Godot 3D game is developed.
- **Build systems before content volume.** Prefer one complete, polished activity or district over a large empty map.

## Priority order

### P0 — Protect and stabilize the single-player foundation
- Keep the Godot main scene independent of network services and multiplayer UI.
- Preserve walking, camera, sprinting, jumping, controller input, driving and building entry/exit.
- Add automated startup and regression checks for the offline game.
- Establish a reliable save/load foundation before adding progression-heavy features.
- Track known issues and test results; do not mark a feature complete based only on documentation.

**Exit gate:** the game launches directly into solo play, works with keyboard/mouse and a supported controller, and existing movement, vehicle and interior loops pass automated checks.

### P1 — Replace the placeholder character presentation
- Create one original hero character and one original adult NPC as the art-quality prototype.
- Establish a documented glTF character import pipeline, scale, skeleton, materials and LOD rules.
- Add authored face, eyes, hair, clothing and footwear; retain the current procedural rig only as a temporary fallback.
- Add grounded locomotion transitions, turns, starts/stops, interaction animations, facial/eye behavior and emotes.
- Keep gameplay movement code independent from the replaceable visual model.

**Exit gate:** the hero and NPC look coherent in the actual Windows game, animate without obvious clipping, and meet the art direction gate before crowd production begins.

### P2 — Complete the core player loop
- Reliable interaction prompts and contextual actions.
- A small first mission/activity chain with objectives, success/failure, rewards and replay.
- Pause/settings menu, control remapping, accessibility basics and clear HUD.
- Save/load for player position, money, mission state, owned items and world progression.
- Basic inventory, phone/map, player identity and character customization foundations.

**Exit gate:** a new player can start, explore, complete an activity, earn a reward, save, quit, reload and continue.

### P3 — Make San Aurelio feel like a real city
- Replace the current blockout buildings and street props with a focused set of original, high-quality assets.
- Finish one dense launch district before expanding to additional neighborhoods.
- Add believable roads, sidewalks, signage, storefronts, lighting, street clutter, vegetation and skyline layers.
- Add traffic and pedestrian prototypes with safe navigation, simple routines and reactions.
- Add time-of-day and weather foundations, with performance budgets and LOD/streaming tests.
- Turn the shared demo interior into distinct functional interiors: a home, shop, workplace and public venue.

**Exit gate:** the launch district supports exploration, driving, pedestrians, traffic, and several meaningful interiors at stable target performance.

### P4 — Deliver the life-simulation and progression core
- Money, purchases, rewards, expenses and a balanced economy.
- Jobs and repeatable work loops, starting with a small number of distinct careers.
- Homes and apartments: rent/buy, enter, furnish, save and return.
- Businesses: purchase/operate a small number of venues with staff, stock, income and upgrades.
- Relationships: meet NPCs, talk, build trust, date and marry; adult romance remains consensual and non-graphic.
- Family: optional parenting, children and family progression, with age-appropriate boundaries and persistent family records.
- NPC schedules, needs, moods, relationships and reactions at a practical simulation scale.

**Exit gate:** a player can earn money, work, own a home, build relationships and see those choices persist across save/load.

### P5 — Action, law and story systems
- A central story with original characters, missions and consequences.
- Fictional criminal activities and faction storylines, designed as game fiction rather than real-world instructions.
- Wanted level, witness/evidence abstraction, police response, arrests and escape outcomes.
- Court, fines, custody and prison/re-entry gameplay where it supports the story.
- Emergency services and public-service careers as scoped activities.
- Vehicle ownership, garages, customization, repair and a more complete driving model.

**Exit gate:** story and side activities form a repeatable open-world play experience with consequences and progression.

### P6 — Expand the world and optional extraordinary systems
- Additional districts and destinations, then airports, trains, ferries and flights.
- Additional cities/regions with distinct identities, not reskinned copies.
- Spaceports, off-world travel, planets/moons and alien civilizations.
- Alien contact, diplomacy, threats and invasion storylines.
- Supernatural mysteries, powers, ghosts, resurrection and reincarnation/legacy systems.
- Large-scale world events and deeper simulation.

These are major expansion systems. Only include them in the Thanksgiving release if the core game is already stable; otherwise build them for the Christmas update or later expansions.

## Suggested calendar

| Period | Primary focus | Milestone |
|---|---|---|
| Dec 2026–Feb 2027 | Single-player stability, save architecture, hero/NPC art prototype | Stable solo foundation |
| Mar–Apr 2027 | Core mission loop, UI, player progression, first authored assets | First complete playable loop |
| May–Jun 2027 | Launch district art pass, traffic/pedestrian prototypes, interiors | First city vertical slice |
| Jul–Aug 2027 | Jobs, homes, businesses, relationships and family foundations | Life-simulation slice |
| Sep 2027 | Story, law, vehicles, world events and content integration | Feature-complete candidate |
| Oct 2027 | Performance, accessibility, save migration, Windows builds and regression testing | Release candidate |
| Nov 1–24, 2027 | Bug fixing, final content lock, packaging and release checks | Thanksgiving launch readiness |
| Nov 25, 2027 | Major single-player release target | Armyverse: San Aurelio |
| Nov 26–Dec 24, 2027 | Follow-up fixes and carefully scoped expansion content | Christmas update preparation |
| Dec 25, 2027 | Late-year update target | Expanded Armyverse experience |

## Quality gates and release rules

- Every gameplay PR should state what is implemented, what is still placeholder, how it was tested and what needs manual review.
- Run Godot headless import, main-scene launch and relevant integration tests on every applicable PR.
- Test the Windows build with keyboard/mouse and controller before release; automated tests do not replace visual/hardware checks.
- Do not claim photoreal characters, advanced AI, full traffic, a large open world or a feature-complete life simulator until those features exist and are verified.
- Use only original or appropriately licensed assets; record source and license.
- Protect existing browser/Pocket functionality and its save/data contracts.
- Keep the Thanksgiving release scope adjustable. Stability, a complete player loop and a polished launch district outrank speculative feature count.
- The Christmas update is additional development time, not a reason to ship a broken Thanksgiving build.

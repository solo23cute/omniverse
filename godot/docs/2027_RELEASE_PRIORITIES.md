# Armyverse: San Aurelio — development priorities

## Release strategy

- **First playable Windows PC build:** target Q1 2027, as soon as the core loop is stable enough to test.
- **Substantial PC feature release target:** aim for June–August 2027. This is an ambitious target, not a guarantee that every long-term feature will be complete.
- **Expanded PC completion window:** September–December 2027 for remaining planned systems, content, polish and release hardening.
- **Modern Android:** adapt the shared game after the PC foundation is established, while designing systems for mobile compatibility from the start.
- **Galaxy Tab 3:** a final, separate lightweight compatibility investigation and test track.

These dates are planning targets, not promises. Ship playable increments throughout development. A feature is complete only when implemented, tested, integrated and playable—not when it appears in a roadmap.

## Product decisions

- **Single-player only.** No online, LAN co-op, lobby, matchmaking or multiplayer requirement is part of the active plan.
- **Windows PC first.** Keyboard/mouse and gamepad are the primary initial inputs. Produce downloadable development builds for user playtesting as often as practical.
- **Modern Android second.** Galaxy A14, Galaxy A17 and Galaxy Tab A9 are primary device targets. They should receive the same shared gameplay systems and activities wherever their hardware can run them reliably, with touchscreen controls and scalable graphics/performance.
- **Galaxy Tab 3 third.** The SM-T217S on LineageOS 16 / Android 9 is a compatibility challenge, not a baseline. Test a lightweight renderer/content profile; do not promise feature or performance parity that the hardware cannot sustain.
- **PC enhancements.** PC may support additional simulation depth, larger environments, more simultaneous entities and PC-specific interactions. These additions must not arbitrarily withhold shared systems from capable modern mobile devices.
- **No active browser release.** The former root-level browser/PWA prototype is retired from the product/release plan and retained only as historical source reference. The products are a downloadable Windows PC game followed by a standalone Android game.
- **Original Armyverse identity.** The visual target is premium, realistic and cinematic. All characters, locations, models, textures, animations, logos, UI and stories must be original or properly licensed.
- **Build reusable systems before content volume.** Prefer one complete, polished activity or district over a large empty map.

## Priority order

### P0 — Lock down the PC single-player foundation and playtest pipeline
- Keep the Godot main scene independent of network services and multiplayer UI.
- Preserve walking, camera, sprinting, jumping, controller input, driving and building entry/exit.
- Maintain automated startup and regression checks.
- Establish reliable, versioned save/load and migration tests.
- Produce a Windows development export artifact from CI so the player can test increments without waiting for a full release.
- Track known issues and test results; do not mark a feature complete based only on documentation.

**Exit gate:** the game launches directly into solo play, keyboard/mouse and a supported controller work, movement/vehicle/interior/save loops pass automated checks, and a Windows development build can be downloaded and launched.

### P1 — Replace the placeholder character presentation
- Create one original hero character and one original adult NPC as the art-quality prototype.
- Establish a documented glTF character import pipeline, scale, skeleton, materials and LOD rules.
- Add authored face, eyes, hair, clothing and footwear; retain the current procedural rig only as a temporary fallback.
- Add grounded locomotion transitions, turns, starts/stops, interaction animations, facial/eye behavior and emotes.
- Keep gameplay movement code independent from the replaceable visual model.

**Exit gate:** hero and NPC look coherent in the actual Windows game, animate without obvious clipping, and pass the art-direction gate before crowd production begins.

### P2 — Complete the core player loop
- Reliable interaction prompts and contextual actions.
- A small first mission/activity chain with objectives, success/failure, rewards and replay.
- Pause/settings menu, control remapping, accessibility basics and clear HUD.
- Save/load for player position, money, mission state, owned items and world progression.
- Basic inventory, phone/map, player identity and character-customization foundations.

**Exit gate:** a new player can start, explore, complete an activity, earn a reward, save, quit, reload and continue.

### P3 — Make San Aurelio feel like a real city
- Replace blockout buildings and street props with a focused set of original, high-quality assets.
- Finish one dense launch district before expanding to additional neighborhoods.
- Add believable roads, sidewalks, signage, storefronts, lighting, street clutter, vegetation and skyline layers.
- Add traffic and pedestrian prototypes with safe navigation, simple routines and reactions.
- Add time-of-day and weather foundations, with performance budgets and LOD/streaming tests.
- Turn the shared demo interior into distinct functional interiors: a home, shop, workplace and public venue.

**Exit gate:** the launch district supports exploration, driving, pedestrians, traffic and several meaningful interiors at stable target performance.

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

These are major expansion systems. Build them after the core player loop and city/life simulation are stable; bring forward selected smaller versions only when they can be integrated and tested without destabilizing the game.

## Accelerated working calendar

| Period | Primary focus | Playable milestone |
|---|---|---|
| Dec 2026–Jan 2027 | Single-player stability, save architecture, Windows export pipeline | Downloadable PC prototype |
| Feb–Mar 2027 | Hero/NPC art prototype, core mission loop, HUD and settings | First complete playable loop |
| Apr–May 2027 | Launch district art pass, traffic/pedestrian prototypes, distinct interiors | City vertical slice |
| Jun–Aug 2027 | Jobs, homes, businesses, relationships and family foundations | Substantial PC feature build (stretch target) |
| Sep–Oct 2027 | Story, law, vehicles, world events and selected extraordinary systems | Expanded feature candidate |
| Nov–Dec 2027 | Remaining scoped content, performance, accessibility, save migration and release testing | PC release hardening |

## Cross-platform architecture rules

- Keep gameplay rules separate from rendering quality and input presentation.
- Use scalable settings for resolution, shadows, reflections, effects, LOD, crowd density and simulation update rates.
- Provide keyboard/mouse, gamepad and touch input through shared gameplay actions; do not hard-code gameplay exclusively to one device.
- Avoid arbitrary feature locks on modern Android. Gate expensive options by measured capability and graceful fallbacks.
- Profile memory, CPU, GPU, storage, heat and battery on actual devices before declaring support.
- Keep the Tab 3 profile separate where necessary; preserve the same game identity while reducing environment density and effects to fit its limits.

## Quality gates and playtesting rules

- Every gameplay PR states what is implemented, what remains placeholder, how it was tested and what needs manual review.
- Run Godot headless import, main-scene launch and relevant integration tests on every applicable PR.
- Produce Windows development artifacts for meaningful playable increments when the export workflow passes.
- The user playtests visual quality, feel, controls and enjoyment on their PC; automated tests cover repeatable correctness and regressions.
- Test Windows keyboard/mouse and controller before release; test Android and Tab 3 on physical devices before claiming compatibility.
- Use only original or appropriately licensed assets; record source and license.
- Stability and a complete player loop outrank speculative feature count. Move unstable features to later increments rather than shipping broken.

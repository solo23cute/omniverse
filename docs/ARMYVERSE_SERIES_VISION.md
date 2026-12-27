# The Armyverse Series — creative vision and development roadmap

## Franchise identity

- **Series:** The Armyverse Series
- **First installment:** Armyverse: San Aurelio
- **First major setting:** San Aurelio
- **Genre direction:** original third-person open-world action/adventure with modern urban life, exploration, driving, missions, progression and interconnected stories.

This document records the intended direction. It is not a feature-completion claim, and it does not replace the source feature catalogue in `san-aurelio.manifest.json`.

## Pillars of the experience

### 1. A world that feels inhabited
- Distinct pedestrian routines, reactions and ambient conversations.
- Traffic with varied vehicle types, believable road behavior and occasional incidents.
- Day/night schedules, changing weather and neighborhood ambience.
- Emergency response and world events that can create unscripted situations.
- Shops and venues with opening hours, services and reasons to visit.

### 2. Meaningful player progression
- Earn money through missions, jobs, challenges and legitimate businesses.
- Acquire homes, apartments, garages and commercial properties.
- Upgrade and personalize properties, vehicles and character appearance.
- Build skills and unlock new activities through play rather than repetitive grinding.
- Keep progression understandable, fair and rewarding; avoid pay-to-win design.

### 3. A reactive world
- Police response that escalates according to evidence, witnesses and player behavior.
- Reputation with neighborhoods, factions and individual characters.
- Choices that affect relationships, mission outcomes and access to opportunities.
- Rival groups and allies with motivations, territory and changing relationships.
- Consequences that are legible to players and do not arbitrarily block progress.

### 4. Variety and discovery
- Dense downtown, residential suburbs, wealthy districts, industrial areas, ports, airports, countryside and natural spaces.
- Side activities such as racing, delivery work, taxi work, vehicle recovery, photography, exploration and skill challenges.
- Hidden locations, collectibles, environmental storytelling and optional mysteries.
- Distinct identities for future cities rather than reskinned copies of San Aurelio.

### 5. Stories worth following
- A strong central story with memorable original characters.
- Side stories that reveal neighborhoods and supporting characters.
- Recurring characters and consequences that can carry across future installments.
- Optional missions with multiple approaches and outcomes where practical.

### 6. Accessible, reliable play
- Responsive touch controls, remapping and accessibility options.
- Scalable graphics, clear performance settings and save protection.
- Consistent frame pacing and sensible loading/streaming boundaries.
- No feature advertised as supported on a device until tested on that device.

## Additional high-value ideas

These are candidates to evaluate and prototype after the core movement and city loop work:

- **Dynamic events:** street races, festivals, traffic disruptions, rescue calls and neighborhood activities.
- **Companion and crew systems:** recruitable allies with distinct skills, loyalty and story arcs.
- **Vehicle identity:** handling classes, tuning, visual customization, garages and meaningful damage/repair.
- **Property gameplay:** safehouses, storage, customization, passive business income and management missions.
- **Social world:** contacts, phone messages, a map/planner, character relationships and in-world news.
- **Exploration rewards:** landmarks, hidden interiors, collectibles, shortcuts and discoveries.
- **Player expression:** clothing, hairstyles, accessories, vehicles, home décor and personal spaces.
- **Replayability:** mission ratings, optional objectives, challenge boards, time trials and New Game+ if the story structure supports it.
- **Single-player focus:** keep the world, missions, activities, progression and replayability designed for solo play; online or multiplayer modes are outside the project scope.

## Staged implementation roadmap

### Milestone A — playable 3D foundation
- Third-person character model and animation states.
- Camera, movement, collision, jumping and sprinting.
- Mobile touch controls and input settings.
- A small, bounded city test area with clear objectives.
- Basic interaction prompts and a reliable save/load test.

**Exit criteria:** a player can launch the 3D build, move comfortably on desktop and touch, interact with a few objects, complete a short test activity, save, reload and repeat without blocking bugs.

### Milestone B — first city sandbox
- Expand San Aurelio district by district.
- Add enterable test interiors, basic traffic and pedestrian prototypes.
- Add a small selection of drivable vehicles and garages.
- Add a repeatable activity loop and first mission chain.
- Measure performance on target Android hardware.

**Exit criteria:** the city supports a repeatable play session with exploration, driving, interaction and progression at a measured performance level.

### Milestone C — core game systems
- Mission framework, story state and dialogue.
- Police response, wanted/reputation rules and faction relationships.
- Economy, jobs, property ownership and business activities.
- Weather/time, world events, save migration and accessibility.

**Exit criteria:** systems work together, persist correctly and are covered by automated and manual test cases.

### Milestone D — content and world expansion
- More districts, varied environments and optional activities.
- Additional cities/territories with their own visual identity and story arcs.
- More vehicles, interiors, characters and mission variety.
- Performance budgets and content tools to keep expansion sustainable.

**Exit criteria:** new content can be added without breaking existing saves, controls or world systems.

### Milestone E — release readiness
- Android build variants and documented device compatibility.
- Performance, stability, usability and accessibility passes.
- Store assets, privacy disclosures, crash reporting policy and support process.
- Closed testing, feedback triage and release candidate validation.

**Exit criteria:** reproducible builds, tested supported devices, no known release-blocking defects and clear player-facing support information.

## Prioritization rules

1. Make the core movement and interaction loop fun before adding a huge map.
2. Build reusable systems before producing large volumes of one-off content.
3. Prefer a small polished district over a vast empty world.
4. Preserve existing features and save data; track every migration against the manifest.
5. Test on actual target devices early, especially lower-end hardware.
6. Keep single-player quality as the foundation; evaluate online modes only when justified.
7. Treat popularity as an outcome of quality, identity, accessibility, regular meaningful updates and community feedback—not a feature that can be guaranteed.

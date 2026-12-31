# Armyverse visual, character, world and gameplay reference specification

**Status:** Source-of-truth design specification derived from the owner's uploaded reference sheets and interface/environment boards (2026-12-27). These references establish the intended art direction and system requirements; they are not evidence that every feature or asset is already implemented.

## 1. Overall direction

Armyverse is a single-player, native Godot 4.4.1, third-person 3D open-world game for PC and Android. Keep the existing Armyverse identity, San Aurelio setting, world/era/planet catalogue, portals, player progression and original lore. Do not introduce multiplayer, network lobbies, synchronized avatars, or a required game server.

The target is a continuous-feeling, explorable coastal metropolis and connected world clusters, populated by a large cast of recognizable characters and supported by missions, vehicles, businesses, factions, NPC routines, customization and persistent progression.

## 2. Character art direction

Use the uploaded character turnaround sheets as the visual guide. Important characters should have consistent front, side and back views, stable proportions and recognizable silhouettes.

### Character archetypes represented in the references

- **Formal underworld / business figures:** dark tailored suits, pinstripes, long overcoats, dress shoes, hats, restrained jewelry and confident professional silhouettes. Include women and men, younger and older characters.
- **Casual young adults / civilians:** pastel color-block jackets, cropped tops, denim shorts or jeans, sneakers, sunglasses, caps, shoulder bags and backpacks.
- **Street crews / faction members:** green varsity jackets with contrasting sleeves, graphic shirts, camouflage or cargo trousers, bandanas, braids, jewelry and street sneakers.
- **Tactical / high-tech operators:** layered black tactical clothing and armor, utility belts, gloves, knee protection, boots, visors and controlled cyan, blue or purple illuminated accents.
- **Anime/fantasy-styled cast:** dark hair with blue or red accents, pointed-ear/fantasy variants where appropriate, leather jackets, fitted streetwear and long dramatic coats.
- **Distinguished story characters:** older crime/business leaders, investigators, professionals and other named figures with distinctive age, clothing and body-language cues.

The ensemble street reference places these archetypes together in the same neon coastal city. Keep the cast diverse and visually legible; do not collapse everyone into one generic outfit.

### Character production requirements

- Reusable, rigged 3D humanoid base with consistent scale and skeleton.
- Distinct head/face, hair, skin, body proportions, clothing layers, footwear and accessories.
- Front/side/back turnaround references for important named characters and outfit sets.
- Idle, walk, run, turn, jump, interact, drive/exit, combat/defense and reaction animations as appropriate to role.
- Character creator and wardrobe should support mix-and-match pieces without losing silhouette or clipping through the body.
- Faction colors and equipment should communicate affiliation at a glance.
- Keep original designs; references guide broad style and clothing language, not copying any protected character.

## 3. World and environment art direction

### Main coastal metropolis

The city reference establishes a cinematic coastal city at twilight/night: palm-lined waterfront roads, hotels, brick storefronts, apartments and towers, piers, bridges, marina/water views, alleys, neon signage, illuminated windows and wet reflective pavement. Use layered skyline depth and recognizable district silhouettes.

### District/environment requirements

- Connected roads, sidewalks, bridges, waterfront routes and navigable alleys.
- Mixed architecture: transparent/reflective glass towers, brick buildings, homes, mansions, hotels, shops, offices, civic landmarks and industrial structures.
- Enterable locations with meaningful interiors and NPC/activity hooks, not only decorative facades.
- Waterfront, beaches, marinas, rivers, piers, parks, ponds, forests and natural edges.
- Distinct district lighting, signage, materials, vegetation, ambient sound and pedestrian density.
- Day/night transitions, dynamic weather and wet-surface response; preserve readable visibility and safe driving conditions.
- Use the reference's twilight palette, neon accents, warm interior lights, cool sky tones and reflective streets as one key city mood, while giving other districts their own identities.

### Broader world catalogue

Preserve Armyverse's existing mainland districts, historical eras, future cities and alien/planet locations. Their climate, vegetation, architecture, sky, lighting, inhabitants and transportation should match their own setting. Portals should connect world clusters without breaking the player's persistent state.

## 4. Open-world technical architecture

Use the Godot 4.4.1 native project as the primary implementation.

Target modular responsibilities:
- WorldRoot: owns the active world scene and high-level transitions.
- WorldData: canonical world/district definitions and persistent world state.
- SectorStreamer: background sector load/unload and memory budgeting.
- SectorGrid: spatial sector organization; the reference depicts a 2x4 (eight-sector) active grid.
- PlayerRig: player movement, camera target and interaction state.
- Vehicle scenes: separate drivable vehicle bodies with mount/exit integration.
- MissionGraphRunner: objective graph, prerequisites, checkpoints, branching and outcome state.
- HUD/loading overlay: sector streaming progress, transition feedback and gameplay state.

Keep sector boundaries invisible during ordinary travel. Persist player position, inventory, vehicle state where applicable, mission progress and world changes safely across sector transitions and app restarts. Use asynchronous loading, preloading and a bounded active-sector budget; avoid loading the entire world at once.

## 5. Gameplay systems shown in the reference boards

### Player and HUD
- Character identity/switching UI only where supported by the single-player design (switching is between player-controlled protagonists, never network players).
- Health, armor, stamina/energy, currency, heat/threat and mission status.
- GPS/minimap, heading, waypoint placement and mission markers.
- Context-sensitive interaction prompts and readable touch/keyboard/gamepad controls.
- Gadget/ability selection with clear cooldown/resource feedback.
- Responsive layouts for PC and Android; avoid overlapping critical HUD elements.

### Exploration and traversal
- On-foot third-person exploration, running, jumping and interaction.
- Drivable vehicles with stable arcade handling, suspension response, ground contact and collision feedback.
- Camera rig with smooth yaw/pitch limits, damped look-at target, spring-arm offset and pursuit framing.
- Roads, ramps, rooftops, alleys, docks, bridges, tunnels and alternate routes should be traversable where authored.
- District maps should show waypoints, heat zones, safehouses, garages, fast-travel nodes and mission markers.

### Missions and mission graph
- Recon, stealth, pursuit, interception, rescue, delivery, investigation and extraction mission patterns.
- Objectives with prerequisites, checkpoints, optional tasks and branching outcomes.
- Threat/heat rises from player actions and decays over time or through supported actions.
- Alternate extraction routes and mission results should reflect completed objectives and player choices.
- Level layouts can include tactical cover, rooftops, service alleys, drawbridges, ramps, jump points, waterfront access and escape routes.

### Factions and living world
- Distinct faction identities, territories, leadership structures, relationships and response behaviors.
- Civilian, worker, business, law-enforcement and faction NPC schedules.
- NPC routines such as sleeping, commuting, working, shopping, socializing, recreation and patrol.
- Ambient crowds, street activity, local news/social feed and district reactions should make the city feel inhabited.
- Disguise and heat-reset mechanics should be explicit gameplay systems, not cosmetic-only labels.

### Vehicles and environment simulation
- Vehicle customization garage: body, paint, tuning, lights and other supported parts.
- Raycast/suspension-style ground contact, wheel-ground normals, spring response and friction.
- Weather affects visibility, traction, braking, water/wave displacement and driving response where relevant.
- Weather and climate should vary by district and world; avoid one global weather preset for every biome.

## 6. Visual quality targets
- Coherent 3D lighting, contact shadows, material response and scale.
- Transparent glass should remain visibly transparent and reflect the environment appropriately.
- Wet roads should reflect neon, windows and streetlights without looking like flat glowing paint.
- Characters should stand firmly on surfaces, maintain believable proportions and avoid foot sliding or floating.
- Vehicles should visibly contact the road; wheels and suspension should react to uneven surfaces.
- Interiors should have visible furnishings, light sources and usable interaction points.
- Optimize geometry, textures, shadows, crowds and sector budgets for Android while retaining higher-quality PC settings.

## 7. Implementation and acceptance gates

Treat this document as the design target, not a completion claim. For each feature:
1. Add or update real scenes, scripts, data and assets; avoid placeholder-only checklists.
2. Add focused automated tests for data, state transitions, mission graph behavior and regressions.
3. Run Godot headless import/smoke/catalogue tests and relevant gameplay checks.
4. Produce reproducible Windows and Android builds where the feature affects those platforms.
5. Review actual in-game screenshots/video for character, environment, lighting, HUD and camera fidelity.
6. Record known gaps honestly; a passing unit test is not proof of visual or real-device quality.

## 8. Reference asset handling

The uploaded reference images are the art-direction source for this specification. Keep original source images in the project's approved asset storage when a binary-capable upload path is available. Do not replace them with text-only mockups or claim they have been imported as in-game textures/models unless the binary assets and runtime references are actually committed and verified. Use the turnarounds for modeling/rigging briefs and the city/architecture boards for environment, UI and engineering tasks.
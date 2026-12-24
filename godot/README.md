# Armyverse: San Aurelio — 3D development foundation

This is the Godot 4 project for the first installment in **The Armyverse Series**. It is intentionally separate from the existing browser game at the repository root so the current Pocket/browser game remains playable while systems are migrated and verified.

## Current playable foundation

- Third-person player movement, camera control, sprint and jump.
- Keyboard/mouse and standard gamepad input mappings.
- A procedural San Aurelio city block with roads, sidewalks, buildings, windows, trees, streetlights, sky and directional shadows.
- Three arcade-style drivable car prototypes.
- Sixteen interactive building entrances using a shared demonstration interior.
- A procedural articulated character rig with idle, walk, run, jump and fall states plus basic emotes.
- A first versioned single-player save system for player position, camera direction, cash, inventory items and mission flags.

These are prototype systems. The city, vehicles, interior and character visuals still use blockout/procedural assets; they are not the final realistic art pass.

## Product direction

**Armyverse: San Aurelio is being developed as a single-player game.** The Godot main scene starts directly in the solo world and does not load a multiplayer lobby or network session.

- **Major release target:** Thanksgiving Day, November 25, 2027.
- **Late-year update target:** Christmas Day, December 25, 2027.
- **First platform priority:** Windows PC with keyboard/mouse and controller.
- **Mobile:** a separate compatibility track; no device is called supported until tested on real hardware.
- **Browser/Pocket:** the existing root-level browser edition remains preserved.

See [the 2027 release priorities](docs/2027_RELEASE_PRIORITIES.md) for the ordered development plan and milestone gates.

## Run

Open this folder (`godot/`) in Godot 4.3 or newer and run `scenes/main.tscn` (F6) or the project (F5).

Desktop controls: WASD / arrow keys to move, mouse to look, Shift to sprint, Space to jump, F near a parked vehicle or building entrance to interact, W/S to accelerate or reverse, A/D to steer, Space to brake, E to exit, F5 to save, F9 to load, Esc to release/capture the mouse.

Standard gamepads are supported through Godot's mapped joypad inputs: left stick moves/steers, right stick looks, A/Cross jumps, X/Square interacts, B/Circle exits, left-stick click sprints, right shoulder brakes, and triggers accelerate/reverse. Button labels vary by controller layout.

## Current prototype systems

### Save and load
Press F5 to save and F9 to load. The versioned JSON save is stored locally in the game's user data folder. The first schema stores player position, player/camera orientation, cash, inventory quantities and mission flags. It is a foundation for future jobs, properties, relationships and story progression; it does not yet serialize the entire world or individual NPC states.

### Vehicles
Three arcade-style drivable car prototypes are available. Walk close to a car and press F to enter; use W/S to accelerate/reverse, A/D to steer, Space to brake and E to exit. This is an early offline driving foundation using placeholder geometry, not final vehicle physics or a finished traffic simulation. Traffic AI, damage, garages, ownership, customization and mobile touch driving controls remain future work.

### Building interiors
All 16 procedural buildings have an interactive entrance. Walk up to an entrance and press F to enter a simple furnished demonstration interior; press E to return to the exact exterior position. The first interior is a shared prototype room. Individual venue layouts, furnished homes, businesses and mission interactions remain future work.

### Character animation
The 3D prototype builds a lightweight procedural character rig from Godot primitive meshes. It supports automatic idle, walk, run, jump and fall poses plus wave, greeting, celebration and dance emotes. This is a functional placeholder, not final motion-captured character art. See [the visual art direction guide](docs/VISUAL_ART_DIRECTION.md) for the authored character and world quality target.

## Automated checks

The Godot CI workflow imports the project, launches the main scene and runs vehicle, building, controller, character-animation, single-player boot and save/load tests. These headless checks do not replace visual review or physical controller testing on the target Windows PC.

## Feature-preservation rule

The existing browser build is not removed or rewritten by this project. The authoritative feature catalogue remains `../san-aurelio.manifest.json`; its source-backed copy is `data/world_catalog.json`. Before a feature is marked migrated, its Full/Pocket support and workability contract must have a 3D implementation or an explicitly documented substitute. The current 3D city block is a rendering/controller prototype, not a claim that missions, combat, economy, radio, AI or all districts have already been ported.

## Performance and asset rules

The Full build follows the manifest's GLES 3.0+ / arm64 direction. The Galaxy Tab 3 is a GLES 2.0-era device and cannot be promised this full 3D renderer; keep the lightweight Pocket/browser path available until a tested GLES 2.0-compatible build is proven. Do not label a build device-compatible without a real-device report.

Use original or appropriately licensed assets only. Record provenance and license for imported models, textures, animation, audio and other third-party content.

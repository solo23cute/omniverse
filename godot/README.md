# Armyverse: San Aurelio — 3D development foundation

This is the active Godot 4 project for the first installment in **The Armyverse Series**. The game is single-player. The Windows PC build is the first development and playtest target; modern Android and older-tablet compatibility follow in separate optimization phases.

## Current playable foundation

- Third-person player movement, camera control, sprint and jump.
- Keyboard/mouse and standard gamepad input mappings.
- A procedural San Aurelio city block with roads, sidewalks, buildings, windows, trees, streetlights, sky and directional shadows.
- Three arcade-style drivable car prototypes.
- Sixteen interactive building entrances using a shared demonstration interior.
- A procedural articulated character rig with idle, walk, run, jump and fall states plus basic emotes.
- A first versioned single-player save system for player position, camera direction, cash, inventory items and mission flags.

These are prototype systems. The city, vehicles, interior and character visuals still use blockout/procedural assets; they are not the final realistic art pass.

## Platform strategy

1. **Windows PC first:** keyboard/mouse and gamepad, complete core gameplay systems, regular downloadable playtest builds.
2. **Modern Android second:** preserve shared gameplay systems and activities wherever hardware permits; add touch controls and scalable graphics/performance profiles. Galaxy A14, Galaxy A17 and Galaxy Tab A9 are primary test targets, not yet certified devices.
3. **Galaxy Tab 3 compatibility third:** investigate a separate lightweight configuration for the SM-T217S on LineageOS 16 / Android 9. Its older GLES 2.0-era hardware may not support the same renderer or world density. Compatibility must be demonstrated on the actual tablet.

PC may offer additional simulation depth, larger environments, more active entities and PC-specific enhancements. Modern mobile should receive the same shared gameplay systems whenever its hardware can support them; don't impose artificial feature locks.

The former browser/PWA prototype at the repository root is retired from the active release plan. Its files remain as historical reference only. The target products are a downloadable Windows game followed by a standalone Android game.

## Playtest builds

A Windows development export is produced by the **Windows PC playtest build** GitHub Actions workflow when its configured branch/PR checks run. Download the workflow artifact named `armyverse-windows-playtest`, extract it, and launch `Armyverse-San-Aurelio.exe`. It is an unsigned development build, not a public release. If the workflow has not completed successfully or no artifact is attached, there is no new downloadable build for that commit yet.

## Run from the editor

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
The 3D prototype builds a lightweight procedural character rig from Godot primitive meshes. It supports automatic idle, walk, run, jump and fall poses plus wave, greeting, celebration and dance emotes. This is a functional placeholder, not final motion-captured character art. See [the visual art direction guide](docs/VISUAL_ART_DIRECTION.md).

## Automated checks

The Godot CI workflow imports the project, launches the main scene and runs vehicle, building, controller, character-animation, single-player boot and save/load tests. The Windows playtest workflow separately attempts a real Windows export and uploads it as a build artifact. Headless checks do not replace visual review or physical controller testing on the target PC.

## Asset and quality rules

Use original or appropriately licensed assets only. Record provenance and license for imported models, textures, animation, audio and other third-party content. Do not claim photoreal characters, advanced AI, full traffic or a feature-complete life simulator until those features exist and have been verified in a playable build.

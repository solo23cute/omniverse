# Armyverse: San Aurelio — 3D development foundation

This is the Godot 4 project for the first planned installment in **The Armyverse Series**. It is intentionally separate from the existing browser game at the repository root so the current Pocket/browser game remains playable while systems are migrated and verified.

## Current vertical slice

- Third-person 3D character with camera-relative movement, mouse-look, sprint and jump.
- A procedural San Aurelio city block with roads, lane markings, sidewalks, varied building heights, facade windows, entry markers, trees, streetlights, a sky and directional shadows.
- Godot's Compatibility renderer, matching the repository's Full-build GLES 3.0+ direction.
- No external asset dependency in this first slice; geometry is procedural and is a foundation for replacing blockout art with authored assets.

## Run

Open this folder (`godot/`) in Godot 4.3 or newer and run `scenes/main.tscn` (F6) or the project (F5). Desktop controls: WASD / arrow keys to move, mouse to look, Shift to sprint, Space to jump, F near a parked vehicle or building entrance to interact, W/S to accelerate or reverse, A/D to steer, Space to brake, E to exit, Esc to release/capture the mouse. Standard gamepads are supported on desktop and Android: left stick moves/steers, right stick looks, A/Cross jumps, X/Square interacts, B/Circle exits, left-stick click sprints, right shoulder brakes, and the triggers accelerate/reverse. Button labels vary by controller layout; the game reads Godot’s mapped joypad inputs.

## Vehicle prototype

The current 3D slice adds three arcade-style drivable car prototypes. Walk close to a car and press F to enter; use W/S to accelerate/reverse, A/D to steer, Space to brake and E to exit. This is an early offline driving foundation using placeholder geometry, not final vehicle physics or a finished traffic simulation. Vehicle synchronization, traffic AI, damage, garages, ownership, customization and mobile touch driving controls remain future milestones.

## Enterable building prototype

All 16 procedural buildings now have an interactive entrance. Walk up to an entrance and press F to enter a simple furnished demonstration interior; press E to return to the exact exterior position. The first interior is a shared prototype room used to verify the enter/exit flow. Individual venue layouts, furnished residential interiors, businesses, mission interactions, save/load state and multiplayer interior synchronization remain future work.

## Series direction

Armyverse is intended to grow from San Aurelio into a connected open-world universe with additional cities and territories, evolving neighborhoods, properties and businesses, vehicle progression, factions, police response, activities, and interconnected stories. These are goals for staged development, not claims that the systems are already implemented.

## Feature-preservation rule

The existing browser build is not removed or rewritten by this project. The authoritative feature catalogue remains `../san-aurelio.manifest.json`. Before a feature is marked migrated, its Full/Pocket support and workability contract must have a 3D implementation or an explicitly documented substitute. Save data must round-trip between Pocket and Full as required by the manifest. The 3D city block is a rendering/controller prototype, not a claim that missions, vehicles, combat, interiors, economy, radio, AI, or all districts have already been ported.

The source-backed catalogue is copied to `data/world_catalog.json`: 12 named districts, 69 feature entries and 41 workability contracts. This lets the migration track the actual manifest instead of silently dropping features.

## Migration sequence

1. Third-person movement, camera, character model/animation, touch controls and gameplay testing.
2. City streaming boundaries, performance instrumentation, shared save schema and district/feature data adapters.
3. Vehicle physics, traffic and pedestrian AI.
4. Enterable venues and residential interiors.
5. Mission/story, combat, wanted system, economy, factions and activities.
6. Weather, time-of-day, radio, cutscenes and the remaining manifest workability contracts.
7. Additional cities and territories, introduced in testable content increments.
8. Android Full build and a separate Pocket compatibility strategy, with device tests before release.

## Performance target

The Full build follows the manifest's GLES 3.0+ / arm64 direction. The Galaxy Tab 3 is a GLES 2.0-era device and cannot be promised this full 3D renderer; keep the current lightweight Pocket/browser path available until a tested GLES 2.0-compatible build is proven. Do not label a build device-compatible without a real-device report.


## Multiplayer development

Multiplayer is an active development track. The reusable ENet transport manager is registered as the `NetworkSession` autoload and exposes `host_session(port)`, `join_session(address, port)`, `leave_session()`, connection status, and peer join/leave signals. It is a transport foundation only: remote player avatars, synchronized movement, lobby UI, matchmaking, missions, vehicles and shared progression are not yet implemented.

See [the multiplayer roadmap](docs/MULTIPLAYER_ROADMAP.md) for the intended feature set, architecture rules, safety requirements and staged delivery plan. Local co-op is limited to two players total: one host and one guest on localhost or a private IPv4 LAN. Internet addresses and additional player slots are intentionally unsupported. Single-player remains available offline.


### Pairing a controller on Android

1. Pair the Bluetooth controller in Android Settings → Connected devices / Bluetooth, or connect a compatible USB controller with an OTG adapter.
2. Launch the Android game build after pairing. Godot receives supported Android gamepad events automatically; no account or in-game pairing code is required.
3. Use the left stick to move, right stick to rotate the camera, X/Square to interact, B/Circle to exit, and the triggers/shoulder button to drive.
4. If a controller uses a different layout, use the controller's Android mapping or remapping utility. The physical device and exported Android build still need a hands-on compatibility check before release.


## Character animation foundation

The 3D prototype now builds a lightweight procedural character rig from Godot primitive meshes. The same visual rig is attached to the local player and network avatars, with automatic idle, walk, run, jump and fall poses. A small emote API supports wave, greeting, celebration and dance loops without requiring imported animation assets:

- `set_motion_state(horizontal_speed, vertical_speed, grounded)` selects locomotion automatically.
- `play_emote(&"wave")`, `play_emote(&"greet")`, `play_emote(&"celebrate")` or `play_emote(&"dance")` plays a short emote.

This is a functional placeholder animation rig, not final motion-captured character art. It is deliberately modular so authored character meshes, clothing, facial rigs and higher-quality animation clips can replace the generated geometry later. The headless CI test checks rig creation and the idle/walk/run/jump/wave state transitions.


## Visual art direction

The intended art direction is premium, realistic and cinematic, with original Armyverse characters and locations. See [the visual art direction guide](docs/VISUAL_ART_DIRECTION.md) for character modeling, facial detail, animation families, world rendering, asset pipeline and delivery gates. The current procedural character is a temporary animation prototype, not the final character art.

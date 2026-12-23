# OMNIVERSE 3D — first playable foundation

This is the new Godot 4 project for the 3D Full build. It is intentionally separate from the existing browser game at the repository root so the current 2D game remains playable while systems are migrated and verified.

## Current vertical slice

- Third-person 3D character with camera-relative movement, mouse-look, sprint and jump.
- A procedural San Aurelio city block with roads, lane markings, sidewalks, varied building heights, facade windows, entry markers, trees, streetlights, a sky and directional shadows.
- Godot's Compatibility renderer, matching the repository's Full-build GLES 3.0+ direction.
- No external asset dependency in this first slice; geometry is procedural and is a foundation for replacing blockout art with authored PBR assets.

## Run

Open this folder (`godot/`) in Godot 4.3 or newer and run `scenes/main.tscn` (F6) or the project (F5). Desktop controls: WASD / arrow keys to move, mouse to look, Shift to sprint, Space to jump, Esc to release/capture the mouse.

## Feature-preservation rule

The existing browser build is not removed or rewritten by this project. The authoritative feature catalogue remains `../san-aurelio.manifest.json`. Before a feature is marked migrated, its Full/Pocket support and workability contract must have a 3D implementation or an explicitly documented substitute. Save data must round-trip between Pocket and Full as required by the manifest. The 3D city block is a rendering/controller prototype, not a claim that missions, vehicles, combat, interiors, economy, radio, AI, or all districts have already been ported.

The source-backed catalogue is copied to `data/world_catalog.json`: 12 named districts, 69 feature entries and 41 workability contracts. This lets the migration track the actual manifest instead of silently dropping features.

## Migration sequence

1. 3D movement, camera, city streaming boundaries and performance instrumentation.
2. Shared save schema and district/feature data adapters.
3. Vehicle physics, traffic and pedestrian AI.
4. Enterable venues and residential interiors.
5. Mission/story, combat, wanted system, economy and activities.
6. Weather, time-of-day, radio, cutscenes and the remaining manifest workability contracts.
7. Android Full build and a separate Pocket compatibility strategy, with device tests before release.

## Performance target

The Full build follows the manifest's GLES 3.0+ / arm64 direction. The Galaxy Tab 3 is a GLES 2.0-era device and cannot be promised this full 3D renderer; keep the current lightweight Pocket/browser path available until a tested GLES 2.0-compatible build is proven. Do not label a build device-compatible without a real-device report.

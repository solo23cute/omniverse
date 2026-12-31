# Armyverse native 3D-first direction

## Product decision

Armyverse: No Limits is moving to a **single-player, native Godot 4.4 3D game** as its primary and canonical game. The player should launch directly into the full 3D world. The old top-down JavaScript game and the separate Three.js `3d.html` experience are legacy prototypes, not alternate modes or the primary product.

This is an engine/product migration, not a claim that every legacy feature has already been ported. Keep legacy source available during migration so content and systems can be compared and ported safely; do not present it as the main way to play once the native build is ready.

## Existing foundation

The Godot project under `godot/` already contains a native 3D scene and systems for:
- Data-driven world construction across 49 districts (mainland, historical eras and alien worlds).
- Third-person player movement, jumping, driving, traffic and vehicle entry/exit.
- Enterable buildings/interiors, NPCs, animals and a following pet.
- District portals, day/night and weather presentation.
- Missions/jobs, wanted level, police, properties, collectibles, progression and save data.
- HUD, minimap, keyboard/controller-oriented input and touch controls.

The Godot full-port and detail-pass branches are the implementation base. Their existing limitations remain real: some assets are primitive/procedural, interiors are shared templates, some world links are portal-based, and several legacy systems are not yet ported.

## Migration rules

1. Godot is the source of truth for new gameplay and the release build.
2. Do not add new player-facing features to the legacy 2D/browser game unless needed for data extraction, compatibility, or a temporary migration bridge.
3. Port features as native Godot systems with scenes/resources/scripts and tests. Do not embed the old browser game in a web view and call that a 3D conversion.
4. Preserve the single-player scope. Do not add multiplayer, online crews, or network dependencies.
5. Preserve the 49-district world concept, original Armyverse identity, pets/animals, and existing progression. Do not copy GTA maps, characters, branding, or proprietary assets.
6. Keep save migration explicit and non-destructive. Never overwrite a user's existing browser save; provide a one-way importer or a clear new-save path only after schema mapping and backup tests.
7. Do not remove legacy files until their features/data have been accounted for and the native build has passed release checks.

## Work sequence

### Phase 1 — make Godot the playable primary
- Make the Godot project the documented default launch/build target.
- Add reproducible Windows and Android export/build workflows and artifact naming.
- Add a native project smoke test and CI validation for scripts/resources/data.
- Verify all world portals, spawn points, interactions, save/load and controls in-engine.
- Keep browser builds clearly labelled legacy during the transition.

### Phase 2 — close core gameplay gaps
- Finish NPC interaction/dialogue and the adult-content setting/consent-gated nightlife slice with non-explicit presentation controls.
- Expand missions, jobs, business/property progression, garages and vehicle customization.
- Finish swimming/diving, boats, aircraft/trains and era-appropriate transport where planned.
- Add missing combat/melee/stealth/heist systems only where included in the approved single-player roadmap.
- Expand collectibles, secrets, checkpoints, replay and progression.

### Phase 3 — visual and world quality
- Replace placeholder/procedural-only hero assets with original production-quality character, vehicle, building, prop and animal models.
- Improve animation rigs, facial/body animation, crowds, traffic behavior, collision/navigation and interiors.
- Improve lighting, materials, weather, soundscape, music/radio and district-specific ambience.
- Optimize streaming, LODs, memory, thermal load and frame pacing for PC and supported Android devices.

### Phase 4 — release readiness
- Automated import, headless smoke, unit/integration and export tests.
- Windows and Android builds from the same Godot project.
- Verify signing, install/update behavior, save preservation and offline play.
- Device testing on the supported device matrix; do not claim compatibility based only on minimum SDK.
- Publish a release only after the native build and required gameplay checks pass.

## Acceptance criteria for retiring the separate browser 3D mode

- The main launch action starts the native Godot 3D game.
- There is no user-facing choice between a top-down game and a separate browser 3D mode.
- All supported platforms use the same Godot gameplay implementation and save schema (with platform-specific packaging only).
- The old browser prototype is retained in source control for reference until migration and save/data decisions are complete.
- Release documentation, screenshots, controls, and downloads describe the native 3D game accurately.

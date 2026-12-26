# Armyverse — Companion Puffles & the Puffle World

Rollout of the APPROVED sprite-inspired Companion Puffles (Solo's verdict
2026-12-26, "Okay you can add these. I like them.") into Armyverse, per
`puffle-sprite-preview/DESIGN.md` §8. Do-not-merge PR stacked on
`feat/armyverse-realism-pass`, same pattern as PRs #42/#45.

## Solo's standing puffle rules — obeyed and verified mechanically

- **One true Puffle body.** Every companion model is built from the source
  GLB (`puffle-rush-web-publish/assets/characters/puffle.glb`). The builder
  (`tools/build_companion_models.py`, extended from the preview builder)
  asserts body positions byte-identical while writing, and re-verifies by
  parsing every written GLB back: **body_identical=True on all 39 shipped
  models**.
- **Clean skin.** No speckles/flakes/stars baked into any texture. The new
  finishes are clean tints/gradients only (Golden, Gummy, Gem) or clean
  surface-position gradients (Galaxy, Holofoil — same technique as the
  approved Infinite). Any future sparkle is a separate effect layer.
- **No poke-out pieces.** Only proper on-body accessories: Paige's real
  glasses geometry and the Mastered crown (the approved patterns). All
  other types are fur color/texture identity only.
- **Face untouched.** Face-region texels (eye-white square + pupil block,
  muzzle rectangle) are restored from the source atlas after grading and
  verified from the built GLBs: **face_max_diff = 0 on all 39 models**.

## What is BUILT in this pass

### Companion line (data + models)

- `godot/scripts/companion_puffles.gd` (`ArmyCompanions`) — the companion
  line as a distinct line in the puffle data:
  - all **20 types** (§2) with display name, temperament and help flavor;
  - all **8 finishes + Mastered** (§3) with rarity-wariness values;
  - the existing procedural pet puffle is untouched and keeps working.
- **39 models shipped** as base64 text (`.glb.b64`, PR #45's pattern) in
  `godot/assets/models/companions/`, loaded at runtime via `GLTFDocument`
  and spawned **only** through `ArmyPuffle.build()` (new optional
  `companion` dictionary parameter; the no-companion path is unchanged):
  - the 13 approved preview models (Dripple/Emburr/Booberry/Paige ×
    Classic/Frozen/Infinite + Mastered Dripple), copied unchanged;
  - Classic for the other 16 types (Vesper, Nanapuff, Ninjapaw, Patcha,
    Boltie, Swirla, Valor, Ribbita, Scoutie, Gloam, Twirla, Snowbie,
    Shardie, Dwellie, Wickie, Fizzit) — so **every type in every §8.3
    herd set is spawnable**;
  - Golden/Gummy/Galaxy/Gem/Holofoil for Dripple and Paige.
- The PR #43 showcase puffle on the El platform still uses the old
  code-built puffle — that swap is a different worker's concern and was
  deliberately left alone here.

### Puffle World — first slice (§8.1, staged in the showcase scene)

`Armyverse main scene -> _build_puffle_world()` builds, off the Liberty
showcase anchor:

- a **meadow disc** with a **Glitch Nest landmark** (crater + glowing
  static ring + label) at its heart;
- a **village corner**: three Dwellie houses (walls + prism roofs);
- the **herd that is out right now**, spawned around the meadow from the
  §8.3 herd table for the current `GameState.day_time`, plus a finish
  showcase by the Nest (Dripple Frozen, Dripple Infinite, Paige Golden).
- Peaceful ground by construction: nothing in the slice touches wanted
  level or combat systems.

This is a **first slice in the showcase scene, not yet a separate
travelable world**: the rocket route / separate planet scene is
registered 📋 planned (feature key `puffle_world`, status `partial`).

### Herd sets as data, wired to the clock (§8.3)

`ArmyCompanions.HERDS`, chosen by `herd_name_for_hour(GameState.day_time)`
(dawn 05–08, day 08–17, dusk 17–20, night otherwise):

| Set | Types | Finishes in rotation |
|-----|-------|----------------------|
| Dawn | Wickie, Dripple, Paige | Classic + scattered Golden/Gummy/Galaxy/Gem/Holofoil |
| Day | Nanapuff, Swirla, Twirla, Ribbita, Scoutie, Valor, Boltie, Patcha, Dwellie | Classic |
| Dusk | Emburr, Booberry, Shardie, Ninjapaw | Classic + scattered Golden/Gummy/Galaxy/Gem/Holofoil |
| Night | Vesper, Gloam, Snowbie, Fizzit | Classic, Frozen, Infinite (best Frozen/Infinite odds) |

`choose_spawn(hour, rng)` rolls a type from the set and a finish weighted
toward Classic (special finishes scattered at 35%); if that exact combo
has no shipped model yet it falls back to the type's Classic model.

### Wariness as data (§8.4)

`ArmyCompanions.wariness(type, finish)` = type temperament + finish
rarity, clamped 0..1, stored as meta on every spawned companion.
Extremes from the design: Dwellie Classic = 0.10 (barely looks up);
Ninjapaw/Vesper are the skittish professionals (0.95/0.90); Infinite adds
0.60, Holofoil 0.45 — an Infinite Ninjapaw clamps to 1.0 (bolts).

## What is REGISTERED 📋 PLANNED (design-level, not built)

In `docs/features-config.json` (58 → 66 keys; all new keys carry the
no-DLC wording — everything is core game):

| Key | Status | Covers |
|-----|--------|--------|
| `companion_puffle_line` | partial | the companion line above |
| `puffle_world` | partial | world/village/Nest/rocket travel (§8.1) |
| `puffle_world_extraction_only` | planned | collection ONLY here, via Extraction (§8.2/§5) |
| `beast_tamer_path` | planned | life path grown from `wild_taming` (§8.5/§8.8) |
| `beast_tamer_master_gate` | planned | Masters-only rocket route (§8.5) |
| `beast_tamer_codex_master_book` | planned | Codex + Master Book, awakened journey (§8.6) |
| `books_of_study` | planned | Puffle Book, Animal Encyclopedia, Mythical collection, Sprite bestiary, Beardex (§8.7) |
| `beast_tamer_path_people` | planned | Dresan Voke, Maren, Daren (§8.9) |

## Honest gaps / what remains

- No separate travelable Puffle World scene or rocket route yet — the
  herd lives in a dedicated Puffle World showcase area in the main scene.
- Extraction gameplay (spot → coax → extract, run-away behavior) is
  **data only**: wariness values exist per type/finish, but no extraction
  interaction or fleeing behavior is built in this pass.
- The Beast Tamer class/ranks, the Master gate, the Codex/Master Book and
  the books of study are feature-config registrations only.
- Dresan Voke / Maren / Daren are registrations only — no NPCs built.
- 39 of the 160 type×finish combos (+ Mastered forms) have models; the
  rest are data-only and spawn as their type's Classic model.
- The Glitch Nest is a landmark prop in this slice; the Static Duet /
  Mastered mechanic (§4) is not built here.

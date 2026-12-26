# Puffle real-model pass — the ACTUAL Puffle model, from Solo's own games

Solo rejected the code-built puffle (PR #42) — "that does not look like a
Puffle" — and directed: take the actual 3D model called **Puffle** from
inside the Puffle Rush / Candy Rush files and put THAT in Armyverse, for
ALL puffles. This pass does exactly that, and also brings in every other
puffle type those games have, plus their main characters as visitors.
These models are the game's real pets (the SpriteHollow creatures remain
a separate layer — random world pets/strays — handled elsewhere).

## The Puffle model (verified, not guessed)

- File: `assets/characters/puffle.glb` in the Puffle Rush web publish copy
  (`~/workspace/puffle-rush-web-publish/`). Its single node AND its mesh
  are literally named **"Puffle"**; material `puffle_atlas`, 802 triangles.
- Puffle Rush's own loader registry maps the name `puffle` to
  `characters/puffle.glb`, and its pet registry binds
  `{id: candychar.puffle, model: puffle, name: "Classic Puffle",
  blurb: "The original. Still the best."}`.
- Candy Rush's web build ships no 3D puffle at all (its pets are data and
  2D art) — the shared 3D model set lives in the Puffle Rush files, which
  is where this pass took it from.

## Everything that came across (17 real models)

Puffle Rush's loader registry names 17 models; 16 are bound to pet
definitions, and all 17 are imported here as Armyverse pets:

| Armyverse key | Source file (Puffle Rush web publish) | Game name |
|---|---|---|
| puffle | characters/puffle.glb | Classic Puffle — THE Puffle |
| puffle2 | characters/puffle2.glb | Puffle Two |
| puffle_new | characters/puffle_new.glb | New Puffle |
| puffle_copy | characters/puffle_copy.glb | Puffle Copy |
| blue_puffle | characters/blue_puffle.glb | Blue Puffle |
| bunny | characters/bunny.glb | Bunny Puffle |
| crystal_creature | characters/crystal_creature.glb | Crystal Creature |
| donut_sphere | characters/donut_sphere.glb | Donut Sphere |
| fluffy_creature | characters/fluffy_creature.glb | Fluffy Creature |
| galaxy_ram | characters/galaxy_ram.glb | Galaxy Ram |
| penguin | characters/penguin.glb | Penguin Puffle |
| cute_penguin | characters/cute_penguin.glb | Cute Penguin |
| pink_fluffy | characters/pink_fluffy.glb | Pink Fluffy |
| white | characters/white_mesh2.glb | the player character (below) |
| sprite | sprite-puffle.glb | Sprite Puffle |
| confetti | puffle-confetti.glb | Confetti Puffle |
| glitter | puffle-glitter.glb | Glitter Puffle |

Per-type colour variants ride on the same real models as material tints —
the same trick as Puffle Rush's own skin system (the three extra showcase
pets are the white model tinted Violet / Mint / Pink).

## Main characters — what exists, honestly

- **Puffle Rush's player character IS a puffle**: the game's code loads
  the registry model `white` (`characters/white_mesh2.glb`) as
  `playerModel`, tinted by the wearer/skin system, with the built-in
  Puffle as its error fallback. So the "main character" was imported as
  the white model and placed beside the showcase as the **"Puffle Rush
  Visitor"**. (`assets/puffle-white2.glb` is byte-identical to
  `characters/white_mesh2.glb` — same file, md5 verified.)
- **Candy Rush has NO 3D main character.** Its web build draws the runner
  in 2D canvas code (`drawRunner`/`drawCritter` with colour skins); there
  is no model file to import. Nothing was faked: no 3D Candy Rush
  character exists in this pass because none exists in Solo's files.

## How the models ship in the repo

The GitHub connector in use moves UTF-8 text only, so each processed GLB
ships as a single-line base64 text file
(`godot/assets/models/puffles/<key>.glb.b64`, ~44 MB total) and
`puffle.gd` decodes it at runtime with `Marshalls.base64_to_raw` +
`GLTFDocument.append_from_buffer` — no editor import step, works in
headless runs and exported builds alike.

Processing applied to Solo's originals (disclosed, geometry-faithful):

- Embedded textures downscaled to at most 1024 px (project convention);
  WebP images converted to JPEG/PNG, and `EXT_texture_webp` texture
  sources hoisted to plain `source` (Godot's runtime importer requires
  it).
- The seven raw photogrammetry scans (blue_puffle, crystal_creature,
  donut_sphere, fluffy_creature, galaxy_ram, penguin, cute_penguin —
  ~1M triangles, 13–21 MB each, Draco-compressed) were Draco-decoded and
  decimated to ~90K triangles each with positions/normals/UVs averaged
  per cluster. Same treatment for white (276K → 90K) and for
  confetti/glitter after decompression.
- sprite/confetti/glitter use `KHR_mesh_quantization` (+ meshopt
  compression on the latter two), which Godot's runtime GLTFDocument
  rejects outright; their streams were decoded and dequantized to plain
  float attributes through each accessor's own min/max, so the shapes are
  the games' own, in real units.
- One runtime fix in `puffle.gd`: on the editor binary,
  `GLTFDocument.generate_scene` returns editor-only
  `ImporterMeshInstance3D` nodes that never draw in a running game; they
  are converted to plain `MeshInstance3D` (no-op in exported builds).

## The swap covers every puffle — by construction

Every puffle in the game spawns through `ArmyPuffle.build()` (grep
verifies it is the only puffle spawn path), and that class now builds the
real model for every spawn — the showcase pet, the visitor, the lineup,
and any future district/world spawn. There is NO code-built fallback: if
a model fails to load, the puffle reports `model_loaded=false` and the
smoke test fails, so a silent lookalike can never sneak back in. The old
procedural body (sphere/tuft/eyes/fuzz shader) is gone from `puffle.gd`;
the idle life (breathing bob, hops, look-around), the name label and
`hold_still()` for captures are unchanged.

## Verification

- Headless smoke: `SMOKE_PUFFLES real_model=true visitor=true
  pets=18/18` — the showcase Classic Puffle, the white-model visitor and
  all 18 lineup pets (15 remaining types + 3 tint variants) report their
  real models loaded; all other smoke stages green, zero script errors.
- Captures (Xvfb): `puffle-closeup` and `puffle-with-ciro` at the exact
  puffle-fix framings, plus `puffle-lineup` down the platform row.
- Every model stands 0.62 m tall (knee height beside Ciro), centred, with
  its base exactly on the ground.

Supersedes PR #42 (the rejected code-built puffle), which is left
untouched. Do not merge without Solo's screenshot verdict.

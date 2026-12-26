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
  confetti/glitter after decompression. **⚠️ SUPERSEDED — this cluster
  decimation is what broke the textures; see "Texture repair" at the
  end of this document. The models were re-imported faithfully.**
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

## Eye fix (2026-12-25, Solo's verdict on the captures above)

Solo: one of the models has no eyes — "the purple one has eyes in its
skin, but they don't have them" — pinpointed as **the one with the ears
and the swirl in the front**. That is the `white` model (the Puffle Rush
visitor, and the base of the Violet / Mint / Pink variants): its own
texture is lavender-purple, and it is the same model in both of Solo's
descriptions.

**Cause.** The white source (`white_mesh2.glb`) is KHR_mesh_quantization
data. The conversion stored its TEXCOORD_0 values as raw quantized
integers in float attributes — 208…65455 instead of 0…1 — so the GPU
sampled the atlas at effectively scrambled coordinates. The broad
purple fur still read as purple fur, but every fine painted feature —
above all the big shiny eyes painted in its skin — was destroyed. Its
POSITION values were stored on the same integer scale (harmless: the
fit-to-ground step rescales uniformly, so the shape always looked
right). The processed texture itself was verified intact — the eyes
were in the file the whole time; only the UVs were wrong.

**Fix.** Data-only repair of `white.glb.b64`: TEXCOORD_0 and POSITION
divided by 65535 (the exact inverse of the quantization scale), with
accessor min/max recomputed. No geometry, texture, or code changes;
the tint system is untouched (dark eyes stay dark through the Violet /
Mint / Pink tints). Verified by re-render: both eyes, highlights and
all, sit exactly on the model's moulded eye bumps, and a new capture
(P4, `puffle-purple-face`) frames the restored face.

**All-models eye audit.** Every one of the 17 models (+ the 3 tint
variants, which share the white model's fix) was re-rendered from four
sides through the game's own loading path and checked:

- Eyes present and showing (12): puffle, puffle2, puffle_copy,
  blue_puffle, crystal_creature, fluffy_creature (small eyes deep in
  the fluff, as in its source), galaxy_ram, penguin, cute_penguin,
  sprite, confetti, glitter.
- Eyes restored by this fix (1 model, 4 on-screen puffles): white —
  the visitor + Violet / Mint / Pink variants.
- No eyes exist in the source GLB to restore (4): bunny, pink_fluffy
  and puffle_new ship in Puffle Rush as untextured models (their game
  colours them with its palette system and draws their eyes in code),
  and donut_sphere is a faceless sprinkle ball in its file — it is the
  one pet Puffle Rush flags `gameEyes`, i.e. its eyes are drawn by
  that game's code, not stored in the model. Nothing was lost for
  these four in conversion; giving them eyes would mean porting
  Puffle Rush's code-drawn eye system, which is a separate decision
  for Solo — no eyes were bolted on here.

Smoke after the fix: exit 0, zero script errors, `SMOKE_PUFFLES
real_model=true visitor=true pets=18/18`.

## Texture repair (2026-12-25, Solo's verdict on the eye-fix captures)

Solo looked at the new `puffle-purple-face` close-up and rejected it:
the eyes were back, but the texture still looked BROKEN — a cracked,
mosaic pattern over the whole body, and the eyes read sparkly/mangled
at close range.

**Diagnosis (proven by a 2×2 isolation render test, same viewer, same
framing).** The white model was rendered four ways:

- Faithful geometry + original textures → **clean**: smooth fur, big
  glossy eyes with highlights, purple nose, little mouth. No cracks.
- The shipped processed model → **cracked everywhere**, eyes mangled.
- Faithful geometry + the shipped 1024px textures → **clean,
  indistinguishable from the original** — the texture downscale and
  the JPEG conversion were NOT the problem.
- Processed geometry + original 2048px textures → **cracked,
  identical breakage** — the damage is in the GEOMETRY step.

The first import's density pass (see "How the models ship") reduced
the scanned models by clustering vertices on position alone and
averaging. These source models are patchwork atlases — thousands of
small UV islands (the photogrammetry scans are 8,000–59,000 separate
shards). Welding/averaging across island seams makes neighbouring
triangles sample across the atlas, which is exactly the cracked,
crazy-paving look Solo saw, and it shredded the painted eyes. The same
damage was present, to varying degrees, in every decimated model:
white, the seven scans, confetti, glitter. (Sprite was also affected
differently: its source textures are WebP, which Godot's runtime
GLTFDocument cannot decode at all.)

**The repair — pipeline fix, no repainting.** All 11 affected models
were re-imported from the untouched Puffle Rush originals:

- Lossless decode of every source stream: Draco (via DracoPy),
  meshopt, and KHR_mesh_quantization dequantization — including the
  interleaved attribute buffers in sprite/confetti/glitter, where
  honouring each bufferView's byteStride is essential (ignoring it
  explodes the geometry into shards).
- Reduction with an **attribute-aware simplifier**
  (meshoptimizer `simplifyWithAttributes`, UV weight 8, normal
  weight 1) that prices UV error into every collapse, so UV islands
  survive instead of being welded. Triangle counts: white 276K→85K,
  scans ~1M→50–80K, confetti/glitter ~270–297K→74–87K. The two
  shard-heavy scans have a hard floor (crystal_creature 55.6K,
  galaxy_ram 106K triangles) — below that the simplifier can only
  delete whole shards.
- Textures re-encoded from the ORIGINALS at working resolution:
  scans 4096→2048 (galaxy_ram 1280, its geometry dominates its file),
  white/confetti/glitter at 1024–2048, sprite's WebP decoded
  losslessly to PNG at full 2048. Godot material/filtering was
  checked and needed no change — with correct UVs the stock material
  renders the faces exactly as the source does.
- Nothing was repainted, redrawn, or faked. The eyes in game are the
  models' own painted eyes, sampled at the coordinates the models
  themselves specify.

**Shipping size.** The GitHub push path refuses requests above
~5 MB, so each `.glb.b64` must stay ≲4.5 MB of text. Nine models fit
as single files as before. crystal_creature (6.4 MB of base64) and
galaxy_ram (11.2 MB) cannot — their shard structure sets a geometry
floor no honest reduction can cross — so they ship as concatenated
base64 parts (`<key>.glb.b64.part0`, `.part1`, …) which
`puffle.gd:_state_for` joins before decoding. Same bytes, split for
transport only. (The push path cannot delete files, so the two old
single `.glb.b64` files for these models still exist in the branch;
the loader checks for parts FIRST, so the stale files are shadowed
and never read.)

**Audit — the new standard.** Every re-imported model was rendered in
a neutral viewer at face framing, side by side with a faithful render
of its untouched source (full geometry + the same shipped textures):

- Match the source (10): white, blue_puffle, crystal_creature,
  donut_sphere, fluffy_creature, penguin, cute_penguin, confetti,
  glitter, sprite — faces clean, eyes exactly as painted, no crackle.
- galaxy_ram: face, eyes and galaxy texture match; the fur silhouette
  is a touch softer than the full-geometry source at extreme
  close-up (its 106K-triangle floor). In game, at pet distance, it
  reads the same. Stated plainly: this is the one place the shipped
  model is not pixel-identical to the source, and the reason is the
  model's own shard structure, not the textures.
- Untouched and verified clean (6): puffle (render byte-identical to
  its source render), puffle2, puffle_copy, puffle_new, bunny,
  pink_fluffy — these were never decimated (or carry no texture), so
  they needed no repair.

**Evidence for Solo.** `puffle-purple-source-vs-game.png` puts the
untouched source model and the repaired Armyverse import side by side
at the same tight face framing — they match. `puffle-purple-face.png`,
`puffle-closeup`, `puffle-with-ciro` and `puffle-lineup` were re-shot
in game with the repaired models.

Smoke after the repair: exit 0, zero script errors, `SMOKE_PUFFLES
real_model=true visitor=true pets=18/18`, all other stages green.

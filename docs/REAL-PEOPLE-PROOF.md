# Real-people proof — real 3D human models for the Ferreira twins

Branch `feat/armyverse-real-people-proof` (off `feat/armyverse-realism-pass`
@ a515adde). **DO NOT MERGE** — this is a proof for Solo's screenshot
verdict, twins only. Pedestrians, the player and interior clerks still use
the previous models.

## Why

Solo rejected the code-built MakeHuman twins repeatedly: "still looking
fuzzy and not looking like real human beings", hair and eyes not right.
Given the honest choice (real licensed models / deliberate stylised look /
keep polishing MakeHuman), Solo chose: **bring in real people 3D models** —
and ruled **free choices only, no money**.

## Source used (free only)

**"Man in T-Shirt and Jeans" — Grab3D**

- Page: https://grab3d.com/models/characters/man-in-t-shirt/
- File used: the rigged GLB, https://grab3d.com/dl/man-in-t-shirt-rigged/man-in-t-shirt-rigged.glb
  — downloaded directly, no account, no payment.
- Licence: **CC0 1.0 Universal (public domain)**. The model page states:
  "Free under CC0 for personal and commercial use, no attribution" and
  links CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
  CC0 allows use, modification and redistribution, including inside a
  shipped commercial game.
- Specs: 1.78 m adult man; one skinned mesh, 300,000 triangles;
  2048×2048 photographic PBR textures (base colour, normal,
  metallic-roughness) baked from the original sculpt/scan; real hair and
  beard geometry in the mesh; textured eyes; 24-bone humanoid skeleton
  (Mixamo-style names: Hips, Spine, Spine01, Spine02, neck, Head, …);
  animation clips: **walk** and **run** (no idle clip).
- Local file: `godot/assets/models/casual-man-rigged.glb`, 13,316,320
  bytes. (This repo never commits binary assets — `godot/.gitignore`
  excludes `assets/models/*.glb`; the file lives in the working copy and
  can be re-fetched from the URL above.)

### Also evaluated, not used

- **Quaternius "Universal Base Characters"** (CC0, rigged, 20 hairstyles)
  — genuinely free and game-ready, but deliberately stylised smooth
  low-poly faces: the same "not a real person" problem Solo rejected.
- **Ara 3D Gen** (free, MIT tool) — its realistic characters are built on
  the MakeHuman dataset, i.e. the exact pipeline being replaced.
- Grab3D's other CC0 people (Mechanic, Teacher, Construction Worker,
  Hiker…) are older or costume-specific men; the T-shirt man is the
  plainest young-adult base, so both twins can share his face.

No paid source was used, shortlisted or signed up for, per Solo's rule.

## What was built

`godot/scripts/twins.gd` was rewritten around the real model:

- Both twins instance the same GLB — identical face and build.
- **Held standing pose.** The model ships walk/run only, so the showcase
  holds the most natural frame of the walk cycle: the skeleton was
  scanned (in-engine) for the passing pose with feet closest together
  and arm swing most symmetric — t = 0.25 s — and the clip is frozen
  there (`seek` + `speed_scale = 0`).
- **Ciro's long hair with blue streaks** is a separate shell,
  `godot/assets/models/ciro-hair.glb` (2,080,276 bytes), generated from
  the model's OWN hair triangles (head-weighted, dark-pigmented,
  above the jaw — 35,873 triangles): pushed slightly off the scalp and
  stretched down up to ~0.36 m at the back and sides (fringe kept short),
  with four blue streak bands baked into a copy of the model's own
  base-colour texture at the exact texels the shell samples. Generator:
  `make_ciro_hair.py` (kept with the working copy). CC0 derivative.
- **Rio's glasses** are the realism pass's procedural glasses (round
  frames, transparent lenses, bridge, temple arms), re-measured onto the
  real model's eye line (eyes y ≈ 1.618 m, face plane z ≈ 0.10 m, nose
  tip z = 0.132 m — measured from the mesh).
- **Vela** is the same procedural sealed sword, re-placed against the
  real model's back (torso rear z = −0.154 m).
- **Pose-delta gear nodes.** The accessories are parented under nodes
  carrying the Head / Spine02 pose deltas of the held frame
  (delta = pose · rest⁻¹, computed from the model's own animation
  channels), so hair, glasses and sword sit exactly where the posed
  body puts them instead of floating at rest-pose positions.
- The twins' name labels, showcase positions and smoke metas
  (`has_vela`, `has_long_hair`, `has_glasses`) are unchanged.

`godot/scripts/main.gd` gained a `--capture --real-people-only` mode
that re-shoots the twins from EXACTLY the realism pass's R3/R4/R5 camera
setups under the review names (`ciro-closeup.png`, `rio-closeup.png`,
`twins.png`), same as the character pass did.

## Verification

Headless smoke (`godot --headless --path godot -- --smoke`), zero script
errors, all checks at their realism-pass values, including:

```
SMOKE_SHOWCASE ciro_vela=true rio_glasses=true puffle=true deer_coat=true twins_feet_y=7.8
SMOKE_DONE
```

## Honest limits

- **One face for everyone, for now.** This is a twins-only proof; the
  wider cast still needs more free models (Grab3D's CC0 library has a
  full everyday-people range) before pedestrians/player can follow.
- **No idle animation exists** for this model — walk and run only. The
  showcase freezes a natural walk frame; the twins do not breathe or
  shift weight. A real idle would need a clip from elsewhere retargeted
  onto this skeleton.
- **Clothing is the model's own** (grey T-shirt, jeans, sneakers) and is
  a single material with the skin, so the brothers' suit tints from the
  realism pass are gone — Ciro and Rio are told apart by hair/streaks/
  Vela vs glasses, as designed, but not by outfit colour.
- The model is a specific real-looking man with strong features (long
  face, full beard with some grey). He reads as a real person in a way
  the MakeHuman base never did, but he is not a neutral "anyone" face.
- **Weight:** 300k triangles and 13.3 MB per twin file (shared on disk,
  instanced twice). Fine for two showcase heroes on PC; a crowd of these
  would need the library's light versions or LOD work.
- The binary GLBs are **not in this PR** — the repo's own rule
  (`.gitignore`: `assets/models/*.glb`) keeps binaries out of git; they
  live in the working copy, with the source URL above to re-fetch them.
## V2 — muscular build, raised chest, no slouch, undertaker suits (2026-12-25)

Solo's direction on the V1 shots: more muscular, chest raised, fix the slouch,
and change the clothes off the stock T-shirt/jeans to the brothers' dark
undertaker-style suits. All four are done in two new derived GLBs,
`twins-ciro.glb` / `twins-rio.glb` (the stock `casual-man-rigged.glb` is
untouched; the showcase now loads the per-twin files). Generator script:
`make_twins_body.py` (same folder as this project's other model tools).

**Muscle (bind-pose vertex shaping, skin-weight driven, normals recomputed):**
torso scaled out around the spine axis with a chest-weighted profile —
measured on the mesh: torso width 0.456 → 0.490 m, torso depth
0.262 → 0.335 m, shoulder line 0.601 → 0.648 m, bicep radius
0.152 → 0.177 m; pecs pushed forward + chest lifted; waist kept near
original so the build reads athletic (V-taper), not barrel-chested.
Upper arms +42% radial at the bicep peak with a deltoid cap, forearms +24%.

**Posture / raised chest (baked into BOTH animations):** constant local
rotation corrections multiplied into the rotation channels — spine chain
−11° total (Spine −3°, Spine01 −4°, Spine02 −4°), neck/head −2.5°, shoulders
rolled back 7°. The held walk frame (t = 0.25 s) now stands straight:
shoulders back, spine straight, chest up and out. Eye-line height in the
held pose rose 1.627 → 1.658 m.

**Suits (atlas re-texture, the mesh is a single material):** clothing zones
were mapped from the model's own skin weights (torso/arms = jacket, legs =
trousers, feet = shoes; head/neck/hands left as skin) and repainted dark —
near-black jacket and trousers, black shoes — with the original texture's
blurred luminance kept as soft fold shading. A shirt V and tie are painted
on the chest front from the shaped model's 3D positions (per-pixel
barycentric mapping, so the edges are smooth): off-white shirt; the twins
differ by tie — **Ciro: deep royal-blue tie** (the Blue Undertaker),
**Rio: pale ice-silver tie**. Because the arms are one surface, the jacket
paint covers the full arm (long sleeves); the stock tee's short-sleeve
silhouette still sits over the upper arm.

**Gear re-fit for the new body/posture:** the glasses/Vela anchor deltas in
`twins.gd` were recomputed for the corrected pose (previous pass's method —
delta = pose · rest⁻¹ at the held frame); Vela's back standoff moved out
2 cm for the thicker back. Verified in the re-shot close-ups: glasses on
Rio's eye line, Vela riding over Ciro's shoulder, hair tracking, feet on
the ground (`twins_feet_y=7.8`), puffle beside them, full smoke clean.

**Honest limits of V2:**
- The suit is *painted onto T-shirt geometry*: no real lapels, collar,
  buttons or jacket opening in 3D — the shirt/tie are texture. At showcase
  distance it reads as a dark suit; in extreme close-up the T-shirt's
  silhouette (short-sleeve cuff over the painted long sleeve) gives it away.
- Muscle shaping stretches the photographic texture slightly (a few percent
  at the chest/arms); folds still read naturally at this scale.
- Same face/hair/animation limits as V1 (one face, walk/run only, no idle).

# Asset licenses — real human models

Armyverse's player, NPCs and character creator use **real rigged 3D human
models** (woman and man base models with Idle/Walk/Run animation clips,
skin/hair/outfit/shoe materials), embedded in `js/models/human-woman.js`
and `js/models/human-man.js` as gzip+base64 GLB so the PC (Electron),
Android and offline builds need no network.

## Human models — CC0

- Generated with **Ara 3D Gen** (https://ara3dgen.com,
  https://github.com/olatunde85/3d-gen), presets "Athletic woman" and
  "Athletic man", low detail, Idle/Walk/Run clips.
- Ara 3D Gen's character data is built on the **MakeHuman** dataset.
  MakeHuman output and its system assets (skins, eyes, hair, clothes)
  are **CC0 1.0 Universal (public domain)** —
  https://creativecommons.org/publicdomain/zero/1.0/
  Ara 3D Gen states: "Character data: MakeHuman assets, CC0 1.0
  (public domain)… Your exports: yours. Use them in commercial and
  non-commercial projects without attribution."
- The exports were optimized for the game (expression morph targets
  removed, textures downscaled/recompressed). No attribution is legally
  required; this file provides it anyway. Thank you to the MakeHuman
  community and Ara 3D Gen.
- These are original generated characters — not GTA, Sims, Mixamo or any
  other game's characters or assets.

## Vendored libraries — MIT

- `js/vendor/three.min.js`, `js/vendor/GLTFLoader.js`,
  `js/vendor/SkeletonUtils.js` — three.js r128, MIT License,
  Copyright 2010-2021 three.js authors. https://threejs.org
- `js/vendor/pako.min.js` — pako 2.1.0, MIT and Zlib licenses
  (license header retained in the file). https://github.com/nodeca/pako

## Everything else

Game code, districts, cars, animals and procedural fallback people are
original work for Armyverse: No Limits.

## Animal models — CC0 + CC-BY

Real rigged animal GLB models, embedded gzip+base64 in
`js/models/animals-a.js` and `js/models/animals-b.js` (animation clips
pruned to idle/walk/gallop/run/eat/fly), decoded lazily per species.

### CC0 1.0 (public domain, no attribution required — credited anyway)

By **Quaternius** (https://poly.pizza/u/Quaternius), Ultimate Animated
Animals + dinosaur models, each verified CC0 1.0 on its Poly Pizza page
on 2026-12-24:

- Shiba Inu https://poly.pizza/m/y4wdQpg767
- Husky https://poly.pizza/m/wcWiuEqwzq
- Fox https://poly.pizza/m/Bc97C66HKi
- Wolf https://poly.pizza/m/P1gU3Qkr9r
- Horse https://poly.pizza/m/qvTrSG9pZF
- White Horse https://poly.pizza/m/bEdE4rmZy9
- Deer https://poly.pizza/m/T6Cs7tmMHJ
- Stag https://poly.pizza/m/tQdzbZ1Cmw
- Alpaca https://poly.pizza/m/bCVFD48i2l
- Cow https://poly.pizza/m/26zM1outCr
- Bull https://poly.pizza/m/a8PIIYwF7r
- Donkey https://poly.pizza/m/qmX6nhnvp7
- Rat https://poly.pizza/m/iltq5bVNaV
- T-Rex https://poly.pizza/m/UYtneO5FpF
- Velociraptor https://poly.pizza/m/cnlGH2UcDd
- Triceratops https://poly.pizza/m/IGvrUqGrRM
- Stegosaurus https://poly.pizza/m/eFcNbOlpvl
- Apatosaurus https://poly.pizza/m/fvo0x8Zk3z
- Parasaurolophus https://poly.pizza/m/KeeQrrouRK

CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/

### CC-BY 3.0 (attribution required — given here)

- Cat by **Poly by Google**, CC-BY 3.0, https://poly.pizza/m/6dM1J6f6pm9
  (static model; in-game breathing/trot bob only, no rig clips)
- Bear by **madtrollstudio**, CC-BY 3.0, https://poly.pizza/m/kLLBpmcw0w
  (static model; in-game breathing/trot bob only, no rig clips)
- Hawk by **Sherkiz**, CC-BY 3.0, https://poly.pizza/m/RkN6MEbP6g
  (rigged, Fly clip)

CC-BY 3.0: https://creativecommons.org/licenses/by/3.0/

### Honest gaps

No license-safe rigged rabbit, pig, sheep, or perched-songbird model was
found that met the quality bar (the available ones were blocky/chibi and
would have looked like bot animals), so those species are not included
rather than faked. The Quaternius CC0 animals are low-poly with flat
fur colours and no fur texture (the models have no UVs); they are real
rigged animal models with ears/tails/legs/paws and idle/walk/gallop/eat
animation, not photoreal animals.

## Photo/PBR textures — CC0 (mobile preview branch, unmerged)

Real photographed PBR texture sets from **ambientCG** (https://ambientcg.com),
all released under **CC0 1.0 Universal (public domain)**. Downloaded as
1K-JPG sets, downscaled to 512px (Color + Roughness + NormalGL) and embedded
in `js/textures/photo-textures.js` for offline/mobile use:

- **Asphalt031** — road asphalt (color/roughness/normal)
- **Concrete034** — sidewalk / plaza concrete
- **Bricks086** — building facade brick (tinted per building in-engine)
- **Grass004** — ground grass

No GTA or other game assets are used; the city, buildings and layout remain
original Armyverse work. ambientCG asset pages:
https://ambientcg.com/view?id=Asphalt031 · ?id=Concrete034 · ?id=Bricks086 · ?id=Grass004

## Realism pass (feat/armyverse-realism-pass, unmerged)

No new external assets. The Ferreira twins use the same MakeHuman (CC0)
man model credited above; their hair streaks, long-hair panels, glasses
and the sword Vela are procedural (code-generated textures and primitive
geometry). The animal coats are code-generated textures over the
Quaternius CC0 models credited above. The puffle is original Armyverse /
SpriteHollow work, built from primitives and a small custom shader.
See `docs/REALISM-PASS.md`.

## Puffle real-model pass (feat/armyverse-puffle-real-model, unmerged)

- **What:** 17 character models under `godot/assets/models/puffles/`
  (`<key>.glb.b64`, base64 text of processed GLB): puffle, puffle2,
  puffle_new, puffle_copy, blue_puffle, bunny, crystal_creature,
  donut_sphere, fluffy_creature, galaxy_ram, penguin, cute_penguin,
  pink_fluffy, white, sprite, confetti, glitter. These REPLACE the
  code-built puffle of the realism pass (and of PR #42).
- **Source & licence:** Solo's own models from Solo's own games — the
  Puffle Rush web publish copy (`assets/characters/*.glb`,
  `assets/puffle-confetti.glb`, `assets/puffle-glitter.glb`,
  `assets/sprite-puffle.glb`), where Puffle Rush's loader registry and
  pet registry bind them to the game's pets and player character. The
  project owner reusing their own game assets in their own game; no
  third-party licence applies.
- **Processing:** textures capped at 1024 px, WebP converted to JPEG/PNG;
  Draco scans decoded and decimated to ~90K triangles; meshopt streams
  decoded and KHR_mesh_quantization attributes dequantized to floats
  (Godot's runtime importer rejects both extensions). Full details and
  the per-model provenance table: `docs/PUFFLE-REAL-MODEL.md`.

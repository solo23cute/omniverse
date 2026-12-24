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

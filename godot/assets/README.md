# Godot assets

The binary assets used by this project (GLB models, JPG textures) are not
stored in this folder in git. They already live in this repository embedded
in the web build (`js/models/`, `js/textures/`). Regenerate them with:

```sh
python3 tools/extract_assets.py   # from the repository root
```

This creates `models/human-woman.glb`, `models/human-man.glb` and
`textures/<set>_<map>.jpg` (asphalt / concrete / brick / grass ×
color / rough / normal). Licences: see the repo's `ASSETS-LICENSE.md`
(MakeHuman CC0, ambientCG CC0).

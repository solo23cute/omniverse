# Armyverse: No Limits — Godot Migration

**Status: PROOF ONLY, unmerged, awaiting Solo's verdict on the screenshots.**
Branch: `feat/armyverse-godot-proof` (based on the PR #28 preview branch).
Decision (Solo, 2026-12-25): the Three.js look was rejected again — buildings,
cars AND characters still read as cartoonish — so Armyverse moves to a real
game engine: **Godot 4** (free, no royalties, exports to Windows and Android).
**Single-player only** — no multiplayer, no server, exactly as Solo decided.
Everything is an original implementation; no GTA assets, names, or map.

## What the proof is

One district — **Neon Reach** at golden hour turning to night — rebuilt in
Godot 4.4 under `godot/`:

- `godot/project.godot` — Godot 4.4 project (GL Compatibility renderer so it
  runs on modest hardware and phones; see limits below).
- `godot/scenes/main.tscn` + `godot/scripts/main.gd` — the district is built
  in code: two rows of stepped Art-Deco towers with inset window grids
  (973 windows, ~1/3 lit), emissive cornice strips, neon blade signs with
  real OmniLight pools, street lamps, crosswalk, dashed centre line, and
  three cars.
- `godot/scripts/player.gd` — third-person character: the repo's real
  MakeHuman woman model with Idle/Walk/Run animations. WASD/arrows walk,
  Shift runs, mouse orbits the camera (click to capture, Esc releases).
  Driving is deliberately NOT in the proof — it is the next step.
- Real photo/PBR textures from the repo's own ambientCG (CC0) set —
  asphalt, concrete, brick, grass, each with color + roughness + normal maps.
- Engine realism switched on: real-time shadow mapping (4-split directional
  shadows), ACES filmic tonemapping, glow/bloom on the neon, height fog,
  a reflection probe for PBR ambience, clearcoat car paint.
- `godot/export_presets.cfg` — Windows Desktop and Android export presets
  (Android package `com.thatladybear.armyverse`, arm64). Presets only;
  exporting needs the free Godot export templates installed once.

Screenshots (rendered headlessly from this exact project):
`~/workspace/armyverse-screenshots/godot-proof/` —
`phone-street-closeup.png` and `phone-district-wide.png` at phone size
(844×390), `desktop-street-closeup.png` and `desktop-district-wide.png`
at 1280×720.

### About the binary assets

The GLB models and JPG textures are binary, so they are not committed by
this change. They already live in this repository embedded in the web build
(`js/models/`, `js/textures/`), and one command regenerates them:

```sh
python3 tools/extract_assets.py   # from the repo root
```

That writes `godot/assets/models/*.glb` and `godot/assets/textures/*.jpg`.
Open `godot/project.godot` in Godot 4.4+ and it imports everything.
Licences: MakeHuman models CC0 via Ara 3D Gen (MIT tool), textures
ambientCG CC0 — see `ASSETS-LICENSE.md`.

## What carries over from the current build

| Thing | Carries over? | How |
|---|---|---|
| District designs (49 districts, regions, frictions, factions) | ✅ | `docs/DISTRICT-MAP.md` is the spec; districts are data + a builder, rebuilt district by district |
| Feature list & config | ✅ | `docs/FEATURES-BY-GAME.md` + `docs/features-config.json` are engine-agnostic |
| Photo textures (ambientCG CC0) | ✅ | Extracted to real files (above); Godot uses the same PBR maps |
| Human models (MakeHuman CC0 GLBs) | ✅ | Godot imports GLB natively, animations included (Idle/Walk/Run) |
| Animal models | ✅ | Same GLB route as humans |
| Gangs, jobs, gym, heists, creator logic | ✅ as design | Gameplay code is JavaScript and must be re-implemented in GDScript — the *designs, numbers and content* carry over, the code does not |
| Saves / player progress | ❌ | Web-build saves do not transfer; the Godot build starts fresh |
| The Three.js renderer itself | ❌ | Replaced by Godot — that is the point of the move |

## Port order (only after Solo approves the proof look)

1. **Proof** (this branch) — one district, walk + camera, verdict screenshots.
2. **Core movement & driving** — enter/drive cars, traffic, collisions,
   minimap/HUD, day cycle + storm atmosphere system from the district doc.
3. **Districts** — port the district builder to data-driven scenes; rebuild
   all regions (Old District, Liberty Coast, Westside Basin & Hills,
   Beyond Reach + Neon Reach, Causeway, Fort, Mangrove, Strip).
4. **Systems** — gangs/respect, jobs, gym/fitness, properties/empire,
   creator, pets, social layer — following the MVP order (P0–P3) in
   `docs/FEATURES-BY-GAME.md`.
5. **Platform passes** — PC (Windows export) first per Solo's plan, then
   Android with the quality tiers below.

## Honest limits

- **The engine fixes lighting, shadows, materials and reflections — not
  model detail by itself.** The proof's buildings are still simple stepped
  masses (now with real inset windows, PBR facades and engine light), and
  the cars are the most detailed cars we could build from bevelled
  primitives with PBR paint, because the repo does not yet contain a
  license-safe detailed car model. The humans are the real MakeHuman
  models, unchanged — they look more grounded in-engine thanks to real
  shadows and tonemapping, but they are the same models Solo saw before.
  Closing the last gap to "real game" look is a model-detail job
  (detailed license-safe building/car models), which the engine can now
  actually light properly.
- **Renderer:** the proof uses Godot's GL Compatibility renderer (the one
  that runs everywhere, including older phones and this build machine,
  which has no Vulkan driver). On Solo's PC we can switch the project to
  the Forward+ renderer for extra features (SSAO, SSR, SDFGI global
  illumination) — a project setting change, not a rebuild.
- **Phone performance targets:** 844×390-class rendering at a stable
  30 fps on a mid phone is the design point (the PR #28 quality tiers —
  Auto/HD/Mobile — carry over as rendering settings). Forward+ features
  stay PC-only; phones keep shadow maps + probes.
- **Screenshots are headless renders** on a Linux build machine using
  software OpenGL — real captures from the project, but a physical phone
  or PC may differ slightly in color and speed.

## How Solo runs it

1. Install **Godot 4.4** (free) from godotengine.org on the PC.
2. Get this branch, run `python3 tools/extract_assets.py` once.
3. Open `godot/project.godot` in Godot, press **Play** (F5) — walk Neon
   Reach with WASD + mouse.
4. Exports: install the export templates once (Godot prompts), then use
   the **Windows Desktop** / **Android** presets in
   `godot/export_presets.cfg`.

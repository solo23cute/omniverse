# Realism pass — proof slice (branch `feat/armyverse-realism-pass`)

Solo's verdict on the detail pass (PR #30) was: buildings better, but the
elevated train station still did not read as a real train station, the
humans still looked cartoonish, and certain animals still looked
cartoonish. This pass is the proof slice answering that verdict — one El
station + one subway station rebuilt properly, the two main characters
built as the showcase people, the animal coat problem attacked, and one
puffle detailed to Solo's creature rule:

> **People = realistic humans. Earth animals = realistic. Puffles and
> alien creatures keep their OWN alien style, with real detail — never
> forced to look like Earth animals.**

Everything here is a proof slice for Solo's screenshot verdict, on a
do-not-merge PR stacked on PR #32. Nothing is merged.

## The hard constraint that shaped the work

The project's sync pipeline pushes **text only** (no binary files), and
the repo rule is that binaries are never committed — the GLBs in the repo
arrived embedded as text. So this pass adds **no new model files at
all**: every new detail is generated in code at runtime (procedural
textures from seeded noise, primitive-built props, one small shader).
That constraint is also the honest ceiling on the results below.

## 1. Stations (`godot/scripts/transit.gd`)

Both Liberty Coast El stations and both subway stations were rebuilt
(the builder functions are shared, so every station on both lines gets
the treatment; the screenshots show Liberty West and Centro).

**El station, now with:**
- A pitched canopy roof on five column pairs (was: one floating slab)
- A platform edge that reads like a real one: white safety line +
  a truncated-dome **tactile warning strip** along the full platform
- Hanging station sign + a perpendicular blade sign, a departure board
  ("→ LIBERTY EAST 2 MIN"), a route board, a platform clock, benches,
  litter bins, an ad panel, canopy light fixtures + warm platform lights
- A real **staircase** (41 individual steps with stringers, handrails
  and a sloped collider) down the inner end to the street — the
  switchback ramp from the detail pass is kept as the second route
- The street-level station house dressed up: light strip, "FARE GATES —
  TAP YOUR CARD" sign, paddle arms on the gates
- A street **totem** by the stair foot: pylon, glowing red EL roundel,
  station name — the marker you spot from down the block

**Subway station, now with:**
- The same platform-edge treatment (white line, yellow band, tactile
  strip) replacing the flat painted stripe
- **Mosaic name plaques** (three per station) on the back wall
- A proper column row (four per station) banded in line blue
- Fare gates with green go-lights and two ticket machines with glowing
  screens between the platform and the exit stairs
- A system map board with line diagrams, a hanging EXIT sign, a hanging
  A LINE board, litter bins

The rideable trains are untouched: boarding points never moved, and the
smoke test still rides both lines end to end (see Verification).

## 2. People — Ciro & Rio Ferreira (`godot/scripts/twins.gd`)

The twins are the SAME MakeHuman man the game already uses (Ara 3D Gen /
MakeHuman, **CC0** — see `ASSETS-LICENSE.md`), because identical twins
need an identical base. What the pass adds is everything that makes them
*these two people* instead of two copies of the stock pedestrian:

- **Ciro** — blue streaks painted onto a copy of his hair texture
  (`Army.streaked_hair`), plus shoulder-length hair built as panelled
  shells on the Head bone using a matching generated strand texture
  (`Army.hair_panel_texture`): back fall, crown cap, side falls, front
  locks beside the cheeks. Near-black undertaker suit. **Vela, the
  Candle Sword**, modelled from primitives on his back — scabbard,
  chape, locket, crossguard, grip, pommel with a faintly glowing blue
  gem and a thin emissive seam down the scabbard: the seal, visible up
  close. Carried sealed, per the design.
- **Rio** — the same face and build, short un-streaked hair, slate-blue
  suit, and **glasses built on the Head bone**: torus frames, real
  transparent lenses, bridge and temple arms, centred on the eye line
  measured from the model itself.
- Both stand on the Liberty West El platform as permanent world
  dressing (with the puffle below), placed by `main.gd::_build_showcase`.

**Honest limit:** the MakeHuman base is a real human model with real
proportions and a real face — it is *not* a photoreal person, and no
license-safe photoreal human model could be sourced through this
project's text-only pipeline. The twins are the most realistic people
this pipeline can currently produce; they are not described here as
photoreal, and the screenshots show exactly what they look like.

## 3. Earth animals (`godot/scripts/animal.gd`)

Diagnosis first: the Quaternius animals (CC0) ship with **no UVs and
flat vertex colours** — that, not the geometry, is most of why they read
as plastic toys. The bear and the cat already carry real photo textures
and are left untouched.

`_apply_coat_detail()` now runs on every other species at spawn:
- Fur surfaces (Main / Main_Light / Main_Dark / Hair / Grey / Black /
  Muzzle) get a **generated coat**: a mottled albedo multiplied over the
  species' own colours plus a strand normal map, projected **triplanar**
  (no UVs needed), per-species seed (`Army.coat_maps`).
- Eyes and noses get a wet **clearcoat shine**.
- Treated animals carry the meta `coat_detail` (the smoke test checks
  it on the showcase deer).

**Honest limit:** the coat fixes the flat plastic read; it does not add
polygons. The Quaternius geometry stays low-poly — a deer still has
faceted legs — and the models are also oversized next to their collision
capsules (pre-existing). Realistic *geometry* needs new model files,
which the text-only pipeline cannot carry; that is the next decision
point, not something this pass fakes.

## 4. The puffle (`godot/scripts/puffle.gd`, `godot/shaders/puffle_fuzz.gdshader`)

The Godot port had no puffle at all. Per the creature rule, this one
keeps the SpriteHollow alien look — round violet body, big eyes, little
fangs — and adds real creature detail:

- Grained coat (the same generated fur maps as the animals) + a
  **fresnel fuzz shell** shader so the silhouette reads soft and furry
- Layered eyes — white, iris, pupil, catchlight — with clearcoat gloss,
  and they **blink**
- Belly patch, cheek blush, ear nubs with pink inners, head tuft, feet
- Idle life: breathing bob, a happy hop every few seconds, a slow look
  around. It waits on the El platform with the twins.

## Verification (headless smoke, Godot 4.4.1)

```
SMOKE districts=49 doors=784 parked=101 loops=49 animals=33 ...
SMOKE_EL boarded=true arrived_east=true alighted=true
SMOKE_SUB entered=true boarded=true arrived_liberty=true exited=true
SMOKE_EVENT flood_playa=0.37 flood_westside=0.0 allclear=true
SMOKE_SHOWCASE ciro_vela=true rio_glasses=true puffle=true deer_coat=true twins_feet_y=7.8
SMOKE_DONE — zero script errors
```

- Trains still rideable on both lines with the rebuilt stations.
- Feet-on-ground: the twins stand at y = 7.8, exactly the platform top.
- Captures: `--capture --realism-only` produces the eight review shots
  (also appended to the full capture run as shots 19+).

## Files

- `godot/scripts/transit.gd` — station rebuilds
- `godot/scripts/army.gd` — procedural helpers (`coat_maps`,
  `tactile_strip`, `streaked_hair`, `hair_panel_texture`)
- `godot/scripts/twins.gd` — Ciro & Rio (new)
- `godot/scripts/puffle.gd` + `godot/shaders/puffle_fuzz.gdshader` — the puffle (new)
- `godot/scripts/animal.gd` — `_apply_coat_detail`
- `godot/scripts/main.gd` — showcase placement, smoke checks, capture shots
- No new binary assets; no new external assets of any kind.

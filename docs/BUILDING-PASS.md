# Building pass — proof slice (branch `feat/armyverse-building-pass`)

Solo's verdict on the realism pass (PR #33): *"the level looks great
but it looks kind of grainy — fix the buildings, figure out a way to
make the buildings and stuff look just like GTA 6's buildings."* And
from the detail-pass shots, again: *"the roads and sides in Westside
still read as flooded/wet — mirror shine in normal sunny conditions."*

This pass answers both, as a proof slice on **Liberty Coast** (full
treatment) and **Westside Basin** (facades + the dry-street proof),
stacked on PR #33 as another do-not-merge PR. Nothing is merged.

## The grain — diagnosis (measured, not guessed)

Three separate causes, all in the texture pipeline:

1. **Mipmaps were OFF on every facade/ground texture.** Every texture
   imported with `mipmaps/generate=false`, while the materials
   requested anisotropic mip filtering. With no mip chain, surfaces at
   any distance or glancing angle sample the full-res texture
   per-pixel and shimmer into static — the "grain". **Fix:** an
   `[importer_defaults]` section in `project.godot` forcing
   `mipmaps/generate=true` for texture imports. (The `.import` files
   themselves are gitignored in this repo, so the setting has to live
   in the tracked project file; verified — a from-scratch import with
   the section in place generates mipmaps, without it, it doesn't.)
2. **The facade photos are 512×512 and box-stretched.** One 512px
   photo, JPEG noise included, was stretched over whole buildings with
   box UVs, so texture scale — and noise size — changed with building
   size. **Fix:** new procedural facade maps (below) at 1024px,
   applied **triplanar at a fixed world scale** (one tile = 7.5 m), so
   a brick is the same size on every building.
3. **Fine detail lived in the albedo.** Photo grain in the colour
   channel reads as dirt on the wall. The new maps keep the albedo
   calm and put the detail in the **normal** and **roughness**
   channels, with roughness *varied per material* (mortar rougher than
   brick faces, panel seams rougher than panel faces, rain streaks
   washed smoother) — varied roughness is what makes a wall read as a
   material instead of a picture of one.

Already correct, checked and left alone: MSAA is 4×, ACES
tonemapping is on, materials already requested anisotropic filtering
(it was inert without mipmaps — see 1).

## The wet roads — diagnosis (also measured)

The detail pass's wetness *logic* was working: in dry weather
`main.gd` sets road roughness to 1.0 and metallic to 0. But Godot
multiplies the material roughness by the roughness **texture**, and:

- `asphalt_rough.jpg` sits at **~0.52** green everywhere → dry roads
  were really at roughness ≈ **0.52**, a semi-gloss slab that throws a
  broad sky sheen at street angles = wet mirror read.
- `concrete_rough.jpg` is also **~0.52**, and the sidewalks were never
  in the wetness system at all — permanently semi-gloss.
- Worst of all, `grass_rough.jpg` sits at **~0.26** → every district
  **ground plane** was at effective roughness ≈ 0.26, a glossy sheet
  mirroring the sky. In the Westside lowrider shots the "flood" Solo
  kept seeing is mostly the *ground*, rippling like water under its
  grass normal map.
- The Causeway deck and the Liberty harbour bridge used the shared
  cached asphalt material — same 0.52 problem, outside the wetness
  system entirely.

**Fix:** dedicated materials with **no roughness texture**, so the
dry/wet scalars are the whole story — `Army.road_mat` (roads, Strip
lot, Causeway deck, harbour bridge), `Army.walk_mat` (sidewalks, sand
rings), and the district ground material drops its roughness texture
and halves its normal strength. Dry now means roughness 1.0, matte,
everywhere; the wet state (0.22 + metallic) is still applied by
`main.gd` **only** where it is raining or flooded — and now that dry
is actually dry, wet finally reads as wet by contrast. Liberty Coast
keeps its rain mood by design (it is the storm district); its streets
in the B1 shot are wet *on purpose*, Westside's no longer are.

## What was built (showcase districts: Liberty Coast, Westside Basin)

**Procedural facade maps** (`Army.facade_maps`, generated in code at
runtime like the rest of this project's detail — no new binary
assets): three original styles at 1024px with full PBR sets and
mipmaps on every channel, including the normal map (the first cut of
this pass moiréd at district distance precisely because the normal
map had no mipmaps; fixed and re-shot).

- **brick** — real-scale brickwork (75 mm courses, 215 mm bricks,
  half-bond), per-brick value/hue jitter with burnt and pale bricks in
  the mix, lighter mortar, rain streaks.
- **panel** — precast concrete panels on a 1.875 m grid: recessed
  seams, formwork tie holes, per-panel tint shift.
- **stucco** — smooth plaster whose texture is tonal mottle and grain,
  for Westside's adobe/basin blocks.

Per-building variety comes from the district palette tint plus a
triplanar offset variant, so neighbours never show the same wall
section twice.

**Facade module kit** (`DistrictBuilder._building_detail`,
`_dress_window`, `_storefront_detail`, `_entrance_detail`):

- Windows **recessed** behind four-rail frames with sills (were: flat
  panes stuck proud of the wall); three glass reads — lit, dark, and a
  new sky-reflective glass — instead of one.
- **AC units** under ~30% of upper windows, grilles facing the street
  (292 across the two districts).
- Cornice band + crown cap, **string courses** at every floor line,
  facade vents, a grime skirt at the splash zone.
- Storefronts with joinery: sign board behind the name label,
  reflective shop glass, mullions, transom, kick plate (were: a black
  slab with a floating word).
- Residential entrances get pilasters, a lintel and a step.
- Rooftop clutter: HVAC boxes and duct stubs, and wooden **water
  tanks** on Liberty tenements.
- Occupant-led variety, per the style survey: tidy blocks roll trim
  and tanks; scruffier rolls get vents, ACs and plainer crowns —
  variety comes from combination, not from more textures.

Counts from the smoke test: **32 detailed buildings, 1,239 dressed
windows (4,956 frame rails, 1,239 sills), 292 AC units, 370
reflective-glass panes.**

## Honest limits

- **This is not GTA 6 and does not claim to be.** GTA VI is a AAA
  production built on photogrammetry, ray-traced global illumination
  and a render farm's worth of art. This project runs the Compatibility
  renderer (no SDFGI, no reflection probes in this build, no RTGI) and
  a text-only asset pipeline, so the substitutes are procedural PBR,
  sky reflection on glass, and geometry detail. What this pass proves
  is the *pipeline*: correct filtering, world-scale PBR facades with
  varied roughness, and a module kit that makes buildings read as
  built places. The remaining gap is geometry density and texture
  authorship, not settings.
- The facade treatment covers **two districts**. The other 47 still
  use the 512px photo facades (they did get the mipmap fix and the
  matte ground/roads, which are global). Rolling the kit out is a
  per-district decision for Solo after this verdict.
- Liberty's streets still shine in the B1 shot — deliberately: it is
  the rain-mood district and the wetness system wets it. Judge the
  dry fix on the Westside and Causeway shots.
- Facade maps generate once at world build (~2–4 s total for the
  three styles on this machine).
- Interiors, the shared-room re-dressing, and everything from the
  earlier passes are untouched.

## Verification (headless smoke, Godot 4.4.1)

```
SMOKE districts=49 doors=784 parked=101 loops=49 animals=33 ...
SMOKE_EL boarded=true arrived_east=true alighted=true
SMOKE_SUB entered=true boarded=true arrived_liberty=true exited=true
SMOKE_EVENT flood_playa=0.3..0.37 flood_westside=0.0 allclear=true
SMOKE_SHOWCASE ciro_vela=true rio_glasses=true puffle=true deer_coat=true twins_feet_y=7.8
SMOKE_BUILDING detailed=32 frames=4956 sills=1239 ac=292 glass2=370
SMOKE_DONE — zero script errors
```

Trains still rideable on both lines, events/flooding unchanged,
feet-on-ground unchanged.

## Screenshots (`~/workspace/armyverse-screenshots/building-pass/`)

- `liberty-street.png` — the realism pass's El-street camera, same
  angle: dressed facades, water tank, framed windows under the El.
- `facade-close.png` — one tenement close: brick at world scale,
  framed windows, string courses, AC units.
- `storefront.png` — street level at a Liberty storefront: sign
  board, shop glass, mullions, awning.
- `district-wide.png` — Liberty Coast from above: no more moiré,
  rooftop clutter reads, fog is the district's storm mood.
- `westside-dry.png` — the detail pass's westside-lowriders camera,
  same angle: the ground and streets are DRY in golden-hour sun.
- `causeway-deck.png` — the Causeway deck in the detail pass's
  driving-shot framing: matte deck over real water.

## Files

- `godot/scripts/army.gd` — `road_mat`, `walk_mat`, `glass2`,
  `facade_mat`/`facade_maps` + painters (building-pass section)
- `godot/scripts/district_builder.gd` — showcase facade treatment,
  dressed windows, storefront/entrance/building detail, matte
  roads/sidewalks/ground
- `godot/scripts/district_signatures.gd` — Causeway deck + harbour
  bridge on `road_mat`
- `godot/scripts/main.gd` — new MultiMeshes, `SMOKE_BUILDING`,
  `--building-only` captures
- `godot/project.godot` — `[importer_defaults]`: mipmaps on for all
  texture imports
- No new binary assets; no new external assets of any kind.

## Sinking-cars fix (Solo's verdict on the Westside shot, same branch)

Solo: the cars parked on the Westside Basin grass are "seeping into the
ground — it has no collisions", and the same on the Causeway/bridge.
Diagnosis found three stacked offsets, all measured in the code:

1. **`car.gd` — the car collision box floated.** The box (1.1 tall,
   centred at y=0.75) bottomed at origin +0.20 while the tyre bottoms
   sit at the origin. Every car — parked, traffic, driven — therefore
   came to rest sunk 20 cm into whatever it stood on (the truck box
   even bottomed at −0.15, floating instead). Fix: box bottoms now sit
   exactly on the wheel-contact plane (origin y=0); box tops unchanged
   (1.30 sedan / 1.80 truck).
2. **`district_builder.gd` — the ground collider sat under the grass.**
   Its top was −0.05 against a grass surface at −0.01 (another 4 cm of
   sink everywhere), and the road slabs were raised visual-only boxes
   (tops +0.05/+0.06) over that same plane, so cars on roads read sunk
   ~30 cm total. Fix: the ground collider top now matches the grass
   surface exactly (−0.01), and the road/parking-lot slabs sit a hair
   (5 mm) above the grass top — they carry no colliders, traffic rests
   on the ground plane, so flush is what "on the road" has to mean.
   Sidewalk curbs keep their raised look (nothing rests on them).
3. **`district_signatures.gd` — deck colliders.** The Causeway deck
   collider topped at 0.70 under a 0.80 deck surface (cars sat 30 cm
   into the deck, all-in); it now tops exactly at the deck surface.
   The Liberty harbour bridge deck had **no collider at all** — a car
   up there fell straight through; it now has one, top at the deck
   surface (6.85).

Proof is in the smoke (`SMOKE_CARS` lines, `_car_clearance` raycasts
the real physics surface under each car and compares it with the
wheel plane): Westside parked fleet (incl. Lowrider Row) worst
clearance 0.0; a car settled on the Causeway deck 0.0; a car settled
on the harbour bridge 0.0 (was: no surface at all); Centro traffic
sampled mid-drive 0.001. Full smoke still zero script errors with all
previous checks true. Re-shots: `westside-dry-fixed.png` (B5 camera)
and `causeway-deck.png` re-shot (B6 camera, now with a settled car on
the deck in frame).

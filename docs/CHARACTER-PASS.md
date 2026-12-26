# Character pass — proof slice (branch `feat/armyverse-character-pass`)

Solo's verdict on the realism pass (PR #33) close-ups of Ciro and Rio
Ferreira: *"they look very grainy and not very human-like — make it look
more human."* This pass attacks exactly that, on the twins first and on
the human pipeline generally (player, pedestrians, interior clerks).
Nothing is merged; this is a do-not-merge PR stacked on PR #33.

## Diagnosis — where the grain actually comes from

Read from the model files themselves (`human-man.glb` and its extracted
textures), not guessed:

1. **The skin albedo is a 1024px JPEG for the whole body.** The face
   gets a few hundred pixels of it, JPEG block artefacts included. At
   portrait distance the face is quite literally built out of
   compression noise.
2. **The skin material has no normal map at all.** The only surface
   detail is that noisy albedo, so the face reads as flat clay lit by
   JPEG grain. There is nothing for light to model with.
3. **Skin roughness comes from a 512px map** — coarse, blotchy shine,
   the "plastic" half of the plastic/clay read.
4. **The eyes share one 512px sheet for both eyeballs**, with no wet
   layer beyond a flat roughness value; the hair has an albedo but no
   normal map, so strands can't catch light.
5. **The imported materials use the project-default texture filter**
   (no anisotropic filtering), so skin and hair shimmer at glancing
   angles — shimmer that reads as grain in motion and in stills.

## What was built

All of it is **generated in code at runtime from the model's own
textures** — no new binary assets, per the repo rule — and cached, so
the man and woman map sets are built once and shared by the twins, the
player, every pedestrian and every clerk (`Army.humanize()` in
`godot/scripts/army.gd`, called from `twins.gd`, `player.gd`, `npc.gd`,
`interior.gd`).

### 1. The skin system (`Army.skin_maps()` + `godot/shaders/skin.gdshader`)

- **Albedo, rebuilt at 2048px.** The cubic upscale already softens the
  JPEG blocks; seeded tonal mottling (±3.5%) and fine pore grain are
  then blended in, so the surface carries *skin* grain instead of
  *compression* grain.
- **A skin normal map that did not exist before** (1024px): height from
  the albedo's own luminance — so the brow, nose, lips and eyelid
  creases that are painted into the texture now have real relief — plus
  mottling and pores, with extra pore weight inside the head island of
  the sheet.
- **Roughness, rebuilt at 2048px** from the model's own roughness map,
  modulated by the same mottling/pores, with an **oily T-zone** (nose /
  inner-face ellipse ≈ 30% shinier) and comparatively matte cheeks —
  the Sims-survey skin system, in procedural form.
- **A wrap-lighting skin shader.** The project renders with
  GL Compatibility, where Godot's built-in subsurface scattering does
  not run, so the shader fakes the two SSS tells: *wrap lighting*
  (the diffuse terminator softens and bends around the form — faces
  stop shading like hard clay) and *transmission* (looking toward a
  light through the surface tints it warm red, the ear/nose-rim bleed),
  plus a soft roughness-scaled specular lobe with a whisper of fresnel
  sheen. If the project ever moves to Forward+, true SSS can replace
  the fake; the map set carries over unchanged.

### 2. Eyes (`Army.enhanced_eye_texture()`)

The eye sheet is upscaled to 1024px and the two irises are *found* in
it (colour clustering), then given **radial striation detail**, a
**collarette lift** near the pupil, and a proper **dark limbal ring** —
the ring is the strongest "real eye" cue at portrait distance. The eye
material gains a **clearcoat wet layer** (0.9 / 0.12, the same treatment
the animal pass used for animal eyes) and roughness drops to 0.06.
Eyelid definition comes from the skin normal map's eyelid-crease relief
plus the model's existing eyelash surface.

### 3. Hair (`Army.hair_maps()`, `Army.hair_panel_maps()`)

A **strand normal map** derived from the hair albedo's own luminance —
strong across the strands, weak along them, matching the sheet's
vertical strand direction — plus a **varied roughness map** so the
sheen breaks up like hair instead of a plastic cap. Applied to the base
hair (Rio's short hair, every pedestrian) and, via the panel maps, to
Ciro's long-hair panels, which previously had no normal response at
all. Ciro's blue streaks and Rio's plain hair are untouched — humanize
reads the twins' existing override materials as its sources.

### 4. Clothing (`Army.fabric_maps()`)

The suit's existing cloth normal map gets a **fine weave perturbation**
folded in (2px cross-hatch + luminance), plus a woven **roughness
variation**, so the twins' suits — and every NPC outfit — read as cloth
instead of painted plastic. The twins' tints (undertaker black, slate)
are preserved.

### 5. Filtering

Every treated material now uses
`LINEAR_WITH_MIPMAPS_ANISOTROPIC` filtering (the same setting the
world's PBR materials already used) — the glancing-angle shimmer is
gone from skin, hair and cloth.

## Verification (headless smoke, Godot 4.4.1)

```
SMOKE districts=49 doors=784 ... (unchanged)
SMOKE_EL / SMOKE_SUB — both lines still ride end to end
SMOKE_EVENT — hurricane flood Playa Sol 0.37 vs Westside 0.0, all-clear
SMOKE_SHOWCASE ciro_vela=true rio_glasses=true puffle=true deer_coat=true twins_feet_y=7.8
SMOKE_CHARACTER ciro_humanized=true rio_humanized=true
SMOKE_DONE — zero script errors
```

Captures: `--capture --character-only` reproduces the realism pass's
R3/R4/R5 camera setups exactly (twins, Ciro close, Rio close) for a
direct before/after — see `armyverse-screenshots/character-pass/`.

## Honest limits

- **The MakeHuman base is still the ceiling.** This pass improves
  everything *around* the geometry — skin shading, micro-detail, eyes,
  hair response, cloth — but the underlying face is the same CC0
  MakeHuman face: no new geometry, no strand hair simulation, no
  pore-level displacement. The twins look more human; they are **not**
  photoreal people, and this pass does not claim they are. The
  remaining gap is geometry and hair, which need new model files the
  text-only pipeline cannot carry — the same decision point the realism
  pass flagged.
- **Cost:** the map sets are generated at runtime, ~9–11 s per model
  (man and woman) on this machine, once per launch, then cached and
  shared. Acceptable for a proof slice; a production version would
  generate once and ship the results, or build them at first-run into
  the user cache.
- The skin shader's transmission/wrap is an *approximation* of SSS
  chosen because the Compatibility renderer has no real SSS (see §1).
- Rio's and Ciro's faces remain identical, as designed — the only
  differences are still the established tells (hair, streaks, Vela,
  glasses). No facial asymmetry was introduced between them.

## Files

- `godot/scripts/army.gd` — the character-pass section: map generators,
  `humanize()`.
- `godot/shaders/skin.gdshader` — new: wrap-light skin shader.
- `godot/scripts/twins.gd` — humanize call + panel-hair maps.
- `godot/scripts/player.gd`, `npc.gd`, `interior.gd` — humanize calls
  (+ a `_find_mesh` helper each).
- `godot/scripts/main.gd` — `SMOKE_CHARACTER` line; `--character-only`
  capture mode.
- `docs/CHARACTER-PASS.md` — this file.
- `ASSETS-LICENSE.md` — character-pass note (no new external assets).

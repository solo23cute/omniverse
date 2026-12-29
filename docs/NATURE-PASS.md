# Nature Pass — species trees, enterable forests, ponds, alien flora, climates

Branch: `feat/armyverse-nature-realism` (off `feat/armyverse-realism-pass`).
**DO NOT MERGE** — opened for Solo's verdict, like the rest of the stack.
Everything here is part of the core game — no DLC.

## What this pass adds

A full nature layer for San Aurelio, built the same way the rest of the
world is built: `godot/scripts/nature.gd` (`ArmyNature`) plants
transform arrays into the district build context, and `main.gd` flushes
them as MultiMeshes alongside the existing city geometry. No new nodes
per tree, no new assets, nothing downloaded.

Smoke proof (new `SMOKE_NATURE` line): **848 nature trees, 164 of them
glowing alien trees, 12 ponds, 8 forest districts** — Sierra Negra alone
carries 85 planted trees in its grove, on top of the street trees the
base builder already scattered.

### Species (Earth)

| Species | Build | Where |
|---|---|---|
| Oak | branched trunk (leaning limbs), 4–6 offset canopy blobs | lush districts, parkland |
| Pine | straight trunk, 3 stacked cone tiers | hills, mountains, medieval/stone-age |
| Snow pine | pine with pale snow-cap tiers on top | Frost |
| Palm | curved 4-segment trunk leaning over the shore, 7 ellipsoid fronds | Solara, Playa Sol, Marble Coast |
| Mangrove | 4 splayed prop roots + low wide canopy, planted in the water along the sawgrass channel banks | Mangrove (the bayou) |
| Desert scrub | 2–3 dry twig cones + rocks, sparse | Ceniza, Crystal Wastes (sparse) |
| Dead tree | bare trunk + two limbs, no leaves | Ceniza (sparse), Stone Age |
| Undergrowth | bushes, ferns, rocks, flowers (red/white dots) | under every grove and scattered in leafy districts |

### Alien flora

- **Glow tree** — dark violet trunk, emissive cyan or magenta canopy
  blobs. Groves in the Glow Forest; sparser in the Crystal Wastes.
- **Spore mushroom** — pale stem, emissive cap. Glow Forest undergrowth.
- **Crystal cluster** — 3 tilted emissive crystal shards. Crystal
  Wastes groves and scatter.
- The **Glow Forest** is the alien-environment showcase: glow-tree
  groves on three edges, mushrooms and crystals under them, and a
  glowing pool with its own light (see Ponds).

### Climates

`ArmyNature.climate_for(d)` reads each district's region / group /
signature and assigns one climate: **lush, coastal, desert, bayou,
jungle, snow, alien**, or none (dense city districts keep the base
street trees only). Species mixes, grove shapes and scatter all key
off the climate, so Frost grows snow pines, Ceniza grows scrub and
dead trees, the bayou grows mangroves in its channel, and the jungle
districts (Selva Verde, Isla Verde, Bosque) grow dense mixed jungle.

### Enterable forests

Groves are planted on the **district edge strips and the empty bands
between plot rows** — ground the city never builds on — at ~4.4 m
jittered spacing with the road corridors and plot footprints kept
clear. There is no collision on any nature MultiMesh, so the player
walks straight in and through: undergrowth, rocks and flowers fill
the floor. Forest districts: Sierra Negra, Colinas Verdes, Frost,
Crystal Wastes, Glow Forest, Dinosaur Age, Stone Age, Medieval —
plus jungle groves in Selva Verde / Isla Verde / Bosque (denser,
mixed with the scatter) and grove scatter everywhere leafy.

### Ponds

12 ponds, each placed in a verified empty park / plot gap or open
wilderness: Solara, Colinas Verdes, Westside Basin (a two-disc lake),
Mangrove, Marisma, Dinosaur Age, Marble Coast, Medieval, Stone Age,
Frost (an **ice pond** — pale frozen disc, snowdrift rim), and the
Glow Forest (a **glow pool** — emissive water and a real OmniLight).
Every pond is a mud-rim disc under the world's animated water
material (the same `Army.water_mat` the harbour uses, so ponds ripple
and shine with the time of day), ringed with rocks and reeds, with
one tree leaning over the water. Ponds register into the build
context (`ctx.ponds`) next to the harbour water, so the events /
scattered-waters systems can find them.

## Feature keys (docs/features-config.json, all "planned", no-DLC wording)

- `nature_species_trees` (P1) — species-built trees by climate
- `nature_forests` (P1) — enterable groves with undergrowth
- `nature_ponds` (P1) — ponds on the shared water system
- `nature_alien_flora` (P2) — glow trees, spore mushrooms, crystal clusters + showcase
- `nature_climates` (P1) — the climate table tying it together

## Verification

- Full smoke: **exit 0, zero script errors**, `SMOKE_DONE`.
  Headline counts identical to the pristine base (49 districts,
  784 doors, 101 parked, 49 loops, 33 animals, 29 portals, 46 tokens,
  57 workout; El / subway / events all pass). The
  `SMOKE_SHOWCASE ciro_vela=false rio_glasses=false deer_coat=false`
  flags are pre-existing on any fresh clone (the twins'/deer model
  files are gitignored and absent) — verified by running the same
  smoke on the stashed pristine base, which prints the identical line.
- Captures (`--capture --nature-only`, xvfb without `--headless`):
  `forest.png`, `pond.png`, `alien-trees.png`, `nature-wide.png`
  in `~/workspace/armyverse-screenshots/nature/`.

## Honest limits

- The species are **primitive-geometry constructions** (cones,
  spheres, cylinders) in the same house style as the base game's own
  trees — they read as distinct species with real silhouettes
  (tiered pines, frond palms, prop-root mangroves), but they are
  **not photoreal trees** and don't pretend to be.
- Captures are rendered on the software renderer (llvmpipe), which
  flattens light and shadow; on a real GPU the emissive glow,
  water shine and canopy shading read considerably stronger.
- Ponds are placed, static bodies on the shared water material.
  Rain puddles that form and dry with storms stay with the planned
  `scattered_waters` key — this pass registers the pond data that
  system will use, it does not build the weather-water simulation.
- Glow trees use emissive materials, not real light sources (except
  the one glow-pool light) — a deliberate performance choice for
  phone GPUs; a full pass of real lights is future work.
- Mangroves plant along the Mangrove district's channel banks only;
  other bayou districts get ponds and lush scatter in this pass.

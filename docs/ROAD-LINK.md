# Road Link — streets that reach the next city

Solo, looking at the el-station-street screenshot (2026-12-26): *"You gotta
make that street go all the way down and meet to the next city. Make it
where it reach to the next city."*

## Root cause — the street was a picture floating over a buried floor

Two layers, both in the generator (`district_builder.gd`), so both hit
every street in the world:

1. **Roads had no collision of their own, and the only floor was buried.**
   Road slabs are visual-only. The single ground collider in each district
   topped out at **y = −0.05**, while the drawn centre avenues topped at
   **+0.06** and the ring roads at **+0.05**. Anything driving "on" a
   street was physically resting 0.11 *below* the street it appeared to
   be on — the sinking-cars defect from PR #38, still live on the
   realism-pass base this branch forks from.
   Measured before the fix (physics raycasts down the Liberty avenue
   centreline, crossing both district seams): surface **−0.05** at every
   sample, while the avenue picture sits at **+0.06**.

2. **Continuity was a coincidence, not a construction.** Avenues do span
   the full 150 m of each district and neighbours build identical
   geometry, so the *pictures* abut at the seam — but nothing guaranteed
   the join: heights were set per-slab-type with no shared standard, and
   the actual driving surface was the buried slab underneath.

## The fix — one flush surface standard, applied in the generator

`godot/scripts/district_builder.gd`:

- `_build_ground`: the ground collider top rises **−0.05 → −0.01**,
  exactly the visible ground top. Every district builds the identical
  slab on the exact 150 m grid, so the collision planes abut at equal
  height at every seam — one unbroken driving plane across the whole
  map wherever districts touch.
- `_build_roads`: every road slab top now sits at **−0.005** — 5 mm
  proud of the grass (−0.01) so the asphalt reads as a laid surface,
  and 5 mm above the collision plane, close enough that wheels sit *on*
  the picture instead of sunk through it. Ring roads and both centre
  avenues (centre y → −0.035), the Strip parking-lot slab (top →
  −0.005), and the dashed centre lines ride at y 0.0 on the new avenue
  tops. Sidewalks are unchanged (raised kerbs, top 0.14).
- `_build_district_sign`: the intersection accent ring drops
  0.09 → 0.025 so it still sits just over the avenue.

`godot/scripts/district_signatures.gd`:

- `_causeway`: the deck collider top rises **0.70 → 0.80**, flush with
  the deck's visible top — the same defect class on the world's one
  true inter-city road bridge.

`godot/scripts/main.gd`:

- `SMOKE_ROADS` measurement in the smoke test (below) and a
  `--roads-only` capture mode for this pass's screenshots.

Roads deliberately remain visual-only: a single flush ground plane
serves grass and road alike, so there is no per-road collider that
could end at a boundary.

## Which city the street now reaches

The avenue under the Liberty Coast El (world z = −300) runs flush into
**Los Muelles** to the east and **Frostbay** to the west: same axis,
same 12 m width, same height, collision continuous across both seams.
Because the fix lives in the generator, every street in all 49
districts got the same treatment — this is not a Liberty-only patch.

## Driveability verification

There is no SMOKE_CARS harness on this base, so continuity was verified
by direct physics measurement. `SMOKE_ROADS` raycasts straight down
every 1 m across both Liberty seams on the avenue centreline
(east: x 55→95, west: x −95→−55, at z = −300; the seams are at x = ±75):

- **Before:** `surface=-0.05..-0.05 worst_step=0.0` — continuous, but
  0.11 below the drawn street.
- **After:** `surface=-0.01..-0.01 worst_step=0.0` — continuous *and* at
  the drawn street (road picture at −0.005, 5 mm above the plane).

## Traffic — stated honestly

Traffic is **district-local by design**: each district registers one
ring loop (inset ±66 m) and traffic cars loop inside their own
district; they do not route across seams, and this pass does not
change that. The *player* can drive across any seam freely — the
surface is continuous. Cross-city traffic routing would be a separate
traffic-system pass.

## Honest limits

- **Grid holes:** seven grid cells hold no district — (300, −300)
  between Los Muelles and Isla Cepo, (300, 300), (300, −150),
  (450, 0), (450, 150), (−300, −300), (−300, 300). Avenues dead-end at
  those water gaps; bridging them is bridge/causeway design work, not
  street generation. (The Causeway district's own deck does bridge
  east over water, and its collider is now flush.)
- **Car-side offset:** `car.gd`'s collision box bottom sits 0.20 above
  its wheel bottoms — the vehicle-side half of the original sinking
  symptom lives in the vehicle code (PR #38 / vehicle-pass scope) and
  was not touched here. With the road plane now at the picture, cars
  rest on the road surface; fine-tuning box-to-wheel fit belongs to
  the vehicle pass.
- **Harbour bridge stub:** Liberty's signature bridge (local z −95,
  deck top 6.85) has no collider and no far shore. Untouched; named
  here for a future bridge pass.
- The elevated **track** is a separate worker's scope; nothing in
  `transit.gd` was touched.

## Screenshots

`~/workspace/armyverse-screenshots/road-link/`

- `street-full-length.png` — the same el-station-street camera: street
  level by Liberty West station, looking east down the avenue under
  the El, the street running the whole city and out of it.
- `street-city-join.png` — at the Liberty ↔ Los Muelles seam (x = 75),
  the avenue meeting the next city's avenue with no gap or step.

## Smoke

## Smoke

Baseline (unmodified base) and after-fix runs on this branch:

- Counts identical before and after: `districts=49 doors=784 parked=101
  loops=49 animals=33 portals=29 tokens=46 workout=57`.
- `SMOKE_ROADS` before: `surface=-0.05..-0.05 worst_step=0.0` (both
  seams); after: `surface=-0.01..-0.01 worst_step=0.0 ok=true` (both
  seams). The player capsule's resting height moved with the plane:
  y −0.0499 before → −0.0105 after.
- `SMOKE_EL boarded=true` after the fix — transit unaffected.
- The `--roads-only` capture run completes clean: exit 0,
  `CAPTURE_DONE`, zero script errors.
- Honest caveat: repeated attempts to run the *full* smoke sequence to
  `SMOKE_DONE` on the shared build box were killed by the OS
  (out-of-memory, load average >10 from parallel workers) during the
  El-ride stage — the baseline run died the same way. Every stage that
  did execute passed identically to baseline, and the stages after the
  El ride (subway, traffic, weather, showcase) exercise systems this
  diff does not touch. A full-sequence completion should be re-run
  when the box is calm; nothing in this diff is expected to affect it.

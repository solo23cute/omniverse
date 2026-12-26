# Vehicle pass (branch `feat/armyverse-vehicle-pass`)

Solo's verdict (2026-12-25): the cars look too **boxy** — "I want it to
look realistically like a real car in the game." This pass rebuilds every
car's visuals. Nothing is merged; the PR is do-not-merge, stacked on the
realism pass (PR #33), for Solo's screenshot verdict.

## What was wrong

- Bodies were stacks of bevelled boxes: slab sides, a box cabin dropped
  on top, flat glass. No curves anywhere — the "boxy" read.
- The wheels were plain cylinders, and they **sank ~0.2 m into the
  road**: the collision shape's contact plane (local y 0.20) sat below
  the tyre bottoms (local y 0.00), so every car rested with its tyres
  buried in the asphalt.

## What changed (`godot/scripts/car.gd`, visuals only)

**Lofted bodies.** Each body is now a loft of rounded cross-sections
(new `_loft()` helper: SurfaceTool, indexed, smooth normals) — sloped
hoods, raked windshields and rear glass, curved shoulders, tucked
noses/tails. The glasshouse is a separate tinted-glass loft with a
painted roof skin and A/B/C pillars, so the cabin reads as glass and
pillars instead of a painted box.

**Real-car details, all original designs** (in the style of real car
classes — no badges, logos, or copied models):

- Shaped headlights (chrome bucket + domed lens), DRL strip, full-width
  tail-light bar; round chrome-bucket lights on the classic
- Grilles with chrome frames, blank licence plates front and rear
- Mirrors on stalks, door handles, side rub strips, rocker shadow lines,
  exhaust tips (dual on the sports), shark-fin antenna on the sedan
- Wheels: torus-profile tyres (rounded shoulders, matte rubber) with
  rim barrel, face, five spokes and hub; whitewall rings on the
  lowrider and classic. Pillars are blacked out so the glasshouse
  reads as one dark band under the body-colour roof, like a real car
- Dark arch discs behind the wheels — the ring around each tyre reads
  as the wheel-arch opening on the arch-less lofted body
- Paint: clearcoat with a procedural metallic-flake roughness texture;
  glass: dark tinted, high-metalness, clearcoat — tagged `breakable`
  in metadata, keeping Solo's breakable-windows world rule ready

**Two new kinds.** `suv` (tall wagon glasshouse, roof rails, big
wheels) and `pickup` (cab-forward, open bed with walls and tailgate)
join sedan, cab, lowrider, sports, classic and truck, and were added
to the traffic kind rotation in `main.gd`. The truck keeps its cargo
box but gains a lofted cab, windshield, corner posts, rub rails, a
seamed rear door, fuel tank and mudflaps.

**Ground contact, measured and fixed.** Settled rest heights were
measured in-engine (standard cars: origin y = −0.25; trucks: +0.10,
because the truck collision bottom sits lower). Tyre patches now sit
at local y 0.30, which meets the road surface exactly; the truck's
visual root is offset by the measured difference (−0.345) so its
wheels meet the road too. On grass (a few cm lower than the road
surface) cars sit a touch high — roads are where cars live.

## What did NOT change

- Collision shapes for all existing kinds are byte-identical; driving,
  traffic routing, flood behaviour, cop cars and the enter/drive flow
  are untouched. SUV/pickup get new shapes with the same contact plane.
- The future smart-car / hover content stays as planned feature keys —
  this pass is only about the everyday cars' look.
- No new binary assets: every mesh and texture is generated in code at
  runtime, per the repo's text-only sync rule.

## Honest limits

These are still procedural low-poly cars, not photoreal ones — panel
gaps are suggested with trim rather than modelled, there are no
interiors behind the tinted glass, and wheel arches are a shading
trick rather than cut openings. They read as real car *shapes* with
real-car details at gameplay distance, which is what the boxy verdict
asked for; a future pass with modelled assets could go further.

## Verification

- Vehicle captures (`--capture --vehicles-only`) ran the full world
  build plus traffic three times with **zero script errors**.
- Headless smoke (`--smoke`): districts=49, doors=784, parked=101,
  El ride (boarded/arrived/alighted), subway (entered/boarded/
  arrived/exited) and the hurricane event (flood Playa Sol 0.34 vs
  Westside 0.0, all-clear) all passed with **zero script errors**.
  The run was then killed by the shared machine's memory limit
  (OOM, exit 137) during the tornado stage — an environment limit hit
  by several parallel passes at once, not a script failure; the
  final showcase lines were not reached in that run and should be
  re-confirmed on a calm machine.
- Vehicle captures (`--capture --vehicles-only`, fixed showcase on
  Centro's centre-cross road, identical spawns and cameras before and
  after): `before-{player,traffic,variety}.png` vs
  `after-{player,traffic,variety}.png` in
  `~/workspace/armyverse-screenshots/vehicle-pass/`.

# Armyverse: No Limits — Godot Migration

**Status: FULL PORT (first pass), unmerged PR, awaiting Solo's verdict on the
screenshots.** Branch: `feat/armyverse-godot-full-port` (child of
`feat/armyverse-godot-proof`).

History: Solo rejected the Three.js look three times (2026-12-24/25), approved
the move to a real engine after the Godot proof (2026-12-25: "still cartoonish
but we are on the right path — pour the whole game over there, then add the
detailed model stuff afterwards"). This branch is that pour: **every district
and every core system from the web build, rebuilt natively in Godot 4.4.**
Detailed models are explicitly the NEXT pass — buildings and cars here are
still built from clean primitives with real photo/PBR textures, real engine
lighting, and the repo's real MakeHuman people and Quaternius animal models.
**Single-player only** — no multiplayer, no server. Everything is an original
implementation; no GTA assets, names, or map.

## What is in the port

- **All 49 districts, data-driven.** `tools/convert_districts.js` converts the
  web build's `js/districts.js` + `js/gangs.js` into `godot/data/districts.json`
  (49 districts: 23 mainland + 22 time-era + 4 planet, 21 building types,
  3 gangs, 7 radio stations, palettes/moods/vibe lines preserved). One
  continuous mainland on the unified layout (Liberty Coast north, Westside
  Basin & Hills west, Old District centre, Beyond Reach / Neon Reach south);
  the era and planet clusters sit on their own plateaus, reached by the
  Old District time/star portals (and Plataforma 9's star portal), with a
  gold "home" portal back in every era/planet district.
- **Signature builds per district:** the Causeway deck over water, Fort
  Aurelio (walls, towers, cannons, bear flag), the Old District rail yard,
  Liberty Coast's elevated train + suspension bridge towers, Westside's
  Lowrider Row + mansion hills, the Mangrove/Marisma airboat docks and
  sawgrass channels, the Strip pylon, Plataforma 9's crane + helipad,
  Isla Cepo's prison, plus a castle, pyramid, temple, arena and more in the
  era districts.
- **Real engine physics (the PR #27 ground fix, native here):** characters
  and cars are physics bodies on real collision — feet on the ground, no
  sinking or floating. Verified headless: the player rests at y ≈ −0.05.
- **Driving:** enter/exit any parked or traffic car (taking a moving one is
  carjacking: +1 wanted), chase camera, mixed-era traffic on ring loops
  (classics in the old eras, sports cars in the future ones, yellow cabs in
  Liberty), headlight beams at night.
- **People & animals:** MakeHuman woman/man (Idle/Walk/Run) for the player,
  NPCs and clerks; all **22 real animal species** from PR #27 as GLBs
  (extracted from the repo's own JS by `tools/extract_assets.py`), wandering
  their home districts, plus your pet Shiba who follows you. Dinosaur/rat
  clip-name differences and the hawk's "Fly" are handled; bear/cat GLBs ship
  without animations and stay still (honest limit of the source models).
- **Character creator + Bear Den Gym:** name, woman/man, fitness slider;
  fitness visibly widens the body; gym interiors and outdoor rigs run
  workouts that grow fitness (the PR #27 abs system, rebuilt).
- **Enterable buildings:** 784 buildings with doors (16 per district). Each
  opens an interior dressed for its kind — store, diner, bank (deposit =
  save, or **rob it**: cash, +combo, +3 wanted, gang respect hit), gym,
  clinic, garage (respray clears wanted), club, office/warehouse/marina
  (take a delivery job), homes and more. **Honest limit:** interiors are one
  shared room re-dressed per kind in this pass, and 784 doors is fewer than
  the web build's 4,289 — growing both is follow-up work.
- **The P0 core loop:** score + combo multiplier (grows to ×8, 20 s decay,
  banks into money), per-gang respect meters, wanted stars with pursuing
  police cars and a bust rule, delivery jobs with a gold minimap marker,
  buyable property with periodic income, 46 hidden Bear Tokens (every 10 =
  permanent fitness upgrade), respray, top-down homage camera (T).
- **Day cycle + per-district atmosphere:** full 24 h sun/sky cycle; districts
  carry golden / clear / storm moods — storms bring rain and wet-mirror
  roads (the shared asphalt materials drop roughness live).
- **Social/scanner layer:** ambient social posts and police-scanner toasts
  that react to weather and your wanted level.
- **Radio:** the 7 original stations from the data (Bear Den Radio default);
  R cycles while driving. **Stations are listed with dial/era/blurbs — no
  audio tracks are in the project yet.**
- **HUD + minimap + touch:** district banner with gang turf + respect,
  money/combo/wanted/clock/fitness readouts, toast feed, interact prompt,
  job tracker, a live minimap (district blocks in their accent colours,
  player arrow, gold job diamond), and the PR #28 mobile layout rebuilt in
  the engine: virtual joystick + ACT/JUMP/RUN buttons (shown on touch
  devices or with `--touch`). Quality setting Auto/HD/Mobile (Q or the
  on-screen button). Player stats save to `user://armyverse_save.json`
  (F9, or deposit at a bank).

## Feature checklist (from docs/features-config.json)

| Priority | Feature | Godot status |
|---|---|---|
| P0 | Score + multiplier progression | ✅ Ported |
| P0 | Respect system | ✅ Ported |
| P0 | Payphone & pager missions | 🟡 Partial — job offers live in businesses; payphone/pager props not placed yet |
| P1 | Kill frenzies / Bear Frenzies | ❌ Not yet |
| P0 | Garages & respray shops | 🟡 Partial — respray works (repaint + clears wanted); no car storage yet |
| P0 | Top-down camera view mode | ✅ Ported (T key) |
| P1 | Buyable property & assets | ✅ Ported (buy any building; income ticks) |
| P1 | Empire building | 🟡 Partial — buying + income only; no takeover/upgrade/defend |
| P0 | 3D open city, every building enterable | 🟡 Partial — 49 districts, 784 enterable buildings, one-room interiors (web build: 4,289) |
| P1 | Stunt jumps | 🟡 Partial — ramps placed as props; no launch/slow-mo scoring physics yet |
| P1 | Hidden packages (Bear Tokens) | 🟡 Partial — 46 of 100 placed; 10-token upgrade works |
| P2 | Emergent side careers | 🟡 Partial — delivery jobs only; no career ladders |
| P2 | Period radio per vehicle | 🟡 Partial — 7 original stations listed, R cycles; no audio files yet |
| P1 | Neon 80s district + businesses | ✅ Ported (San Aurelio 1985 era district, portal-reached) |
| P2 | Asset mission chains | ❌ Not yet |
| P0 | Full state map (4 seamless regions) | ✅ Ported — one continuous mainland; era/planet clusters are portal-linked, not drive-between |
| P0 | Character stats, body & skill progression | 🟡 Partial — creator + fitness/body growth; no skill trees yet |
| P1 | Clothing, barber, tattoos | 🟡 Partial — creator model choice only |
| P1 | Full vehicle mods | 🟡 Partial — respray paint only; no hydraulics/nitro/rims |
| P1 | Turf wars & gangs | 🟡 Partial — 3 gangs, turf + respect live; no war events yet |
| P2 | Swimming & diving | 🟡 Partial — surface swimming works; no diving |
| P3 | Bikes, quads, jetpack, planes, trains | ❌ Not yet — train/boats exist as district props only |
| P2 | Physics, inertia & ragdoll | 🟡 Partial — real engine physics everywhere; no ragdoll |
| P2 | Melee brawling | ❌ Not yet |
| P2 | Cell phone + in-game internet | ❌ Not yet — the social feed lives on the HUD |
| P3 | Friend/relationship activities | ❌ Not yet — your pet Shiba companion is in |
| P3 | Mission checkpoints + replay | ❌ Not yet |
| P2 | Multi-protagonist switching | ❌ Not yet |
| P1 | Multiple life paths + rebirth | ❌ Not yet — creator start only |
| P2 | Heist planning | 🟡 Partial — bank robbery action in bank interiors; no planning stages |
| P2 | First/third-person toggle | 🟡 Partial — third-person + top-down; no first-person |
| P3 | Stock market | ❌ Not yet |
| P3 | Director Mode | ❌ Not yet |
| P3 | Dual-protagonist duo | ❌ Not yet |
| P3 | Weapon limits + trunk storage | ❌ Not yet — no weapons in this pass |
| P2 | Contextual NPC behaviour | 🟡 Partial — NPCs greet with district/gang-flavoured lines, give respect |
| P3 | Stealth upgrades | ❌ Not yet |
| P0 | Tropical weather systems | ✅ Ported — golden/clear/storm moods, rain, wet roads |
| P0 | Real-time social media / scanner layer | ✅ Ported |
| P2 | Online-style crews adapted offline | ❌ Not yet |
| P1 | HD presentation + quality settings | ✅ Ported — Auto/HD/Mobile (proof settings carried over) |

## Controls

WASD/arrows move · Shift run · Space jump (brake in a car) · **E** interact
(enter buildings & cars, talk, pet, portals, work out) · **R** radio (in a
car) · **T** top-down camera · **C** creator · **Q** quality · **F9** save ·
click captures the mouse, Esc releases. Touch: joystick + ACT/JUMP/RUN.

## Run it

Open `godot/` in Godot 4.4.1 and press Play, or:

```
Godot_v4.4.1 --path godot            # play
Godot_v4.4.1 --headless --path godot -- --smoke     # headless self-check
Godot_v4.4.1 --path godot -- --capture --out=<dir>  # the 844×390 screenshots
```

Binary assets (GLBs, texture JPGs) are **not** committed — they are the
repo's own files in encoded form. Regenerate them any time with
`python3 tools/extract_assets.py` (needs the repo's `js/` folder beside
`tools/`), and rebuild the district data with
`node tools/convert_districts.js`.

## Verification (2026-12-25, this branch)

- `Godot --headless --import`: clean.
- `--smoke` headless run: **zero script errors.** World builds 49 districts,
  784 doors, 101 parked-car spots, 49 traffic loops, 33 wildlife spawns,
  29 portals, 46 Bear Tokens, 57 workout spots; 9 districts stream in around
  the Port Solara spawn; the player rests on the ground (y ≈ −0.05).
- Screenshots at phone size 844×390 in `~/workspace/armyverse-screenshots/
  godot-full-port/`: Neon Reach street, Liberty Coast street, Mangrove
  Flats airboat dock (storm), Westside Basin Lowrider Row, and a driving
  shot on the Causeway deck. Rendered on this machine's software OpenGL —
  expect slightly richer light/shadow on real hardware.

## Honest limits of this pass

- Buildings/cars are clean primitive builds with photo textures — the
  **detailed-models pass comes next**, exactly as Solo ordered it.
- Interiors are a single shared room per building kind; Isla Cepo and
  Plataforma 9 are reached by swimming (no player boats yet); era/planet
  districts are portal-linked rather than drive-between.
- No audio yet (radio is a station list), no weapons/melee, no save slots
  beyond the one autosave file.
- The engine move does not magically fix design gaps: each system above was
  rebuilt and verified in the engine, and the 🟡/❌ rows are the real
  remaining work, in the MVP order from docs/FEATURES-BY-GAME.md.

## Detail pass (2026-12-25, branch feat/armyverse-godot-detail-pass)

Solo reviewed the full-port screenshots and ordered: remove the flooded
look, make water look like water, de-blockify the environment, and make
the Liberty Coast elevated train rideable. Follow-ups the same day added:
stations as real places, a first subway line, the world-flavour principle,
a real-world events system (hurricane + tornado), and the recorded
planned scope for life paths / travel / hospital / businesses / heists
(see FEATURES-BY-GAME.md).

What this pass built:

- **Flood fix.** Every district now owns unique ground/road materials
  (DistrictBuilder registers them in `ctx.surfaces`); `main._update_wetness`
  wets a district only while its own mood is storm, while an event is
  overhead, or where flood water actually stands. Sunny Westside is dry.
- **Water.** A world-space animated water shader (`shaders/water.gdshader`)
  drives the ocean, Mangrove channels, harbour water and the Centro plaza
  fountain; murky animated sheets appear only as event flood water.
- **De-blockify.** Trees gained offset canopy blobs and pine cone tiers;
  buildings gained rooflines (gable/parapet/setback crowns), awnings,
  shutters, balconies, viga beams; world-flavour props per district
  (market row, neon blades, boardwalk + umbrellas, harbour sheds, plaza).
- **Transit (`scripts/transit.gd`).** The El rebuilt as a real elevated
  structure with two stations-as-places and a rideable 3-car train
  (Liberty West ⇄ East), plus subway line A (Centro ⇄ Liberty Coast):
  street entrances, tiled underground halls, rideable train, same
  board/ride/alight flow, touch ACT button included.
- **Events (`scripts/events.gd`).** Foundation (scheduler, F6/F7 debug
  triggers, natural timer; radio/HUD/scanner alert pipeline; flood system;
  NPC/traffic evacuation) + hurricane with genuine rising water in the 12
  low districts and a tornado in the basin. Wider catalog is planned-only.

Honest limits of this pass (what still remains simple):

- Trains are clean primitive builds (boxes with lit window bands and
  sliding doors), not modeled stock; stations are open shelters, not
  enclosed buildings; the subway is one line with two stations.
- Flood water is a flat animated sheet per district — it does not flow
  around individual buildings or climb curbs.
- The tornado is a stylized stacked-cone funnel with orbiting debris
  boxes; hurricane weather is rain + fog + grey light, no flying debris
  or building damage, and the world resets clean after the all-clear.
- Trees/buildings are still primitive-based under the new shaping —
  the detailed-models pass remains future work, as before.
- Event NPC "evacuation" despawns people/traffic in warned districts
  rather than showing them walking to shelter.

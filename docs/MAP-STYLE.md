# Map Style Pass — a real game map, drawn from Armyverse's own world

Solo's direction (2026-12-26): *"Make the map actually look just like it
would look in GTA but use our map as the map."* — a polished, readable
open-world game map presentation, but the geography is 100% Armyverse:
its own 49 districts, roads, causeways, water and names, generated from
the game's actual world data. No other game's map, art, icons or place
names are used; all drawing code and marker glyphs are original.

## What was wrong

The old minimap (`minimap.gd`) drew the current area as flat
accent-coloured district blocks with a single dark cross per district —
the "crude colored blocks" in the top-right of every screenshot. No real
roads, no water, no bridges, no transit, no labels.

## What the new map draws from (all real runtime data)

| Layer | Source |
|---|---|
| Land / water | Ocean is the base plane (`main.gd _build_water`); land is exactly the district squares in `res://data/districts.json` (150 m pitch). Water is whatever is not a district — bays, gaps, island clusters emerge from the data. |
| District tints | Per-region flat tints with a per-district shade variation and a 16% blend of the district's own `look.accent`; coast districts get a pale sand inner edge. |
| Roads | The same network `DistrictBuilder` builds in 3D: each district's edge ring roads (±71 m, shared with neighbours, deduped) as minor roads, its centre cross roads (12 m avenues) as major roads. |
| Bridges | The two signature spans from `district_signatures.gd`: the Causeway deck (210 m east over open water) and the Liberty Coast harbour bridge, positioned from that file's own offsets. |
| Transit | El line + subway Line A from `transit.gd`'s constants — station positions and names (Liberty West/East; Centro/Liberty Coast), drawn at street level. |
| Home marker | The player's spawn/safehouse in Port Solara (`main.gd _spawn_player`). |
| Portals | `ctx.portals` from the world build, handed over by `main.gd`. |
| Player / job target | Live player node (arrow rotates to facing) and the active job target (gold diamond, clamped to the view edge when off-screen). |

## The two views

- **Minimap (HUD, top-right):** player-centred, north-up, ~260 m radius.
  The static base is rendered **once** into a 336×336 SubViewport
  texture per area or >30 m of player movement and shown as a texture;
  only the tiny dynamic overlay (arrow + target) redraws, ~10×/second.
  (Implementation note: the TextureRect showing the viewport needs
  `EXPAND_IGNORE_SIZE`, or the texture's own 336 px becomes its minimum
  size and only the top-left quarter of the base shows.)
- **Full-screen map (M key, Esc/M/✕ closes):** the whole current area
  fitted, with district name labels, area tabs (San Aurelio / Time
  Cluster / Planet Row), a legend, drag-to-pan, wheel-to-zoom and
  double-click reset. It redraws only on open, area switch, resize, pan
  or zoom — no per-frame cost. Opening it locks player controls until
  closed.

## Files

- `godot/scripts/map_data.gd` (new) — `ArmyMapData`: builds + caches the
  per-area cartography model (districts, roads, bridges, transit,
  portals, home, bounds) from the data above.
- `godot/scripts/map_view.gd` (new) — `ArmyMapView`: the shared drawing
  code (water, land, cased roads, dashed subway, glyphs, labels,
  legend) and the full-screen map control with its three layers
  (base / dynamic / full).
- `godot/scripts/minimap.gd` (rewritten) — pre-rendered base texture +
  dynamic overlay, same public API (`player`, `job_target`).
- `godot/scripts/hud.gd` — builds the full map, `set_map_open()`, the
  `map_open_changed` signal, arrow sync while open.
- `godot/scripts/main.gd` — hands portals to `ArmyMapData`, M/Esc
  handling, controls lock while the map is open, `SMOKE_MAP` checks and
  a `--mapshot` capture mode for verdict screenshots.
- `godot/project.godot` — new `map_toggle` input action (M). No existing
  action used M; T (top-down), C (creator), Q, E, R, F9 are untouched.

## Honest limits

- The world data has no road-class field beyond what the builder makes
  (ring = minor, cross = major), and no street names — so the map shows
  district names only, and road widths are cartographically thinned
  (real widths × 0.55, clamped) to stay readable when fitted.
- The two signature bridges are mirrored from `district_signatures.gd`
  constants (offsets from their district centres); if that file's
  geometry moves, `map_data.gd`'s bridge offsets must move with it.
- While the player is indoors or in the subway, their x/z sits at the
  interior/subway origin (between Centro and Liberty Coast), so the
  minimap shows that surface spot rather than an indoor floor plan.
- The map shows the area the player is in (tabs let you view the other
  areas' geography, but the player arrow only appears on their own).

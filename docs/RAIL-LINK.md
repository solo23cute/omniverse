# Rail Link — the El runs through to the next city

**Solo's verdict (Dec 26, 2026), looking at the Liberty West street shot:**
"the railroad track ends at a middle. Can you make it go all the way
down the road?" / "Why is it going in? At the end. It's supposed to
meet." / "Make it where you can travel to the next city into. With that
railroad track."

## What was wrong

Two defects, one cause — the generator, not the placement:

1. **The track stopped in the middle of the road.** `_build_el_structure`
   hardcoded the structure to one district: columns from −72 to +72 and
   a 152 m track bed. But the avenue it sits on is the shared centre
   avenue of the whole z = −300 row — Frostbay, Liberty Coast and Los
   Muelles each build their own 150 m segment of the same road, so the
   road runs unbroken for 450 m while the El covered only the middle
   third and stopped dead at Liberty's district lines, mid-road, on
   both ends.
2. **The end didn't meet anything.** The line simply terminated at the
   district boundary — no continuation segment existed on the other
   side for it to join, and the last bay was a bare cut (columns stopped
   at ±72, bed overhanging to ±76, no end beam). The only things at the
   ends that "go in" are the stations' access ramps and stairs diving
   down/inward from the platform ends — the line itself just gave up.

And the rideable train matched the structure: a two-stop ping-pong,
Liberty West ⇄ Liberty East, so even the ride ended at the same wall.

## The fix (all in `godot/scripts/transit.gd` unless noted)

- **One continuous structure.** `_build_el_structure` now takes an
  origin and a half-length and generates the full span in one node:
  456 m of deck (avenue-local x = −228…+228), covering the avenue edge
  to edge — Frostbay's west edge (−225) to Los Muelles' east edge
  (+225) — with a small overhang at each end. Columns, cross-bracing
  and capital beams every 16 m along the whole span; ties the whole
  length.
- **Joints that meet.** The deck, rails and safety rails are built in
  segments laid between shared joint planes: segment *k* spans exactly
  `[−228 + 76k, −228 + 76(k+1)]`, so neighbours meet face to face — no
  gap, no overlap, no rotated or angled end piece anywhere. Both ends
  close with an end beam at the terminus stations.
- **Four stations, one line.** Frostbay (x = −192) and Los Muelles
  (x = +192) are full stations built by the same `_build_el_station`
  (platform, canopy, signage, stairs, switchback ramp, station house,
  fare gates, totem). Departure boards now name the real neighbouring
  stops, and termini say "★ END OF THE LINE". The Liberty pair keep
  their exact positions, so the twins' showcase on the Liberty West
  platform is untouched.
- **The train runs the whole route.** `ArmyTrain` was generalized from
  a two-stop ping-pong to a stop list: it dwells at every stop, rides
  segment by segment, and turns around only at the termini. Boarding,
  alighting and the ride camera in `main.gd` work at all four stations
  unchanged in shape (station indices come from the stop list now);
  the "next station" prompts use the train's real direction of travel.
  The subway (Centro ⇄ Liberty Coast) runs on the same class with a
  two-stop list — behaviour unchanged.
- **Clearances.** The avenue corridor is building-free in every
  district (plots keep |z| ≥ ~13.5 from the centre line; the deck is
  5.4 m wide at z = 0), trees keep 11 m off the cross roads, and the
  harbour sheds in Los Muelles sit at z = −56 — the structure crosses
  both district lines without clipping anything. Fog and weather are
  untouched (Solo likes the fog).

## Verification

- **Smoke** (`--smoke`, exit 0, zero script errors, all standard checks
  true: districts=49, doors=784, subway, events, showcase):
  - `SMOKE_EL stops=["Frostbay", "Liberty West", "Liberty East", "Los Muelles"] span_ok=true`
    — a self-check that the built structure covers −225…+225 and every
    stop sits on it.
  - The smoke rides Liberty West → Liberty East (as before), then
    boards again and rides **Liberty East → Los Muelles**:
    `crossed_boundary=true` (the train's position passed x = +76, the
    old end of the line, mid-ride), `arrived_muelles=true`, and the
    player alights on the Los Muelles platform with
    `district=los_muelles`.
- **Screenshots** (`--rail-capture`, xvfb):
  `~/workspace/armyverse-screenshots/rail-link/el-station-street.png`
  (the same street camera as the realism pass shot Solo was looking
  at), `el-track-full-length.png` (from the old east end, looking down
  the line into Los Muelles), `el-city-connection.png` (high over the
  boundary, train mid-crossing).

## Honest limits

- The train's cars don't rotate for the return direction (the cab
  front faces +x both ways) — pre-existing behaviour of the detail
  pass, unchanged here.
- Frostbay and Los Muelles stations reuse the Liberty station design
  with their own names; district-flavoured station architecture is a
  later pass.
- The line terminates at Frostbay and Los Muelles stations because the
  avenue row ends there (water/gap beyond Los Muelles toward Isla
  Cepo); extending across the gap would be a bridge project of its own.

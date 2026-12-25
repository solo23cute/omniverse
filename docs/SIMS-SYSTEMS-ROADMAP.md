# Sims Systems Roadmap — Armyverse: No Limits

Build order for the systems surveyed in `docs/SIMS-SYSTEMS-SURVEY.md` and
registered in `docs/features-config.json` (the `sims_*` keys, added on top of
the 66 existing features → 94 total). Phases are sized like the earlier
Armyverse passes: one focused pass per phase, screenshots for Solo's verdict
wherever the look is the point, nothing merged without Solo's say-so.

Standing rules for every phase: single-player only, no server; all content
and systems built original (survey = categories/ideas only); people and Earth
animals held to the realism bar, puffles/alien creatures to their own alien
style with real detail.

## Already in the ground (Phase 0 — done in earlier passes)

- Real-world events foundation — `world_events_system`, `event_hurricane`,
  `event_tornado` (**have**): scheduler, alerts (radio interrupt / HUD /
  scanner), event-only flooding, evacuation.
- Pet system + taming front end — `animal_tamer_path`, `wild_taming`,
  `dangerous_wildlife`, `scattered_waters` (planned/registered), 22 animal
  species + puffle pets in the port.
- Working hospital seed — `working_hospital` (clinic building types exist).
- Creator basics — wardrobe + hair and the fitness slider exist
  (`customization_deep` partial, `body_progression` have); the realism pass
  put coated, real-proportioned people (Ciro & Rio) in the world.
- Story anchors — `blue_flame_heir_origin`, `twin_brother`,
  `demon_friend_circle`, `life_paths`, `rebirth_memory` (registered).

## Phase 1 — Bear Den Command core (the panel, needs, traits)

The foundation everything else plugs into; also the three most-touched
systems in daily play.

- `sims_command_center` (P1) — the panel itself (proposed name **Bear Den
  Command**, pending Solo's approval): tabs for character, needs, traits,
  story and world; population/aging/money/NPC-outfit controls.
- `sims_needs_panel` (P1) — Solo's specified interaction: tap (double-tap on
  mobile) or click a need to refuel it; direct adjustment of money, skills,
  careers, relationships.
- `sims_traits_system` (P1) — starting characteristics + player-made traits
  created in the panel, incl. bloodline/school/life-path trait hooks (the
  hooks land fully in Phases 3–5).

## Phase 2 — The realistic person (skin, hair, shaping)

The direct answer to the "cartoonish humans" verdicts; screenshot verdict
from Solo gates this phase.

- `sims_skin_system` (P1) — skintones, skin details, overlays over one strong
  realistic default.
- `sims_realistic_hair` (P1) — strand hair, facial hair, brows; Ciro vs Rio
  distinction carried by hair.
- `sims_sliders_presets` (P1) — shaping sliders + presets; age-progression
  morphs (young → adult) and twin/NPC variety.
- `sims_eyes` (P2), `sims_accessories_tattoos` (P2), `sims_makeup_options`
  (P3, optional) — the finishing layers, in that order.

## Phase 3 — Clothing & worlds' look

- `sims_clothing_eras` (P1) — slots × outfit categories, themed sets per
  world/era, clothing stores and closets.
- `sims_architecture_families` (P2) — wall/floor/door/window families per
  world/era, dressing homes and districts alike.

## Phase 4 — Occult & bloodlines

- `sims_occult_genetics` (P1) — demon/angel/alien/hybrid life states,
  hybrids as a first-class mix, sealed-power rules (blue flame vs ice), the
  random-parent start roll (incl. orphan / aunt-and-uncle starts and time
  travel back to meet parents), and genetics for the next generation (kids
  may live normal lives). Wires into the twins' story systems.

## Phase 5 — Life depth (progression, family, feelings, goals)

- `sims_story_progression` (P1) — NPC households live their own lives across
  all districts/worlds.
- `sims_relationship_family` (P1) — dating, marriage, kids, adoption/foster,
  custody; the machinery under both twins' endings.
- `sims_emotions_memory` (P1) — moods with inertia + memory; powers
  rebirth-with-memory.
- `sims_life_path_aspirations` (P2) — life paths as milestone chains with
  reward traits (president → family path).

## Phase 6 — Work, school & money

- `sims_careers_school` (P1) — playable careers (no rabbit holes) and
  travel-with-your-character school, good vs criminal tracks decided by
  family background.
- `sims_banking_economy` (P2) — accounts, loans, business contracts under
  the own-a-business and mastermind paths.
- `sims_health_system` (P2) — illness/injury/check-ups giving the hospital
  its gameplay (with Phase 5's emotions for symptoms' feel).

## Phase 7 — Homes, places & world control

- `sims_furniture_clutter` (P1) — room sets + clutter for homes and
  businesses. (Content production can start in parallel with Phase 3; the
  *systems* land here.)
- `sims_build_tools` (P2) — organized catalogs + precision placement in
  build and live mode.
- `sims_lot_rules` (P2) — mechanical identity per place.
- `sims_shared_blueprints` (P3) — drop-in home/room templates, local saves.
- `sims_world_controls` (P1, partial — events half already have) —
  per-world population/occult mix and travel/time-travel rules.

## Phase 8 — Polish & character life

- `sims_poses_photo` (P3) — creator stances + photo mode.
- `sims_walk_styles` (P3) — walk/idle variety and character tells.
- `sims_pet_content` (P3) — pet clothing, accessories, home pet objects.
- `sims_autonomy_settings` (P3) — autonomy strictness, NPC behaviour and
  event-frequency settings in the panel.

## Order at a glance

1. **Command center + needs panel + traits** (Phase 1)
2. **Skin system, hair, sliders/presets** (Phase 2)
3. Clothing sets + architecture families (Phase 3)
4. **Occult genetics & hybrids** (Phase 4)
5. Story progression, family, emotions/memory, aspirations (Phase 5)
6. Careers + playable school, banking, health (Phase 6)
7. Furniture/clutter systems, build tools, lot rules, world controls (Phase 7)
8. Poses, walk styles, pet content, autonomy settings (Phase 8)

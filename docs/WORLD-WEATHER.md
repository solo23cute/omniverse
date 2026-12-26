# World Weather — Armyverse: No Limits

Solo's ask (2026-12-25): *"add all the different types of weather from around
the world into the game as well"* — and, for every storm or disaster the game
throws at the player, the alerts must say **where to evacuate to**, not just
that something is coming.

This doc is the design for that system. It is registered in
`docs/features-config.json` under `world_weather_system` and its grouped keys
(see the registration table at the end). Docs + config only in this pass — no
gameplay code changes yet.

Standing rules for everything below: **single-player only**, no server; all
systems and content built original.

## The flood rule — front and centre

> **NO flooding unless a storm or event is actively hitting. Roads read DRY
> in normal weather.**

This is Solo's standing rule and it outranks every other line in this doc:

- A district's roads and ground are dry by default, under a clear sky, always
  (`per_district_wetness`, **have**).
- Rain weather makes roads wet **only while it is actually raining in that
  district**, and they dry out under the sun afterwards. Wet ≠ flooded.
- Real flood water — water standing in streets, rising, blocking roads —
  exists **only** inside an active event (hurricane, monsoon event, tsunami,
  flash-flood event) in the low districts the events system already names,
  and it recedes at the all-clear (`world_events_system`, `event_hurricane`,
  **have**).
- Snow is not water: snow cover is its own ground state (see the cold set),
  and melt never turns into street flooding outside an event.

## What is already in the build (honest status)

- **Day cycle + per-district storm moods** — `main.gd` gives each district a
  fixed mood (`storm` / `golden` / `clear`); storm-mood districts rain, and an
  active event overhead turns the local sky stormy. This is the seed the
  world-weather system grows from: today the mood never *changes*.
- **`tropical_weather`** (**have**) — the tropical atmosphere of the coast:
  golden hour into sunken tropical storms, wet avenues while it rains.
- **`per_district_wetness`** (**have**) — every district owns its ground/road
  materials; the wet look appears only where weather or an event justifies it.
- **The events system** — `world_events_system`, `event_hurricane`,
  `event_tornado` (**have**): scheduler + debug triggers, the alert pipeline
  (car radio interrupt, HUD banner, scanner/social feed), lead time,
  NPC/traffic evacuation, event-only flooding, all-clear.
  `event_catalog_planned` (P3, planned) holds the longer event list: heat
  wave, northern snow/blizzard, wildfire smoke, earthquake, blackout,
  parade/festival.

The weather system below is designed to sit **on top of** that foundation —
weather is the everyday layer; events are what weather (or the earth)
escalates into. Nothing here duplicates the events keys; the new keys
cross-link them.

## How the system works

1. **Climate profiles.** Every district belongs to a climate profile (next
   section). The profile says which weather types can occur there, how
   often, in which in-game season, and how strong they get. Frostbay never
   gets a monsoon; Dust County never gets a blizzard.
2. **Moving weather, not fixed moods.** A lightweight front system rolls
   weather per profile: a rain front crosses the coast districts over an
   in-game hour, the heartland gets the tail of it, the desert gets nothing
   but wind. Districts keep their identity — Liberty Coast is still the
   rainy one — but the sky is alive instead of pinned.
3. **Per-district state.** Each active district carries a current weather
   state (type + intensity + time remaining). State drives sky, fog, rain
   particles, road wetness (via `per_district_wetness`), wind, light and
   sound — reusing the exact knobs `main.gd` already turns for storm moods.
4. **Escalation.** Weather normally stays ambience. When a type crosses its
   extreme line it hands over to the events system
   (`weather_extreme_alerts`): alerts, lead time, evacuation, all-clear.
   Weather never floods streets on its own — only events do (flood rule).
5. **Everywhere the player can go.** The time-era worlds and the planet
   worlds get profiles too, in period/alien flavour (see profiles E and F).
   Armyverse is a world you can travel anywhere in; the weather travels too.

## Climate profiles — the 49 districts

### A. Tropical coast, keys & wetlands (9) — `weather_tropical_monsoon`

Port Solara (`solara`), Neon Reach (`neon`), Playa Sol (`playa_sol`), The
Causeway (`causeway`), Los Cayos (`los_cayos`), Fort Aurelio (`fort`),
Marisma (`marisma`), Mangrove Flats (`mangrove`), Plataforma 9
(`plataforma_9`).

Hot and humid. Daily monsoon-season downpours, sea fog on cool mornings,
long golden heat between rains, trade-wind breezes. Offshore tropical
systems are the hurricane pipeline (`event_hurricane`). Plataforma 9, out on
the open water, gets the purest form of everything: squalls arrive with
nothing to break them.

### B. Temperate heartland (5) — `weather_dynamic_everyday` home turf

Casco Viejo (`casco_viejo`), Centro (`centro`), The Strip (`strip`), Old
District (`old_district`), Colinas Verdes (`colinas_verdes`).

The full everyday set and nothing exotic: clear spells, overcast weeks, 
drizzle, rain, thunderstorms, the odd hail cell, spring fog, real wind.
Colinas Verdes, up in the green hills, runs a few degrees cooler and catches
the fog first — and doubles as the heartland's high ground (see evacuation).

### C. Northern cold coast (4) — `weather_snow_cold`

Frostbay (`frost`), Liberty Coast (`liberty`), Los Muelles (`los_muelles`),
Isla Cepo (`isla_cepo`).

Grey, wet, cold. Rain and drizzle most of the year (Liberty Coast's storm
mood is the seed), lake-harbour snow in winter, ice on untreated roads,
blizzards off the water. Frostbay is a snow harbour in the fiction already —
this profile makes the game agree with it.

### D. Arid west & high country (5) — `weather_desert`

Dust County (`dust`), Ceniza (`ceniza`), Cantera (`cantera`), Westside Basin
(`westside`), Sierra Negra (`sierra_negra`).

Dry is the default and the identity: heat, glare, dust. Heatwaves in the
basin and the flats, dust storms on the county roads, sandstorms in Ceniza's
badlands, and short violent desert-monsoon bursts that flood dry washes for
an hour (an event-scale burst is an event, per the flood rule — everyday
bursts only wet the ground). Sierra Negra is the hinge district: desert at
the floor, real snow on the high roads in winter, avalanche country above
the tree line.

### E. Planet worlds (4) — alien weather, same system

Xeno Prime (`xeno_prime`), Crystal Wastes (`crystal_wastes`), Nebula Port
(`nebula_port`), Glow Forest (`glow_forest`).

The profiles are alien but the machinery is identical — a state, an
intensity, a look, an extreme line:

- **Xeno Prime** — mild, managed weather; the capital's storms are *ion
  storms*: purple lightning, hover traffic grounded, portal plaza closed.
- **Crystal Wastes** — crystal-dust winds; at the extreme, shard storms that
  drive everyone under cover.
- **Nebula Port** — sea mists off the purple sea, fast fog banks, warm rain.
- **Glow Forest** — bioluminescent spore rain and glowing fog: beautiful,
  low-visibility, harmless — until a spore bloom thickens into an alert.

### F. Time-era worlds (22) — period weather

San Aurelio 1925 (`san_aurelio_1925`), San Aurelio 1955
(`san_aurelio_1955`), San Aurelio 1985 (`san_aurelio_1985`), San Aurelio
2050 / 2099 / 2200 / 2500 (`san_aurelio_2050`, `san_aurelio_2099`,
`san_aurelio_2200`, `san_aurelio_2500`), Wild West (`wild_west`), Lamp City
— the Victorian era (`victorian`), Castle Kingdom (`medieval`), Art City
(`renaissance`), Eagle Empire (`eagle_empire`), Marble Coast
(`marble_coast`), Sun Kingdom (`sun_kingdom`), Bronze Age (`bronze_age`),
Iron Age (`iron_age`), Stone Age (`stone_age`), Dinosaur Age
(`dinosaur_age`), Myth Age (`myth_age`), Gods War (`gods_war`), Goddess War
(`goddess_war`), Beyond Space-Time (`continuum_age`).

Each era inherits the nearest matching profile with period flavour: the
dated San Aurelios take the temperate/tropical mix of their century (1925
runs cooler and smokier; 2050+ run managed, near-scheduled weather). The
Wild West takes the desert profile — dust storms and storm cellars. Lamp
City takes the northern profile's fog and makes it a permanent character.
Sun Kingdom takes desert heat plus a great-river flood season that is a
*calendar* event, announced like one. Gods War lives under a perpetual
storm front — its "weather" is the war. Beyond Space-Time has no weather;
it has memory-light and stillness, and that is deliberate.

## The weather types

Each type: where it comes from in the real world, where it belongs in
Armyverse, and how it looks and plays. Road state always follows the flood
rule and `per_district_wetness`.

### Everyday / dynamic set — `weather_dynamic_everyday` (P1)

- **Clear** — the world's default (Mediterranean mornings, desert days).
  Full visibility, dry roads, the golden-hour light the port already does.
  Gameplay: baseline — races, flights and airboat runs at their best.
- **Overcast** — temperate coasts everywhere. Flat grey light, no rain,
  roads stay dry. NPCs carry on; the city just looks moodier.
- **Drizzle** — coastal temperate (Liberty Coast, Frostbay). Fine rain,
  misty windshields, roads damp-wet while it lasts, visibility slightly
  down. Driving: a touch less grip; nobody changes their plans.
- **Rain** — everywhere except the deep desert. Proper rain with sound on
  roofs and awnings, roads wet while it rains, puddles forming in the dips
  (`scattered_waters`), drying afterwards. Traffic slows a little; outdoor
  market and beach crowds thin out.
- **Thunderstorms** — tropical and temperate summer (heartland, coast,
  wetlands). Cells build, break, and pass in under an in-game hour:
  lightning, thunder delay, gusts, hammering rain. Flights and the El keep
  running; open-water boats head in. A cell that keeps building escalates —
  see hail, and the events bridge.
- **Hail** — inside strong thunderstorm cells (heartland springs, high
  country). Minutes of bouncing ice: dents, noise on car roofs, everyone
  under cover, roads briefly slick with melt — which drains, never floods.
- **Fog** — coastal mornings (Marisma, Neon Reach), river valleys, Lamp
  City, Frostbay harbour. Visibility is the gameplay: headlights on,
  traffic crawls, the Causeway gets genuinely dangerous, flights pause.
  Fog burns off by mid-morning unless it's a Lamp City day.
- **Wind** — trade winds, basin gusts, storm outflows. Pushes light
  vehicles and debris, bends the palms and sawgrass, makes bridges and the
  Causeway a two-hands drive. Pure wind at extreme strength is how a
  sandstorm or blizzard announces itself.

### Cold set — `weather_snow_cold` (P2)

- **Snowfall** — northern winters, Sierra Negra heights. Falling snow,
  settling cover, rooftops and parked cars white by morning. Roads:
  covered, then ploughed to wet on main routes. NPCs in coats; Frostbay's
  diners fill up.
- **Ice / freeze** — after rain on a cold night up north: black ice on
  untreated roads and bridges, frozen harbour edges, burst-pipe callouts
  for the handyman jobs. The most dangerous driving in the game per
  centimetre of weather.
- **Blizzard** — the cold set's extreme: snowfall + wind + whiteout. On its
  own it starts as heavy weather; at full strength it escalates to an
  event (blizzard warning via `weather_extreme_alerts`) with
  shelter-in-place guidance, school and business closures, and roads that
  close themselves because nobody can see them.

### Desert set — `weather_desert` (P2)

- **Heatwave** — basin and flats summers, Sun Kingdom always. Heat shimmer,
  mirages on the long roads, heat-stress on the needs system if you're on
  foot without water, NPCs in shade, ice-cream and clinic businesses boom.
  A heat dome that won't break escalates to a heat event (already seeded in
  `event_catalog_planned`).
- **Dust storm** — Dust County, Wild West era. A brown wall on the horizon,
  then metres of visibility, grit in every sound. Driving: pull off or
  crawl. 
- **Sandstorm** — Ceniza's badlands, the deep desert. Dust storm's harder
  sibling: paint-stripping wind, grounded flights, an orange-dark sky at
  noon. Full strength escalates to a sandstorm alert event.
- **Desert monsoon burst** — late-summer afternoons in the arid west: a
  thunderstorm cell over dry country. Twenty minutes of violent rain;
  washes and underpasses become dangerous — a burst strong enough to put
  real water across a road is run as a flash-flood **event**, never as
  ambient weather (flood rule).

### Tropical & monsoon set — `weather_tropical_monsoon` (P2)

- **Monsoon rains** — the coast's wet season: rain that arrives on a near-
  daily rhythm, drenches everything for an hour, and steams off. Streets
  run wet and gutters run full — and that is the ceiling: monsoon street
  water is shallow sheet water, not flood water. When a monsoon trough
  stalls and the events system takes it, *then* it can flood (as an event,
  in the named low districts, with alerts and evacuation).
- **Tropical downpour** — the coast's everyday drama: a wall of rain you
  can see coming across the bay, ten loud minutes, then sun. Airboats and
  beach crowds scatter and come back.
- **Sea fog** — cool mornings on warm water (Neon Reach, Los Cayos):
  the beach disappears, the causeway is a grey tunnel, boats sound horns.
- **Hurricane season** — not a weather type: the season raises the odds
  that an offshore system becomes `event_hurricane`. The weather layer
  shows the signs (long swells, strange stillness, bands of cloud) so a
  hurricane never feels like it came from nowhere.

## The events bridge — `weather_extreme_alerts` (P2)

Weather is ambience; events are story. The bridge rule:

> When a weather type crosses its profile's extreme line, it stops being
> weather and becomes an **event** on the `world_events_system` foundation —
> same scheduler, same alert pipeline (car radio interrupt, HUD banner,
> scanner/social feed), same lead-time and all-clear structure as the
> hurricane and tornado that already work.

Escalations designed here: blizzard warning, sandstorm alert, monsoon-flood
event, heat-dome event, ice-storm event. Every one of them issues its
guidance through the evacuation layer below — an alert that doesn't say
where to go is a bug against Solo's rule, not a style choice.
`event_catalog_planned` remains the longer catalogue these draw from;
`sims_autonomy_settings` will own the player-facing frequency tuning.

## The disaster layer — `disaster_events_world` (P2)

Solo widened the rule (2026-12-25): evacuation guidance applies to **any
storm event or any disaster event**, anywhere in the travelable world — so
the events layer grows past weather. Disasters are matched to the places
where they belong, and each runs the same pipeline: warning where the real
world gets one, none where it doesn't, evacuation guidance always.

- **Hurricane** (**have**, `event_hurricane`) — tropical coast, keys,
  wetlands. The template everything else copies.
- **Tornado** (**have**, `event_tornado`) — heartland and open country,
  Westside Basin fringe. Sirens, minutes of warning.
- **Earthquake** — Centro and the Old District grid, Eagle Empire stone
  country, the Marble Coast. **No warning** — the alert pipeline becomes a
  response pipeline: aftershock advisories, building checks, "drop and
  cover" is taught by the first small tremor events, which the scheduler
  fires as harmless precursors.
- **Wildfire** — Sierra Negra and the dry hills above the Westside Basin,
  Dust County in heat season. Smoke first (seeded in
  `event_catalog_planned`), then spot fires; wind decides the direction,
  and the evacuation routes are always the downwind-opposite roads.
- **Volcanic eruption** — Sun Kingdom's river valley, the Gods War storm
  temples' mountains. Days of warning signs (tremors, ash puffs), then ash
  fall that drives like grey snow and an exclusion zone that grows.
- **Tsunami** — every coast, after an offshore earthquake event: the sea
  pulls back, the sirens go, and the only guidance that matters is *high
  ground, now, on foot if the road is jammed*. Plataforma 9 rides it out
  in open water — the one place the guidance says "stay".
- **Avalanche** — Sierra Negra high country after heavy snow: slope
  closures during high-risk days (announced like weather), and a rescue
  event if the player is caught in the runout zone's edge.
- **Planet & era flavours** — ion-storm emergencies on Xeno Prime, shard-
  storm alerts in the Crystal Wastes, Sun Kingdom's river-flood season,
  Wild West dust-wall storms: same pipeline, local costumes.

## Evacuation guidance — `weather_evacuation_guidance` (P1)

Solo's rule (2026-12-25), applying to **every** storm and disaster event in
**every** world:

> **An alert never just says something is coming. It says WHERE TO GO.**

### How it is announced

All on the channels the events system already owns, extended with a
destination and a route:

- **Car radio interrupt** — the DJ breaks in with the destination in the
  first sentence: *"— interrupting: hurricane landfall tonight. If you're
  on the coast, get to Colinas Verdes or Fort Aurelio. The Causeway closes
  at peak — go now, go inland."*
- **HUD banner + route marker** — the banner names the shelter/high ground;
  a route marker appears on the minimap and in the world, drawn along
  roads that are still open, and it *re-routes* when a road closes (the
  Causeway at hurricane peak, a bridge in ice, a pass in avalanche risk).
- **Scanner / social feed** — shelters announce themselves as they open
  ("📻 Scanner: Fort Aurelio garrison hall open as shelter, cots for 200"),
  locals post which routes are still moving, and the all-clear names the
  routes home.
- **NPCs and traffic follow the same guidance** — evacuation is something
  the player *sees*: cars streaming inland on the named routes, airboat
  crews heading for Colinas Verdes, neighbours carrying bags to the school
  gym. The player's own family/crew get the same alert and can be told to
  go ahead without you.

### Where each area is sent

| Area | Threats | Evacuate to (named) | Routes & notes |
|---|---|---|---|
| Tropical coast & keys (Solara, Neon Reach, Playa Sol, Los Cayos, Marisma, Mangrove Flats) | Hurricane, tsunami, monsoon flood event | **Colinas Verdes** (the high green hills), **Fort Aurelio** garrison hall & museum heights, **Centro** high structures | Inland roads west/north; **the Causeway closes at peak** — island and keys traffic must leave before landfall; airboats run the channels to Colinas Verdes |
| The Causeway & Plataforma 9 | Hurricane, tsunami, fog pile-ups | Causeway: **either end** — Fort Aurelio side or mainland, whichever is nearer. Plataforma 9: **stay** (open water is the safe place for a tsunami; crew shelters on-platform for storms) | Causeway guidance is time-critical: the alert names the closure time, not just the place |
| Heartland (Casco Viejo, Centro, The Strip, Old District) | Tornado, earthquake, hail | Tornado: **cellars, the Exchange vault level in Centro, school gyms in Colinas Verdes**. Earthquake: **open ground — Centro's plazas, Colinas Verdes parks**, away from facades | Tornado guidance is minutes-scale: nearest safe interior, not a road trip. Earthquake guidance runs *after* the shaking: get out, get to open ground |
| Northern cold coast (Frostbay, Liberty Coast, Los Muelles, Isla Cepo) | Blizzard, ice storm | **Shelter in place** is the guidance: warm interiors — Frostbay's diners & clinic, Liberty tenements with heat; Isla Cepo: the administration building | Alerts say *don't travel* and name the nearest warm building instead of a route; if caught out, the route marker picks the closest lit interior |
| Arid west (Dust County, Ceniza, Cantera, Westside Basin) | Wildfire, dust/sandstorm, flash flood | Wildfire: **downwind-opposite — Westside Basin floor or Centro**, named per fire. Storms: **shelter in place** (Cantera yard offices, diners). Flash flood: **high ground — the Cantera quarry rim, basin hills** | Fire routes re-draw as the wind shifts; flood guidance is "up, not across": never through a running wash |
| Sierra Negra | Avalanche, wildfire, blizzard | **Valley floors**: the hunting diners and clinic in the valley; high cabins evacuate *down* | Pass roads close at high avalanche risk — the alert names the last safe departure window |
| Planet worlds | Ion storm (Xeno Prime), shard storm (Crystal Wastes), spore bloom (Glow Forest), sea storms (Nebula Port) | **Shielded interiors**: Xeno Prime's portal-plaza bunkers, Crystal Wastes cave shelters, Glow Forest canopy halls, Nebula Port's harbour shelter above the docks | Hover traffic is grounded by the alert itself; guidance is on-foot distances, kept short |
| Time-era worlds | Era-matched (dust storms, river flood, storms at sea, castle sieges of weather) | Period shelters: Wild West **storm cellars**, Castle Kingdom's **keep**, Sun Kingdom's **pyramid terraces** above the flood line, dated San Aurelios use their century's version of the mainland table | Same rule, period costume: a 1925 radio bulletin and a 2099 HUD banner carry the same destination-first structure |

### Gameplay connections

- **Driving** — wet roads (rain, melt) cost grip; ice costs much more; snow
  builds until ploughed; flooded roads exist only inside events and stall
  cars in deep water (already the hurricane behaviour). Fog and sandstorms
  are visibility gameplay, not grip gameplay.
- **NPC behaviour** — crowds read the weather: umbrellas and coats, beach
  emptying before a downpour, diners filling in a blizzard, shade-seeking
  in a heatwave, and full evacuation flow during events.
- **Needs** — heat and cold press on the needs system (water, warmth,
  rest); `sims_health_system` owns the consequences (heat stress, frost
  nip) when those systems land.
- **Closures** — schools and businesses close for blizzards, ice, event
  days and avalanche risk, announced on the scanner feed; closures feed
  `sims_careers_school` (a snow day is a playable day, not a skipped one).
- **The twins' story** — weather is a mood instrument for the demon-
  incidents thread (`demon_incidents_thread`): blue-flame sightings land
  on storm nights, and Rio's sealed ice stirs in cold weather first —
  the cold set is where his awakening weather lives.

## Registration (features-config.json)

| Key | Priority | Status | What it is |
|---|---|---|---|
| `world_weather_system` | P1 | partial | The umbrella: climate profiles + moving weather over the existing day cycle / storm moods |
| `weather_dynamic_everyday` | P1 | planned | Clear, overcast, drizzle, rain, thunderstorms, hail, fog, wind — alive per district |
| `weather_evacuation_guidance` | P1 | planned | Every alert names a destination + route, for any storm/disaster, in every world |
| `weather_snow_cold` | P2 | planned | Snow, ice/freeze, blizzards for the north & high country |
| `weather_desert` | P2 | planned | Heatwaves, dust storms, sandstorms, desert monsoon bursts |
| `weather_tropical_monsoon` | P2 | planned | Monsoon season, tropical downpours, sea fog — extends `tropical_weather` (have) |
| `weather_extreme_alerts` | P2 | planned | The bridge: extreme weather escalates into `world_events_system` events |
| `disaster_events_world` | P2 | planned | Earthquake, wildfire, volcanic eruption, tsunami, avalanche — place-matched, same pipeline |

Cross-links, not duplicates: `world_events_system`, `event_hurricane`,
`event_tornado`, `event_catalog_planned`, `tropical_weather`,
`per_district_wetness`, `animated_water`, `scattered_waters`,
`sims_world_controls`, `sims_autonomy_settings`, `sims_health_system`,
`sims_careers_school`, `demon_incidents_thread`.

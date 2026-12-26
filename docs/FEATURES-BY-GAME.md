# Armyverse: No Limits — Features by Game

*Solo's master feature list, Dec 25 2026. Backbone: Solo's own dictated list
merged with the full GTA 1–6 breakdown Solo pasted in. Every feature is an
**original implementation** in Armyverse's own code, names and world — inspired
by the signature ideas of each era, never copying assets, code, maps or text.*

> **THE RULE (Solo, confirmed twice on Dec 24–25): SINGLE-PLAYER ONLY.**
> Armyverse has no multiplayer, no server, no online requirement — ever.
> Anything that was online in another game (persistent crews, online
> businesses, shared worlds) is adapted here as an **offline single-player
> version with NPC crews and NPC-run businesses**. "Multi-protagonist
> switching" means switching between Solo's own single-player leads —
> that is not multiplayer.

**Status key:** ✅ HAVE (in the game now) · 🟡 PARTIAL (a first version
exists) · 📋 PLANNED (designed, on the roadmap) · 🆕 NEW (added by this list)

**Solo's integration tip (the design spine):**
- **Core loop** = GTA 1/2 combo multiplier + respect
- **Progression** = Vice City / San Andreas businesses + customization
- **HUD layer** = GTA 5/6 character switching + live social feed

---

## GTA 1 & 2 — the top-down classics

| Signature feature | Armyverse version (original) | Status |
|---|---|---|
| Score + multiplier progression | Every job, stunt and takedown feeds a score combo; multiplier grows while you stay busy, decays when you idle. Feeds money + respect. | 🆕 NEW |
| Respect system | Per-faction respect meters (Hoodrat chapters, dockside, club crews…): work for one, the rival cools on you. | 🟡 PARTIAL — gang territory exists; meters planned on top |
| Payphone & pager missions | Payphones in Old District ring with jobs; a pager buzzes with fixer offers you can accept or ignore. | 🆕 NEW |
| Kill frenzies / rampages | Timed "Bear Frenzy" challenges at marked spots: cause X chaos in Y seconds for score. | 🆕 NEW |
| Classic services | Hospitals, respray garages, bomb shops re-skinned as San Aurelio services (see below). | 🟡 PARTIAL — clinics + garages exist as building types |
| Garages & respray shops | Respray clears wanted and repaints; garages store your cars per district. | 📋 PLANNED — garages exist as workplaces; storage/respray next |
| Early side jobs | Taxi runs, courier drops, tow work from phone boxes. | 🟡 PARTIAL — 12 jobs exist in 3D mode |
| Top-down camera mode | One tap flips the 3D world to a true top-down homage camera over the same city and missions. | 📋 PLANNED — Old District is styled for it (neon outlines) |
| Buyable property & assets | Homes, businesses and assets purchasable across all districts. | 🟡 PARTIAL — property/business counters + enterable buildings exist |
| Empire building | Own enough of a district and its income, colors and crews become yours. | 🟡 PARTIAL — takeover counter exists; district-flip pass planned |

## GTA 3 — the first 3D open city

| Signature feature | Armyverse version | Status |
|---|---|---|
| 3D open city freedom | One city, every building enterable, go anywhere from minute one. | ✅ HAVE — 4,289 enterable buildings, 49 districts |
| Stunt jumps | Marked ramps (causeway, quarry, basin) with slow-mo landing score into the combo. | 🆕 NEW |
| Hidden packages | 100 hidden Bear Tokens across the state; every 10 found = permanent upgrade. | 🆕 NEW |
| Emergent side careers | Vigilante, Paramedic, Firefighter, Taxi and Pizza-delivery careers as free-roam uniforms/jobs — finish career ladders for **permanent upgrades** (armor, stamina, fireproof, fare bonus…). | 🆕 NEW — jobs system is the base |
| Wanted stars + police chases | Star wanted, roadblocks, spike strips at high heat. | 🟡 PARTIAL — police chase + wanted exist; roadblocks planned |
| Period radio per vehicle | Getting in a car tunes the station of its era (see Radio in DISTRICT-MAP). | 📋 PLANNED — stations defined in `RADIO_STATIONS` |

## Vice City — neon, businesses, empire

| Signature feature | Armyverse version | Status |
|---|---|---|
| Neon 80s district | San Aurelio 1985 era district (neon theme, classic cars) + Neon Reach's Deco strip in the present. | ✅ HAVE |
| Ownable businesses | Own a **restaurant and other businesses and actually RUN them** — staff, stock, prices, customers — beyond today's buy + income. Clubs, marinas, stores; running them well raises payout and unlocks jobs. | 🟡 PARTIAL — business counter + shops + income exist; the "run it yourself" layer is the target scope |
| Rob businesses | Businesses can be **robbed** — registers, safes, stock — with wanted heat and consequences, not just the one bank job. | 📋 PLANNED — single bank-robbery action exists as the seed |
| Empire building (Stories-style) | Take over a rival compound, **choose the business** that runs there, **upgrade it**, and **defend it** when rivals come back — all against NPC crews, offline. | 🆕 NEW |
| Asset missions | Each owned asset grows its own little mission chain that raises its payout. | 📋 PLANNED |
| Oceanfront glamour | Beachfront hotels, bars and boardwalk life in Playa Sol / Neon Reach. | ✅ HAVE |

## San Andreas — the big state

| Signature feature | Armyverse version | Status |
|---|---|---|
| Full state map | Four seamless regions (see DISTRICT-MAP) — city, harbor, desert, coast, wetlands. | 🟡 PARTIAL — regions/districts built; seamless stitching is the next world pass |
| Character stats & lifestyle | Strength, stamina, driving, respect and more, trained by living. | 🟡 PARTIAL — fitness/abs system exists (Bear Den Gym) |
| Body & skill progression | Workouts visibly change the body; skills level by doing. | ✅ HAVE — gym grows abs/bulk; skill XP planned for driving/shooting |
| Clothing shops | Full creator wardrobe + in-world clothing stores. | ✅ HAVE — creator outfits; shops as building type exist |
| Barber shops | Hair styles/colors changeable in-world. | 🟡 PARTIAL — creator has 10 hair styles; barber storefront next |
| Tattoos | Tattoo parlors add visible ink per body zone. | 🆕 NEW |
| Full vehicle mods | Garages fit hydraulics, nitro, rims and custom paint jobs. | 📋 PLANNED — garages exist; mod menu designed here |
| Turf wars & gangs | Hoodrat chapters hold districts; take turf block by block, defend it from NPC chapters. | 🟡 PARTIAL — gang field per district + gang-colored NPCs exist |
| Swimming & diving | Swim in the ocean/channels; dive for tokens and wrecks. | 🟡 PARTIAL — water + swimming state exist in 3D mode |
| Bicycles | Pedal bikes as real vehicles (stamina drains/gains). | 🆕 NEW |
| Jetpacks, planes, trains, quads | Late-game toys: jetpack (hero path), small planes from Plataforma/airstrips, trains (**the El + subway are rideable now** — see Transit; a rob-able freight train is still to come), quads for the flats. | 🟡 PARTIAL — passenger trains ✅; the rest planned |

## GTA 4 — grounded city life & physics

| Signature feature | Armyverse version | Status |
|---|---|---|
| Physics & inertia feel | Heavier car suspension, weighty collisions, slide and body-roll tuned per vehicle class. | 📋 PLANNED — driving model pass |
| Ragdoll | People tumble with ragdoll on big hits instead of canned falls. | 📋 PLANNED |
| Deeper melee brawling | Blocks, counters and dodges in fistfights, trained at the gym. | 🆕 NEW — punch exists; block/counter next |
| In-game cell phone + internet | Phone hub: contacts, jobs, social feed, in-game web pages for cars/property. | 🟡 PARTIAL — social feed toasts are v1 of this |
| Friend/relationship activities | Take contacts bowling, drinking, to shows; loyalty unlocks perks (backup, discounts, safehouses). | 🆕 NEW |
| Mission checkpoints + replay scoring | Mid-mission checkpoints; replay any mission for a medal score. | 🆕 NEW |

## GTA 5 — life paths & heists

| Signature feature | Armyverse version | Status |
|---|---|---|
| Multi-protagonist switching | Switch between Solo's single-player leads (e.g. Solo + two story leads), each with own home, money account and special ability. **Single-player only.** | 📋 PLANNED — ability system (12 abilities) is the base |
| Life paths | **The heart of Solo's vision (Dec 24–25): live a whole life and choose your path** — have a family, work real jobs, build a criminal empire, run for **PRESIDENT** (a full campaign path), climb to **mafia leader**, **world ruler**, **alien takeover**, **space travel**, hero / vigilante / superhero paths, plus named careers like **ANIMAL TAMER** (ties into the pet system) and **DOCTOR** (see the hospital entry). Each path reshapes missions, the world and the ending. | 📋 PLANNED — vision recorded here in Solo's framing; hero/takeover counters are the seed |
| Rebirth WITH MEMORY | When a life ends you can be **reborn and REMEMBER your past life — the things you've done** — so you can change them and improve them in the new life. Memory echoes carry across lives and unlock different choices. (This supersedes any "forget everything" wording: rebirth keeps the memories.) | 📋 PLANNED |
| Multi-stage heist planning | **Planned heists** beyond the single bank-robbery action: pick **Loud vs Smart**, scout setups, choose NPC crew by skill vs cut %, run setups, split the payout. | 🆕 NEW — bank robbery action exists as the seed |
| First-person / third-person toggle | Camera toggle in cars and on foot. | 📋 PLANNED |
| Stock market reacting to missions | The Aurelio Exchange: mission targets move prices; invest before/after jobs. | 🆕 NEW |
| Activities everywhere | Gym, races, darts-style bar games, hunting, fishing — every district has some. | 🟡 PARTIAL — gym + jobs + races in hooks |
| Director Mode / sandbox modifiers | "Bear Den Sandbox": spawn cars/people, set weather + time, chaos modifiers — a free-play toy box, offline. | 🆕 NEW |

## GTA 6 — the modern coastal layer

| Signature feature | Armyverse version | Status |
|---|---|---|
| Living coastal world | Beyond Reach region: Deco hotels, oceanfront bars, wetlands, causeways. | ✅ HAVE — region built in this preview |
| Dual-protagonist duo | Two bonded leads with **shared inventory + a trust meter** that changes dialogue and endings. Single-player. | 📋 PLANNED — builds on switching |
| Carried-weapon limits + trunk storage | Carry a realistic loadout; the rest lives in your car trunk. | 🆕 NEW — 40 weapons exist; limits next |
| Contextual NPC greetings / intimidation | NPCs greet, flinch, film or square up depending on your look, respect and wanted level. | 🆕 NEW — NPC labels/talk exist as base |
| Stealth upgrades | Crouch, cover, quiet takedowns, hiding bodies — stealth as a trainable skill. | 🆕 NEW |
| Tropical weather systems | Golden hour collapsing into sunken tropical storms. **Wet roads ONLY where it makes sense** (actively raining districts, genuinely wet places) — dry districts stay dry; see the Events section. | ✅ HAVE — atmosphere system + per-district wetness (detail pass) |
| Real-time social media layer | Livestreams, scanner clips and posts react to your chaos in-world. | 🟡 PARTIAL — v1 toast feed in this preview; phone UI next |

---

## The Main Character — the Blue-Flame Heir (Solo, Dec 25)

Armyverse's signature main character: an **original** half-demon young man
whose blue-flame power sleeps in a sealed sword — inspired only by the
*type* Solo named, invented fresh for this game (no copied name, face,
outfit or story). Full sheet: `docs/MAIN-CHARACTER.md`. **His name,
backstory, twin and demon friends are proposals for Solo to approve or
rename.** Solo's framing of him: *"Half hero, half demon, and half crazy."*

**World rule for the demon layer (Solo): demons are KNOWN here — no
masquerade, no hiding.** "The whole world is just a different type of
place": demons live openly among humans, the heir doesn't hide what he
is, humans aren't afraid of him, and he can have a family and a full life
like anyone else. His tension is his double life and his brother — never
secrecy about being a demon.

**Quality bar (Solo):** when the twins are modeled they must look like
**real, realistic people** — real proportions, detailed faces, real hair
(blue streaks included) — not cartoonish or blocky. Same bar as the
detailed-models pass for all Armyverse people, and the twins are held
to it first.

| Feature | Armyverse version | Status |
|---|---|---|
| Blue-Flame Heir origin | A signature **origin** in the character creator: start as the heir — blue-flame power and the sealed sword (drawing it unleashes the flames; the sword seals his *power*, not what he is), torn between a normal life and hunting demons. An origin is a starting identity, **not a locked class**: like every Armyverse life he **can take any job in the world** (doctor, driver, president, mafia — the whole list). | 📋 PLANNED — design in `docs/MAIN-CHARACTER.md` |
| The undertaker's double life | His starting life is a working **undertaker** (funeral home, a real life-sim job and his cover) — and underneath, **the criminal undertaker**: the one the underworld calls when someone dies. He buries the underworld's dead and their secrets with them, which ties him straight into gangs, mafia and heists as neutral ground everyone owes. | 📋 PLANNED |
| Demon-incidents thread | Strange **blue-flame incidents** surface across the world; the scanner/social layer reacts (clips, posts, rumors) through the same channels as the events system. Some incidents are his — some are not. The thread keeps finding him whatever life he builds. | 📋 PLANNED |
| The twin — secondary main character | His **twin brother** is the game's secondary main character — and **the twin is the real criminal**. The brothers are **identical twins, same face**, so witnesses, cameras and cops can't tell them apart: the undertaker's underworld work is tangled in his brother's crimes (he buries what his brother leaves behind), and the world suspects the **wrong twin** — the respectable undertaker takes the heat. The only visual tells: **the main character has the long hair, with blue streaks in it** — the blue is his demon part showing, a visible sign of his open demon nature — while **the twin has the glasses and no blue streaks** (his demon side is hidden); otherwise it's manner/style — and the fact that Ciro's demon nature is open while **the twin is a demon who doesn't know he is one**, his power sealed away for years, even from himself. His awakening is a major story beat. The misdirection is the pair's story engine, and the twins anchor lead-switching / the duo system. Single-player only. | 📋 PLANNED — twin's specifics are proposals for Solo |
| Demon friend circle | His friends are **demons** — all different kinds (original designs), a demon social network of allies and informants alongside the human world, feeding the demon-incidents thread. Specific demon friends are proposals for Solo. | 📋 PLANNED |

---

## Travel — one world of cities (Solo's framing, Dec 25)

Solo's rule: *"anything you could do in the world you could do in my game."*

| Feature | Armyverse version | Status |
|---|---|---|
| Travel between cities | The world is **multiple cities/places in one continuous world of regions** — you drive between them seamlessly (San Aurelio's districts today; era and planet clusters by portal). Inter-city travel is the framing for all future map growth. | 🟡 PARTIAL — continuous mainland driving ✅; regions read as distinct cities |
| Air travel | **Airports, and airplanes you can fly — and steal** — to travel between places. | 📋 PLANNED |
| Space travel | Other planets already exist as portal districts; ships/rockets as the grown-up version of the portals. | 🟡 PARTIAL — planet districts exist via portals |
| Working hospital | A hospital you can actually **go into**: visit friends and patients there, and a **DOCTOR career** — become the doctor, treat patients, climb the medical ladder (a life path). | 📋 PLANNED — clinic building types exist as the seed |

## Transit — trains you can ride (detail pass, Dec 25)

| Feature | Armyverse version | Status |
|---|---|---|
| Rideable elevated train (the El) | Liberty Coast's elevated line rebuilt as a real structure (paired columns, cross-bracing, track bed, ties, twin rails) with a working train — locomotive-style lead car + 2 cars, lit windows, sliding doors — now ONE through line **Frostbay ⇄ Liberty West ⇄ Liberty East ⇄ Los Muelles** (rail-link pass, docs/RAIL-LINK.md): the deck runs the avenue's full length across all three districts with segments that meet flush, full stations in both neighbouring cities, and the train dwells at all four stops and carries you across the district lines. Board at a station while it dwells, ride it, get off at any stop. Touch ACT button boards/alights too. | ✅ HAVE — rail link |
| Stations as places | Each El station is a place: street-level station house you walk into (ticket machines with glowing screens, fare gates, benches, name signage), a switchback ramp up to a canopied platform with benches and a route board. | ✅ HAVE — detail pass |
| Subway — A line | First underground line: street entrances (fenced stairwell, red globe lamp, SUBWAY sign) in **Centro** and **Liberty Coast**, tiled underground halls (platforms, columns, ad panels, fluorescent light), and a rideable subway train on the same board/ride/alight flow. One solid line done well; a network is the expansion. | ✅ HAVE — detail pass (first line) |
| Transit expansion | More lines (a crosstown line, an airport express), more stations per line, freight you can rob. | 📋 PLANNED |

## Real-world events (Solo, Dec 25: "real world experiences as you play")

Warnings first, weather second, all-clear at the end — through the channels
the game already has: the **car radio interrupts**, a **HUD alert banner**,
and the **police scanner / social feed** reacts. Flooding is an **event**,
never a default texture: everyday roads stay dry.

| Event / system | Armyverse version | Status |
|---|---|---|
| Event foundation | Scheduler + debug triggers (**F6 hurricane, F7 tornado**; also a long natural timer), alert pipeline (radio + HUD banner + scanner/social), flood-water system for low districts, NPC/traffic evacuation hooks. | ✅ HAVE — detail pass |
| Hurricane / tropical storm | Warning with lead time → driving rain, wind, grey storm light on the coast → **water genuinely rises** in the low districts (coast/Beyond Reach side, Mangrove Flats, Causeway approaches, Liberty docks): streets fill, cars bog down and stall in deep water, **the Causeway goes impassable at peak**, people evacuate, traffic flees → aftermath: water recedes, radio all-clear. Fair by design: warnings + gradual rise, never an instant kill. | ✅ HAVE — detail pass |
| Tornado | Warning + sirens → a visible funnel touches down in open country/basin (Westside side), spinning debris, wind that shoves you near the funnel → all-clear. | ✅ HAVE — detail pass |
| Heat wave | Shimmering heat, everyone slows, ice-cream economics. | 📋 PLANNED (catalog) |
| Northern snow / blizzard | Frost districts get real snow events: whiteout, slippery roads. | 📋 PLANNED (catalog) |
| Wildfire smoke | Dry-hills smoke events: orange haze, air-quality alerts. | 📋 PLANNED (catalog) |
| Earthquake | A short, scary shake in the basin; aftershock warnings. | 📋 PLANNED (catalog) |
| City events | Blackouts (city goes dark, neon dies), parades/festivals (streets close, crowds gather). | 📋 PLANNED (catalog) |

## Wildlife waters & wild animals (Solo, Dec 25)

Solo: *"Add puddles and lakes and ponds and different areas... so you can
get attacked by alligators and different stuff. You could get run over by
a hog. And different things — hunt 100% different things. Where you could
tame them. And they could become your pets if necessary."* Real-world
animals and habitats, implemented originally — the wild side of Solo's
"water in its place" rule.

| Feature | Armyverse version | Status |
|---|---|---|
| Puddles, lakes & ponds | **Scattered waters** extend the per-district wetness rule: **puddles** form in streets and lots while a district is raining and during/after storms (tying into tropical weather and the real-world events system), then dry out under the sun; **lakes** sit in the Westside Basin country; **ponds** dot Mangrove Flats, the Solara/Marisma fields and the suburban park districts. Water lives where it belongs — never a flooded-looking default. Shallow water: wading, not swimming. | 📋 PLANNED |
| Dangerous wildlife | The waters and wild lands are **inhabited — and genuinely dangerous**. **Alligators** in the Mangrove channels, swamps and lake edges can attack you in or near the water; **wild hogs** in woods and fields charge and can **run you over** (a real knockdown). Animals behave like wildlife — territory, warning signs, fleeing, attacking when threatened, cornered or surprised — never decorations. | 📋 PLANNED |
| Hunting | You can **hunt the wild animals** across the regions — the grown-up version of the hunting named under Activities everywhere. Tracks, habitats and seasons per species (specific mechanics are a proposal for Solo). | 📋 PLANNED |
| Taming → pets | Or don't hunt them: **tame wild animals and they become your pets** — the wild-animal front end of the **ANIMAL TAMER life path**, feeding the existing **pet system** (see `animal_tamer_path` in the config: 22 animal species + puffle pets; a tamed animal follows the pet rules — follow-at-heel, sit/wait, a home in your Den). Taming approach per species is a proposal for Solo; apex animals like alligators are the expert tier. | 📋 PLANNED — builds on the ANIMAL TAMER path + pet system |

**Proposed regional roster (proposal for Solo to approve):** Mangrove
Flats & the lakes — alligators, water snakes, herons, turtles · woods &
fields (Solara, Marisma, suburban edges) — wild hogs, deer, raccoons,
rabbits · desert (Westside, Dust, Ceniza) — coyotes, jackrabbits,
rattlesnakes, roadrunners · hills & canyons — bobcats, hawks · coast —
gulls, pelicans, crabs (harmless flavour). All real-world animals,
original models and behaviour.

## World flavour — "we're building a world, it's No Limits" (standing principle)

As districts get their detail passes, each one borrows its character from
**real places all over the world, implemented originally** — never copying
any real game's map or any copyrighted design. Current flavour map:

| District(s) | World inspiration (original implementation) |
|---|---|
| Casco Viejo | Old-town quarter: shutters, wooden balconies, a market row with striped-canopy stalls |
| Neon Reach | Neon alley / deco strip: glowing blade signs off the main strip |
| Playa Sol, Los Cayos | Mediterranean pastel waterfront: pastel facades, white trim, balconies, boardwalk + beach umbrellas |
| Westside, Dust, Ceniza, Cantera | Desert Southwest adobe: sun-baked tints, parapets, viga beam ends, boulders |
| Los Muelles | Working harbour: warehouse sheds, a pier, bollards |
| Centro | Downtown core: taller setback crowns, awnings, a plaza with a fountain |
| Liberty Coast | Brick tenement rows: stacked fire-escape balconies, the elevated line overhead |
| Solara, Marisma | Coastal starter country: palms, sand, open sky |
| Mangrove Flats | Everglades: sawgrass channels with real animated water, airboat docks |
| Everywhere else | Era/planet districts keep their own period flavour; flavour props extend pass by pass |

---

## MVP checklist (prioritized)

**P0 — the loop (ship first)**
- [ ] Score + combo multiplier + respect meters (GTA 1/2 core loop)
- [ ] Wanted → police → scanner/social reaction chain polished (already v1)
- [ ] Payphone/fixer job board in Old District
- [ ] Top-down homage camera toggle
- [ ] Respawn/respray garage basics

**P1 — progression**
- [ ] Buyable businesses + daily income; empire takeover v1 (choose business, upgrade)
- [ ] Turf wars v1 for Hoodrat chapters
- [ ] Vehicle mods v1 (paint, rims, nitro) at garages
- [ ] Barber + tattoo storefronts wired to the creator
- [ ] Hidden Bear Tokens (100) + stunt jumps (12)

**P2 — depth**
- [ ] Side careers (Vigilante/Paramedic/Fire/Food/Taxi) with permanent upgrades
- [ ] Heist planning v1 (Loud/Smart, NPC crew, payout split)
- [ ] Lead switching v1 (two leads, own homes/accounts, special abilities)
- [ ] Blue-Flame Heir origin + demon-incidents thread; the twin as second lead (see `docs/MAIN-CHARACTER.md`)
- [ ] Wildlife waters (puddles/lakes/ponds) + dangerous wildlife; hunting, and wild taming → pets (ANIMAL TAMER path)
- [ ] Phone hub UI (contacts, social feed, web)
- [ ] Ragdoll + driving-physics pass; melee block/counter

**P3 — flavor & toys**
- [ ] Duo trust system, trunk storage, stealth skill
- [ ] Stock market, Director/sandbox mode
- [ ] Bikes, quads, jetpack, planes, rideable freight train
- [ ] Friend activities + perks; mission replay scoring

**Detail pass (Dec 25, 2026) — done in this pass**
- [x] Flood look removed: per-district wetness (dry Westside stays dry)
- [x] Animated water shader (ocean, channels, harbour, fountain)
- [x] De-blockified: shaped trees, building rooflines/facades, world-flavour props
- [x] Rideable El + real stations; first subway line (Centro ⇄ Liberty Coast)
- [x] Real-world events foundation + hurricane (real flooding) + tornado
- [ ] Life paths, air travel, working hospital, own-and-run businesses, heists — recorded as planned scope above

Machine-readable version: `docs/features-config.json`.

# Sims Franchise Survey — Armyverse: No Limits Design Plan

**Status: official design plan for Armyverse: No Limits (Godot, single-player).**
This document extends `docs/SIMS-SYSTEMS-SURVEY.md` (the Sims 4 CC/mod-type
survey, registered as the `sims_*` keys in PR #34) to the **whole Sims
franchise**: The Sims 1, 2 and 3, The Sims Medieval, The Urbz, the Stories
line (Life / Pets / Castaway), console and handheld editions, The Sims
Online / EA-Land, and the major expansion and game packs across Sims 2, 3
and 4 — their signature **systems** and their **worlds**.

Every genuinely new system or world found here is registered in
`docs/features-config.json` as a `sims_franchise_*` key (planned, with a
priority and cross-links). Anything Armyverse already has is flagged
**ALREADY HAVE** and is *not* re-registered.

## Solo's NO-DLC rule (applies to everything in this document)

**Armyverse has NO DLC.** Nothing in this survey is an add-on, an expansion,
or a pack for Armyverse. Every system and world below — no matter which Sims
game or Sims pack the *idea* came from — is registered as **core base-game
content**: real things you can actually do inside the one game, in worlds
that ship inside the one game. The Sims sold these ideas in pieces over 25
years; Armyverse builds them in from the start, as one game.

## The worlds rule (Solo, 2026-12-25)

**Worlds matter as much as systems.** A world in Armyverse is not a backdrop
or a look — it is a playable place with **its own activities, jobs, events
and daily life**, and a real way to travel to it (road, rail, metro, ferry,
plane, boat, portal, or era/time travel — see `intercity_travel`,
`air_travel`, `sims_world_controls`). Each world registered below gets its
own `sims_franchise_world_*` entry whose description says what you DO there,
what work and events it holds, and how you reach it. World names are
Armyverse working titles, original designs — never Sims world names.

## Scope and licensing

Ideas and system designs only. No Sims assets, meshes, textures, music,
character names, world names, maps, code, or text were copied or reproduced.
Sims world *ideas* (an adventure-ruins destination, an alpine snow country,
a university town) are re-imagined as original Armyverse places. One pack
world is excluded outright: Sims 4's Batuu is Star Wars IP and has no
Armyverse counterpart. EA permits Sims mods/CC only as free non-commercial
fan work; Armyverse takes design ideas only and builds everything itself.

**Standing rules:** SINGLE-PLAYER ONLY — no multiplayer, no server, no
online requirement. Where a franchise idea was originally online (The Sims
Online), only its offline, single-player form is considered.

**Counts:** features-config went **102 → 136** in this pass: **34 new keys** —
20 systems and 14 worlds — all `sims_franchise_*`, all status `planned`.

---

# PART 1 — The mainline games and spin-offs

## 1.1 The Sims (2000) — the foundation

**Signature systems.** The original game invented the formula: needs bars
(hunger, comfort, energy, fun, social, hygiene, bladder, room) that decay and
must be managed; personality points spread across five axes (neat, outgoing,
active, playful, nice); a career ladder with skill requirements; and the
build/buy catalogue as a creative tool in its own right. Its expansions
added the ideas the series kept returning to: **Superstar** (a fame ladder —
auditions, gigs, fans, a studio lot you visit to perform), **Vacation**
(themed holiday destinations — beach, snow country, forest — with souvenirs
and local activities), **Hot Date / Downtown** (a separate downtown district
of restaurants and shops, dating and chemistry in embryo), and **Makin'
Magic** (a hidden magic town, ingredient gathering, charm crafting, duels).

**Armyverse mapping.**
- Needs, personality, careers, build/buy → **ALREADY HAVE**:
  `sims_needs_panel`, `sims_traits_system`, `sims_careers_school`,
  `sims_build_tools`, `sims_furniture_clutter`.
- The fame ladder → **NEW:** `sims_franchise_fame_reputation` (P2) — merged
  with Sims 3 Late Night and Sims 4 Get Famous into one fame system.
- Magic crafting → **NEW:** `sims_franchise_spellcasting` (P2) — the
  *craft* side of magic; the blood side already lives in
  `sims_occult_genetics`.
- Vacation destinations → folded into the worlds in Part 3 (alpine snow
  country traces to Sims 1's snow holiday as much as to Sims 4's).

## 1.2 The Sims 2 (2004) — generations and inner lives

**Signature systems.** Sims 2 is the franchise's inner-life game:
**aspirations** (a life direction — Family, Romance, Fortune, Knowledge,
Popularity, Pleasure) driving a rolling panel of **Wants & Fears** and one
**Lifetime Want**; **aging and life stages** — Sims are born, grow up, grow
old and die, and families run for **generations**; **genetics** with
dominant and recessive traits passed to children; a **memory system** (big
life events remembered for life); **chemistry** — turn-ons and turn-offs
computing attraction between Sims (Nightlife); **influence** (University —
social capital you spend to make others do things); **reputation**
(Apartment Life); **hobbies and enthusiasm** plus **talent badges**
(FreeTime / Open for Business); and player-run **businesses** (Open for
Business).

**Armyverse mapping.**
- Wants & Fears + aspiration meter → **NEW:** `sims_franchise_wants_fears`
  (P1). The single biggest Sims 2 idea Armyverse lacked: PR #34 registered
  life-path aspirations (`sims_life_path_aspirations`) and emotions/memory
  (`sims_emotions_memory`), but not the moment-to-moment want/fear engine
  that makes a character feel driven.
- Life stages, aging, generations, family tree → **NEW:**
  `sims_franchise_generations_aging` (P1). Armyverse's start-young life arc
  (`life_paths`) had no stage structure or family tree; this supplies both.
- Genetics (dominant/recessive) → **ALREADY HAVE** in substance:
  `sims_occult_genetics` covers bloodlines and hybrids; the new generations
  key cross-links it for ordinary inheritance.
- Chemistry / turn-ons & turn-offs → **NEW:**
  `sims_franchise_attraction_chemistry` (P2).
- Memories → **ALREADY HAVE:** `sims_emotions_memory`.
- Hobbies & enthusiasm, talent badges → **NEW:**
  `sims_franchise_hobbies_enthusiasm` (P2).
- Reputation → part of **NEW:** `sims_franchise_fame_reputation` (P2),
  kept distinct from GTA-style `respect_meters`.
- Influence → folded into `sims_franchise_fame_reputation` and
  `friend_activities` notes; not a separate key (too thin alone).
- Businesses → **ALREADY HAVE:** `own_and_run_businesses`,
  `sims_banking_economy`.

## 1.3 The Sims 3 (2009) — the open world and the toolbox

**Signature systems.** Sims 3 removed the loading-screen walls: one
**seamless open neighbourhood** where the whole town ages and lives through
**story progression**; **traits** as the personality system (the origin of
the modern trait); **moodlets** (small timed mood effects stacking into a
state of mind); **wishes** with **Lifetime Happiness points** spent on
**Lifetime Rewards**; **Create-a-Style** — recolour and re-pattern almost
any surface; **Opportunities** (timed skill/career/story challenges);
collectibles scattered through the world; and expansions that pushed
professions, travel and time itself (detailed in Part 2).

**Armyverse mapping.**
- Open world → **ALREADY HAVE:** `open_city_3d`, `state_map` — Armyverse
  was born open-world; Sims 3 is validation, not a gap.
- Traits → **ALREADY HAVE:** `sims_traits_system` (PR #34).
- Story progression → **ALREADY HAVE:** `sims_story_progression` (PR #34).
- Moodlets → **ALREADY HAVE** in substance: `sims_emotions_memory`.
- Wishes / Lifetime Happiness → the wish half is **NEW** as
  `sims_franchise_wants_fears` (Sims 2's framing won, being the deeper
  system); rewards fold into that key and `sims_life_path_aspirations`.
- Create-a-Style → **NEW:** `sims_franchise_create_a_style` (P2) — the one
  Sims 3 tool with no Armyverse equivalent; it multiplies the value of
  `customization_deep`, `sims_build_tools` and `vehicle_mods`.
- Opportunities → folded into `event_catalog_planned` and the active
  professions key; not a separate key.

## 1.4 The Sims Medieval (2011) — quests, heroes, fatal flaws

**Signature systems.** A kingdom game wearing Sims clothes: you pick a
**kingdom ambition**, then play a roster of **hero Sims** — monarch,
physician, smith, spy, wizard, bard, merchants, priests of two rival
faiths — each living in their own professional building. Play runs on a
**quest board**: choose a quest, choose which hero leads, choose the
**approach** (force, guile, diplomacy), and live with the result, graded on
a **Focus** performance meter. Heroes still owe daily **responsibilities**.
Character creation gives two traits and one **fatal flaw** — a weakness
that nags until indulged or heroically overcome, replaceable by a
**legendary trait**. Around the quests: kingdom expansion, diplomacy with
neighbouring lands, and **edicts** — laws the monarch proclaims.

**Armyverse mapping.**
- The whole structure → **NEW:** `sims_franchise_kingdom_quests` (P2),
  anchored in the medieval kingdom world
  `sims_franchise_world_medieval_kingdom` (P2). Fatal flaws ride on
  `sims_traits_system` (player-made traits make custom flaws possible);
  legendary traits feed `sims_life_path_aspirations`.
- Why it matters for Armyverse: Solo's era travel already includes a
  medieval age; Medieval shows how an era becomes a *game* — offices,
  duties and quests — instead of a costume.

## 1.5 The Urbz: Sims in the City (2004) — reputation and districts

**Signature systems.** A console spin-off built on **district reputation**:
the city splits into themed districts, each ruled by a **crew** with its own
style; you dress and act to fit in, learn each crew's **power socials**,
take district jobs, and climb from nobody to the name every district knows.

**Armyverse mapping.**
- District identity and crews → **ALREADY HAVE** in Armyverse's own form:
  49 districts with their own character, `turf_wars`, `respect_meters`,
  gang geography. The Urbz confirms the design rather than adding to it.
- Dress-to-fit-in and reputation-by-district → folded into
  `sims_franchise_fame_reputation` (reputation is local before it is
  global) and `sims_clothing_eras` (per-world clothing already registered).
  No new key — honest call: Armyverse's district system is *stronger* than
  the source.

## 1.6 The Sims Stories / Castaway (2007–2008) — survival and story chapters

**Signature systems.** The Stories line bolted goals onto the life sim:
story chapters with objectives (Life Stories, Pet Stories) and, in
**Castaway** (Stories and console versions), a full **survival** game —
shipwrecked, no money economy: **resources are the currency** (food, wood,
stone, fibre, salvage), gathered and bartered; **crafting** climbs from a
lean-to shelter to a home with power and plumbing; island jobs (Hunter,
Gatherer, Crafter) keep the camp alive; wild animals are food, danger and
company.

**Armyverse mapping.**
- Survival crafting → **NEW:** `sims_franchise_survival_crafting` (P2),
  anchored in `sims_franchise_world_castaway_isle` (P2) and reusable in any
  wild place. It interlocks with systems Armyverse already has:
  `wildlife_hunting`, `wild_taming`, `scattered_waters`,
  `dangerous_wildlife`, `world_weather_system`.
- Goal-chain story chapters → folded into the kingdom-quest pattern and
  `sims_franchise_mystery_stories`; the Bustin' Out / Get a Life console
  games' career-climb goal chains are noted in the roadmap thinking under
  `sims_life_path_aspirations`. No separate key.

## 1.7 MySims (2007) — essences and building for people

**Signature systems.** A gentler spin-off: collect **essences** (feelings
and things — cute, spooky, tasty…) from the world and **build objects
infused with them** to make townsfolk happy and rebuild a town.

**Armyverse mapping.** Judged **too thin to register**: its one idea —
building things *for* named neighbours whose tastes you learn — already
lives inside `sims_franchise_hobbies_enthusiasm` (hobby lots, classes),
`sims_furniture_clutter` and `friend_activities`. Recorded here so the
franchise coverage is complete and the omission is a decision, not a gap.

## 1.8 The Sims Online / EA-Land (2002–2008) — player economy, adapted offline

**Signature systems.** The franchise's one online experiment: player-run
**shops and venues** on categorized lots (money, romance, service, skills),
visitors paying for what hosts built, and a social economy of regulars.

**Armyverse mapping.** **No new key — by rule.** Armyverse is single-player
only, no server. The offline heart of it — run a place other people visit,
earn from how good it is — is **ALREADY HAVE**: `own_and_run_businesses`,
`online_adapted` (which exists precisely to adapt online-style ideas
offline), `sims_banking_economy`, and the harbor craft town world
(`sims_franchise_world_harbor_craft`, Part 3) where NPC-run and player-run
shops carry the idea.

---

# PART 2 — Expansion and game packs, by game

Each entry: the pack's signature **systems**, its **world** (where it has
one), and the Armyverse mapping. Worlds get full treatment in Part 3.

## 2.1 The Sims 2 packs

- **University** — young-adult life stage, majors, dorms, secret societies.
  Systems → life stages **NEW** in `sims_franchise_generations_aging`;
  world → university town (Part 3).
- **Nightlife** — downtown district, dating, **chemistry (turn-ons /
  turn-offs)**, cars owned by households. → chemistry **NEW:**
  `sims_franchise_attraction_chemistry`.
- **Open for Business** — player-run shops, **talent badges**, crafting
  stations. → businesses **ALREADY HAVE**; badges folded into
  `sims_franchise_hobbies_enthusiasm`.
- **Pets** — breedable, trainable pets with jobs. → **ALREADY HAVE:**
  `wild_taming`, `animal_tamer_path`, `sims_pet_content`.
- **Seasons** — weather, seasons, gardening depth. → **ALREADY HAVE:**
  `world_weather_system` and the weather keys (PR #35); gardening feeds
  `sims_franchise_farming_homestead`.
- **Bon Voyage** — hotels, tours, local customs (greetings, dances, food),
  souvenirs. → folded into `sims_franchise_getaways`.
- **FreeTime** — **hobbies & enthusiasm**, hobby lots, contests. →
  **NEW:** `sims_franchise_hobbies_enthusiasm`.
- **Apartment Life** — rented apartments, landlords, roommates,
  **reputation**, witches. → **NEW:** `sims_franchise_rentals_landlord`;
  reputation into `sims_franchise_fame_reputation`; witches into
  `sims_occult_genetics` (**ALREADY HAVE**).

## 2.2 The Sims 3 packs

- **World Adventures** — three travel destinations (Egypt-, China- and
  France-flavoured), **tombs** with traps and puzzles, relics, martial arts,
  nectar making, photography. → world **NEW:**
  `sims_franchise_world_adventure_ruins` (Part 3); tomb/relic play folds
  into that world and `hidden_packages`.
- **Ambitions** — **active professions**: firefighter, investigator,
  stylist, architectural designer, ghost hunter — played at work. →
  **NEW:** `sims_franchise_active_professions` (P1).
- **Late Night** — city world (Bridgeport), **celebrity** system, bands,
  bars and clubs, vampires. → fame **NEW:** `sims_franchise_fame_reputation`;
  world feeds the festival city (Part 3); vampires **ALREADY HAVE**
  (`sims_occult_genetics`).
- **Generations** — life-stage flavour: proms, midlife crises, imaginary
  friends, boarding schools, elders' stories. → folded into **NEW:**
  `sims_franchise_generations_aging`.
- **Pets** — horses, ranch country (Appaloosa Plains), wildlife. → horses
  and ranch life fold into the farm valley world (Part 3) and
  `wild_taming` (**ALREADY HAVE**).
- **Showtime** — performer careers (singer, acrobat, magician) with live
  gigs. → folds into `sims_franchise_fame_reputation` and
  `sims_franchise_active_professions`.
- **Supernatural** — a spooky small-town world (Moonlight Falls), many
  occults, **alchemy**. → alchemy folds into **NEW:**
  `sims_franchise_spellcasting`; occults **ALREADY HAVE**.
- **Seasons** — seasonal **festivals** in the park, weather depth. →
  festivals folded into **NEW:** `sims_franchise_calendar_holidays`;
  weather **ALREADY HAVE**.
- **University Life** — degrees that boost careers, social groups, campus
  life. → world in Part 3; degree-boost folds into `sims_careers_school`.
- **Island Paradise** — **resorts** you run, **houseboats**, **scuba
  diving**, uncharted islands to discover. → world **NEW:**
  `sims_franchise_world_island_living` (Part 3); diving **ALREADY HAVE**
  (`swim_dive`); resorts fold into `own_and_run_businesses`.
- **Into the Future** — a future world (Oasis Landing) that flips between
  **utopia and dystopia** based on your present actions; **descendants** —
  your future family, changed by what you did; **plumbots** built and
  programmed with trait chips; jetpacks, hover transit. → **NEW:**
  `sims_franchise_descendants_legacy` (P1) and world
  `sims_franchise_world_future_city` (P1, Part 3).

## 2.3 The Sims 4 packs (beyond the PR #34 survey)

PR #34 already registered the Sims 4 *system types* (clubs are noted there
as a mod-scene category too). What follows adds what PR #34 did **not**
register: the remaining signature systems and **all the worlds**.

- **Get to Work** — active careers (doctor, detective, scientist) played on
  the job; retail shops; an alien home world idea (Sixam) reached by
  rocket. → active careers merge into **NEW:**
  `sims_franchise_active_professions`; alien worlds **ALREADY HAVE** in
  Armyverse's planet worlds (weather pass climate profiles); retail
  **ALREADY HAVE**.
- **Get Together** — **clubs**: player-defined groups with rules for what
  members do, wear and where they hang out; a European-flavoured world
  (Windenburg). → clubs **NEW:** `sims_franchise_clubs_groups` (P3);
  the world's old-town charm folds into the festival city and harbor town.
- **City Living** — **apartments** with lot traits and noisy neighbours,
  city **festivals**, a dense multicultural city world (San Myshuno). →
  apartments fold into `sims_franchise_rentals_landlord`; festivals into
  `sims_franchise_calendar_holidays`; world **NEW:**
  `sims_franchise_world_festival_city` (Part 3).
- **Cats & Dogs** — pet depth, a coastal vet world (Brindleton Bay),
  playable **vet clinic** business. → pets **ALREADY HAVE**; vet folds
  into `sims_franchise_active_professions` and `animal_tamer_path`.
- **Seasons** — the **calendar**, weather, and **custom holidays** built
  from traditions. → **NEW:** `sims_franchise_calendar_holidays` (P2);
  weather **ALREADY HAVE** (PR #35).
- **Get Famous** — fame points, perks and quirks, acting gigs, fans and
  paparazzi; a hills-and-studios world (Del Sol Valley). → **NEW:**
  `sims_franchise_fame_reputation`; the studio grind reaches back to
  Sims 1 Superstar.
- **Island Living** — an island world (Sulani): **conservation** careers
  and island health, mermaids, island spirits and festivals. → world
  merges into `sims_franchise_world_island_living` (Part 3); conservation
  folds into that world and `sims_franchise_eco_community`; mermaids
  **ALREADY HAVE** (`sims_occult_genetics`).
- **Discover University** — two rival universities, degrees, dorms,
  societies, student debt. → world **NEW:**
  `sims_franchise_world_university_town` (Part 3).
- **Eco Lifestyle** — **eco footprint** per neighbourhood, community
  **action plans** voted in, fabrication. → **NEW:**
  `sims_franchise_eco_community` (P3).
- **Snowy Escape** — an alpine world (Mt. Komorebi): skiing, snowboarding,
  climbing, hot springs, snow festivals; **lifestyles** (long-term behaviour
  patterns). → world **NEW:** `sims_franchise_world_alpine_snow` (Part 3);
  lifestyles fold into `sims_traits_system` (**ALREADY HAVE** — they are
  earned traits).
- **Cottage Living** — a village world (Henford-on-Bagley): **farming** —
  crops, giant prize crops, livestock — village **errands**, seasonal
  **fairs**. → **NEW:** `sims_franchise_farming_homestead` (P2) and world
  `sims_franchise_world_farm_valley` (Part 3).
- **Growing Together** — family milestones, infant care depth, social
  **compatibility**. → folds into `sims_relationship_family` and
  `sims_emotions_memory` (**ALREADY HAVE**); compatibility reinforces
  `sims_franchise_attraction_chemistry`.
- **For Rent** — own multi-unit buildings, set rent, tenant happiness,
  revolts; a Southeast-Asian-flavoured town (Tomarang). → folds into
  `sims_franchise_rentals_landlord`; the town's market-street life folds
  into the festival city.
- **Life & Death** — **bucket lists**, wills and inheritance, **funerals**,
  playable ghosts, and careers on both sides of the veil — including the
  **Undertaker** career; a moody town world (Ravenwood). → **NEW:**
  `sims_franchise_afterlife_endings` (P2). Note for Solo: this is the pack
  where the franchise itself made undertaker a playable path — Ciro's
  double life was already Armyverse's own idea (`working_hospital`'s twin,
  `blue_flame_heir_origin`); the pack validates it, and the bucket-list /
  will / funeral layer was genuinely missing.
- **Businesses & Hobbies** — small businesses built around **skills**,
  classes customers pay for, a Nordic harbour town (Nordhaven). →
  businesses **ALREADY HAVE**; the class economy folds into
  `sims_franchise_hobbies_enthusiasm`; world **NEW:**
  `sims_franchise_world_harbor_craft` (Part 3).
- **Enchanted by Nature** — fairies, nature living, **ailments** and
  apothecary cures. → fairies **ALREADY HAVE** (`sims_occult_genetics`);
  ailments fold into `sims_health_system` (**ALREADY HAVE**).
- **Adventure Awaits** — planned **getaways** with venues, schedules and
  house rules; custom venues. → **NEW:** `sims_franchise_getaways` (P3)
  and world `sims_franchise_world_getaway_coast` (Part 3).
- **Royalty & Legacy** — **nobility**, **dynasties** (family standing,
  unity, prestige), **scandals**; a court world (Ondarion). → **NEW:**
  `sims_franchise_nobility_dynasty` (P2) and world
  `sims_franchise_world_royal_shores` (Part 3). This is the system that
  makes Solo's hidden-bloodline story — *discover you are nobility, have
  the kingdom check the family tree, claim your place* — playable.
- **Game-pack worlds** — Granite Falls (camping; folds into getaways),
  Selvadorada (jungle temples; folds into the adventure ruins world),
  StrangerVille (a town with a **solvable mystery** → **NEW:**
  `sims_franchise_mystery_stories`, P3, and the mystery desert world),
  Glimmerbrook + the Magic Realm (folds into the magic enclave world),
  Forgotten Hollow / Moonwood Mill (vampire and werewolf towns; occults
  **ALREADY HAVE**, atmosphere folds into the magic enclave), Tartosa
  (wedding coast; folds into the getaway coast and
  `sims_relationship_family`), **Batuu — EXCLUDED (Star Wars IP)**.

---

# PART 3 — The worlds (playable places, not backdrops)

Per Solo's rule, every world below is a **playable Armyverse world inside
the base game** with its own activities, jobs and events, reached by real
travel. The full per-world description (WHAT YOU DO THERE / REACH IT) is
registered in `docs/features-config.json` under each key; this part is the
map of how they fit together. All names are Armyverse working titles,
original designs.

| World (working title) | Key | P | Idea source | You go there to… | Reach it by |
|---|---|---|---|---|---|
| Nuevo Mañana — future city | `sims_franchise_world_future_city` | P1 | Sims 3 Into the Future | hover transit, jetpacks, bot-building with trait chips, future careers (astronomer, bot dealer, time keeper); read the utopia/dystopia fate your present wrote; meet your descendants | time vehicle / era travel (`sims_world_controls`) |
| The Sunken Reaches — adventure ruins | `sims_franchise_world_adventure_ruins` | P2 | Sims 3 World Adventures + Sims 4 Jungle Adventure | trap-and-puzzle ruins and tombs, archaeology and relic cataloguing, expedition jobs from the base-camp board, local martial arts and food; curses can follow you home | plane (`air_travel`) or expedition boat |
| Las Brisas — island life | `sims_franchise_world_island_living` | P2 | Sims 3 Island Paradise + Sims 4 Island Living | run/stay at resorts, live on a moving houseboat, dive wrecks and reef caves, find uncharted islets, conservation work, monsoon season and storm alerts | ferry from Liberty Coast or seaplane |
| Alto Nieve — alpine snow country | `sims_franchise_world_alpine_snow` | P2 | Sims 4 Snowy Escape (+ Sims 1 Vacation) | ski/snowboard/sled, staged summit climbs the weather can close, hot-spring inn work and soaks, snow festivals, mountain jobs (patrol, instructor, rescue) | mountain rail or storm-closable winter road |
| Puerto Saber — university town | `sims_franchise_world_university_town` | P2 | Sims 2 University + Sims 4 Discover University | degrees that boost real careers, dorms and shared rentals, rival-university societies and secret societies, campus jobs and sport — and the mirror curriculum | train or bus from Centro (`intercity_travel`) |
| Valderia — medieval kingdom | `sims_franchise_world_medieval_kingdom` | P2 | The Sims Medieval | hold a hero's office, work the quest board, court and markets, duels and diplomacy, plague years; no phones, no cars — horses and carts | era travel (`sims_world_controls`) |
| Isla Naufragio — castaway isle | `sims_franchise_world_castaway_isle` | P2 | Sims Castaway | the survival loop: gather, craft, build a camp into a home, befriend animals and the hermit, explore the volcano heart — then choose rescue, sailing out, or staying | boat or plane (badly, the first time) |
| Barriovia — festival city | `sims_franchise_world_festival_city` | P2 | Sims 4 City Living + Sims 3 Late Night | apartment ladder, the rotating festival circuit, karaoke, street stalls and city careers, every cuisine on the map, nightlife till dawn | metro / intercity rail adjoining the main map |
| Valle Verde — farm valley | `sims_franchise_world_farm_valley` | P2 | Sims 4 Cottage Living + Sims 3 Pets ranch country | crops and livestock, prize fairs, the village errands board, horses and equestrian events, market day, parish-scale gossip | road or branch-line train from the heartland |
| Tres Coronas — royal shores | `sims_franchise_world_royal_shores` | P2 | Sims 4 Royalty & Legacy | court life: audiences, favour, titles, alliances, honour duels, scandals; present a bloodline claim to the royal genealogists — Solo's hidden-nobility story is heard here | royal ferry, state rail, or era travel |
| Umbría Hollow — magic enclave | `sims_franchise_world_magic_enclave` | P3 | Sims 4 Realm of Magic + Sims 1 Makin' Magic | spell schools and duels, potion markets, familiars, fairy court, magical-ailment cures, carnival nights | standing-stone portal from a main-world grove |
| Puerto Oficio — harbor craft town | `sims_franchise_world_harbor_craft` | P3 | Sims 4 Businesses & Hobbies (+ Sims 2 Open for Business) | skill-based small businesses, hobby classes taught and taken, craft market, apprenticeships, live above your shop | ferry or coastal road |
| Polvo Seco — desert mystery town | `sims_franchise_world_mystery_desert` | P3 | Sims 4 StrangerVille (+ Sims 2 Strangetown) | cheap living under huge skies, base and diner jobs, strange plants — and the town's buried mystery, solvable, changing the town for good | desert highway or the weekly bus |
| Bahía Serena — getaway coast | `sims_franchise_world_getaway_coast` | P3 | Sims 4 Adventure Awaits + Sims 4 Outdoor Retreat | planned getaways with their own schedules and house rules — scout camps, retreats, training weeks, reunions; outdoor skills and the hermit's cabin | coach or boat; getaways can be gifted or won |

**How the worlds connect to what already exists.** The main map's 49
districts stay the home world. Era worlds (Valderia, Nuevo Mañana, and the
GTA-decade eras) hang off `sims_world_controls` time/era travel; planet
worlds keep their own climate profiles from the world-weather pass
(`docs/WORLD-WEATHER.md`). Every world keeps the standing rules: flooding
only during storm/event alerts with named evacuation routes
(`weather_evacuation_guidance`), enterable buildings as the norm
(`open_city_3d`), and each world's own calendar and holidays
(`sims_franchise_calendar_holidays`).

---

# PART 4 — What was registered, and what was deliberately not

## 4.1 New keys (34) — all `planned`, all core base-game content

**Systems (20):**
- P1: `sims_franchise_wants_fears`, `sims_franchise_generations_aging`,
  `sims_franchise_active_professions`, `sims_franchise_descendants_legacy`
- P2: `sims_franchise_create_a_style`, `sims_franchise_attraction_chemistry`,
  `sims_franchise_kingdom_quests`, `sims_franchise_survival_crafting`,
  `sims_franchise_hobbies_enthusiasm`, `sims_franchise_fame_reputation`,
  `sims_franchise_calendar_holidays`, `sims_franchise_rentals_landlord`,
  `sims_franchise_spellcasting`, `sims_franchise_farming_homestead`,
  `sims_franchise_afterlife_endings`, `sims_franchise_nobility_dynasty`
- P3: `sims_franchise_eco_community`, `sims_franchise_clubs_groups`,
  `sims_franchise_mystery_stories`, `sims_franchise_getaways`

**Worlds (14):**
- P1: `sims_franchise_world_future_city`
- P2: `sims_franchise_world_adventure_ruins`,
  `sims_franchise_world_island_living`, `sims_franchise_world_alpine_snow`,
  `sims_franchise_world_university_town`,
  `sims_franchise_world_medieval_kingdom`,
  `sims_franchise_world_castaway_isle`,
  `sims_franchise_world_festival_city`, `sims_franchise_world_farm_valley`,
  `sims_franchise_world_royal_shores`
- P3: `sims_franchise_world_magic_enclave`,
  `sims_franchise_world_harbor_craft`, `sims_franchise_world_mystery_desert`,
  `sims_franchise_world_getaway_coast`

## 4.2 Already have — surveyed, confirmed, NOT duplicated

Needs panel (`sims_needs_panel`), traits incl. player-made traits
(`sims_traits_system`), command center (`sims_command_center`), story
progression (`sims_story_progression`), occult life states + genetics
(`sims_occult_genetics`), relationships & family (`sims_relationship_family`),
careers & playable school (`sims_careers_school`), emotions & memory
(`sims_emotions_memory`), life-path aspirations
(`sims_life_path_aspirations`), world controls (`sims_world_controls`),
banking (`sims_banking_economy`), lot rules (`sims_lot_rules`), health
(`sims_health_system`), build tools (`sims_build_tools`), businesses
(`own_and_run_businesses`), property (`buyable_property`), the full weather
and disaster stack (PR #35), rebirth with memory (`rebirth_memory`), life
paths (`life_paths`), animal taming/hunting (PR #32 keys), and the whole
Sims 4 CC design layer (PR #34: skin, hair, sliders, clothing eras,
furniture, architecture, accessories, eyes, makeup, poses, pet content,
shared blueprints).

## 4.3 Deliberately not registered

- **MySims essences** — too thin; its heart already lives in hobbies,
  furniture and friend activities (§1.7).
- **The Sims Online as an online game** — barred by the single-player rule;
  its offline heart is already covered (§1.8).
- **Batuu** — Star Wars IP; excluded outright.
- **Influence points (Sims 2 University) and Opportunities (Sims 3)** —
  folded into fame/reputation and the event/profession systems rather than
  standing alone.
- **SimCity systems** — city-management simulation does not translate to a
  life sim; Armyverse's city layer is its districts, events and weather,
  already registered.

## 4.4 Suggested build order (for the roadmap, when Solo says go)

1. **Inner life first:** wants & fears + generations/aging — they make every
   other system mean something.
2. **Work you play:** active professions, anchored by the working hospital.
3. **Time pays off:** descendants & legacy + the future city — the mirror of
   rebirth-with-memory.
4. **Worlds in waves:** university town and festival city (they deepen the
   home world), then island, alpine, farm valley and adventure ruins, then
   the era pair (Valderia, Tres Coronas), then the P3 worlds.
5. **Texture systems as capacity allows:** Create-a-Style, calendar &
   holidays, rentals, farming, spellcasting, afterlife endings, nobility.

*End of survey. Companion documents: `docs/SIMS-SYSTEMS-SURVEY.md` (Sims 4
CC/mod types), `docs/SIMS-SYSTEMS-ROADMAP.md`, `docs/WORLD-WEATHER.md`,
`docs/features-config.json`.*

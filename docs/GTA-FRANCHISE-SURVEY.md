# GTA Franchise Survey — Systems & Abilities — Armyverse: No Limits Design Plan

**Status: official design plan for Armyverse: No Limits (Godot, single-player).**
This document extends `docs/FEATURES-BY-GAME.md` — Solo's first GTA wave,
which already registered the headline systems of GTA 1–6 and GTA Online as
the first ~50 keys of `docs/features-config.json` — to a **full systems and
character-abilities pass over the whole GTA series**: GTA 1, GTA 2, GTA III,
Vice City, San Andreas, Liberty City Stories, Vice City Stories, Advance,
GTA IV and its two episodes (The Lost and Damned, The Ballad of Gay Tony),
Chinatown Wars, GTA V, GTA Online, and GTA VI (post-launch sources).

The earlier style survey (`~/workspace/gta6-style-survey/SURVEY.md`) covered
art direction and level design and is **not** redone here. This pass is only
about **gameplay systems and what characters can DO**.

Every genuinely new system found here is registered in
`docs/features-config.json` as a `gta_*` key (planned, with a priority and
cross-links). Anything Armyverse already has is flagged **ALREADY HAVE** and
is *not* re-registered.

## Solo's NO-DLC rule (applies to everything in this document)

**Armyverse has NO DLC.** Nothing in this survey is an add-on, an expansion,
or a pack for Armyverse. Every system below — no matter which GTA game or
GTA episode the *idea* came from — is registered as **core base-game
content**: real things you can actually do inside the one game. Rockstar
sold some of these ideas as episodes and online updates over 25+ years;
Armyverse builds them in from the start, as one game.

## The single-player rule (Solo, standing)

**SINGLE-PLAYER ONLY — no multiplayer, no server, no online requirement.**
GTA Online is a multiplayer live service, so its material is handled in one
of two ways, stated per item in Part 3: **adapted** — rebuilt as an offline
single-player system run by NPC crews, NPC customers and NPC rivals — or
**skipped**, where the idea only exists because other human players do
(shared lobbies, PvP modes, player-versus-player griefing economies,
real-money purchases). Nothing adapted keeps an online requirement.

## The mature-games rule (Solo, 2026-12-25: "even the adult ones")

The GTA series is adult-rated, and this survey covers the adult games'
systems the same way it covers everything else: **at the systems level**.
Drug economies, gambling, dating, strip clubs and the street sex economy
are real GTA systems with real gameplay loops, so they are surveyed and —
where they are genuine gaps — registered like any other system, in neutral
systems language and with non-explicit, fade-to-black Armyverse designs.
No explicit content is designed or described.

## Scope and licensing

Ideas and system designs only. No GTA assets, meshes, textures, music,
character names, city names, maps, dialogue, code, or text were copied or
reproduced. Every Armyverse version below is an original implementation in
Armyverse's own world (San Aurelio and its eras and worlds), with its own
names — the Ferreira twins' story, the Hoodrat chapters, the Bear Den —
never Rockstar's characters or places.

**Counts:** features-config went **136 → 155** in this pass: **19 new
keys**, all `gta_*`, all status `planned`.

---

# PART 1 — The games, system by system

## 1.1 GTA 1 (1997) — score is the game

**Signature systems.** Three cities in chapters; every action (jobs, thefts,
takedowns, stunts) feeds a **score with a rising multiplier**, and hitting
the city's score target opens the next chapter. Payphone jobs, respray
garages, and the first wanted stars with escalating police.

**Armyverse mapping.** The score + multiplier loop is the design spine
itself — **ALREADY HAVE** (`score_combo`, `payphone_pager`,
`respray_garages`, designSpine coreLoop). Chapter-style score targets map
onto era/region progression in the travel system — **ALREADY HAVE**
(`state_map`, `intercity_travel`). Nothing new registered; GTA 1's real
legacy in Armyverse is the loop everything else hangs off.

## 1.2 GTA 2 (1999) — respect is a triangle

**Signature systems.** Each district holds **three gangs locked in a respect
triangle**: working for one gang (or hitting its rival) raises its respect
and lowers the rival's; respect gates job tiers by phone colour (green →
yellow → red) and decides whether a gang shoots you on sight in its turf.
Escalating wanted "heads" capped per district — SWAT, then federal agents,
then the army with tanks. Kill frenzies, 50 tokens per district, and the
**Wang Cars** bonus: find eight hidden sports cars, earn bonus vehicles.

**Armyverse mapping.** The respect triangle is **ALREADY HAVE**
(`respect_meters` — per-faction meters where work for one cools the rival;
the phone-colour job tiers ride on `payphone_pager`). Frenzies and tokens
are **ALREADY HAVE** (`bear_frenzies`, `hidden_packages`). The escalating
wanted ladder — district-capped heat rising to a military response — had no
dedicated key of its own and is registered new as part of
**`gta_wanted_heat_system`** (§2). Wang Cars folds into
**`gta_import_export_lists`** (§2) as the showroom-set variant of the
delivery-list loop.

## 1.3 GTA III (2001) — the 3D template

**Signature systems.** The first 3D open city: wanted stars with roadblocks,
**import/export garages** (deliver wanted cars from a list for cash, plus an
emergency-vehicle crane), a car **crusher** that pays for wrecks, rampages,
hidden packages, stunt jumps, and the vehicle side careers — Vigilante,
Paramedic, Firefighter, Taxi — started by simply getting in the vehicle.

**Armyverse mapping.** Open city, jumps, packages and the side careers are
**ALREADY HAVE** (`open_city_3d`, `stunt_jumps`, `hidden_packages`,
`side_careers` — whose permanent-upgrade career ladders are exactly the
III/VC design). The import/export list loop and the crusher were only
mentioned inside other systems, so the list-delivery loop is registered new
as **`gta_import_export_lists`** (§2). Roadblocks and the full wanted model
land in **`gta_wanted_heat_system`**.

## 1.4 Vice City (2002) — assets that pay you

**Signature systems.** Buyable **assets** (taxi firm, print works, ice-cream
company, boatyard…) each with its own **mission chain** that, once finished,
makes the asset print daily income; store robberies by aiming at the clerk;
rampages; a working criminal economy of property first, empire later.

**Armyverse mapping.** Assets and their chains are **ALREADY HAVE**
(`buyable_property`, `asset_missions`, `own_and_run_businesses`); store
robbery is **ALREADY HAVE** (`rob_businesses` — registers, safes and stock
with wanted heat). Vice City's contribution to this pass is confirmation,
not new keys: the asset-chain pattern is the template Armyverse's empire
businesses already follow.

## 1.5 San Andreas (2004) — the life-sim leap

**Signature systems.** The series' deepest character sheet: **stats that
live** (fat, muscle, stamina, lung capacity, respect, sex appeal, gambling,
luck), **per-weapon skills** climbing Poor → Gangster → **Hitman**, where
mastery unlocks dual-wielding and moving while aiming; **vehicle skills**
plus formal **schools** (driving, bike, boat, pilot) with medals, and a
pilot's licence gating aircraft. **Gang turf warfare** with territory that
must be taken and defended, and respect deciding how many members you can
**recruit** to follow you. **Girlfriends**: six datable partners, each with
tastes, date types and a real gameplay perk (keeping your weapons after
being wasted or busted; a keycard for the casino heist). **Burglary**:
night-only stealth home invasions with a noise meter, carrying loot out to
the van. **Gambling**: full casinos (blackjack, roulette, slots, video
poker), off-track horse betting, a gambling skill that raises table limits.
Pool, basketball, dancing and arcade minigames; import/export ship lists;
oysters/horseshoes/tags as regional collectible families; the pimping side
job and the street prostitution economy; a casino heist as the story's
payday.

**Armyverse mapping.** The living body and its training are **ALREADY
HAVE** (`body_progression`, plus the Sims-side needs and traits); turf and
recruitment are **ALREADY HAVE** (`turf_wars`, `respect_meters`, and Solo's
criminal-mastermind crew design); dating depth is **ALREADY HAVE** on the
Sims side (`sims_relationship_family`, `friend_activities`) — but four San
Andreas systems were only ever implied, never registered, and are new keys
in this pass: **`gta_skill_mastery`** (weapon/vehicle mastery tiers,
schools and licences), **`gta_burglary_night_runs`** (night burglary),
**`gta_casino_gambling`** (casinos and betting), and the mature-systems key
**`gta_adult_systems`** (dating perks, the street economy and the pimping
job at systems level). The import/export ship lists join
**`gta_import_export_lists`**.

## 1.6 Liberty City Stories (2005) — the hero patrol

**Signature systems.** The III formula on handheld, plus **Avenging
Angels**: put on the fatigues, recruit fellow Angels on the street, and run
timed vigilante patrols island by island for escalating rewards — including
"never lose money when busted". **Slash TV**: a wave-survival arena show.
Food-delivery jobs (noodles, pizza), car/bike **salesman** jobs where you
test-drive customers and close sales, a ferry system, and snow as a story
weather first for the series.

**Armyverse mapping.** The patrol idea is **ALREADY HAVE** in spirit —
Solo's hero/vigilante life path plus `side_careers`' vigilante ladder; the
survey records the Angels' twist (recruitable patrol partners, per-island
reward tracks) as the model for the hero path's street level rather than a
new key. Slash TV's arena-wave shape folds into `bear_frenzies` variants.
Delivery and salesman jobs fold into `side_careers` and
`own_and_run_businesses`. Weather firsts are **ALREADY HAVE**
(`weather_snow_cold`). No new keys — LCS is a refinement source.

## 1.7 Vice City Stories (2006) — empire building, the full loop

**Signature systems.** The most complete crime-economy system in the 3D era:
**30 empire sites** taken by force — destroy the gang vehicle outside, clear
the defenders, trash the business's assets inside — then **choose one of six
business types** (Protection Racket, Loan Shark, Prostitution, Drugs,
Smuggling, Robbery) and **build it in three sizes** (Small-time → Medium
Venture → High-Roller). Each type runs its own job set; finishing a type's
jobs raises its reputation rank and **multiplies its daily income**; rivals
**attack your sites** and damaged sites earn less until repaired. Plus Air
Rescue and Beach Patrol careers, and rampages/balloons as collectibles.

**Armyverse mapping.** This is the direct ancestor of **ALREADY HAVE**
`empire_building` — "take compounds, choose the business, upgrade it, defend
it from NPC crews" is the VCS loop restated, and `asset_missions` carries
its per-type job chains. This pass registers nothing new for VCS itself,
but its **Drugs and Smuggling job types** feed the new
**`gta_contraband_market`**, and its site-defense waves feed
**`gta_war_campaigns`**.

## 1.8 GTA Advance (2004) — the template, pocket-sized

**Signature systems.** A top-down return carrying the III feature set
(vigilante/taxi/paramedic/firefighter, rampages, packages, races) onto the
Game Boy Advance, with demolition events.

**Armyverse mapping.** Everything Advance has, Armyverse has —
**ALREADY HAVE** (`side_careers`, `bear_frenzies`, `hidden_packages`,
`topdown_mode` is literally its camera). Recorded for completeness; no new
keys.

## 1.9 GTA IV (2008) — grounded combat, social city

**Signature systems.** A rebuilt combat model: **snap-to-cover** with blind
fire, free aim vs lock-on tiers, body-part targeting, and melee with
**blocks, counters and disarms**, over Euphoria procedural physics. A
**search-based wanted system**: police hunt your **last known position**,
vision cones on the radar, and you escape by leaving the search circle
unseen. A social city: **friends and girlfriends** with like/respect meters,
activities (bowling, darts, pool, shows, drinking — with a full drunk
state), and **favours** unlocked at high standing (free taxis, backup, gun
delivery). The **phone as hub** and a fake **internet** with 100+ sites,
email and online dating; watchable **in-game TV** and comedy/cabaret clubs;
a **police computer** in any cop car running Most Wanted and vigilante
lookups; morality choices that fork missions; taxis and a subway as real
transport.

**Armyverse mapping.** Physics and melee are **ALREADY HAVE**
(`physics_ragdoll`, `melee_brawling`); phone/internet, friends and favours
are **ALREADY HAVE** (`phone_internet`, `friend_activities`); transit is
**ALREADY HAVE** (`rideable_el_train`, `subway_line_a`). New in this pass:
**`gta_cover_combat`** (the cover/aim model itself was never a key),
**`gta_ingame_media`** (watchable TV, cinemas and clubs as places), the
search-circle wanted model inside **`gta_wanted_heat_system`**, and the
police-computer angle inside **`gta_bounty_bail_office`**.

## 1.10 The Lost and Damned (2009) — the gang as a crew

**Signature systems.** A biker club as a living crew: brothers **ride in
formation** with you (formation riding restores health/armour), club
members who ride along **gain experience and level up** if they survive,
and backup you can phone in. **Gang Wars**: repeatable territory battles in
three shapes — static hangout assaults, cruising convoys, and vehicle
interceptions — with enemy reinforcements. Bike races with melee knock-offs,
clubhouse life (arm wrestling, air hockey, card games), and the episode
that brought **mid-mission checkpoints** to the series.

**Armyverse mapping.** Checkpoints and replay scoring are **ALREADY HAVE**
(`mission_replay`); clubhouse games fold into **`gta_sports_minigames`**.
The escalating, repeatable **war campaign** — distinct from owning turf —
is new as **`gta_war_campaigns`**, and its crew-that-levels idea deepens
Solo's mastermind crews and `heist_planning`'s NPC crew (survey note, no
separate key).

## 1.11 The Ballad of Gay Tony (2009) — nightlife and air

**Signature systems.** **Club Management**: work the door and the floor of
nightclubs — bounce troublemakers, chauffeur VIPs, keep popularity up —
plus dancing and drinking minigames inside them. **Drug Wars**: an
escalating chain of stash-stealing and stash-defending jobs. The
**parachute** returns with **BASE jumping**: marked jump points, target
landings, an altimeter. An underground **cage-fight tournament** with
betting. **Mission scoring** with replay (borrowed from Chinatown Wars).
Triathlons mixing swimming, cycling and driving; golf driving range.

**Armyverse mapping.** Mission scoring is **ALREADY HAVE**
(`mission_replay`); cage fighting deepens `melee_brawling` (survey note).
New keys: **`gta_nightlife_club_management`** (club work as a playable
job), **`gta_parachute_basejump`** (parachutes and BASE challenges), the
Drug Wars chain inside **`gta_war_campaigns`**, and the leisure set inside
**`gta_sports_minigames`**.

## 1.12 Chinatown Wars (2009) — the dealer's economy

**Signature systems.** The series' boldest economy: a full **drug-trading
market** — six product tiers bought low and sold high across ~80 dealers,
prices set by **gang territory**, tip-off messages pointing at hot deals,
a **stash box** at every safehouse (unlimited, safe) versus a **holdall**
you carry (capped; everything in it is **confiscated if you're busted**),
and **security cameras** whose destruction lowers the risk of being caught
dealing. A wanted system you fight actively: **wrecking enough pursuing
police cars drops your stars**. Hands-on vehicle theft: **hotwiring
minigames** scaled by car tier (screwdriver, wires, or bypassing an
immobiliser). A PDA hub (GPS, email, dealer tips, mail-order weapons
delivered to your safehouse), scratch cards, and mission scoring.

**Armyverse mapping.** The PDA is **ALREADY HAVE** (`phone_internet`); the
active-escape wanted trick joins **`gta_wanted_heat_system`**. The trading
economy itself is the single biggest unregistered GTA system and becomes
**`gta_contraband_market`**, and the tiered theft minigames become
**`gta_carjacking_tiers`**.

## 1.13 GTA V (2013) — three lives, planned crime

**Signature systems.** **Three switchable leads**, swappable mid-mission,
each with a **signature special ability** on its own meter (slow-motion
shooting, slow-motion driving, a rage that boosts damage dealt and cuts
damage taken) and per-character skills. **Heists as a campaign system**:
choose the approach (loud/smart/subtle), run setup missions, hire a crew
whose **skill trades against their cut**, and watch cheap crew members fail
you. A **weapon wheel** and cover-based shooting. **Random events** in free
roam — armoured vans, muggings, hitchhikers who tip stocks, deals gone
wrong — small encounters with delayed consequences. **Bail-bond bounty
hunting** (alive pays full). A **stock market moved by assassination
missions**. Properties with weekly income and their own jobs; hunting with
photo scoring; a submarine and scuba for underwater salvage (nuclear waste,
wreck briefcases); peyote that lets you play as an animal; golf, tennis,
yoga, triathlons; strip clubs and store hold-ups as everyday crime.

**Armyverse mapping.** Switching, abilities, heists, stocks, hold-ups,
hunting and diving are **ALREADY HAVE** (`lead_switching` — "own home,
account, special ability" — `heist_planning`, `planned_heists`,
`stock_market`, `rob_businesses`, `wildlife_hunting`, `swim_dive`); playing
as an animal is noted as a flavour idea under the puffle/pet design, not a
key. New keys from V: **`gta_random_encounters`** (the ambient event layer
is *not* Solo's disaster `world_events_system` — different system),
**`gta_bounty_bail_office`** (bail bonds). The **weapon wheel** is
registered inside **`gta_cover_combat`**: in V the wheel is combat flow,
not inventory — time dilates while it is open and it is how you swap under
fire — while what you may *carry* into it stays governed by
`weapon_limits_trunk`.

## 1.14 GTA Online (2013– ) — adapted or skipped, never copied online

**Signature systems.** A live-service crime career: **CEO/VIP work**
(special-cargo warehouses, vehicle import/export), **MC businesses**
(clubhouse + production businesses with supply/produce/sell loops), the
**Bunker** (weapons production + research unlocks), **Hangar** air freight,
the **Nightclub** (popularity safe + technicians who gather goods from your
*other* businesses into one warehouse), the **Arcade** and **Facility** and
**Kosatka submarine** as **heist headquarters properties** — buy the base,
unlock the heist — the **Agency** (security contracts, payphone hits), the
**Auto Shop** (client mods + robbery contracts), the **Salvage Yard**
(robbery planning + tow work), the **Bail Office** (bounty agents earning
passively), **Money Fronts** (legit businesses that launder), and the
personal-vehicle layer: **insured vehicles, mechanic delivery, impound**.

**Armyverse mapping.** The umbrella is **ALREADY HAVE** (`online_adapted`:
"persistent crew/business progression as single-player systems run by NPC
crews"). This pass registers the three Online structures that change how
the single-player game is organised and were not yet keys:
**`gta_contract_headquarters`** (the buy-the-base-unlock-the-job property
pattern), **`gta_loot_fencing`** (Money Fronts laundering grows into the
full loot-to-cash pipeline) and **`gta_personal_vehicle_system`** (insured
personal vehicles, delivery, impound). The Nightclub hub folds into
**`gta_nightlife_club_management`**, the Bail Office into
**`gta_bounty_bail_office`**, vehicle import/export into
**`gta_import_export_lists`**. Everything player-versus-player is skipped
(Part 3).

## 1.15 GTA VI (2026) — the police remember you

**Signature systems (post-launch sources).** **Two leads, a couple**, with a
**relationship bond** that rises with time together and teamwork and slips
with neglect. A rebuilt **wanted system**: crimes need a **witness, a
camera or an alarm** to be reported at all; police then build a
**description** — face, clothes, vehicle, weapon, whether you're a pair —
shown as icons of what they know; **hollow stars** (reported, no
description) versus **solid stars** (eyes on you); and a standing **Criminal
Profile** per lead that rates *how* you commit crimes and shapes the
response. You shake them by changing the description: outfit, haircut, car,
ditching the weapon, splitting up. **Robberies as a full activity ladder** —
stores, diners, pawn and liquor shops up to jewellery, armoured trucks and
bank vaults — with scouting, masks, camera-wiping, alarm work and safe
choices; **loot is not money**: it must be **fenced**, carried cash is
capped and **lost if you're killed or arrested**, so you bank at ATMs.
**Tiered car theft** (break-in, slim jim, key cloner). **Limited carry**
with long guns visible and the rest in the trunk. A **Focus** slow-motion
ability. Needs in the background — eat, work out, sleep — and money gating
the story itself: some chapters won't start until you can pay for them.

**Armyverse mapping.** The duo, trust, carry limits, trunk storage, NPC
reactions and the social layer are **ALREADY HAVE** (`duo_trust`,
`weapon_limits_trunk`, `npc_context`, `social_layer`, `stealth`); Focus is
the VI form of the signature-ability line in `lead_switching`. New keys
from VI: the witness/description/profile wanted model completes
**`gta_wanted_heat_system`**, the robbery-to-cash pipeline becomes
**`gta_loot_fencing`**, and tiered theft completes
**`gta_carjacking_tiers`**. Solo's own smart-car anti-theft design (a stolen
smart car drives the thief to the police — break its windows to escape
clean) is **ALREADY HAVE** as Solo's design and is cited in
`gta_carjacking_tiers` as the top tier fighting back.

---

# PART 2 — The new keys (19, all `gta_*`, all `planned`)

| Key | Priority | From | Armyverse version in one line |
|---|---|---|---|
| `gta_wanted_heat_system` | P1 | GTA 1/2 + III–SA + IV/V + Chinatown Wars + VI | One wanted model: witness/alarm reporting, police description & criminal profile, search & last-known-position, escalating response tiers, active escape, bribes, Busted vs Wasted. |
| `gta_contraband_market` | P2 | Chinatown Wars + VC Stories + TBoGT | A district-priced black-market trading economy: dealer network, tips, stash vs holdall risk, turf prices. |
| `gta_loot_fencing` | P2 | GTA VI + Online (Money Fronts) | Loot is not cash: fence it, launder it through fronts, bank carried cash before you lose it. |
| `gta_cover_combat` | P2 | GTA IV + V + VI | Snap-to-cover, blind fire, aim tiers, body-part targeting, disarms, and the time-dilating weapon wheel. |
| `gta_skill_mastery` | P2 | San Andreas + V | Mastery tiers over the stats: Hitman-grade weapon skills, dual-wield, schools, medals and licences. |
| `gta_burglary_night_runs` | P2 | San Andreas | Night-only stealth home invasion: noise meter, carry the loot, fence the haul. |
| `gta_random_encounters` | P2 | GTA V | Ambient street encounters with choices and delayed payoffs — the everyday layer under the disaster events. |
| `gta_war_campaigns` | P2 | TLaD + TBoGT + VC Stories | Escalating repeatable war chains — hangout, convoy and interception battles, plus site-defense waves. |
| `gta_nightlife_club_management` | P2 | TBoGT + Online | Work and run clubs: door, floor, VIPs, popularity — and a hub that gathers your other businesses' goods. |
| `gta_contract_headquarters` | P2 | GTA Online | Buy the base, unlock the job line: heist HQs, contract offices and yards as properties, NPC-run offline. |
| `gta_bounty_bail_office` | P3 | GTA V + IV + Online | Bail-bond hunting (alive pays more), police-computer Most Wanted, and a bail office whose NPC agents earn. |
| `gta_carjacking_tiers` | P3 | Chinatown Wars + VI (+ Solo) | Theft by tier: break-in, hotwire, slim jim, key cloner — and Solo's smart cars fighting back at the top. |
| `gta_personal_vehicle_system` | P3 | GTA Online | Your cars are yours: registration, insurance & recovery, mechanic delivery, the impound lot. |
| `gta_import_export_lists` | P3 | GTA III + SA + GTA 2 + Online | Wanted-car delivery lists, the dock crane, the crusher, and the showroom set. |
| `gta_parachute_basejump` | P3 | San Andreas + TBoGT + V | Parachutes, marked BASE jumps, target landings, altimeter, sky legs in triathlons. |
| `gta_sports_minigames` | P3 | IV + V + SA + episodes | The playable leisure set: bowling, darts, pool, golf, tennis, yoga, basketball, arm wrestling, air hockey. |
| `gta_casino_gambling` | P3 | San Andreas + V/Online | Casinos and betting as systems: table games, slots, racing bets, a gambling skill that raises limits. |
| `gta_adult_systems` | P3 | SA + IV + VC/V/VI (mature) | The adult systems at systems level: dating perks, the street sex economy, clubs as venues, drinking states — non-explicit by design. |
| `gta_ingame_media` | P3 | GTA IV + V | Watchable in-world media: TV channels, cinemas, comedy and cabaret clubs; the news reacts to your missions. |

Priorities follow the same logic as the Sims pass: the wanted system is P1
because every crime system already registered leans on it and it was the
largest single gap; the economy and combat clusters are P2; flavour,
leisure and mature-systems depth are P3.

---

# PART 3 — GTA Online: adapted vs skipped (the ledger)

**Adapted to single-player (NPC crews, NPC customers, NPC rivals):**

- CEO/VIP cargo & vehicle warehouses → `gta_import_export_lists`,
  `gta_contract_headquarters` (NPC staff run the warehouse floor).
- MC production businesses → business types inside `empire_building` /
  `own_and_run_businesses`, with NPC workers and raid events from rival
  NPC gangs (the raid replaces the rival-player attack).
- Bunker production + research → a business type with a research track
  that unlocks weapon/vehicle upgrades (`vehicle_mods` cross-link).
- Nightclub hub (popularity + technicians) → `gta_nightlife_club_management`.
- Heist HQ properties (Facility, Arcade, Kosatka, Garment Factory,
  Salvage Yard, Auto Shop, Agency) → `gta_contract_headquarters`.
- Bail Office agents → `gta_bounty_bail_office`. Money Fronts laundering →
  `gta_loot_fencing`. Personal vehicles/insurance/impound →
  `gta_personal_vehicle_system`. Casino → `gta_casino_gambling`.
- Online heists themselves (Doomsday, Casino, Cayo Perico and kin) → job
  lines under `heist_planning` / `planned_heists` with NPC crews; the
  island-heist shape is noted as a travel destination idea, not a key.

**Skipped (exist only because of other players or real money):**

- All PvP modes (deathmatches, adversary modes, races against players),
  player bounties on real people, and lobby free-roam chaos — no players,
  no system.
- Crew-vs-crew and organisation-vs-organisation live rivalry — replaced by
  NPC chapters and gangs (the adapted form above).
- Shark Cards and every real-money purchase — Armyverse has no store
  currency and no monetised economy, by Solo's free-game design.
- Time-limited live events and seasonal FOMO rotations — Armyverse's
  calendar is the player's own (`sims_franchise_calendar_holidays`).

---

# PART 4 — Suggested build order (for the roadmap, when Solo says go)

1. **The law first:** `gta_wanted_heat_system` — it is the load-bearing
   wall for robberies, contraband, burglary and war campaigns alike.
2. **Crime pays, properly:** `gta_loot_fencing` + `gta_contraband_market` —
   together they turn every existing robbery and heist key into an economy.
3. **Hands on:** `gta_cover_combat` + `gta_skill_mastery` — how fights feel
   and how mastery grows.
4. **The living street:** `gta_random_encounters` + `gta_war_campaigns` +
   `gta_burglary_night_runs`.
5. **The empire furniture:** `gta_contract_headquarters` +
   `gta_nightlife_club_management` + `gta_bounty_bail_office`.
6. **Flavour and freedom:** vehicles (`gta_carjacking_tiers`,
   `gta_personal_vehicle_system`, `gta_import_export_lists`), air
   (`gta_parachute_basejump`), leisure and mature depth
   (`gta_sports_minigames`, `gta_casino_gambling`, `gta_adult_systems`,
   `gta_ingame_media`).

*End of survey. Companion documents: `docs/FEATURES-BY-GAME.md` (Solo's
first GTA wave), `docs/SIMS-FRANCHISE-SURVEY.md`, `docs/SIMS-SYSTEMS-SURVEY.md`,
`docs/WORLD-WEATHER.md`, `docs/features-config.json`. Art and level-design
lessons from the series live in the separate GTA style survey and are not
repeated here.*

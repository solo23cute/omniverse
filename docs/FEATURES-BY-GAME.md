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
| Ownable businesses | Buy clubs, marinas, stores; they pay daily and unlock jobs. | 🟡 PARTIAL — business counter + shops exist |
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
| Jetpacks, planes, trains, quads | Late-game toys: jetpack (hero path), small planes from Plataforma/airstrips, the Old District freight train you can ride/rob, quads for the flats. | 🆕 NEW — freight yard built; vehicles planned |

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
| Life paths | Hero / criminal empire / vigilante / president / mafia paths that reshape missions and endings, then rebirth and relive. | 🟡 PARTIAL — hero/takeover counters + rebirth vision in roadmap |
| Multi-stage heist planning | Pick **Loud vs Smart**, scout setups, choose NPC crew by skill vs cut %, run setups, split the payout. | 🆕 NEW |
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
| Tropical weather systems | Golden hour collapsing into sunken tropical storms; wet mirror avenues. | ✅ HAVE — atmosphere system in this preview |
| Real-time social media layer | Livestreams, scanner clips and posts react to your chaos in-world. | 🟡 PARTIAL — v1 toast feed in this preview; phone UI next |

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
- [ ] Phone hub UI (contacts, social feed, web)
- [ ] Ragdoll + driving-physics pass; melee block/counter

**P3 — flavor & toys**
- [ ] Duo trust system, trunk storage, stealth skill
- [ ] Stock market, Director/sandbox mode
- [ ] Bikes, quads, jetpack, planes, rideable freight train
- [ ] Friend activities + perks; mission replay scoring

Machine-readable version: `docs/features-config.json`.

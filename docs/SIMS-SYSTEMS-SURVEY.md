# Sims Systems Survey — Armyverse: No Limits Design Plan

**Status: official design plan for Armyverse: No Limits (Godot, single-player).**
This document folds the Sims 4 custom-content (CC) and mod-type survey into
Armyverse's design plan. Every category below is registered in
`docs/features-config.json` (the `sims_*` keys) with a priority and status, and
sequenced in `docs/SIMS-SYSTEMS-ROADMAP.md`.

**What Solo asked for:** research on all the different *types* of custom
content and *types* of mods in The Sims 4, so those design types can be built
into Armyverse — the CC design types as customization content, and the mod
feature types as **built-in game features**. Solo's design rule: Armyverse
carries these feature types in the game itself, through its own command-center
panel — no mod folder needed.

**The panel's name:** Armyverse's command-center panel gets an original
Armyverse name, never a Sims mod name. **PROPOSED: "Bear Den Command"** —
marked as a proposal for Solo to approve or rename (registered in
features-config as `sims_command_center`).

**Scope rule:** This survey covers **categories and design types only**. It is
inspiration research. No CC or mod assets, meshes, textures, code, names, or
creator designs were downloaded, copied, or reproduced. Everything Armyverse
builds from this list will be original work. See the licensing & ToS notes at
the end of this document.

**Standing rules that apply to everything below:** SINGLE-PLAYER ONLY — no
multiplayer, no server, no online requirement (features-config `rule`).
Solo's realism bar: people and Earth animals realistic; puffles and alien
creatures in their own alien style with real detail. Makeup content stays
optional per character (Solo's own no-makeup preference).

---

# PART 1 — Custom Content (CC) Types

## How the Sims scene organizes CC

The scene splits CC along three axes, and every hub (The Sims Resource, CurseForge, Tumblr "Simblr" creators, SimsFinds, Maxis Match CC World) uses some mix of them:

1. **Where it is used** — Create-A-Sim (CAS), Build/Buy, or shared content (lots, rooms, households, Sims).
2. **Art style** — **Maxis Match** (matches the game's own soft, stylized look; smaller files, blends seamlessly) vs **Alpha** (realistic, high-detail textures, individual hair strands, visible skin pores; bigger files, heavier on performance). A middle blend is sometimes called "Maxis Mix." Style is a property of an item, not a category — both styles exist for almost every category.
3. **Default vs non-default** — A **default replacement** (a.k.a. override) swaps out a base-game asset everywhere (one default skin changes *every* character including NPCs; only one can be installed per slot). **Non-default** content adds new options alongside the originals and is by far the more common form.

A fourth practical axis: **recolors/swatches** (new colors/patterns of an existing mesh) vs **new meshes** (original 3D models) vs **sets/collections** (themed bundles released together — a very common release format on The Sims Resource).

---

## 1.1 CAS — Hair

- **What it covers:** Hairstyles for all ages/genders — long, short, updos, braids, textured/coily hair, bangs/fringe add-ons; also **facial hair** (beards, mustaches) and **eyebrows** as their own subcategories. In Maxis Match style hair is smooth "clay" shapes; in Alpha style it is strand-based with shine.
- **Size/popularity:** One of the two biggest CC categories in the entire scene. Hair is usually the first thing players download; major hair creators are celebrities in the community, and hair releases dominate CC blogs and Pinterest boards.
- **Armyverse mapping:** Lives in the **character creator** (and barber/salon visits in-world). Armyverse's bar is realistic people, so the Alpha end of the spectrum is the direction: strand detail, natural shine, many lengths/textures including coily and braided styles. Hair is also a storytelling tool — Ciro's longer hair with blue streaks vs Rio's shorter cut is exactly the kind of distinction hair CC culture is built on.

## 1.2 CAS — Clothing (by slot and outfit category)

- **What it covers:** The game's clothing slots: **tops, bottoms, full-body outfits, shoes** — each further divided by the game's outfit categories: everyday, formal, athletic, sleepwear, party, swimwear, hot weather, cold weather (plus career uniforms). Sub-styles range across streetwear, high fashion, historical/era clothing, workwear, and fandom-inspired (but original) designs.
- **Size/popularity:** The other giant. Clothing is released constantly, often as themed sets; whole creator brands exist just for clothing. Players commonly spend more time dressing characters than playing.
- **Armyverse mapping:** Lives in the **wardrobe** system — closets at home, clothing stores in the world, job uniforms (undertaker, doctor, police, mafia looks). Armyverse's many worlds and eras (retro Old District to futuristic worlds) map perfectly onto clothing's era/style variety: each world/time gets its own original clothing design family. Realistic fabric detail (folds, weight, material shine) fits Solo's realism bar.

## 1.3 CAS — Accessories

- **What it covers:** Jewelry (earrings, necklaces, rings, bracelets), glasses, hats, bags, gloves, socks/stockings, nail polish, piercings — and, in the Sims taxonomy, **tattoos** are filed under accessories/body. Small items that finish a look.
- **Size/popularity:** Large and steady. Accessories are a classic "one more download" category; piercings, nails, and glasses are especially popular.
- **Armyverse mapping:** **Character creator + wardrobe + shops** (jewelry stores, tattoo parlors — tattoo shops fit Armyverse's underworld/undertaker tone well). Glasses are a defining character marker already (Rio wears glasses, Ciro doesn't). Accessories are cheap to produce in volume and high in identity value per item — good early content.

## 1.4 CAS — Makeup and face paint

- **What it covers:** Eyeshadow, eyeliner, blush, lipstick, face paint/costume makeup, face shine/highlight. Organized by cosmetic slot on the face.
- **Size/popularity:** Large, especially on The Sims Resource (makeup is one of its top-level categories). Alpha-style makeup (soft, photoreal) is a signature of the "realistic Sim" look.
- **Armyverse mapping:** **Character creator**, plus in-world salons/beauty shops. Note Solo's own preference: Solo does not wear makeup — this is player-choice content for characters, so it should exist as an option in the creator without being pushed as a default look. Realistic, subtle skin-finish options (shine, blush) matter more for Armyverse's realism bar than heavy glam looks.

## 1.5 CAS — Skin: skintones, skin details, overlays, tattoos

- **What it covers:** Four related sub-types:
  - **Skintones** — the base skin color range itself.
  - **Skin details** — freckles, moles, scars, dimples, vitiligo, stretch marks, body hair, face shine — small texture layers that add individuality.
  - **Skin overlays / skinblends** — full-body texture overlays adding shading, pores, anatomy definition; come in default-replacement and non-default (per-character) forms.
  - **Tattoos** — body art by body region, from single pieces to full sets.
- **Size/popularity:** Skin work is the backbone of the realistic (Alpha) scene — skin overlays and details are considered essential by realism players, and top skin creators are among the most followed. Skin details are also a high-volume category on TSR.
- **Armyverse mapping:** **Character creator**, core layer. This is the single most important CC type for Solo's "realistic humans, not cartoonish" verdict: pores, shading, scars, freckles, and believable skin are what separate a realistic person from a plastic one. Tattoos double as underworld/gang identity markers in-world (gang ink for the Hoodrats factions, Ciro's underworld ties).

## 1.6 CAS — Eyes

- **What it covers:** Eye colors (natural and fantasy), eye shapes via presets, heterochromia options, and **3D eyelashes** — a famous micro-category of their own.
- **Size/popularity:** Medium-sized but evergreen; default eye replacements are one of the most common "first downloads," and 3D lashes are near-universal in the Alpha scene.
- **Armyverse mapping:** **Character creator.** Realistic iris detail and lashes do heavy lifting in close-ups (cutscenes, conversations). Fantasy eye colors belong to the alien/demon side of Armyverse's world — demon characters and alien creatures can carry unnatural eyes while humans stay natural.

## 1.7 CAS — Body & face shaping: sliders, presets, morphs

- **What it covers:** The shaping toolkit rather than surface content:
  - **Sliders** — extra drag-controls beyond the base game's (height, hip width, shoulder breadth, jaw angle, nose bridge, lip fullness, ear shape, and many more; some edit bones directly).
  - **Presets** — one-click saved shapes: face presets (eyes, nose, mouth, jaw, ears), body presets (whole silhouettes), and full character presets. A preset is a starting point refined with sliders.
  - **Morphs/UV-based shaping** — the underlying tech that lets clothing and bodies deform across shapes.
- **Size/popularity:** A specialist but influential category. Slider/preset creators (e.g. the well-known slider packs) are standard installs for serious CAS players; "More Columns in CAS"-style browsing exists because collections grow huge.
- **Armyverse mapping:** **Character creator, foundational.** Armyverse characters grow up (child → adult), change with choices, and include twins who must look identical-but-distinct — all of which demand a strong slider + preset system: face/body presets for quick NPC variety across 49 districts, sliders for heroes, and age-progression morphs. This is infrastructure, not content volume — build the system once, and every character benefits.

## 1.8 Build/Buy — Furniture and objects

- **What it covers:** Buy-mode objects by room/function: sofas, beds, tables, chairs, storage, kitchen and bathroom fixtures, lighting, electronics, appliances — plus **clutter** (small decorative realism items: books, mugs, utensils, toiletries) which is a beloved sub-category of its own. Released singly and as themed room sets.
- **Size/popularity:** Enormous — rivals CAS. Furniture sets are the flagship releases of build-focused creators; clutter is prized specifically because it makes rooms feel *lived in*.
- **Armyverse mapping:** **Home/build decorating** — players furnish homes, apartments, businesses (restaurants, funeral home, shops). Clutter is the realism multiplier Solo keeps asking for in environments: a kitchen with utensils and a hospital with supplies read as real places. Businesses double the value: the same object system dresses player-owned restaurants and stores.

## 1.9 Build — Architecture: walls, floors, roofs, windows, doors, stairs

- **What it covers:** Build-mode structure pieces: **wall coverings** (paint, wallpaper, paneling, murals), **flooring** (wood, tile, stone sets), **roof patterns**, windows, doors (arched doors are a perennial favorite), stairs (including spiral), fences, columns, terrain paints.
- **Size/popularity:** Large; walls/floors are top-level categories on TSR, and floor/wallpaper collections are staple content. Architectural style sets (industrial, Victorian, bohemian, modern) let players build in a coherent era/style.
- **Armyverse mapping:** **Home/build decorating + world dressing.** The same wall/floor/architecture families dress both player homes and the world's districts — and Armyverse's per-world, per-era architecture (each world draws features from real places and times) is exactly "architectural style sets" at world scale. Dry everyday roads vs flood-event water, real train stations, etc., all sit in this family of environmental dressing.

## 1.10 Shared content — Lots, rooms, households, pre-made Sims

- **What it covers:** Whole creations shared as files (Tray files, and the in-game Gallery): complete **lots** (houses, venues), single **rooms**, **households**, and ready-made **Sims**. Builders and storytellers trade them; "sets" culture overlaps here.
- **Size/popularity:** Huge in participation terms — the Gallery is one of the most-used features of the game, and lot/room sharing is how most players get good-looking homes without building.
- **Armyverse mapping:** **Home/build decorating + world dressing.** In a single-player game this becomes: pre-built home templates and furnished room presets the player can drop in, plus developer-made district buildings. A future-facing idea: player-exported house designs saved locally. Fits Armyverse as "blueprint" content rather than an online gallery.

## 1.11 Poses and animation packs (CC-adjacent)

- **What it covers:** Static **pose packs** (solo, group, couple, with-prop poses — used with a Pose Player mod) and **CAS poses** (the idle pose shown in the character creator), plus animation overrides (walk styles, idle animations). Poses are technically delivered as animation clips; the community treats pose packs as content and animation *overhauls* as mods (see Part 2).
- **Size/popularity:** A thriving niche driven by storytellers and screenshot artists; pose creators release packs the way clothing creators release outfits.
- **Armyverse mapping:** **Character creator + photo/story moments.** A pose set in the creator (choose your character's stance/attitude) and photo-mode poses in-world serve Armyverse's story focus — twin confrontations, family photos, funeral-home scenes. Walk styles and idles also feed the "people feel alive" bar. Lower priority than core CAS/build content, but cheap and characterful.

## 1.12 Pets and animal CC

- **What it covers:** Pet clothing, pet accessories, pet beds/furniture, and coat/fur variety for cats and dogs (TSR keeps a top-level Pets category).
- **Size/popularity:** Small-to-medium niche, steady since pets are a beloved life-sim feature.
- **Armyverse mapping:** **Character creator (pet creator) + homes.** Armyverse has an animal-tamer path, a pet system (22 animal species), and wildlife — pet accessories and home pet objects fit naturally. Per Solo's creature rule, Earth animals follow the realistic bar; puffles and alien creatures keep their own alien style with real detail — the same split the Sims scene makes between realistic and fantasy pet content.

## 1.13 Style and delivery patterns (cross-cutting)

- **Alpha vs Maxis Match:** Armyverse's stated bar — realistic people and environments — is the **Alpha philosophy** applied as the house style: detailed textures, believable materials, strand-level hair. The lesson from the Sims scene is *consistency*: mixing a realistic face with flat cartoon clothing looks wrong, which matches Solo's verdicts on the early Armyverse screenshots. One coherent realistic style across people, clothes, and environments.
- **Performance lesson:** Alpha-style content is heavier (bigger textures, more polygons). The Sims scene manages this with LODs (reduced-detail versions at distance). Armyverse already has quality modes in the Godot port — CC-type content should be built with LOD budgets from the start, especially for phone.
- **Defaults vs options:** The Sims lesson is that players want *choices layered on a good default*, not replacements forced on everyone. Armyverse should ship one strong realistic default look and layer optional details (scars, tattoos, fantasy eyes) per character.
- **Sets culture:** Sims players think in themed sets (a room set, an outfit set, an era set). Armyverse content drops — per world, per era, per district — should be designed as coherent sets, not one-off items.

---

## Part 1 — Priority shortlist: CC design types for Armyverse

Ranked by customization value to Armyverse players, weighted by Solo's realism bar:

1. **Skin system (skintones + skin details + overlays)** — the realism foundation. Without believable skin, no character reads as a real person; this is the direct answer to the "cartoonish humans" verdict. (§1.5)
2. **Hair (realistic, wide texture/length range) + facial hair** — the highest-visibility identity content; defines Ciro vs Rio and every NPC silhouette. (§1.1)
3. **Body/face sliders + presets** — the creator infrastructure: aging (young → adult), twins, and fast believable NPC variety across all districts and worlds. (§1.7)
4. **Clothing by slot and occasion, organized per world/era** — wardrobe depth for jobs, factions, eras, and futures; clothing stores become real gameplay. (§1.2)
5. **Furniture + clutter sets for homes and businesses** — makes enterable buildings feel real; serves homes, restaurants, the funeral home, hospitals. (§1.8)
6. **Architecture families (walls, floors, doors, windows) per world/era** — the world-dressing backbone that makes each district and world visually distinct. (§1.9)
7. **Accessories + tattoos** — small items, huge identity payoff: glasses, jewelry, gang/faction ink, underworld markers. (§1.3)
8. **Eyes (natural + fantasy split)** — close-up realism for humans; unnatural eyes reserved for demons/aliens. (§1.6)
9. **Makeup/skin-finish options** — optional per-character layer (kept optional, per Solo's own no-makeup preference). (§1.4)
10. **Poses (creator stances + photo mode) and pet accessories** — characterful extras once the core creator and build systems stand. (§1.11, §1.12)

---

# PART 2 — Mod Types (gameplay features, not content)

## How the Sims scene organizes mods

Where CC adds *things*, **mods change how the game behaves**. EA's own definitions split player-made content into CC (items) and **game mods** (features/functionality — a new trait, new cheats, new UI, objects with new functions). Technically, mods come in two forms:

- **Tuning mods** (`.package` only) — change the game's built-in numbers and rules: need decay rates, career pay, which interactions appear. Simple, stable, rarely break.
- **Script mods** (`.ts4script` + usually a `.package`) — run actual code (Python) inside the game: new menus, new systems, story progression, apps, cheat panels. The most powerful mods are script mods — and the most fragile, breaking after game patches until creators update them.

Hubs sort mods by function. CurseForge's Sims 4 mod categories/tags include: **Gameplay, Traits, Careers, Aspirations, Lot Traits, Overrides, Utilities, Bug Fixes, Miscellaneous** — a useful skeleton, filled out below with the categories the community actually talks about. (Adult/18+ mod categories exist in the scene; they are out of scope for Armyverse and are not covered.)

**The Armyverse inversion:** in The Sims 4 these are downloads a player hunts down, installs, and re-fixes after every patch. Solo's design puts the *feature types* **inside Armyverse itself**, organized through the game's own **command-center panel** — the player gets the whole mod scene's breadth with nothing to install and nothing to break.

---

## 2.1 Command center & story progression (MC Command Center type)

- **What it does:** The flagship mod type of the entire scene. MC Command Center (MCCC, by Deaderpool) is a modular in-game control panel: **story progression** for unplayed households (NPCs age, date, marry, have babies, move house, change jobs on their own), plus control over population, pregnancy, aging rates, relationship decay, careers, money, NPC outfits, and save cleanup — all from menus on a computer or character.
- **Centrality:** Universally described as *the* essential Sims 4 mod — "a second game engine sitting on top of the one EA shipped." It anchors nearly every "must-have mods" list and starter stack.
- **Armyverse mapping (built-in):** This *is* Solo's command-center design, and Armyverse's world is built for it: NPC households across 49 districts living their own lives (dating, marrying, having kids, moving, dying) is what makes a "whole world simulation" feel alive between the player's actions. The panel also hosts Solo's specified controls — traits, needs, character and story control — in one place. Story progression is the engine under Rio's world: people who know Rio is up to no good, families growing, and plot twists landing in worlds the player isn't watching.

## 2.2 Needs & cheat panels (UI Cheats type)

- **What it does:** UI Cheats Extension (weerbesu) turns the game's own interface into a control panel: click a need bar to refill it, click money to change it, click to edit skills, careers, relationships, aspirations — no console commands.
- **Centrality:** Top-three in almost every starter stack ("instant quality-of-life upgrade"); one of the most-downloaded mods in the game's history.
- **Armyverse mapping (built-in):** This is *literally* the interaction Solo described: tap a need (double-tap on mobile, click on PC) to refuel it, and adjust the character from a changeable menu. In Armyverse it belongs in the command-center panel as the "direct control" tab — needs, money, skills, relationships — with the design question being where the line sits between simulation and sandbox control (Solo's framing suggests generous player control).

## 2.3 Custom traits & personality systems

- **What it does:** New character traits beyond the game's set — from single-trait downloads to packs of 100+ traits (100 Base Game Traits; Complete Traits Pack with 115 traits across all life stages), trait pickers that apply traits in live mode, and full **personality systems**: Myers-Briggs-style 16-type personalities (Slice of Life's My Personality; Mega 16 Personality Traits), traits that steer autonomy, moodlets, careers, and social choices (Have Some Personality Please! makes interactions follow traits/moods/relationships).
- **Centrality:** One of the biggest mod categories on CurseForge (Traits is a headline category) and a permanent fixture of best-mods lists. Players consistently say the base game's three-trait limit is its biggest personality gap.
- **Armyverse mapping (built-in):** Direct hit on Solo's design: characters start with Sims-style **characteristics that help in-game**, and players can **add their own traits** once in-depth, to boost what they need. Built in, Armyverse traits can be deeper than Sims mods dare: traits tied to bloodline (demon/angel/alien/hybrid), to school path (good school vs criminal school), and to life paths (mastermind brains, animal tamer) — and custom player-made traits created in the command center, not a downloads folder.

## 2.4 Story, relationship & family depth mods

- **What it does:** A family of mods deepening social simulation: **relationship & pregnancy overhauls** (Lumpinou's RPO: dating, cheating, custody, adoption, surrogacy modules), **attraction systems** (WonderfulWhims: preferences and attractiveness from traits/looks), **social activity planners** (LittleMsSam's Social Activities, Foster Family, SimDa dating app), autonomous proposals, roommate stories, expanded storytelling relationship bits, and neighborhood-story viewers.
- **Centrality:** Relationships/family is one of the core gameplay-mod groupings in every serious roundup; Lumpinou, LittleMsSam, and TURBODRIVER are headline creators.
- **Armyverse mapping (built-in):** Armyverse's story *is* relationships: twins who must not abandon each other, Rio's fork (choose family → wife, kids, a good life; refuse → alone forever), random parents including orphan and aunt/uncle starts, foster/adoption possibilities, and kids who inherit (or don't inherit) the demon side. Attraction, dating, marriage, custody, and family-story systems built in give those beats mechanics instead of just cutscenes.

## 2.5 Emotions, memory & "slice of life" realism systems

- **What it does:** **Meaningful Stories** (roBurky) rebuilds emotions so mood comes from many small feelings instead of one overriding moodlet, with inertia and meaningful mood swings. **Slice of Life** (KawaiiStacie) is a modular realism suite: sicknesses with symptoms and cures, appearance changes (blushing, tears, injuries), memories Sims talk about, personality types, skincare/beauty routines. Nearby: health-system mods (Private Practice: clinics, blood pressure, cholesterol, mental-health checks) and neurodiversity/mental-health mods (Divergent Sims).
- **Centrality:** Slice of Life and Meaningful Stories are perennial top-5 "essential" picks; together they define the "realism mod" stack players build.
- **Armyverse mapping (built-in):** Armyverse already promises enterable hospitals where you can visit patients or *be* the doctor — a built-in health system (illness, injury, check-ups) gives that building gameplay. Emotions with memory matter even more in Armyverse than in The Sims: rebirth *with memory* is a core Solo design, and Ciro/Rio's story runs on guilt, healing, and choices that stick. A memory system ("he remembers what he did last life") is a headline Armyverse feature wearing a Sims-mod type's clothes.

## 2.6 Careers, school & education mods

- **What it does:** **Custom careers** (single careers to 50-career packs with interviews and salary negotiation; active/work-from-home conversions of existing careers; freelance gig careers), **career overhauls** (job boards, résumés, rejection), and **education mods**: Education Overhaul (grade tracking, extra credit, school tied to future careers), Go to School (follow your character to school, subjects, activity goals), online degrees, and occult-flavored schools (Magic School, University of Magic).
- **Centrality:** Careers is a headline CurseForge category; education mods are beloved because the base game treats school as a rabbit hole — exactly the gap players mod away.
- **Armyverse mapping (built-in):** Solo already out-designed the base game here: school you **travel to with your character** and actually attend, where you can learn coding *or* criminal skills, with the school type decided by your parents (good school vs criminal school). Built-in career breadth (every real job, plus president, mafia, doctor, undertaker…) is Armyverse's founding promise — the Sims career-mod scene is proof players hunger for exactly this, including active/work-from-home style play instead of disappearing to a rabbit hole.

## 2.7 Money, banking & economy mods

- **What it does:** SNBank/SNB Financial Center (SimRealist): bank accounts, debit/credit cards, loans, interest, bills realism; broader economy suites (Banshe's SimLife: household contracts, dynamic neighborhood economy); job-market realism.
- **Centrality:** SNBank is a fixture of realism stacks; money mods are a steady mid-size category.
- **Armyverse mapping (built-in):** Armyverse has businesses to own and run (restaurants, shops), heists to plan, and a mastermind path that runs on money moved by other people. Built-in banking — accounts, loans for buying a business, debts that create story pressure — turns those from menus into systems. Fits the command center's world-controls tab.

## 2.8 Occult & life-state mods

- **What it does:** Deepens or adds supernatural life states: **occult overhauls** (Expanded Realm of Magic — spellcaster careers, new spells; Expanded Mermaids — sea-witch/kelpie variants; vampire power expansions), **brand-new life states** (angels & demons, fairies before EA added them, zombies, ogres), **hybrid mods** (multiple occult states on one character, with genetics that pass occult traits to children), and **population controls** (which occults may appear in your world at all).
- **Centrality:** A major, passionate category — occult expansion packs are among the game's best-loved, and their mod overhauls rank with the most-downloaded gameplay mods on CurseForge (hundreds of thousands of downloads).
- **Armyverse mapping (built-in):** This is home turf. Armyverse's world *runs* on life states: demons are known and unafraid-of, Ciro is half-demon with a sealed sword, Rio's ice is sealed even from himself, parents can be demon, angel, alien, or hybrid, and bloodline is rolled at birth. The Sims mod scene validates the exact mechanics Solo wants: occult depth per type (fire/ice powers with rules — blue flame can't be broken), **hybrids as a first-class system**, occult genetics for children, and player control over how much of the supernatural shows up in each world.

## 2.9 Build & live-mode tool overhauls (Better BuildBuy / T.O.O.L. type)

- **What it does:** **Better BuildBuy** (TwistedMexi, ~2M downloads) reorganizes the build catalog: hidden debug/world objects sorted and searchable, favorites, expandable catalog, light editor, free build camera. **T.O.O.L.** (~1.5M downloads) gives precise object control — move, elevate, rotate/tilt, scale by exact numbers, place objects *off the lot* into the world, in build *and* live mode. Plus smaller tools: wall-object visibility, functional stairs/elevators, buyable venues.
- **Centrality:** The two are *the* essential builder mods; "BBB + TOOL" is a standard pairing recommended to every builder.
- **Armyverse mapping (built-in):** Armyverse players will furnish homes and dress businesses; a built-in precision-placement mode (nudge/rotate/scale freely, place beyond the front door into the yard/street) is the difference between a decorating toy and a real tool. Catalog organization matters at Armyverse's scale too: organized, searchable, favoritable object catalogs per world/era. In live mode, the same tooling lets players rearrange their restaurant or funeral home between customers.

## 2.10 Lot traits, lot challenges & venue mods

- **What it does:** **Lot traits/challenges** change how a place behaves (dress-code lots, salon/spa lot traits, medieval-harbor lots where visitors talk like pirates); **venue mods** add lot types and staffing (ownable nightclubs, auto-employees for bars/cafés, more buyable venues).
- **Centrality:** Lot Traits is a headline CurseForge category; small files, big storytelling leverage — a quiet but constant category.
- **Armyverse mapping (built-in):** Armyverse is full of *places with rules*: schools that teach crime, hospitals, gang territories, the funeral home, player businesses. Lot-trait-style place rules — this district's bar attracts underworld types; this school boosts brains; this restaurant draws critics — give every enterable building a mechanical identity, settable in the command center's world tab.

## 2.11 Aspirations, goals & reward mods

- **What it does:** New **aspirations** (life goals with milestone chains — including occult-specific ones like mermaid aspirations), aspiration reworks (Lifetime Aspirations Reworked), goal trackers (BetterGoals), and reward-trait systems that pay out for completing them.
- **Centrality:** Aspirations is a headline CurseForge category; a steady mid-tier category that pairs with traits in almost every creator's catalog.
- **Armyverse mapping (built-in):** Armyverse's life paths *are* aspirations with teeth: become president, mafia leader, world ruler, mastermind, animal tamer, hero — or choose family. A built-in aspiration system gives each life a spine of goals and rewards, and makes Rio's and Ciro's forks legible to the player: the game can show what "choosing family" and "never abandoning your brother" build toward.

## 2.12 Animation, pose & walk-style mods (behavior layer)

- **What it does:** Beyond pose packs (§1.11): **animation overrides** that replace default walks, idles, and reactions; storytelling animation packs; and pose players that let players stage scenes. (Delivered as clips; functionally these are mods because they change behavior, not inventory.)
- **Centrality:** A storyteller-driven niche with outsized cultural footprint — screenshots and machinima are the scene's advertising.
- **Armyverse mapping (built-in):** Character tells: Rio's forced, hungry body language vs Ciro's steadiness; demon friends with inhuman idles; a photo mode for the story moments Solo keeps designing (the twins side by side, the lonely throne). Walk/idle variety across NPCs also serves the realism bar — real crowds don't all move identically.

## 2.13 Autonomy, tuning & quality-of-life mods

- **What it does:** The long tail: autonomy retunes (smarter self-care, send Sims to bed, no auto-pranks), small fixes and overrides (work-from-home conversions, leftover-choosing, sleep schedules), bug-fix and diagnostic mods (Better Exceptions reads error logs and names the culprit in plain language), and framework/helper mods other mods build on (XML Injector, Lot 51 Core Library).
- **Centrality:** Individually tiny, collectively enormous — LittleMsSam alone maintains hundreds of small mods, and "QoL stack" is standard advice. This is also where the tuning/script distinction lives (§Part 2 intro).
- **Armyverse mapping (built-in):** The lesson, not the list: players mod *friction* away. Armyverse should ship the friction-fixes as settings in the command center (autonomy strictness, NPC behavior toggles, event frequency — e.g. how often hurricanes/tornadoes strike, per Solo's real-world events system) instead of making players wish for them. Framework thinking also matters internally: build Armyverse's systems modular (Solo's worlds/events/traits as separable modules) so new worlds can reuse them.

## 2.14 World, travel & population control mods

- **What it does:** Mods governing the world layer: **population control** (cap/generate NPCs, regional population rules, cleanup), **home-region and travel mods** (Sims stay in their home world, travel systems, seamless neighborhood loading — walking to a neighbor's house with no loading screen), NPC job assignment, and townie skill growth.
- **Centrality:** A respected specialist category; population control is half of MCCC's fame, and seamless-travel mods are perennial wishlist items.
- **Armyverse mapping (built-in):** Armyverse's signature systems live here: travel between **worlds** by rocket and vehicle, travel that is also **time travel**, worlds in different eras with different vehicles (hover cars, smart self-driving cars), and per-world plot twists. Population control per world (who lives in this era? how many demons walk this district?) belongs in the command center's world tab — and "walk/drive anywhere, no loading walls" is the seamless-neighborhood dream at Armyverse scale.

## 2.15 Drama, danger & life-event mods

- **What it does:** Life Tragedies (accidents, illness, kidnappings), funerals, random life events, and danger systems — mods that inject *things going wrong* into a safe simulation. (The scene also has violent/adult extremes in this family; those are out of scope for Armyverse and excluded here.)
- **Centrality:** Sacrificial's event mods are famous scene-wide; "drama" is a standard roundup category because the base game's safety is itself a complaint.
- **Armyverse mapping (built-in):** Solo has already specified Armyverse's version: **real-world events** — hurricanes, tornadoes, storms with radio/HUD alerts and evacuations, flooding only where and when an event says so. Funerals are literally Ciro's day job (the undertaker) — a built-in funeral system is both a drama system and a career. Life events with consequences give the twins' world its tragedy engine without importing the scene's violent extremes.

---

## Part 2 — Priority shortlist: mod feature types to build into Armyverse

Ranked by how central the type is to the Sims scene *and* how directly it serves Solo's stated design:

1. **Command center + story progression (MCCC type)** — the panel itself, plus living NPC households. Solo has already designed the panel; story progression is what makes 49 districts and multiple worlds feel inhabited. The foundation everything else plugs into. (§2.1)
2. **Needs & direct-control panel (UI Cheats type)** — Solo described this interaction verbatim (tap/click a need to refuel it). Small to build relative to its daily-use value; the command center's most-touched tab. (§2.2)
3. **Traits & personality system, incl. player-made traits** — Solo's characteristics-at-start plus add-your-own-traits design, deepened with bloodline/school/life-path traits. Personality is the Sims scene's #1 modded gap; Armyverse can own it natively. (§2.3)
4. **Occult/life-state system with hybrids and genetics** — demons, angels, aliens, hybrids, sealed powers, inheritable bloodlines: Armyverse's core fiction, validated mechanic-for-mechanic by the occult mod scene. (§2.8)
5. **Relationship & family depth** — dating, marriage, kids, custody, choosing family: the machinery under both twins' endings. (§2.4)
6. **Careers & playable school** — every job playable (no rabbit holes), school attended in person with good/criminal tracks. Core Armyverse promise; the Sims scene proves the demand. (§2.6)
7. **Emotions + memory system** — feelings with inertia, memories characters talk about, and rebirth-with-memory: the emotional engine of the whole game. (§2.5)
8. **Life paths as aspirations** — president/mafia/world-ruler/mastermind/family as goal chains with rewards, making Solo's forks readable and replayable. (§2.11)
9. **Build/live-mode precision tools (BBB + T.O.O.L. types)** — organized catalogs and free placement for homes and businesses; builders are a loyal, vocal audience. (§2.9)
10. **World controls: population, travel/time, events** — per-world population and occult mix, vehicle/time travel rules, and the hurricane/tornado event system with alerts. Signature Armyverse systems, tuned from the command center. (§2.14, §2.15)
11. **Banking & business economy** — accounts and loans under the own-a-business and mastermind paths. (§2.7)
12. **Lot/place rules, health system, autonomy settings** — place identities (§2.10), hospital gameplay (§2.5), and friction-free settings (§2.13): depth features that reward the worlds once the top ten stand.

---

## Licensing & terms-of-service notes (brief)

- **EA's stance:** EA/Maxis officially *permit* Sims 4 mods and CC on PC/Mac under EA's mods policy: mods must be **non-commercial and distributed free of charge** (creators may accept voluntary donations and use early-access windows within EA's rules, but may not sell mods/CC outright), must not infringe EA's or others' IP, and are **not endorsed or supported by EA** — use is at the player's own risk, and patches routinely break script mods. Mods/CC are not available on console.
- **CC is fan-made property:** Individual creators publish under their own **Terms of Use** (shown on sites like The Sims Resource), which commonly prohibit re-uploading, redistributing, or claiming their meshes/textures, and may restrict recolors or conversions. A creator's ToS travels with their files.
- **What this means for Armyverse:** This survey uses only the *category structure and feature ideas* of the Sims scene — the same level of inspiration as "life-sim players love trait systems." Armyverse must not import, convert, or redistribute any actual CC/mod files, meshes, textures, code, or creator designs, and should not use Sims mod names (e.g. "MC Command Center," "UI Cheats") for its own features — Solo's panel needs an original name. All Armyverse content and systems are to be built original, in Armyverse's own style.

---

*End of survey. Companion context: Solo's Armyverse design decisions (command-center panel, custom traits, tap-to-refuel needs, travelable worlds/time travel, twins Ciro & Rio, random parents/bloodlines, good vs criminal schools) are recorded in the Armyverse goal file and memory; this survey maps the Sims 4 CC/mod landscape onto those decisions.*

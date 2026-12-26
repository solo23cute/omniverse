# Armyverse: No Limits — District Map & World Design

*Solo's world bible for San Aurelio. Written Dec 25, 2026. Everything here is
original to Armyverse: original names, layout, art and code. The design takes
inspiration from the whole open-world era of games — see "Eras & Inspirations"
— without copying any other game's map, names, assets or screenshots.*

## The world direction

San Aurelio is a modern coastal state in a warm, Florida-like spirit:

- A **neon beachfront city** (Neon Reach, Playa Sol) on the ocean.
- **A causeway over open water** out to keys and islands (The Causeway, Los Cayos).
- **Swamps and wetlands** behind the glamour (Mangrove Flats, Marisma).
- **Beaches everywhere the land touches water** — sand ring, palms, boardwalks.
- **Glamour vs grit, always in contrast**: Art Deco clubs two blocks from
  smuggler alleys; a historic fort above a payday-lender strip.
- **Busy living streets**: traffic (gridlock where it belongs), pedestrians,
  animals, jobs, and a social layer that talks back.

Rule for every district: **strong contrast**. Each district carries a `look`
in `js/districts.js` — building palette, architecture style, signage colors,
props, lighting accent — and its name + accent ring show on the minimap, so a
player always knows which San Aurelio they are standing in.

## Atmosphere system (lighting + weather, one system)

Every district rolls one of three moods, set per district in its `look.atmo`
(or by name-hash for districts without one):

| Mood | Look | Where |
|---|---|---|
| **Golden hour** | Low warm sun, orange-tinted sky and fog, long shadows | Neon Reach, Fort Aurelio |
| **Clear** | Bright coastal midday, blue sky, hard light | The Causeway, Port Solara |
| **Tropical storm** | Sunken grey sky, close fog, falling rain, and **wet avenues that turn into mirrors** (asphalt/sidewalk roughness drops, metalness up) | Mangrove Flats, The Strip |

Golden hour is designed to *collapse* into storm: the same warm districts
read completely different under storm light, and the social layer comments
on it ("streets are mirrors").

## Social layer — the world talks back

In-world short-form media reacts to the player (implemented as the toast
feed in `js/armyverse3d.js`, growing into a phone UI later):

- **Police scanner clips** fire the moment wanted level rises.
- **Livestream posts** (`📱 LIVE @AurelioWatch…`) appear near chaos —
  faster near influencer factions.
- **Ambient posts & city tickets** keep districts alive between missions:
  golden-hour photos, causeway conditions, patrol notices.
- Storm posts call out the weather system by name.

## Factions & contacts

Defined in `FACTION_TYPES` (`js/districts.js`). Districts list which types
work there.

| Type | Who they are |
|---|---|
| **Fixers** | Quiet middlemen who know what needs moving, driving or disappearing. |
| **Dockside groups** | Marina hands, charter crews, warehouse families — they run the water. |
| **Club crews** | Promoters, DJs, door staff. Clubs change hands in Neon Reach takeovers. |
| **Influencers** | Streamers filming everything; chaos near them spreads twice as fast. |
| **Overstretched accountants** | Ledger-keepers for lenders and clubs, drowning in other people's debts. |
| **The Garrison** | Fort Aurelio's guards, guides and old soldiers. |
| **Airboat crews** | Backcountry families who know every sawgrass channel by sound. |
| **Hoodrat chapters** | Solo's gangs: Hometown (red/black), D (red/blue), San (orange/gold). |

## Eras & inspirations — the best of every era, in one game

Solo's brief (Dec 25): combine the best of the whole open-world lineage,
each as an **original implementation** in Armyverse's own systems:

| Era inspiration | What Armyverse takes | Where it already lives |
|---|---|---|
| **Top-down classics (1–2)** | A top-down homage camera mode + simple, readable wanted chaos | Roadmap: homage camera toggle; wanted system already drives police + scanner |
| **First 3D open city (3)** | The core promise: one city, total freedom, every building enterable | The 3D mode itself; 3,500+ enterable buildings from `js/districts.js` mixes |
| **Neon 80s (Vice City era)** | A neon-soaked 80s district/era + ownable businesses | **San Aurelio 1985** era district (neon theme, classic cars) + Neon Reach's Deco strip; business ownership counters in game state |
| **Big-state era (San Andreas)** | Gym/body changes, deep customization, turf & gang wars | **Bear Den Gym** workouts grow abs/fitness (PR #27); the Creator's deep look system; **Hoodrat chapters** hold district turf (`gang` field per district) |
| **Grounded city life (4)** | Phone & contacts, everyday city texture | NPC name labels, jobs system, contacts grow from `FACTION_TYPES`; phone UI is the social layer's next home |
| **Life-paths era (5)** | Multiple life paths, heists, activities everywhere | Life paths (hero / takeover / business / property counters), heist-flavored hooks per district, jobs + gym + properties in every district |
| **Modern coastal era (6)** | Social-media/scanner reaction layer + a living coastal world | The social layer above; causeway/keys/wetlands world direction in this doc |

Time travel ties it together: the portal already jumps between eras
(1925, 1955, 1985, 2050…), so each inspiration is a place you can *visit*,
not just a menu theme.

---

## The four regions — one continuous map

San Aurelio is **one seamless map**: no load screens, you drive region to
region (Solo, Dec 25). Each region carries the spirit of an era of
open-world games as an original Armyverse place. Districts carry a
`region` field in `js/districts.js` (`REGIONS` table).

| Region | Spirit | Districts |
|---|---|---|
| **Old District** — central urban valley | Top-down classics (1–2) | Old District, Centro, Casco Viejo, The Strip |
| **Liberty Coast** — northern industrial harbor | First 3D cities (3–4) | Liberty Coast, Los Muelles, Frostbay, Isla Cepo |
| **Westside Basin & Hills** | Big-state + life-paths eras (SA–5) | Westside Basin, Dust County, Ceniza, Cantera, Sierra Negra, Colinas Verdes |
| **Beyond Reach** — southern coast anchor | Modern coastal era (6) | Neon Reach, The Causeway, Fort Aurelio, Mangrove Flats, Marisma, Playa Sol, Port Solara, Los Cayos, Plataforma 9 |

**Mixed-era traffic everywhere:** 1990s lowriders (classic-bodied cars are
woven through all traffic), yellow cabs, vintage exotics and modern sports
cars share the same asphalt in every region.

**Radio spanning every decade** — original tracks only, no licensed music
(`RADIO_STATIONS` in `js/districts.js`): Valley Oldies (50s–60s), Disco
Palms (70s), Neon Nights FM (80s), Basin Lowride (90s), Liberty Talk & Rain
(2000s), Causeway Pop (2010s), and Bear Den Radio (today — Solo's station).

Region landmarks built so far: Old District rail yard + neon-outline
blocks; Liberty Coast elevated train, tenement brick palette and the
steel suspension bridge; Westside hills with slope mansions and Lowrider
Row; Beyond Reach's Deco strip, causeway deck, fort and wetlands below.

## The state districts (present day)

### Neon Reach — `neon` · San Hoodrats · golden hour · Deco
- **Identity:** Art Deco beachfront strip. Pastel Deco facades with stepped
  crowns and fins, glowing cornice strips, perpendicular neon blade signs,
  club/hotel signage in pink-on-near-black.
- **Friction:** Tourists, influencers and smugglers share the same two-block
  radius. Gridlock traffic crawls; the service alleys behind the clubs
  (dumpsters, crates) are where the real business happens.
- **Factions:** Club crews, fixers, influencers.
- **Life/crime:** Clubs, hotels, rooftop bars / alley drop-offs, supercar boosts.

### The Causeway — `causeway` · contested · clear · causeway
- **Identity:** The long road over open water. Buildings hug a narrow deck;
  guardrails, causeway lamps, fishing pier, boats on both sides, marina
  signage in sea-glass cyan.
- **Friction:** One road in, one road out — chases here have nowhere to hide,
  and boat crews see everything.
- **Factions:** Dockside groups, fixers.
- **Life/crime:** Marina jobs, charters / fast boats, causeway chases.

### Fort Aurelio — `fort` · unclaimed · golden hour · fort
- **Identity:** Historic stone fort over the harbor: full perimeter walls,
  four capped corner towers, cannons facing the water, gravel parade
  ground, the red-and-black Bear flag flying over it, stone-and-brass palette.
- **Friction:** Old walls, old rules. The Garrison remembers everything;
  the tunnels underneath remember more.
- **Factions:** The Garrison, fixers.
- **Life/crime:** Museum, garrison hall, lookouts / tunnel secrets.

### Mangrove Flats — `mangrove` · unclaimed · tropical storm · everglades
- **Identity:** Everglades backcountry. Sawgrass clumps crowding winding
  water channels, mangrove trees on stilt roots, muddy twin-rut off-road
  tracks, an airboat dock with a caged-fan airboat.
- **Friction:** Wide open — smuggling spots are docks and clearings in
  plain sight. No cover, no crowds; if a scanner hears you out here,
  everybody hears you.
- **Factions:** Dockside groups, airboat crews.
- **Life/crime:** Airboat runs, fish camps / open-water drops in daylight.

### The Strip — `strip` · unclaimed · tropical storm · strip mall
- **Identity:** Suburban strip malls — the grounded connective tissue
  between glamour districts. Low flat-front stores (pawn, payday/check
  lenders, laundromats, grocers), one big hot parking lot with painted
  bays and parked cars, a tall pylon sign listing every store.
- **Friction:** Everybody owes somebody here. Pawn fences, lender debts
  and lot deals run under the neon of the pylon sign.
- **Factions:** Fixers, overstretched accountants.
- **Life/crime:** Pawn runs, wash day, cash advances / fencing, debt work.

### Old District — `old_district` · Old District region · retro
Rigid neon-outline blocks (every building edged in glowing cyan/gold),
industrial rail yard with twin tracks, freight containers and a switch
tower, retro skyline. Friction: payphone jobs and rail-yard lifts under
the outlines. Factions: fixers.

### Liberty Coast — `liberty` · Liberty Coast region · D Hoodrats · storm
Brick tenements, an elevated train running over the avenue, yellow-cab
traffic colors, rain-slick docks, and steel suspension-bridge towers at
the south water edge. Friction: dock cargo and bridge getaways.
Factions: dockside groups, fixers.

### Westside Basin — `westside` · Westside Basin & Hills · golden hour
Sunlit basin: hills ringing the map with mansions on the slopes, a
lowrider row parked at the plaza, desert-highway palette. Friction:
mansion jobs and canyon/highway runs. Factions: club crews, fixers.

### Port Solara — `solara` · Hometown Hoodrats · coastal starter city
Safehouse, first jobs, first car. Sandy coast ring and palms; the friendly
end of the state. Friction: learning the ropes while the Hometown chapter
watches its own streets.

### Playa Sol — `playa_sol` · San Hoodrats · beach
Boardwalk resort: boardwalk planks, beach umbrellas, hotel row, warm
sunset palette. Friction: tourist tills and beach getaways under resort
glamour.

### Marisma — `marisma` · Hometown Hoodrats · wetland
Marsh channels, stilt houses, airboats; mangroves and inland water
patches. Friction: stilt vaults and channel escapes — the wet mirror of
Mangrove Flats, closer to home.

### Los Cayos — `los_cayos` · San Hoodrats · coastal keys
Island keys at the end of the Causeway: boats, resorts, bright water.
Friction: boat cargo and resort tills, one bridge back to the mainland.

### Casco Viejo — `casco_viejo` · Hometown Hoodrats
Old town family streets, markets, print shop. Friction: ledger pages and
old debts — the accountants' home turf.

### Centro — `centro` · contested
Downtown plazas, offices, the exchange. Friction: vaults, data drives,
penthouse keys; the road to mayor starts here.

### Los Muelles — `los_muelles` · D Hoodrats
Harbor docks: cranes, cargo, warehouses. Friction: bonded cargo and
harbor patrol chases; dockside groups run the bays.

### Colinas Verdes — `colinas_verdes` · contested
Green hills suburb: quiet homes, parks, family life. Friction: quiet
house jobs, low heat — the calm between storms.

### Cantera — `cantera` · D Hoodrats
Quarry and yards: trucks, stone, scrap. Friction: scrap runs and tow-yard wars.

### Sierra Negra — `sierra_negra` · contested
Dark hills and forest roads above the city. Friction: ridge escapes and
hidden stashes.

### Dust County — `dust` · D Hoodrats
Desert county roads, truck stops, long drives. Friction: truck cargo
and stash houses at the state's dry edge.

### Ceniza — `ceniza` · San Hoodrats
Badlands and salt flats: wide open, few witnesses. Friction: salt
vaults and airboat docks.

### Frostbay — `frost` · contested
Snow harbor outlier: quiet streets, warm diners, cold water. Friction:
harbor payroll and winter boat escapes.

### Isla Cepo — `isla_cepo` · unclaimed
Prison island: walls, guards, one way out. Friction: breakouts and contraband.

### Plataforma 9 — `plataforma_9` · unclaimed
Offshore platform: work crews, cranes, secrets. Friction: platform
payroll and smuggled cargo — and the alien-signal teaser.

## Era & planet layers (through the portal)

Each is a full district entry in `js/districts.js` with its own theme in
`themeFor()`: **San Aurelio 1925**, **1955**, **1985** (the neon-80s layer),
**2050**, **2099**, **2200**, **2500**, **Beyond Space-Time**, **Dinosaur
Age**, **Myth Age**, **Gods War**, **Goddess War**, **Stone Age**,
**Bronze Age**, **Sun Kingdom**, **Iron Age**, **Marble Coast**,
**Eagle Empire**, **Castle Kingdom**, **Art City**, **Wild West**,
**Lamp City**, plus the planets **Xeno Prime**, **Crystal Wastes**,
**Nebula Port** and **Glow Forest**. Their friction is era friction:
stolen eggs, temple treasure, sky pirates, portal smuggling — same
systems, different centuries.

## HD presentation & phone quality (Solo, Dec 25)

Solo wants the game in HD, looking like a real-style game — and on the
phone it must **not** look outdated: crisp, smooth, excellent quality.

**What "real style" honestly means at our scale:** real photo textures
(CC0 PBR sets) + real licensed human models (MakeHuman CC0) + realistic
lighting, shadows and wet-street reflections. It is a big step toward
real — it is **not** AAA-studio photorealism, and we won't claim it is.

**Quality settings (in the game now):** the **Q button** (top-right)
cycles **Auto → HD → Mobile**, and `?quality=` sets it directly.
- **Auto (default):** HD on desktop and on high-density phones — a good
  phone gets the crisp look by default; lighter phones get Mobile.
- **HD:** pixel ratio up to 2, 2048px shadows with a wide shadow camera,
  denser rain. Higher-resolution texture sets are the planned PC step.
- **Mobile:** pixel ratio ≤1.5, 1024px shadows — tuned so phones
  don't chug: stable frame-rate target, sharp UI at phone resolution,
  smooth camera and controls.

Wet mirror avenues (storm mode lowers road roughness so streets shine)
are part of this pass, as is the day-cycle sun.

## Mobile-first rules for all of the above

- All scenery respects the PR #28 mobile budget: capped NPCs/cars/trees,
  1024px shadows, pixel ratio ≤ 1.5, point lights ≤ 3 per district.
- District identity must read at **844×390**: palette + signage + one
  landmark per district, never detail smaller than the minimap label.
- Nothing merges without Solo's verdict on phone-size screenshots.

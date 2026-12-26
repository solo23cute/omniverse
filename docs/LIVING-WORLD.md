# Living World — Armyverse: No Limits Design Plan

**Status: official design plan for Armyverse: No Limits (Godot, single-player).**
This document designs the **living-world layer** — the people, street life,
traffic life, surprise events, in-game news, and slow change that make every
Armyverse world feel *lived in* — and registers it in
`docs/features-config.json`. It builds on what is already in the game and the
plan: rideable transit (`rideable_el_train`, `subway_line_a`), the events
foundation (`world_events_system`, `event_catalog_planned`), the world-weather
and disaster layer (`world_weather_system`, `disaster_events_world`,
`weather_evacuation_guidance`), district flavour (`world_flavor`), the pet and
taming systems (`sims_pet_content`, `wild_taming`), businesses
(`own_and_run_businesses`), and Solo's life-arc design (`life_paths`,
`rebirth_memory`).

Solo's direction (2026-12-25), in four parts:

1. *"Make it where all different types of people are walking around the whole
   world, walking around like a real world — like in GTA games and Sims games
   and Mafia games. Traffic, moving trains, taxis, travel, alien abductions,
   strange weather events — all different things from all different types of
   games, inside Armyverse."*
2. *"Make it a living world — a whole different type of world that happens in
   different worlds inside Armyverse. There's a lot of different worlds inside
   Armyverse. And real people walking around."*
3. The street-life layer: stray animals, people down on their luck, and
   nightlife — *"the street-life details older games had that modern ones
   lost"* — widened the same day to: *"add ALL the real street life that we
   have in real life into the game."*
4. An in-game news layer that reports the world as it happens, events that
   develop over time, and climate that changes across a character's lifetime.
5. A daily-life activities layer — clothing and food as things you actually
   *do*: *"places aren't scenery — if it's in the world, you can go in and
   do the thing."*

## Solo's standing rules (apply to everything in this document)

- **Everything here is core base-game content.** Armyverse is one game; the
  living world is part of the game itself, never an add-on, a pack, or a paid
  extra.
- **SINGLE-PLAYER ONLY** — no multiplayer, no server, no online requirement.
  Every crowd member, driver, vendor, and newsreader is an NPC in the player's
  own single-player world.
- **Everything is ORIGINAL.** Other games are *inspiration only* — the idea
  that a city street should be full of ordinary life. No name, character,
  event script, station, or system is copied from any existing game. Every
  name and system in this document was invented for Armyverse.
- **Ideas and principles travel; content does not.** What Armyverse takes
  from GTA, The Sims, the Mafia games, and every other game Solo named is the
  *principle* — streets feel alive when ordinary people are doing ordinary
  things on them — implemented Armyverse's own way.
- **The flood rule still holds** (Solo, world-weather pass): everyday roads
  read DRY. Flooding happens only when an event or the long climate layer
  (Part 7) says so, in the places that are actually low.
- **The people-look rule** (Solo, realism passes): how people *look* is being
  settled by the separate real-people proof with free licensed models. This
  pass designs the systems that put people in the world; it does not build
  another procedural-people look, and it does not pre-judge the proof.

---

## Part 1 — Ambient crowds: a world full of people walking it

The headline of this pass. Every district of every world gets an **ambient
crowd**: many different types of people, out in the world, walking it like a
real place.

### 1.1 Who is in the crowd

The crowd is drawn from a per-district **mix table** of person types, varied
across every axis the model set supports:

- **Ages** — children (with adults), teens, young adults, middle-aged, elders.
- **Builds and heights** — the full range the character system allows.
- **Outfits** — work clothes, uniforms (medics, road crew, delivery riders,
  officers, vendors), school clothes, beachwear near the water, formal wear
  near offices and theatres, era dress in era worlds (see Part 3).
- **Roles with somewhere to be** — workers on shift change, families on
  outings, tourists with cameras, shoppers with bags, joggers, dog walkers,
  students, worshippers near houses of worship, fans near stadiums on match
  days. Roles are not decoration: a role decides where a person walks, when,
  and what they do when they arrive (Part 2).
- **The twins' world is in the crowd too** — demon friends and other kinds
  from Solo's world design walk the same streets, unremarkable to everyone,
  because in Armyverse demons are known and nobody is afraid (existing world
  rule).

### 1.2 The crowd system (spawner + LOD)

Crowds are a system, not hand-placed people:

- **Spawner volumes** per district, fed by the district's mix table, time of
  day, weather, and what is happening (events thin or thicken crowds — Part
  5; disasters empty streets into evacuation routes, per the existing alert
  rules).
- **Three LOD rings.** Near ring: full models, full behaviour (Part 2). Mid
  ring: full models, route-walking only. Far ring: cheap impostors that
  resolve into people as the player approaches. Ring sizes scale with the
  quality modes already in the game, so a phone and a PC both hold frame
  rate.
- **Swappable model sets — the important design decision.** The crowd system
  never names a body. A district mix table asks for *slots* ("elder,
  workwear, slow walker") and a **model set** fills them. The default set
  ships with the game; when the separate **real-people proof**
  (`feat/armyverse-real-people-proof`, free licensed models only) passes
  Solo's verdict, its models become the crowd's model set by changing the
  set, not the system. Crowd counts, routes, and behaviours are identical
  either way. **This pass deliberately builds no new people look** — Solo
  has rejected the code-built look three times; the crowd's job is to be a
  system ready for real people.
- **Density honesty.** Crowd density follows the place: a festival-city
  noon is packed; a farm-valley dawn is a handful of people and a dog. Empty
  is a valid crowd state where empty is true.

## Part 2 — Crowd life: what the people are doing

A crowd that only walks is a screensaver. Crowd members run a small daily
life:

- **Routes with purposes.** Home block → transit stop or parked car → work /
  school / shops → gathering spot → home. Routes use sidewalks, crossings,
  and transit (Part 4) — people wait at stops and board the same trains the
  player rides.
- **Gathering spots.** Benches, café tables, market squares, beach
  promenades, park lawns, station concourses: places where routes end in
  *staying* — sitting, talking in pairs and threes, watching the street,
  feeding birds, playing chess, minding children.
- **Micro-behaviour.** Window shopping (pause, look, move on), phone checks,
  umbrella up when rain starts, hurrying when a storm warning lands, coats
  in the cold worlds, shade-seeking in heatwaves (world-weather layer).
- **Reactions.** Crowds react to the world and the player: they watch an
  incident, gather at a street performance, scatter from danger, follow
  evacuation routes during disasters (existing rules), point and murmur at
  strange sky events (Part 5), and remember a face — a district where the
  player is known (`respect_meters`, reputation systems) greets or avoids
  them accordingly.
- **Nobody is a statue.** Anyone in the near ring can be talked to at the
  level the NPC systems support — a greeting, a rumour, a direction. Rumours
  are a real information channel: they carry the same world state the news
  reports (Part 7), in person form.

## Part 3 — Every world alive: the living layer is per-world

Armyverse is not one world. It holds **many worlds** — the travel and
time-travel worlds of Solo's design (other places, other eras, reached by
rocket, vehicle, and the time-crossing machines) on top of the 49-district
home world. Solo's rule for this pass: **each world is its own living
world**, not the home world with a new skybox.

- **Per-world living profile.** Every world carries a living profile that
  configures all of this pass's systems for that world: crowd types and
  dress, builds and roles that belong there, traffic mix, transit forms,
  climate (world-weather profiles), street-life mix (Part 6), event flavour
  (Part 5), and news voices (Part 7). The systems are shared; the *life* is
  configured per world.
- **Era truth.** A 1990s street has 1990s cars, paper newspapers, phone
  booths, and no one staring at a phone. A far-future street has hover
  traffic lanes, smart cars (with Solo's anti-theft joke intact: steal one
  and it drives *you* to the police station — and breaking its windows is
  still the clean escape), and crowds dressed for that century. A
  prehistoric world has no crowds of people at all — its "crowd layer" is
  herds and wildlife, and the system supports that honestly instead of
  forcing people where people don't belong.
- **Small places are alive too.** A small-town world runs the same systems
  at small scale: everybody walks, the one taxi is a person the town knows,
  the market is one street on Saturdays. Scale is a profile number, not a
  different system.
- **Contrast is content.** Travelling from the world you were born in to
  the same place in another era (Solo's time-travel design) shows the
  living layer changed — different crowds, different street life, different
  climate (Part 7.3). The living world is how the player *sees* time pass.

---

## Part 4 — Traffic & transit life

Traffic already drives the home world and the El train and subway are
rideable (PR #30). This part registers the **living extensions** — the
difference between vehicles existing and a city *moving*.

- **Taxis as a service** (`living_world_taxi_service`). Taxis cruise, wait
  at ranks outside stations, hotels, and hospitals, and can be **hailed**:
  whistle/gesture at the kerb, or call one from the phone. Riding as a
  passenger is real: the fare runs on the meter, the driver drives the
  actual streets (and has a personality, a radio station, and opinions the
  news would recognise), and the player can watch the city go by, chat, or
  ask to hurry. Taxi work is also a job: driving a cab is a side career in
  the existing career systems, and a taxi firm is a business the player can
  own and run like any other. Per-world equivalents follow the world's
  profile — rickshaws, water taxis, hover-cabs — same service, world's own
  form.
- **Buses and coaches** (`living_world_traffic_rhythms`). Scheduled buses
  run routes between stops and districts; coaches run the intercity roads.
  The player can ride them as a passenger like the trains, and crowds use
  them too (Part 2) — a stop with a queue at 8 a.m. is the system working.
- **Rush-hour rhythms.** Traffic and crowd density breathe with the clock:
  morning inbound, school-run peaks, lunch thinning, evening outbound,
  late-night quiet with the nightlife districts (Part 6.3) as the
  exception. Roadworks (Part 6.4) genuinely snarl a street for days;
  a passed-by police chase (Part 5) genuinely clears one for a minute.
- **People use the crossings.** Pedestrians cross at crossings, wait for
  their light where the world has lights, jaywalk where the world's profile
  says people do, and drivers brake for them. The player is part of the
  same traffic: hit the world and the world — wanted/heat, witnesses,
  news (Part 7) — responds by the existing rules.

## Part 5 — Ambient events: the world surprises you

On top of the disaster/event system (which is about danger, alerts, and
evacuation), the living world runs an **ambient event layer**: surprising
things that happen *around* the player, weighted by district, world, era,
time, and weather. Ambient events are flavour and opportunity — they are
**not disasters**, they never trigger evacuation rules, and the disaster
layer keeps its own rules untouched.

### 5.1 The headline: alien abductions

Solo named it, and it fits Armyverse's alien-takeover path like a glove:

- **The signs.** Scanner chatter about lights, a feed post with a shaky
  photo, a district where the streetlights flicker in sequence. Then, on a
  quiet street at night: a light that moves wrong, a sound that isn't
  sound, a person lifted in a column of glare while the street watches.
- **It happens to the world, not just the player.** NPCs are taken —
  sometimes a stranger, sometimes a face the district knows. Witnesses
  react by the crowd rules (Part 2): freeze, flee, film it, argue about
  what they saw. The news picks it up (Part 7) — or, in some worlds and
  eras, pointedly doesn't.
- **Afterwards is gameplay.** The taken sometimes come back — days later,
  at the edge of the district, with a story that doesn't add up and a new
  wariness of the sky. Finding them, hearing them, helping or exploiting
  what they know feeds the alien-awareness thread that Solo's alien-takeover
  life path grows from. The player can also be taken — rarely, and only
  where the sky has been wrong for a while — and being taken is an
  experience with choices in it, not a cutscene tax.
- **Era/world weighting.** Abductions cluster where the world's profile
  says the sky is thin: desert districts, mystery districts, certain eras.
  In a world where the takeover already happened, there are no abductions
  — there is administration.

### 5.2 The ambient catalogue (all original)

A starter catalogue, every entry an Armyverse original built from the
*principle* that living worlds interrupt you:

- **Street performers and buskers** drawing a real crowd (Part 6.4).
- **Parades and festival spill-outs** — a route, a crowd, closed streets.
- **A police chase passing by** — not the player's chase; the city's.
- **Lost-pet posters → the pet, findable** — a poster on a pole, a scared
  animal two districts away, a reunion if the player bothers. (Ties the pet
  systems into the street; see also strays, Part 6.1.)
- **Market days** that flood a square with stalls and shoppers.
- **Blackouts** — a block goes dark, candles in windows, the corner shop
  doing torchlight trade; utility crews (Part 6.4) fix it over hours.
- **Meteor showers and strange sky nights** — crowds gather on rooftops and
  hillsides just to watch; in abduction-weighted districts, watching the
  sky is less relaxing.
- **A wedding leaving a hall, a funeral leaving the funeral home** (Ciro's
  trade is part of the street too), a school letting out, a stadium
  emptying after a match — the city's calendar, visible.
- **Weather one-offs** on top of the world-weather system: a freak hail
  burst, a dust devil in an intersection, a rainbow after the storm that
  half the street stops to photograph.

Every ambient event posts witnesses into the crowd system, chatter into
the social feed, and — if it is big enough — a line into the news (Part 7).
Nothing ambient ever silently despawns: a parade leaves litter the street
cleaners (Part 6.4) actually clean.

---

## Part 6 — Street life: the real-life layer

Solo's framing, and this pass adopts it as the design brief: **older games
had street-life details that modern ones lost** — and the fix is not a
feature list, it is a layer. *"Add ALL the real street life that we have in
real life into the game."* So Part 6 designs a **general street-life layer**
for every district of every world: the ordinary living texture of real
streets, rich districts and poor districts alike, mixed per district, world,
and era — a 90s street, a future street, and a small-town street each get
their own mix from the same layer.

### 6.1 Stray animals — the homeless pets of the world

Streets have animals nobody owns, and Armyverse's streets are no different.

- **The population is SpriteHollow's roster.** The strays, homeless pets,
  and wild encounter pets wandering Armyverse are drawn from
  **SpriteHollow's pet/creature roster** — Solo's own creature collection
  from their own game. Those are the animals the player sees out in the
  world with no owner: the dog trotting down an alley, the cat asleep on a
  warm vent, the stranger creatures in the districts where stranger
  creatures belong. (The game's *kept* pets are a different line: the
  Puffle/Candy Rush models are Armyverse's actual pet models, handled in
  their own pass. Puffles stay their own alien-creature pet line, per the
  existing design — they are not part of the stray population.)
- **Where they are.** Strays weight toward where strays really are: poorer
  districts, around shelters and soup kitchens (6.2), markets and food
  stalls (6.4), dumpsters and back alleys, warm grates in cold weather,
  shade in hot worlds. Wealthy districts have fewer — and a residents'
  association that calls the shelter about the ones there are.
- **How they act.** Each stray has a temperament: skittish ones keep their
  distance and bolt from sudden movement; friendly ones approach people —
  the player included — and ask, in animal, for food. They follow routines
  like small crowd members: a sleeping spot, a begging spot, a person who
  feeds them.
- **Feed, help, adopt** (`street_life_adopt_strays`). The player can feed a
  stray (any food the inventory holds), help an injured one (a vet visit,
  or carry it to one), and — once a stray trusts them over repeat kindness
  — **adopt it**: take it in, name it, and it joins the pet system as a
  real pet with a history ("found under the Liberty Coast causeway"). The
  trust ladder is the existing taming logic (`wild_taming`) at street
  scale, and adopted strays live in the same pet system as every other pet
  (`sims_pet_content`) — a stray is a pet whose story started on the
  street.
- **Per world/era.** Each world's profile swaps the stray mix from the
  same roster logic: the species that fit a desert world differ from a
  snow world, and a prehistoric world's "strays" are wild creatures under
  the wildlife systems, not pets at all.

### 6.2 People down on their luck

A real street has people the city failed, and a living world does not look
away from them.

- **Presence.** People sleeping rough in the places people really do:
  benches, doorways, under bridges and the causeway, in camps at the edges
  of districts — more in poor districts and near shelters, present in rich
  ones too, because that is also true. Some sit with a cup or a sign and
  **ask passers-by for money** — crowd members included, not only the
  player — and the crowd answers the way crowds do: some give, most walk
  past, a few are cruel, and the world remembers all three.
- **People, not props.** A person down on their luck is a full NPC: a name,
  a temperament, a story that comes out in pieces if the player stops.
  Some have **small stories and requests** — a meal, a bus fare to a
  sister's town, help finding a lost dog (6.1's systems, from the other
  side), a letter delivered. Their stories are original, human, and never
  played for comedy.
- **Kindness is a system** (`street_life_kindness`). The player can **give
  money or food** — small interactions, deliberately small: a meal, a few
  bills, a warm drink in a cold world. Kindness ripples through the
  standing systems that already exist (`respect_meters`, reputation): the
  street talks, the person remembers, their friends remember, and a
  district where the player is known for decency treats them differently
  from one where they are known for stepping over people. No kindness is a
  quest with a reward screen; the reward is the world being the kind of
  place where it mattered.
- **Shelters and soup kitchens** (`street_life_shelters`). Enterable
  places, run by NPCs, with queues at meal times (6.4), beds, noticeboards
  with real notices (jobs, lost pets, rooms). The player can **help**:
  volunteer a shift, donate food or money, drive the shelter van — and a
  shelter is a helpable place in the same family as the hospital
  (`working_hospital`): somewhere a character can matter by showing up.
  Running a shelter is also a business-shaped commitment under the own-and-
  run systems — a business whose profit line is people.
- **The life path runs both ways.** Solo's life-arc design says a life is
  shaped by choices and luck; this layer closes the loop: **a character
  can end up homeless themselves** — money gone, home gone, sleeping where
  their strays sleep — and the game plays it honestly: shelters, soup
  kitchens, kindness from strangers, the long climb back through work and
  rooms and standing. Down-on-your-luck is a chapter a life can pass
  through, in both directions, not a costume NPCs wear.

### 6.3 Nightlife

The city after dark is part of its life, designed here at the systems level
like every other part of the layer.

- **Clubs as venues.** Nightclubs are enterable venues with a door, a
  queue (6.4), a floor, a bar, music from the world's own stations and
  artists, and a crowd whose mix follows the district — the festival city's
  superclub and the small town's one late bar are the same system at
  different scales.
- **Dancers are a job.** Performing in a club is an NPC job in the career
  systems — shifts, pay, regulars, a workplace like any other — and a job
  a character can take on their own path like any other work in the game.
- **Clubs are a business.** A club is an ownable, runnable business under
  the existing own-and-run design (`own_and_run_businesses`,
  `gta_nightlife_club_management` is the survey's note; Armyverse's version
  is its own): book the acts, set the door, keep the crowd happy, deal with
  the street outside your door at 2 a.m. — which is this layer, arriving on
  schedule.
- **Systems level, stated plainly.** This design covers the venue, the
  jobs, the economy, and the crowd flavour. Nightlife is city life, handled
  like any other business and crowd system in the game.

### 6.4 The everyday catalogue — all the real street life there is

The rest of real street life, registered as one catalogue the district and
world profiles mix from. Every entry is ordinary, and that is the point:

- **Street vendors and food carts** — licensed pitches and unlicensed
  corners, smells implied, queues at lunch; a vendor is a person with a
  pitch, a regular crowd, and a day that starts before dawn.
- **Market stalls and market days** — weekly markets that take over a
  square or a street, stallholders who arrive in the dark, and districts
  whose whole rhythm bends around market day.
- **Newspaper sellers** — and their era equivalents: the corner seller with
  the day's headlines (which are Part 7's news, on paper), magazine kiosks,
  and in later eras the same corner with a screen and no papers.
- **Buskers and street performers** — musicians, living statues, jugglers,
  a choir at Christmas-equivalent season; a hat on the ground, a crowd that
  gathers by the crowd rules, coins from NPCs and the player alike.
- **Queues** — at shop doors on sale mornings, at bus stops, at the soup
  kitchen, at the club door, at the payphone in the eras that have them.
  A queue is the city's way of saying something matters here.
- **Delivery riders and mail carriers** — bikes and scooters threading
  traffic, parcels changing hands, the mail carrier who walks the same
  route every day and knows every dog on it (6.1).
- **Roadworks and utility crews** — barriers, cones, a hole that stays a
  hole for three days, temporary lights, diverted traffic (Part 4), and
  crews who fix the blackout (Part 5) and the burst main, on the clock.
- **Kids playing** — street games in quiet streets, a ball that rolls into
  the road and stops traffic for ten honest seconds, school letting out in
  a flood at the same time every day.
- **Dog walkers** — one person, six leads, the park at the same hour;
  joggers at dawn; window shoppers on the good streets; people on benches
  and café tables doing the oldest street activity there is: watching the
  street.
- **Arguments and laughter** — two people having a row outside a shop, a
  joke landing on a corner, a street preacher, a dominoes game that has
  run on the same corner for thirty years. Sound and life, at crowd scale.
- **Street cleaners** — the dawn shift that erases the night: sweeping,
  washing, collecting the parade's litter (Part 5), so the city the player
  wakes in is the city the night left, cleaned by people with names.

**Mixing rule.** No district gets the whole catalogue and no district gets
none of it. Each district profile — and each world's profile (Part 3) —
weights the catalogue: the harbour district gets fish-market mornings and
gulls after the carts; the old district gets dominoes and doorways; the
future world gets the same human beats in its own forms, because a future
street is still a street.

---

## Part 7 — The changing world: news, developing events, climate

The living world is not a loop. It *happens*, it is *reported*, and over a
lifetime it *changes*.

### 7.1 In-game news: the world reports itself

Armyverse has its own news, in its own voices, and it reports **what
actually happens in the game** — never canned headlines on a loop.

- **Channels.** Radio bulletins that interrupt the stations
  (`period_radio`) the way real bulletins do; TV news on in homes, bars,
  barbershops, and waiting rooms; the phone and social feed (`social_layer`)
  carrying the same events faster and less reliably. Each world and era has
  its own outlets, names, and voices — all original, all the world's own.
- **What it reports.** The game's real events, as they happen: a storm
  coming (with the existing alert/evacuation rules doing their own job —
  the news *adds* the human layer, it never replaces an alert), a chase
  crossing three districts, an abduction sighting (5.1), a festival, a
  blackout and its repair, a big arrest, a new business opening — including
  the player's, when the player is the story.
- **Follow-ups.** News stories develop with their events (7.2): the first
  bulletin, the evening update, the morning-after piece, the memorial, the
  reopening. A player who does something the world notices hears about it
  the way people really do — from a radio, a screen, a neighbour — with the
  world's spin on it, which is not always fair, and which feeds the same
  reputation systems as everything else.
- **The player is a source too.** What the player does in front of
  witnesses can become news; what they do unseen becomes rumour (Part 2).
  The gap between the two is a system the careful player learns to use.

### 7.2 Events that develop

World events are not popups. Under `living_world_developing_events`, an
event has a **life**: it *starts*, *develops* over in-game days, and
*resolves* — and the resolution leaves the world different.

- **Arcs.** A storm does not end when the rain stops: there is damage, a
  cleanup, repairs on real buildings over real days, a memorial where
  someone was lost, a reopened bridge with a small ceremony the crowd
  attends. A blackout arc runs fault → dark days → crews → power → a
  neighbourhood story. A business opening runs shutters-up → first crowds
  → a fixture of the street.
- **Consequences that persist.** Prices move (a flooded market district's
  food costs more until the stalls are back), opportunities open (repair
  work, cleanup work, a vacant pitch), places change state and *stay*
  changed until something changes them again.
- **Feeding the existing rules.** Where a developing event is a disaster,
  the existing disaster layer owns it end to end — alerts, evacuation
  guidance, flood rules (`disaster_events_world`,
  `weather_evacuation_guidance`) — and this layer supplies the before
  (foreshadowing, news build-up) and the after (recovery, memory). Ambient
  events (Part 5) can *seed* developing events; developing events never
  silently escalate into disasters without the disaster layer's own rules
  firing.

### 7.3 Climate change: the world ages with you

The slowest layer of all, and the one that makes a lifetime feel like one.

- **Drift, not switches.** Each world's climate profile (world-weather
  pass) **slowly shifts across in-game decades**: seasons creep earlier or
  later, summers run hotter, storm patterns change their habits, winters
  soften in one world and sharpen in another. The drift is slow enough to
  live inside and fast enough, across a life, to notice: the snow your
  character played in as a child is rarer where their grandchildren play.
- **The sea nibbles.** Sea level creeps at low coastal districts over
  decades — a promenade that floods at spring tides now, a causeway
  (already built) whose approaches get wet years before its deck does.
  This **moves the map of what is low-lying** — slowly, over a lifetime —
  while the flood rule itself never changes: everyday roads stay dry, and
  water rises only where and when the water rules say so. Districts adapt
  the way real places do: raised walkways, flood gates, a market that
  moved uphill a generation ago and a grandfather who remembers when it
  was by the water.
- **Drought where drought belongs.** Rain belts drift too: a farm world
  watches its wells and its summers, and its living layer — crops,
  markets, tempers, prices — answers.
- **Rebirth and eras show the contrast.** Solo's design lets a life be
  lived again with memory (`rebirth_memory`), and lets the player travel
  the eras. The climate layer is what makes the same street in two
  centuries feel honestly different: not a reskin, a history. The world
  your character grows old in is not quite the world they were born in —
  and the game keeps the receipts, in the news archive (7.1) and in the
  mouths of elders in the crowd (Part 2).

---

## Part 8 — Daily-life activities: places aren't scenery

Solo's rule for this part, and the rule the whole layer answers to:
**places aren't scenery — if it's in the world, you can go in and do the
thing.** The build already counts **784 enterable buildings**; Parts 1–7
filled them with people, life, and news. This part designs two everyday
activity systems that run through those doors — getting dressed and getting
fed — in the spirit of the older games Solo named: ordinary activities,
fully playable. Both systems cross-reference the needs panel
(`sims_needs_panel`) rather than duplicating it.

### 8.1 Clothing: a real clothing system

- **Bought, not conjured.** Characters wear realistic clothing, and they
  get it the real way: **clothing stores you walk into**, browse, try on,
  and buy from. Different shops carry different styles at different prices
  **per district and per world/era** — the living profile (Part 3) sets the
  stock: a workwear district, a fashion district, a 90s world, and a future
  world do not sell the same clothes, and the prices say so.
- **A wardrobe at home.** What you own lives somewhere: a wardrobe at home
  where outfits are kept and assembled — **outfits for occasions**: work,
  formal, street, swim, cold weather. Dressing is a morning decision with
  consequences the world notices: the weather layer and the needs panel
  both read what you're wearing (swimwear in a cold world is a needs
  problem; a suit at a formal occasion is a standing answer).
- **The crowd wears the same system.** Crowd slots (Part 1) request
  clothing by district, era, weather, and role from the *same catalogue the
  stores sell* — so what the crowd wears is what the shops stock, and the
  world dresses itself consistently. A district's look is its shops, worn.
- **The first pieces already exist.** The twins' new suits built on the
  real-people branch are the **first wardrobe pieces of this system** —
  Ciro's and Rio's suits are items in this catalogue, with a shop, a price,
  and an occasion, not one-off models glued to a character.
- **What this adds over the existing keys.** `customization_deep`,
  `sims_clothing_eras`, and `sims_accessories_tattoos` cover making and
  choosing looks. This system covers **owning, buying, wearing, storing,
  and being dressed by the world** — clothing as daily life, not only as
  character creation.

### 8.2 Food & restaurants: eating is a thing you do

- **Sit down and eat.** Restaurants, diners, and cafés you actually
  **enter, sit down in, order from a menu, and eat** — and food carts
  (whose street side is `street_life_vendors_markets`) for eating on the
  move. Eating **refills the hunger need** in the existing needs system
  (`sims_needs_panel`) — by how much, and how well you feel after, depends
  on what you ordered and where you ordered it.
- **Cuisines per district and world.** The harbour district eats fish; the
  farm world eats what it grows; an era world eats its era; the future
  world eats whatever the future eats, and the old-timers complain about
  it. A menu is the district profile on a card.
- **Takeaway, groceries, home cooking.** Shops and markets sell food to
  carry — a takeaway eaten on a bench is street life (Part 6) with lunch —
  and **groceries for home cooking**: a kitchen, ingredients, and a meal
  you made, its quality set by skill and what you bought. Home cooking is
  how a household's fridge, budget, and evenings become gameplay.
- **Your own place serves real customers.** Owning and running a
  restaurant is already in the business design
  (`own_and_run_businesses`); this system is what makes it *real*: the
  crowd (Parts 1–2) comes in, sits, orders, eats, pays — and reviews you
  afterwards in rumour and feed (Parts 2 and 7). A restaurant with no
  dining system is a building with a till; with one, it's a living
  business.

### 8.3 Disguise escape: change your look, lose the law

The clothing system meets the wanted system, in a mechanic from the older
games' spirit, implemented Armyverse's own way:

- **The move.** The cops are on you. You break away, duck into a **clothing
  store — or any store that sells things you can change into** — and
  **change your look**: new outfit, and hat/hair where the system supports
  it (8.1). You walk out a different-looking person, and the search is
  looking for someone who no longer exists.
- **Police work from a description.** The wanted system
  (`gta_wanted_heat_system`, PR #37) already tracks what the law is looking
  for: **outfit, vehicle, look**. Changing the look **rewrites the
  description** — heat doesn't vanish, but it is now pinned to a person who
  isn't on the street anymore, and it cools the way the wanted rules say a
  cold trail cools.
- **It doesn't work if a cop watches you go in.** A witnessed entrance
  keeps the description pinned to the store — officers outside a door they
  saw you enter will simply wait, and the store becomes the trap. Break
  line of sight *first*; the disguise only spends the description you
  actually escaped with.
- **A bigger change beats a small one.** Full outfit plus hat/hair sheds
  most of a description; swapping only a jacket sheds a little. The system
  prices the change honestly, piece by piece.
- **Higher wanted levels search harder and longer.** At high heat the
  description is fresher, more units hold it, and checkpoints compare
  faces, not just clothes — a look change buys distance and time, not
  amnesia.
- **Look + vehicle together is strongest.** Change your outfit *and* your
  car and the description has almost nothing left to hold; either alone
  leaves the other half of it working.
- **Stores are real places with real people.** Staff and customers inside
  are witnesses under the crowd rules (Part 2) — a change made in front of
  a shopkeeper is a rumour with a source — and a store you have robbed
  remembers you differently from one where you're a regular.
- **Scope.** This pass registers the mechanic and its rules. It does not
  duplicate the wanted system: `gta_wanted_heat_system` owns heat; the
  clothing keys (8.1) own the wardrobe; `daily_life_disguise_escape` is
  the bridge between them.

---

## Part 9 — Fame, style, and being anyone

### 9.1 Fame: you can become a superstar

Solo's addition: **you can become famous — a superstar.** The fame and
reputation *system* already has its design key
(`sims_franchise_fame_reputation` — fame points, perks and quirks,
reputation, kept distinct from underworld respect). This part does not
duplicate it. What this pass adds is **fame as a living-world phenomenon** —
what celebrity is like when the world is alive:

- **Rise paths.** Fame is earned by doing the thing, in the world: **music**
  (from busking, Part 6.4, to booked stages), **acting**, **streaming**,
  **sports**, and **business** (the restaurateur the whole city queues
  for). Each path feeds the same fame system from a different life.
- **The street knows you.** Fans are crowd members (Parts 1–2): they
  **recognise you in the street**, ask for **photos and autographs**, form
  a small crowd that forms a bigger one. Recognition scales with fame and
  place — unknown in a far district, mobbed outside your own club.
- **Paparazzi.** An ambient-event class in the Part 5 family: photographers
  outside your home, your restaurant, the club door — flashbulbs as
  weather, and a feed (Part 7) that pays for what they catch.
- **Coverage.** The news layer (Part 7) covers the famous the way it covers
  storms: your premiere is a bulletin, your opening is a segment, your
  scandal is a *developing event* with a week of follow-ups. Fame and news
  are the same system seen from two sides.
- **Perks.** Doors open: the best table (8.2), the club door without the
  queue (6.3), invitations, prices, introductions — the world smoothing
  itself for a face it knows.
- **Problems.** Privacy dies in proportion: strangers film your lunch,
  your address is a rumour with a map pin, and **stalkers** exist — an
  ambient event with teeth, handled by the crowd and witness rules, scary
  the way the real thing is scary for the person living it. And
  **disguises matter more**: for the famous, `daily_life_disguise_escape`
  stops being only an escape from the law and becomes a daily tool — a
  famous face changes clothes and hair to buy milk in peace, and the
  description rules (8.3) run in their favour for once.
- **Fame fades.** Stop working at it and the recognition cools: fewer
  phones raised, the feed forgetting, the window table going to someone
  newer. Fame is a job you keep or lose — which is what makes the rise
  worth playing twice, in two different lives (Part 3, `rebirth_memory`).

### 9.2 Ride in style: the passenger luxury tier

Above the taxi service (Part 4) sits the tier the rich and famous ride in —
registered here as **things you can ride**, in the same passenger spirit:

- **Helicopters.** Book or charter a helicopter ride: rooftop pads and
  helipads, city tours, fast cross-city hops as a **passenger** — the
  traffic of Part 4 shrunk to ribbons below you. (Flying one yourself is
  the existing `air_travel` design; this is the seat in the back.)
- **Limousines.** Hire a limo **with a driver** — the taxi service's higher
  tier: the same hail/book logic (`living_world_taxi_service`), a different
  car, a different price, and a driver who opens doors, waits, and keeps
  secrets as a professional matter.
- **Ownable, later in a life.** A character who gets rich — or famous
  (9.1) — can move from hiring to **owning**: the limo with a driver on
  staff, the helicopter with a pilot, or a licence of their own under the
  flying design. Ownership runs through the existing property and business
  systems; this key registers the *riding*, and the arriving.
- **Per world.** The luxury tier wears the world's form: the future
  world's sky-limo, the old world's grand tourer with running boards, the
  island world's seaplane tender. Style is a profile, like everything else
  in this pass.

### 9.3 Be anyone: the promise this pass serves

Solo's standing headline for the whole game: ***"you could be any type of
person you want to be inside the game"*** — in Solo's own words, *a GTA
type Sims*: the Sims' breadth of lives, lived in a GTA-style open world.

The lives themselves are already designed, and this pass does not
duplicate them: `life_paths` (family, real jobs, criminal empire,
president, mafia leader, world ruler, alien takeover, space travel, hero
paths, animal tamer, doctor — and rebirth with memory), `side_careers`,
`sims_franchise_active_professions`, the business systems, the crime
systems, and now fame (9.1). **What this pass adds is the world those lives
are lived in.** The superstar is recognised because the crowd exists. The
character down on their luck is helped — or stepped over — because the
street layer exists. The restaurateur's room fills because dining exists.
The undertaker's funeral empties into a street that watches it pass. Be
Anyone is not one more system: it is the sum this whole pass serves — a
world alive enough that *anyone* is a life you can actually live in it.

**Gap scan, stated honestly.** Scanning the life-path design against this
pass's systems, the destiny space is already covered by `life_paths` and
its neighbours; the genuinely new registrations in this part are
fame-as-lived (9.1) and the luxury passenger tier (9.2). No filler keys
were added to make the list longer.

---

## Part 10 — Registered keys

All keys below are registered in `docs/features-config.json` with status
**planned** (📋), from Solo, as core base-game content. Priorities follow
the house pattern: P1 for the headline systems a first living-world build
would start with, P2 for their sub-systems.

**Living world core**
- `living_world_crowds` (P1) — ambient crowds: every type of person,
  walking every district.
- `living_world_crowd_life` (P2) — crowd daily life: routes, gathering
  spots, reactions, rumours.
- `living_world_per_world` (P1) — the per-world living profile: each world
  alive in its own way.
- `living_world_taxi_service` (P1) — taxis: hail, ride, fare, drive, own.
- `living_world_traffic_rhythms` (P2) — buses/coaches, rush hours,
  crossings and stops.
- `living_world_ambient_events` (P1) — the ambient event engine.
- `living_world_alien_abductions` (P1) — the headline ambient event.

**Street life**
- `street_life_layer` (P1) — the general real-life street-life layer.
- `street_life_stray_animals` (P1) — strays from SpriteHollow's roster.
- `street_life_adopt_strays` (P2) — feed, help, adopt a stray.
- `street_life_down_on_luck` (P1) — people down on their luck, present and
  human.
- `street_life_kindness` (P2) — give money/food; kindness the world
  remembers.
- `street_life_shelters` (P2) — shelters and soup kitchens: enter, help,
  and the road back.
- `street_life_nightlife` (P2) — clubs: venue, dancer job, ownable
  business, systems level.
- `street_life_vendors_markets` (P2) — vendors, food carts, market stalls,
  newspaper sellers.
- `street_life_performers` (P2) — buskers and street performers.
- `street_life_everyday_people` (P2) — queues, joggers, dog walkers, kids
  playing, benches and cafés.
- `street_life_city_workers` (P2) — delivery riders, mail carriers,
  roadworks and utility crews, street cleaners.

**News & the changing world**
- `living_world_news` (P1) — in-game news across radio, TV, and the feed.
- `living_world_developing_events` (P1) — events that start, develop, and
  resolve with consequences.
- `living_world_climate_change` (P1) — climate drift across a lifetime,
  including the creeping sea and the moving low-lying map.

**Daily-life activities**
- `daily_life_clothing_system` (P1) — clothing stores per district/world,
  realistic clothes, the crowd dressed by the same catalogue.
- `daily_life_wardrobe_outfits` (P2) — the home wardrobe and occasion
  outfits: work, formal, street, swim, cold weather.
- `daily_life_dining` (P1) — enter, sit, order, eat: restaurants, diners,
  cafés; hunger refilled by real meals.
- `daily_life_groceries_cooking` (P2) — takeaway, groceries, and home
  cooking.
- `daily_life_disguise_escape` (P1) — change your look in a store and the
  wanted description loses you; the bridge between clothing and
  `gta_wanted_heat_system`.

**Fame, style & being anyone**
- `living_world_superstar` (P1) — fame lived in the living world: fans in
  the crowd, paparazzi, news coverage, perks, problems, fading — built on
  `sims_franchise_fame_reputation`, not duplicating it.
- `living_world_ride_in_style` (P2) — the passenger luxury tier:
  chartered helicopters, hired limousines with drivers, ownable later in
  a life.

**Honest scope note.** This pass is design and registration only — no
gameplay code. The crowd *look* depends on the real-people proof's verdict
(Part 1.2): this pass designs the system that real people will walk in, and
deliberately settles nothing about how those people look. Priorities are a
build order suggestion for Solo, not a promise of dates.

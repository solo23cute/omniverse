# Landmark Tours, Church & Family Life, and Robbable Places — Armyverse: No Limits Design Plan

**Status: official design plan for Armyverse: No Limits (Godot,
single-player).** This document designs the **life of places** — the layer
that turns Armyverse's enterable buildings from rooms you can walk into
into places you *do things in, with other people*: guided tours of the
great buildings, the people you meet on them, church as a weekly thing a
life actually does, activities a family does together, and — because a
world you can enter is a world you can rob — the crime side of all those
places, including the loop Solo named: robbing Peter to pay Paul. It
registers its systems in `docs/features-config.json`.

It builds directly on the living-world pass (`docs/LIVING-WORLD.md`):
crowds and crowd life (Parts 1–2), the per-world living profile (Part 3),
ambient events (Part 5), street life and kindness (Part 6), the news layer
(Part 7), and daily-life activities (Part 8). It also builds on the
buildings work (the glass/interiors pass: the presidential residence, the
government row, mansions and mafia houses as real, enterable, see-inside
buildings), the relationship and family machinery
(`sims_relationship_family`), the money systems
(`sims_banking_economy`, `gta_loot_fencing`), and the crime systems
(`gta_wanted_heat_system`, `rob_businesses`,
`gta_burglary_night_runs`). **This pass designs occasions and targets,
not parallel systems** — where a system already exists, this document
says so and uses it.

Solo's direction (2026-12-26), in three parts:

1. *The world principle, restated:* "Because this is a world — it's not
   just a level, it's a world. So you can travel all over the world, make
   all different real-world buildings inside of this game that you can
   actually travel and enter — these buildings — and **meet people and
   take tours, like you would do in real world.**"
2. *"Make it where you can actually **go to church as a thing**. And
   different things like that. You can do **different things with your
   family**. And a whole bunch of stuff."*
3. *The crime side:* "**And you can rob them.**" — "Rob Peter to pay
   Paul type thing." — "Like Robin Hood, in a way." — "Or you can launder
   it and clean your money."

## Solo's standing rules (apply to everything in this document)

The standing rules of the living-world pass apply in full and are not
repeated here: everything is **core base-game content** (Armyverse has
no add-on packs — nothing in this document is framed as one),
**single-player only**, **everything original** (real-world tours,
churches, and great houses are the *principle*; every building, route,
institution, and name here is Armyverse's own), and the people-look rule
(this pass designs systems for people, never a people look).

Two rules specific to this pass:

- **Places aren't scenery, continued.** The living-world pass ruled that
  if it's in the world, you can go in and do the thing. This pass adds
  the social half: if it's in the world, **other people are doing the
  thing there too** — and you can meet them doing it.
- **The crime is the world's, not a mode.** Robbing a place is never a
  separate minigame bolted onto it. A church is a church that can be
  robbed; a mansion is a home that can be robbed; the same doors, people,
  witnesses, and standing systems answer both the visit and the robbery.

---

## Part 1 — Landmark tours: see the great buildings the way people really do

The real world has a way of showing you its great buildings: you join a
tour. A guide, a group, a route, a rope you don't cross. Armyverse's
landmarks work the same way.

### 1.1 How a tour works

- **Scheduled, on the world clock.** Every tourable landmark runs tours
  at set times — posted on a board at the door, listed on the phone, and
  carried in the news layer's listings (`living_world_news`). Tours are
  part of the building's week the way services are part of a church's
  (Part 3): miss the start and the tour leaves without you; the next one
  is this afternoon, or tomorrow.
- **The meeting point.** The group gathers where real groups gather —
  the front steps, the lobby, the gate lodge. Arrive before the start,
  join the group, and the tour begins when the guide begins.
- **The guide.** A named NPC whose job this is — guiding is work in the
  career systems, with shifts, a route they know by heart, and a patter:
  the things they point out at each stop, the story of the room, the
  answer they give the question everyone asks. Guides have personalities
  and off-days; a great guide is a small local celebrity
  (`living_world_superstar` at street scale), and the same guide runs
  the same tour all season, so a repeat visitor is recognised (Part 2).
- **The group.** Fellow visitors drawn from the crowd system
  (`living_world_crowds`, visitor role, near-ring behaviour): tourists
  from other districts and other worlds, locals who finally came,
  a school group with a teacher keeping count, a couple on a date, an
  elder who has taken this tour every year since before the guide was
  born and corrects the patter. The group walks, gathers at stops, looks
  where the guide points, murmurs, photographs.
- **The route.** Through the **public rooms** in a designed order — the
  hall, the state rooms, the gallery, the stairs you're allowed on —
  with doors that open for the tour and close behind it. Stops are
  places: the group halts, the guide talks, the player can look freely,
  ask a question (landmark lore, directions, rumours — the Part 2 talk
  level of the living-world pass, in its best setting), and move on with
  the group or drift (1.3).
- **The end of the tour.** Tours end where real tours end: back at the
  meeting point, or **out through the gift shop** — a real shop space at
  the exit selling the landmark's own souvenirs (postcards, models,
  books — items in the existing clutter/clothing catalogues), with a
  café where the group disperses into the crowd it came from. The guide
  says the closing line, thanks the group, and goes to lunch. The world
  continues.
- **Free and ticketed.** Civic buildings run free tours — city hall, the
  courthouse's public side: the building belongs to everyone and the
  tour says so. The presidential residence and the great estates are
  **ticketed**, priced through the existing money systems
  (`sims_banking_economy`), with the real world's wrinkles: cheaper on
  quiet days, free for children and for the district's own residents on
  the day the district is proud of, dearer when a famous resident is in
  the news. A ticket is bought at the door or on the phone; a tour is
  also a **business-shaped operation** — for an estate the player owns,
  tours are income and reputation under the own-and-run systems
  (`own_and_run_businesses`).
- **Per world and era.** The tour system wears the living profile
  (`living_world_per_world`): a castle tour in the medieval kingdom
  world, a ruins walk in an adventure world, a hover-era monument tour
  with the guide on a floating lectern — same system, world's own form.
  Vacation tours at destination worlds stay with
  `sims_franchise_getaways`, and seeing the city from a helicopter stays
  with `living_world_ride_in_style`: this system is the tour **on foot,
  inside the building**, which neither of those covers.

### 1.2 The tourable set — what runs tours, and when

A building joins the tourable set **when its public rooms exist** — the
set is honest about the build, not aspirational about the map.

- **At the system's launch:** the buildings the current building passes
  are already making real — **the presidential residence** (the
  flagship: the full route, the most stops, the strictest ropes),
  **city hall**, **the courthouse**, **the federal building** (the
  government row as one visiting district), and **the great houses** —
  mansions and estates the district profiles flag as landmarks,
  **including the mafia estates**: a crime family's house running public
  tours on legitimate days is exactly the kind of respectable-front
  theatre the family would maintain, and the tours are genuinely good —
  the family's legitimate pride is real even where its money isn't.
- **Later, as their interiors land:** churches in visiting hours
  (Part 3.1 — a different, quieter mode than a service), the stadium,
  the university, the transit depot and the great station, era-world
  landmarks (the castle, the ruins), and working landmarks the public
  really does tour — the harbour, the observatory, the big market hall.
  Each joins by gaining public rooms and a route, not by a flag in a
  menu.
- **Never tourable, honestly:** private homes (they're burglary's
  territory, Part 5, not tourism's), workplaces with no public side, and
  anywhere whose story requires it closed. The set has edges because
  real sets do.

### 1.3 On your own: wandering the public areas

A tour is not the only way in. Most tourable landmarks keep **public
areas open outside tour times** — the lobby, the gardens, the public
galleries, the great hall in its open hours. Wandering is free where the
tour is ticketed, and quieter: you get the rooms without the guide's
knowledge, the stops without the stories, and whoever happens to be
there (Part 2) instead of a group. Some rooms open **only** on the tour
route — the rope is the difference between the ticket and the pavement,
which is what makes the ticket worth anything.

### 1.4 Restricted areas, and sneaking

Every tourable landmark has a second building inside it: the **staff
side** — offices, private apartments, vaults, kitchens, staff corridors,
the rooms the rope exists to keep you out of.

- **The boundary is legible.** Staff doors, uniformed staff, guards at
  the two or three posts that matter, cameras where the building's era
  has them. The world tells you plainly where the public building ends.
- **Slipping the rope** — drifting off the route, ducking a staff door —
  is trespass, answered by the existing systems, not a new one: seen by
  staff or a camera, you're **escorted out**, the visit ends, and the
  institution remembers (a ban measured in weeks, and a standing mark
  with that institution). Unseen, you can look — and looking is all
  that wandering a restricted area is, until it becomes taking, which
  is Part 5's business and the wanted system's (`gta_wanted_heat_system`,
  descriptions and witnesses under the crowd rules).
- **The honest gradient.** The game prices curiosity and crime
  differently, the way the real world does: over the rope is a warning
  and an escort; in the vault is a police matter. The gradient is the
  design.

### 1.5 The president's house: when the landmark is yours

The residence is the tourable set's flagship — and, on the president
path (`life_paths`), it is also **your house**. Both facts run at once,
and the collision is designed, not avoided:

- **You live on the private side** (1.4's restricted area is your home),
  and **the tours keep running downstairs** — on schedule, through your
  public rooms, while your life goes on above and behind them. You can
  hear the guide's voice through the floor at breakfast. This is not a
  cutscene; it is the building's week, and you are in it.
- **Meeting your own tour.** Cross the hall at the wrong moment and
  you're in the group photo. The designed responses are the human ones:
  wave and be waved at (the news carries it, kindly), slip away unseen
  (staff cover for you — they are your staff now), or **join your own
  tour in disguise** and hear what the guide says about you
  (`daily_life_disguise_escape`, used for joy instead of escape — the
  description rules run in your favour for once, as they do for the
  famous).
- **The president's hand on the tours.** The resident sets policy:
  open more rooms (standing rises with the public, falls with the
  security staff), close the tours entirely (the news notices, the
  district's pride notices, the gift shop staff lose their jobs into
  the crowd system), host the school groups personally. The residence
  is the one landmark whose tour is a governing decision.
- **The same shape, smaller, for the estate owner:** come to own a
  great house — or rise in a family that has one — and its tours become
  your income, your front, and your occasional problem (a visitor who
  photographs the wrong corridor is 1.4 played against you).

---

## Part 2 — Meeting people: tours are where strangers become someone

Solo's principle for this pass is social: you travel, you enter, you
**meet people**. The living-world pass built the crowd and its talk
level (`living_world_crowd_life` — a greeting, a rumour, a direction).
This part designs the **occasions** where that talk grows into knowing
someone — and a tour is the strongest occasion the real world offers:
a small group of strangers, an hour together, nowhere else to be.

### 2.1 The meeting machine

- **The group is small and named.** A tour group is a handful of
  visitors, each a full NPC under the crowd rules — a name, a home
  district (or world), a reason for being on this tour, a temperament.
  Not a crowd ring: a *party*, at the size where conversation happens.
- **The walk gives it time.** Tours are built from talk-sized pieces:
  the wait at the meeting point, the slow room, the stairs, the stop
  where the guide talks long enough for the visitors to talk to each
  other. Conversations start the way they really do — a shared look at
  the thing the guide is pointing at, a question overheard, a kid
  saying the quiet part.
- **The staff are people too.** The guide (1.1), the ticket clerk, the
  guard who has heard every joke about the rope, the gift-shop keeper,
  the residence housekeeper who knows where the real history happened
  and corrects the guide in a whisper. Staff are workplace NPCs in the
  career systems with routes home (crowd life, Part 2 of the living
  world) — the landmark is their workplace, and meeting them there can
  continue anywhere the world continues.

### 2.2 From a chat to a contact

Nothing here is a new social system. Meeting deepens along the rails
that already exist:

- **Talk** runs on the crowd talk level (greeting, rumour, direction) —
  plus the landmark's own topics: the room, the story, the view.
- **Acquaintance** is a memory: `sims_emotions_memory` records the
  meeting on both sides ("met on the residence tour", "the guide who
  knew about the fire"), and a memory is what makes the *second*
  meeting different — the guide who recognises you next season, the
  visitor from the tour who nods at you in a market two districts away.
- **Contact** is `friend_activities`' territory: a person met can
  become a contact — someone you can call, meet again, do activities
  with (Part 4's catalogue, with friends as well as family) — with the
  perks and texture that system already designs.
- **More** is `sims_relationship_family`'s territory: attraction,
  dating, and everything downstream run on that machinery wherever the
  meeting happened. A tour is a famously good place to meet a future
  spouse, and the game does not waste that: it just uses the same
  systems as a meeting anywhere else, in a better room.
- **The group can stay a group.** Sometimes the souvenir is the group
  itself: a tour party that clicks becomes a loose circle — they meet
  at the café after, they appear at the same landmarks on the same
  days, a school group has a teacher and a class that ages
  (`sims_franchise_generations_aging`). The world is allowed to make
  friends out of strangers without the player's management.

### 2.3 Who you meet, honestly

The design promises **occasions, not scripts**: no tour is guaranteed
a romance, a patron, or a plot. What the system guarantees is the
real-world odds — named people, shared time, a reason to talk — and
lets the existing systems roll them. A famous visitor on your tour
(`living_world_superstar`) is an ambient beat, not a promised selfie;
a future business partner in the gift-shop queue is
`own_and_run_businesses`' luck, not a quest marker. Meeting people is
designed the way the living world designs everything: the world
provides, the life decides.

### 2.4 Beyond tours

Tours are this part's headline, not its boundary. The same meeting
logic — named people, an occasion, shared time — is what Part 3's
congregation and Part 4's family activities run on, and what the
living world's gathering spots were already doing at street scale.
This pass registers the **tour social layer** as its own key because
the tour is the one occasion the game *schedules*: it is the reliable
place a new character in a new city can go to start knowing people,
and the design treats it with that weight.

---

## Part 3 — Church: a place you go, a thing you do

Solo's direction was plain: *"make it where you can actually go to
church as a thing."* Not a backdrop with a steeple — a building with a
week in it, a congregation with names in it, and a service a character
can sit through the way they sit through a meal (`daily_life_dining`):
by going there, at the time it happens, with the people who are there.

### 3.1 The building and its week

- **Enterable, like everything.** Churches — houses of worship
  generally, in every district style the living profile supplies — are
  enterable buildings. Outside service times the doors stand open in
  the day for **quiet visiting**: sit, look, light nothing, talk to
  whoever keeps the place. (Visiting hours put landmark churches in
  the tourable set's later list, 1.2 — the quiet mode, not the guided
  one.)
- **The week has a shape.** A main service on the world's rest day
  (morning, the big one), a smaller midweek service, choir practice
  one evening, and the hall's community life between: a noticeboard
  with real notices (jobs, lost pets, rooms — the shelter's board's
  respectable cousin), classes, suppers, the food-bank rota. Service
  times run on the **world clock** and are posted at the door; in
  districts with bells, the bells are street life (Part 6.4 of the
  living world) — the sound of the hour belonging to someone.
- **The building keeps state.** Flowers from Sunday's wedding still
  there on Tuesday (Part 3.4); chairs stacked after the supper; the
  roof fund's thermometer poster filling over months
  (`living_world_developing_events` at parish scale). A church is a
  place the changing world changes slowly and personally.

### 3.2 Attending a service

- **Go in, take a seat, sit through it.** Attending is an activity
  with a length: arrive before the start (or slip in late — the
  congregation notices, mildly and accurately), sit among the
  congregation, and the service runs its course in compressed time
  like other attended things. You can leave early. Nobody stops you.
  The world just knows.
- **Alone or with your people.** Go by yourself, bring the family
  (Part 4 — a child fidgeting through the long reading is a family
  memory in the making), sit with a friend you met there (3.3), or
  stand at the back because the twins' story has brought Ciro to a
  church at a strange hour and the doors were open.
- **What it gives a character** is what it gives a person: a weekly
  rhythm a life can be built around; a room where grief is carried
  properly (the emotions system, `sims_emotions_memory` — peace,
  comfort, guilt, resolve, as moods with inertia, earned by showing
  up); standing **in that community** (3.3); and the congregation's
  knowledge of you, which cuts both ways for a character with a night
  life.
- **What it never is:** a belief meter. The game tracks attendance,
  community, and memory — **never faith as a stat, never a preaching
  mechanic**, no sermon minigame, no score for believing. A saint and
  a syndicate head can hold the same hymnal; what the congregation
  makes of either of them is the standing system's business, and the
  minister's private opinion is an NPC's, not a rule's.

### 3.3 The congregation: the social anchor

- **Named regulars.** The congregation is drawn from the crowd system
  with the worshipper role given a home: the same faces each week,
  in the same rough seats, aging with the district
  (`sims_franchise_generations_aging`). The elder who has the seat by
  the pillar and will out-stare anyone who takes it; the family with
  the twins in matching coats; the newcomer standing where you stood
  your first time.
- **The minister is a person.** The congregation's leader is a named
  NPC with the job in the career systems — and a life around it:
  visiting the sick (the hospital's world, `working_hospital`,
  touching this one), marrying the district and burying it (3.4),
  knowing everyone's name and most of their business, carrying some
  of it the way the undertaker carries his.
- **Meeting people, weekly.** Church is Part 2's meeting logic in its
  strongest form: **repeated, scheduled, name-learning contact**. The
  tour gives strangers an hour; the congregation gives a neighbourhood
  a lifetime. Contacts made here (`friend_activities`) come with the
  community attached — you don't just know Marta, you know Marta's
  pew, Marta's daughter, and what the street says about both.
- **Kindness has an address here.** The living world's kindness system
  (`street_life_kindness`) gets its home parish: the collection for a
  family whose earner is in hospital, the food-bank rota the player
  can join, the quiet word that finds a character work or a room.
  Helping runs through the same small-interaction rules as the street
  — no reward screen; the reward is the community being the kind of
  place where it mattered, and remembering who made it so. The shelter
  (Part 6.2 of the living world) is this system's street sibling, and
  the two know each other: the congregation funds the shelter's
  suppers, and says so on the noticeboard.

### 3.4 Life events at church — cross-referenced, not duplicated

The two great church events already have their machinery elsewhere in
the design stack. This pass gives them their **church form** and
designs nothing twice:

- **Weddings.** The marriage machinery is
  `sims_relationship_family`'s (attraction, dating, marriage). The
  wedding *day* — the venue dressed, the guests in their occasion
  outfits (`daily_life_wardrobe_outfits`), the service, the street
  outside full of rice and horns — is the big-day design named as
  **gap #5 of the expansion-content survey**, cross-referenced here:
  a church is that system's most natural venue, alongside the hall,
  the garden, and the beach, and a church wedding runs the day through
  this building's rooms and this congregation's help. The ambient
  catalogue's "a wedding leaving a hall" (living world, Part 5.2) is
  this event seen from the street; the church form is the same event
  from the inside.
- **Funerals.** The machinery is `sims_franchise_afterlife_endings`
  (funerals you plan and attend, with real grieving; wills; the
  undertaker profession played actively), and its process depth —
  reporting the death, the medical examiner, the funeral home, the
  service, the closure — is the **death-process design from the
  realism-mods survey**, cross-referenced here. A **church funeral**
  is that process in its church form: the service in the church with
  the congregation carrying the family's grief, the committal after,
  the hall's tea after that. And it is **Ciro's day job from the
  inside** — the Blue Undertaker arranging a funeral in a church he
  also, some Sundays, just sits in (3.2) is the twins' design working
  as intended, not a special case.

### 3.5 Flavours, not sermons

Congregations vary the way districts do — **flavour, carried by the
living profile**: the harbour chapel with the fishermen's memorial
wall; the old district's grand church with the famous choir; the
storefront congregation above a laundrette, loudest in the city; the
medieval world's rival churches (already placed by
`sims_franchise_world_medieval_kingdom`); future-world and alien-world
forms in those worlds' own idioms. Different music (the world's own
composers — original, always), different dress, different suppers.
**Same systems.** The design is respectful the way the game is
respectful about hospitals and shelters: real places, where real life
happens, designed at the level of the life and never at the level of
the doctrine.

---

## Part 4 — Family activities: different things, with your family

Solo: *"you can do different things with your family."* The family
itself — who they are, how they come to be, what they mean — is
`sims_relationship_family`'s machinery, and the parenting/values depth
is the surveys'. This part designs the **shared activities**: the
things a character does *with* their family, as playable occasions
that the family systems remember. Family is not a menu. It is what
you did together, accumulated.

### 4.1 The catalogue

- **Church together** (Part 3) — the week's anchor outing: the family
  in its row, the kids learning the long quiet, the grandparent who
  insists on the early service and the one who'd rather the late.
- **Meals out together** — `daily_life_dining` with the family at the
  table: ordering for a child, a grandparent's story told for the
  fortieth time and heard properly for the first, the bill as a small
  family ceremony of who pays this time.
- **A family tour** (Part 1) — the tourable landmarks taken as a
  family: the guide pitches to the kids without dumbing down for the
  adults, a child asks the question the whole group was thinking, the
  residence's great hall is where your daughter decides she'll live
  in a house like this. A family tour is a tour (Part 1) and a family
  activity (this part) in the same hour, and both systems take their
  notes.
- **Park and pond days** — the nature areas as family ground: a
  picnic on the grass, feeding the ducks at the pond, a ball, the
  stray dog that adopts the children for an afternoon (street life,
  Part 6.1 of the living world, from the family's side), the long
  way home because nobody wants the day to end.
- **Visiting relatives** — travel as a family activity: the drive or
  the train (`intercity_travel`, the rideable transit) to a relative's
  home in another district or another world, where the visit itself —
  the meal, the news, the old stories, the kids under a different
  roof — is the activity, and the journey is its first half.
- **Events together** — the ambient world's occasions taken as a
  family: market day, the match, the festival, the meteor shower on
  the hill with a blanket and a flask (living world, Part 5). The
  world provides; the family attends; the memory is shared property.
- **The quiet ones** — a walk after supper, a drive with family
  passengers who talk (the passenger systems of the living world,
  Part 4, with the people who matter in the seats), helping a kid
  with the thing they're making. Not every activity is an outing;
  the catalogue includes the small change.

### 4.2 What doing things together builds

- **Closeness, in the family system's own currency.**
  `sims_relationship_family` tracks the bonds; shared activities are
  how bonds are *fed* — regularly, in small amounts, with the
  compounding the real thing has. A single grand gesture is worth
  less than the pond days, and the system prices it that way.
- **Memories the family shares.** `sims_emotions_memory` holds them
  jointly: the tour where it rained, the service where the baby
  sang back at the choir. Shared memories are conversation fuel for
  decades of in-game life — and across `rebirth_memory`, they are
  part of what a remembered life is *made of*.
- **Children are raised by afternoons.** The parenting design (the
  surveys' character-values machinery) reads its inputs here: what
  a child did with their family is a large part of who the adult
  turns out to be. The pond at five is the driving lesson at
  seventeen is the parent at the residence tour with their own kid,
  telling the story wrong in the good way
  (`sims_franchise_generations_aging`).
- **Absence is tracked as honestly as presence.** The systems notice
  the empty chair the same way they notice the full one. This is the
  arithmetic under **Rio's fork**: family chosen is not a dialogue
  option in his story — it is a calendar of pond days and services
  and meals, kept or not kept, and the ending reads the calendar.
  And the standing rule holds in full: **a criminal past never locks
  any of this** — the father with the night life sits in the same
  pew, and the game lets the family, not the record, decide what
  he's worth.

### 4.3 Per world and era

The catalogue wears the living profile like everything else: a
medieval family's feast-day at the castle (Part 1's castle tour,
taken as kin), a farm family's market day as the week's summit, a
future family's sky-park afternoon, a prehistoric world's — honestly —
absence: family activity there is the fire and the hunt, under the
wildlife systems, and the catalogue says so rather than dressing a
caveman in a picnic. Same system; the world's own afternoons.

---

## Part 5 — The crime side of places: you can rob them

Solo, in the same breath as the tours: *"and you can rob them."* Of
course you can. A world where every door opens is a world where every
door is a decision. This part designs the crime side of the places
Parts 1–4 made visitable — **through the crime systems that already
exist, with no parallel system**: `gta_wanted_heat_system` owns heat,
descriptions, and the law's memory; `rob_businesses` owns robbing
businesses; `gta_burglary_night_runs` owns quiet house burglary;
`planned_heists` and `heist_planning` own the big operations;
`gta_loot_fencing` owns turning stolen things into money, including
the slow wash through businesses you own; `respect_meters` and the
reputation systems own what the world thinks of you. What this pass
adds is **the target set** — the new place families, priced honestly —
and **the two loops Solo named**.

### 5.1 The target table

Systems-level bands, tuned in build. **Take** is what a place
typically yields (cash, or loot under the fencing rules — stolen
goods are not money yet, `gta_loot_fencing`). **Risk** is getting
caught in the act. **Heat** is what the law brings afterwards.
**Standing** is what the world remembers, and by whom.

| Place | Typical take | Risk | Heat | Standing effect |
|---|---|---|---|
| **Church** (collection, office, poor box) | **Low** — a poor box is the poorest take in the game | Low–Med: a quiet building, but a congregation's eyes and a district's long memory | Medium | **Very high cost, very wide.** The city hears about it (the news carries it, Part 7 of the living world); the kindness ripples of Part 3.3 run *backwards* — a district that knew your decency now knows this, and knows it for years |
| **Mansion / estate** (a great house, toured by day) | **High** — valuables, art, jewellery: loot, fenced at fencing's prices | **High**: alarms, staff, guards, dogs (the strays of Part 6.1 have wealthy, employed cousins) | High | **Split**: the wealthy district closes ranks; the street's answer depends on whose house it was (5.4) |
| **Mafia estate** | **High** | **Very high**: the family is home, and the family is armed | Medium — the family prefers its own justice to the law's; being caught *by them* opens a different tree: debt, obligation, war (`turf_wars`, `empire_building`) | Underworld respect **up**; law heat only by witnesses |
| **Government building** (city hall, courthouse, federal) | **Low cash** — governments keep paper, not money. But paper can be loot: documents, seals, files — the fence's strangest inventory, and `heist_planning`'s material | **Very high**: guards, cameras, controlled doors — Part 1.4's restricted areas from the other side | **Very high**: the state answers personally and remembers officially | **Audacity.** The underworld and the news both notice; notoriety is fame's dark twin (`living_world_superstar`'s machinery, read backwards) |
| **The presidential residence** | Symbolic — the take is the story | Extreme | **Maximum** | The ceiling of the table: designed as a `planned_heists`-scale operation, never a smash-and-grab. It is in the table so the world is honest that the door exists — and what it costs |
| **Businesses** | `rob_businesses`' existing table | — | — | Unchanged; cross-referenced, not redesigned |
| **Private houses** | `gta_burglary_night_runs`' existing table | — | — | Unchanged; the night-run system already prices quiet houses |

Two design notes on the table. First, **the tour is the casing**:
a character who took the residence tour on Tuesday knows the route,
the stops, and which door the guide skipped on Friday night. The game
does not pretend otherwise — tour knowledge is real knowledge, and
staff (Part 2) may later remember a face from a tour group, which is
the description system working as designed. Second, **places
remember**: a robbed church's congregation, a burgled mansion's
staff, a government's security review (`living_world_developing_events`
— the robbery is an event that develops: investigation, repairs,
a neighbourhood story) all persist. Robbing a place changes the place.

### 5.2 Rob Peter to pay Paul: the debt loop

Solo named the oldest loop in the world: *"rob Peter to pay Paul."*
It is not a mission type. It is what the money systems do to a life
under pressure, and this section designs how it reads in play.

- **An obligation comes due.** The world's claims arrive on their own
  clocks: a loan payment (`sims_banking_economy` — loans, interest,
  debts that create story pressure), the household bills (the
  SNBank/Bills design from the realism-mods survey), rent
  (`sims_franchise_rentals_landlord`), a business's contracts, a
  gambling debt (`gta_casino_gambling`), a fence's advance — and the
  criminal claims: a racket's protection payment, an extortion
  demand, a debt to the family (the mafia survey's rackets and
  standing designs). And the honest claims: a child's school, a
  parent's care, a congregation's roof fund you promised. Paul is
  anyone the world lets you owe.
- **The choice is the world's, not a menu's.** When a payment looms,
  the exits are the life itself: **work it** (careers, side careers —
  slow, clean, sometimes not enough); **borrow** (a bank loan at
  banking's prices, a friend's loan — `friend_activities` contacts are
  people who can be asked, and asking costs something real — or a
  loan shark's worse loan, which is how Paul becomes Peter's worse
  brother); **sell** (loot, a car, a business share — the fence and
  the market take their cuts); or **rob** (5.1's table, at 5.1's
  prices). The game presents the deadline; the life presents the
  options; the player picks their poison with open eyes.
- **Robbing for a debt has a shape.** The take must become *payable*
  before the deadline, and the deadline does not care about your
  fence's schedule: cash is payable now but **hot**; loot must go
  through the fence (time, cut, and prices that fall when the heat
  is on) or be washed (5.3) — either way the clock is the third
  party at every negotiation. Pressure is not a flavour of this
  loop. Pressure *is* the loop.
- **The loop's other exits are designed too:** pay late (fees,
  standing, repossession pressure, the landlord's knock), default
  (the debt becomes a story — collectors, court, or the family's
  own collection, each in its system's idiom), or tell the truth
  (confess the hole to your family — `sims_relationship_family`
  prices honesty the way it prices pond days: sometimes the
  cheapest exit from the loop is the truth at the kitchen table).
  The game never lectures. **The world just keeps its books.**

### 5.3 The wash: laundering is the loop's middle step

Solo: *"or you can launder it and clean your money."* Dirty money is
the loop's core problem — Peter's money is recognisable — and
laundering is its designed middle step, built on the existing
designs, not a new one:

- **What dirty means** is `gta_loot_fencing`'s existing rule: stolen
  cash and goods are **loot, not money** — marked bills, known
  serials, a fence's discount for heat. The full dirty/clean money
  design — categories, traces, the wash — is **gap #6 of the
  crime & mafia survey** (dirty/clean money + laundering), and the
  wash's machinery already lives in the fencing key: loot sold
  through fences, and money **laundered slowly through businesses
  you own** (`own_and_run_businesses`) — legit fronts in the
  adapted-offline spirit the fencing design already states.
- **The wash in the loop.** Robbing Peter gives you dirty value;
  Paul must be paid in money that doesn't glow. Washing takes the
  two currencies of every crime economy: **time and a cut**. Your
  own restaurant or business washes slowly, cheaply, and at your
  pace — and ties the wash to a place with staff, customers, and
  books an auditor can read. A professional wash (the mafia
  survey's laundering services, the fence's back room) is faster
  and dearer, and now **someone else knows** — knowledge that lives
  in the world and can be used.
- **Paying clean obligations with washed money still leaves a
  thread.** Washed is not virgin: patterns flag (the banking
  system's eye, `sims_banking_economy`), volumes accumulate, and
  repetition is a signature. An investigation is a **developing
  event** (`living_world_developing_events`): first a letter, then
  a visit, then a story with your name near it. The loop's deepest
  rule is arithmetic: every circuit of rob → wash → pay connects
  Peter and Paul a little more tightly, and connecting them is
  somebody's whole job.
- **This pass registers the loop, not a second wash.** The wash
  belongs to `gta_loot_fencing` and the mafia survey's design; the
  key registered here (Part 6) is the **obligation loop** that
  runs through it. One wash, one loop, no duplicates.

### 5.4 The Robin Hood pattern

Solo: *"like Robin Hood, in a way."* Rob the rich, give to the
poor. It is designed here as what it truly is — **a pattern of
play the systems answer**, not a class, a faction, or a questline:

- **The giving is real giving.** A mansion's take (5.1), fenced or
  washed (5.3), then **given away**: cash and food to people down
  on their luck (`street_life_down_on_luck`), donations to the
  shelter and the church's poor fund (`street_life_shelters`,
  Part 3.3), a stranger's due date quietly met (5.2's obligations,
  paid from the other side of the counter). The kindness system
  (`street_life_kindness`) already knows how to receive a gift;
  it does not ask where the money slept last night.
- **Standing splits — that is the design.** The unified standing
  reads one act through several audiences at once: the **street's**
  standing climbs (and a loved robber is protected by his public —
  witnesses forget faces, rumours misdirect, the description
  system of the disguise design runs warm for once); the **law's**
  heat is **unchanged** — the wanted system does not grade on
  generosity, and a Robin Hood at four stars is at four stars;
  the **wealthy districts'** standing falls (their doors lock
  earlier, their staff remember harder); and the **news**
  (living world, Part 7) argues about you in public — hero,
  criminal, or both, by outlet. Folk-hero reputation can catch
  the fame machinery (`living_world_superstar`) in its street
  form: fans, imitators, and the folk-hero's own stalkers.
- **Its risks are the loop's risks.** Generosity at scale is a
  pattern, and patterns are what investigators and journalists
  read (5.3). Giving Peter's money to Paul's poor in the district
  Peter lives in connects the loop's ends with ribbons on. The
  pattern is playable precisely because it is not safe.
- **No Robin Hood meter, no guild, no green hood in a shop.** The
  most Armyverse form of Robin Hood is the one where the game
  never names it — the world just treats you the way a world
  treats the person who robs its rich and feeds its poor, and
  lets you notice. This section is the design; the systems were
  already built; the pattern is Solo's.

---

## Part 6 — Registered keys

All keys below are registered in `docs/features-config.json` with
status **planned** (📋), from Solo, as core base-game content.
Priorities follow the house pattern: P1 for the headline systems,
P2 for their sub-systems. **198 → 205 keys (+7).**

**Landmark tours & meeting people**
- `landmark_tours` (P1) — guided tours of the great buildings:
  scheduled on the world clock, a named guide, a visitor group, a
  route through the public rooms, free civic tours and ticketed
  great houses, ending out through the gift shop.
- `landmark_tour_meeting_people` (P2) — tours as a social system:
  fellow visitors, guides, and staff are named people; conversation
  deepens into contacts, friends, and more on the existing
  relationship rails.
- `landmark_tourable_set` (P2) — which landmarks run tours (the
  residence, the government row, the great houses at launch; more
  as their public interiors land), public wandering, restricted
  areas, the rope and what slipping it costs — and the president's
  house, where the landmark is your home and the tours run
  downstairs.

**Church & family**
- `daily_life_church_services` (P1) — church as a thing you do:
  enterable churches with a week in them, services on the world
  clock you can sit through alone or with family, a named
  congregation that becomes a social anchor — and the church forms
  of weddings and funerals, cross-referenced to their existing
  machinery, never duplicated.
- `daily_life_family_activities` (P1) — doing things with your
  family as designed activities: church together, meals out, a
  family tour, park and pond days, visiting relatives, events —
  the afternoons the family systems remember and children are
  raised by.

**The crime side of places**
- `crime_robbable_places` (P1) — every enterable place family as a
  robbery target through the existing crime systems, with an honest
  target table: churches (low take, the city's longest memory),
  mansions (high take, high security), mafia estates (high take,
  the family's own justice), government buildings (low cash, very
  high heat, high audacity) — businesses and houses stay with their
  existing keys.
- `crime_rob_peter_pay_paul` (P2) — the debt loop: an obligation
  comes due; work it, borrow it, sell for it, or rob for it; the
  take is dirty until fenced or washed (the wash stays with
  `gta_loot_fencing` and the mafia survey's design), and paying a
  clean debt with washed money leaves a thread an investigation
  can pull. The Robin Hood pattern — rob the rich, give to the
  poor, standing split between street, law, and the wealthy — is
  designed inside this part as a pattern of play, deliberately
  without a key of its own: it is the loop and the kindness system
  read together, not a new system.

**Honest scope note.** This pass is design and registration only —
no gameplay code. The tourable set's launch list depends on the
buildings passes landing those public interiors (the glass/interiors
pass is building the residence, the government row, and the great
houses now); tours of buildings whose public rooms don't exist yet
are honestly in the later list. Church and family activities are
designed as occasions riding the existing crowd, relationship,
emotions, and needs systems — if a host system slips, the occasion
slips with it, and the doc says which host each part rides.
The crime parts add targets and loops only: no new heat, fencing,
standing, or money system was designed or registered, and the
mafia-survey registrations still outstanding (the Family as a
system, rackets as units, the Don's-View layer) remain outstanding
after this pass — this pass cross-references their designs where
the loops touch them and registers nothing in their place.
Priorities are a build order suggestion for Solo, not a promise
of dates.

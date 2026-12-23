# Armyverse: San Aurelio — Expanded World & Life Simulation Roadmap

## Product direction

Armyverse: San Aurelio is an original adult-oriented open-world action and life simulation. Its ambition is to combine a deep life simulator, a large-scale open-world action game, a relationship/family simulator, and a multi-region travel experience. Windows PC is a first-class target (keyboard/mouse and controller); mobile remains a separately tested platform. Preserve the existing browser/Pocket 2D game.

This roadmap describes intended development, not features already complete. Deliver small playable slices with automated checks and documented manual tests. Preserve offline single-player. Optional local multiplayer remains private LAN/localhost only and capped at two players total.

## Core design pillars

- **A living world:** citizens, families, patients, workers, public services, businesses, traffic, schedules, reactions, emergencies, and changing conditions.
- **A life to build:** careers, skills, relationships, friendships, romance, marriage, pregnancy, parenting, homes, finances, and life milestones.
- **Enterable places:** hospitals, police/fire stations, airports, city hall, courts, offices, hotels, restaurants, bars, shops, banks, garages, homes, and entertainment venues. Locations gain distinctive interiors and interactions.
- **Careers with gameplay:** a broad catalogue inspired by life-simulation career variety, expanded with original jobs. Jobs have tasks, progression, pay, reputation, schedules, and consequences.
- **Player-directed stories:** lawful careers, political leadership, entrepreneurship, organized-crime fiction, and other branching storylines.
- **Consequential leadership:** elections, voting, public approval, policies, appointments, budgets, and visible city/world changes.
- **A large connected world:** multiple fictional cities, towns, rural regions, airports, ports, and travel routes. Do not confine the game to one small town.

## Careers and activities

### Public service, healthcare, and emergency response
- Doctor, nurse, surgeon, paramedic, hospital administrator, hospital security, police officer, detective, firefighter, emergency dispatcher, corrections officer, and private security.
- Hospital simulation: patient arrivals, triage, check-ins, treatment objectives, staff schedules, beds, emergencies, patient outcomes, and career progression.

### Civic, legal, and political life
- Lawyer, prosecutor, public defender, judge (with carefully bounded gameplay), civil servant, city councillor, mayor, governor, national leader, and fictional world-government president.
- Campaigns, debates, elections, voting, approval ratings, policy choices, budgets, appointments, civic missions, and consequences.
- World leadership is a late-game progression with a fictional constitution, institutions, elections/appointments, and meaningful constraints—not a simple instant role toggle.

### Civilian and business careers
- Mechanic, construction worker, delivery driver, taxi/rideshare driver, bus operator, pilot, flight attendant, airport ground crew, air-traffic-control-inspired career, shop worker, chef, bartender, hotel worker, journalist, property manager, entrepreneur, teacher, and other original careers.
- Jobs must have distinct interactive loops, skills, work locations, schedules, pay, promotions, and save persistence.

### Aviation, travel, and world services
- Functional airports with terminals, check-in, security queues, gates, baggage/ground operations, staff, arrivals/departures, and passenger routines.
- Aircraft piloting as a staged feature: flight training, takeoff/landing, basic navigation, weather, fuel, and aircraft handling before expanding the fleet.
- Travel between multiple fictional cities/regions by air and ground transport, with discoverable activities and region-specific economies, cultures, missions, and events.
- Start with a small number of polished regions and expand; avoid empty map-size inflation.

### Relationships and family life
- NPC relationship values, friendship, dating, compatible adult romance, proposals, marriage, shared homes, pregnancy, childbirth, parenting, family schedules, and child development.
- Pregnancy and family systems are opt-in gameplay with clear player choice and age-appropriate non-sexual treatment of children.
- Intimate encounters are limited to consensual adult characters and handled non-graphically (fade-to-black); no explicit sexual animations, sexual violence, coercion, or sexual content involving minors.
- Relationship outcomes include trust, compatibility, conflict, breakups, co-parenting, and family consequences.

### Fictional criminal world
- Mafia/organized-crime factions, rival crews, underworld reputation, protection-racket-themed fictional missions, heists, smuggling, theft, fraud, black-market storylines, and criminal-mastermind campaign arcs.
- Drug-trade themes may appear as fictional, abstract mission/economy systems with consequences; do not provide real-world manufacturing, sourcing, concealment, trafficking, or evasion instructions.
- Fictional violence, including murder as a narrative/gameplay event, can trigger investigations, witnesses, evidence, police response, arrest, court outcomes, reputation loss, and lasting story consequences.
- Include non-criminal paths, player choice, and consequences rather than making crime the only progression route.
- Extremist movements may appear as fictional antagonists/threats for players to investigate and oppose. Do not create a playable Nazi identity/career, recruitment path, or propaganda.

### Nightlife, entertainment, and horror
- Bars, clubs, adult nightlife venues, hotels, private rooms, concerts, cinemas, restaurants, and other enterable entertainment spaces with staff, patrons, activities, and business systems.
- Adult venues remain non-explicit; no graphic sexual content.
- Dynamic horror events, haunted locations, supernatural mysteries, survival scenarios, and seasonal town/world events can appear as optional story/activity modes.

## World simulation systems

1. **NPC schedules and roles:** citizens have routines, needs, destinations, work shifts, relationships, and context-sensitive reactions.
2. **Households and family:** relationships, homes, family schedules, pregnancy/parenting progression, and persistent household state.
3. **Hospital simulation:** patients, doctors, nurses, beds, emergency intake, and role-specific interactions.
4. **Interior framework:** data-driven but distinctive interiors, named interactables, occupancy, schedules, and mission hooks.
5. **Career framework:** job definitions, requirements, tasks, shifts, pay, experience, promotions, and save persistence.
6. **Aviation and travel:** airports, passenger flows, aircraft, flight routes, regional travel, and travel events.
7. **Economy and businesses:** wages, purchases, business operations, property ownership, maintenance, and balanced progression.
8. **Reputation and law:** witness/reporting logic, wanted state, evidence/investigation hooks, court outcomes, and recovery paths.
9. **Politics and governance:** campaign/election loop, public approval, budgets, policies, appointments, and visible world-state changes.
10. **World events:** weather, emergencies, festivals, crime events, horror scenarios, and region-specific activities.
11. **World expansion:** multiple connected fictional cities/territories with distinct identities and travel links.

## PC and platform requirements

- Windows PC is a primary target, with keyboard/mouse prompts, scalable UI, configurable controls, windowed/fullscreen support, and controller support.
- Keep input actions abstracted so keyboard, mouse, controller, and mobile touch controls can coexist.
- Profile performance before increasing NPC density, simulation complexity, aircraft systems, or world scale.
- Mobile compatibility is a separate validation track. Do not assume PC features/renderers work on older Android devices without a device build and test.
- Preserve the existing browser/Pocket 2D edition while the Godot 3D game develops.

## Delivery plan

### Phase 1 — Foundations and first playable jobs
- Stabilize the current Godot PC build and input/UI scaling.
- Add player profile, job definitions, job selection, task objectives, pay, experience, and save/load.
- Deliver one complete civilian job loop and one public-service job loop.
- Add a career UI and job location markers.

### Phase 2 — Living city and public interiors
- Add NPC schedules and basic work/patient roles.
- Build the first hospital interior with patient intake, staff roles, and playable medical tasks.
- Add distinct interiors for city hall, police station, restaurant/bar, hotel, and selected shops.
- Add crowd/AI performance budgets and automated interaction tests.

### Phase 3 — Relationships and household simulation
- Add friendship and adult romance progression, dating, proposals, marriage, and household management.
- Add opt-in pregnancy, childbirth, and parenting systems with non-graphic presentation and appropriate child safety boundaries.
- Add family schedules, shared finances, and relationship consequences.

### Phase 4 — Law, emergency services, and criminal campaign
- Deliver police/security and emergency-response job loops.
- Add wanted/reputation consequences and a coherent arrest/recovery loop.
- Deliver fictional mafia/organized-crime factions and a branching criminal mission chain with non-criminal alternatives.
- Add investigation and consequence systems for serious violence and crime.

### Phase 5 — Business, property, and city economy
- Add business ownership and operations, rent/maintenance, wages, purchases, hotels, and progression.
- Connect economic state to NPC routines and district activity.

### Phase 6 — Airports, aviation, and multi-region travel
- Build an airport with functional passenger/staff loops and flight scheduling.
- Add pilot training and a first controllable aircraft with staged flight controls.
- Connect multiple fictional cities and regions through air and ground travel; give each region unique jobs, venues, and storylines.

### Phase 7 — Elections and political leadership
- Add civic reputation, campaigning, candidate selection, voting, and election results.
- Deliver mayor gameplay first: policies, appointments, budgets, and visible city changes.
- Expand to governor and fictional national/world leadership after the civic systems are stable.

### Phase 8 — Nightlife, horror, world events, and release hardening
- Expand nightlife and entertainment venues with non-explicit adult activities.
- Add optional horror events, haunted locations, mysteries, and survival scenarios.
- Expand career variety and world events.
- Profile PC performance and validate controller, save data, and offline play.
- Run separate Android/device compatibility checks before claiming mobile support.

## Definition of done for each slice

- The feature is playable in the Godot project, not just represented by a menu label.
- Automated tests cover core rules and regression cases.
- CI imports and launches the project successfully.
- A manual test checklist identifies what still requires a human, real controller, or physical device.
- Existing single-player, vehicles, building entry/exit, and browser/Pocket 2D functionality remain intact.
- Documentation states what is implemented versus planned.

## Current boundary

The current 3D project is an early playable foundation. The expanded career catalogue, hospital simulation, relationship/family systems, mafia/criminal campaign, aviation, multi-region travel, political leadership, large-scale NPC simulation, nightlife, and horror events are roadmap goals and are not represented as completed features yet.


## Expanded destination atlas — global travel and local discovery

The world should grow by adding meaningful destinations, not by filling a map with empty scenery. Each destination is a fictional place with its own visual identity, local services, activities, residents, economy, and reasons to return. Travel is a core feature: players can discover destinations, book or arrange journeys at airports, board flights, arrive at a new region, and continue exploring on foot or by vehicle. Keep offline single-player fully supported.

### Connected fictional destinations

The following is a proposed destination catalogue. Names are original working names and can be refined during world production.

- **San Aurelio — coastal metropolis:** the first major hub, with a financial district, old town, waterfront, beach promenade, arts quarter, university area, residential suburbs, luxury hills, industrial docks, airport corridor, and rural outskirts.
- **Puerto Cielo — tropical island city:** beaches, marina, fishing village, rainforest roads, hillside homes, resort strip, local markets, and a small regional airport.
- **Northstar Bay — northern harbor city:** cold-weather neighborhoods, snowy outskirts, shipyards, lighthouse coast, mountain roads, ski village, and seasonal festivals.
- **Red Mesa — desert frontier region:** desert city, canyon towns, farms, roadside diners, solar fields, national-park-style wilderness, and remote settlements.
- **Verdant Vale — countryside and wine-country region:** villages, orchards, farms, forests, lakes, hiking routes, country estates, and small-town community centers.
- **Crown Meridian — international capital:** government quarter, embassies, museums, galleries, universities, transit hubs, major shopping streets, and formal civic venues.
- **Kintsugi Harbor — dense modern island metropolis:** high-rise business center, lively night markets, creative studios, waterfront rail district, gardens, and hillside neighborhoods.
- **Porto Bravura — Mediterranean-inspired coastal region:** historic lanes, plazas, hillside communities, beaches, fishing harbor, restaurants, and art festivals.
- **New Carthage — historic river city:** old neighborhoods, bridges, cultural institutions, universities, markets, and modern commercial districts.
- **Cloudreach — mountain resort region:** alpine town, cabins, forests, lakes, scenic roads, climbing areas, and winter sports locations.

Destinations should unlock progressively through discovery, story progress, employment, personal finances, and travel opportunities. Not every destination needs to be available at the beginning.

### Neighborhoods and smaller places inside each destination

Every major city should contain multiple distinct districts and smaller settlements rather than one interchangeable downtown. Examples include:
- Downtown and financial center; historic district; arts and design quarter; university and student neighborhood.
- Family suburbs; apartment blocks; gated/luxury hillside homes; affordable housing districts; retirement communities.
- Waterfront, beaches, marinas, ports, industrial parks, warehouses, and logistics areas.
- Shopping streets, indoor malls, markets, restaurants, cafés, hotels, cinemas, theaters, sports venues, and concert spaces.
- Parks, botanical gardens, trails, lakes, campgrounds, farms, ranches, forests, deserts, mountains, and rural villages.
- Airports, train stations, bus terminals, ferry docks, and highway rest stops.
- Government/civic districts, courthouses, police and fire stations, hospitals, schools, libraries, and community centers.

### Places players can enter and visit

Build a reusable location-interaction framework, but give important buildings their own layouts and activities:
- **Faith and community:** churches, chapels, community halls, places for quiet reflection, volunteer centers, and community events. Attendance and faith-related activities are optional; the game does not force a belief system.
- **Memorial and family visits:** cemeteries, gravestones, memorial gardens, funeral homes, and family plots. Players can visit, read inscriptions, leave flowers, remember characters, attend memorial services, and see persistent story-related memorials.
- **Justice and corrections:** police stations, detention facilities, jails, prisons, courthouses, visitor reception areas, and legal offices. Players can visit eligible incarcerated characters, attend scheduled visits, bring permitted in-game visitor items, speak through visitation systems, hire legal help, and experience consequences or release events.
- **Homes and property:** apartments, starter homes, family houses, luxury estates, vacation properties, and rental units. Players can buy, sell, rent, decorate, renovate, furnish, share, and manage properties.
- **Business and creative spaces:** shops, offices, studios, galleries, fashion/design workshops, recording spaces, restaurants, salons, gyms, garages, hotels, and warehouses. Players can work, create, exhibit, manage staff, serve customers, and grow a business.
- **Arts and culture:** museums, art galleries, theaters, cinemas, libraries, music venues, design exhibitions, festivals, and public art spaces.
- **Everyday services:** banks, clinics, dentists, barbers, salons, grocery stores, repair shops, laundromats, post offices, and public transport hubs.
- **Public services:** hospitals, schools, universities, city halls, courts, emergency services, and civic offices.

### More ways to live

The player should be able to pursue a lawful, creative, community-focused, entrepreneurial, political, adventurous, or criminal life—or change direction over time.

- **Creative careers:** painter, sculptor, illustrator, photographer, fashion designer, interior designer, architect, graphic designer, musician, actor, filmmaker, and gallery curator. Creative work should include making or commissioning original work, building a portfolio, taking commissions, exhibiting work, earning reputation, and selling creations.
- **Community and service:** volunteer, charity organizer, community worker, teacher, librarian, faith-community volunteer, healthcare worker, and emergency responder.
- **Business and everyday work:** shop owner, café owner, restaurateur, property developer, hotel operator, mechanic, builder, driver, journalist, and other careers with distinct tasks and progression.
- **Civic life:** campaign volunteer, elected representative, councillor, mayor, governor, and later national leadership. Elections should have candidates, platforms, voting, public approval, budgets, and visible consequences.
- **Personal life:** make friends, date other adults, marry, raise a family, care for relatives, host gatherings, travel, pursue hobbies, and build a home life.
- **Adventurer and explorer:** take guided tours, hike, camp, visit landmarks, attend festivals, explore historical sites, and uncover optional mysteries.
- **Criminal path:** choose fictional organized-crime storylines or smaller criminal activities, with risk, investigations, arrest, incarceration, court outcomes, and lasting consequences. Crime is optional, not the default identity of the player.

### Ownership, property, and business systems

- Purchase homes and businesses through in-world listings, estate agents, auctions, or story opportunities.
- Rent properties, collect rent, pay upkeep, furnish and renovate spaces, and manage household expenses.
- Build a business from a small creative studio or shop into a larger operation; hire staff, set opening hours, manage stock/services, and build a reputation.
- Allow lawful acquisition and fictional hostile/criminal takeovers as separate gameplay paths, with consequences, resistance, legal risk, and possible loss of ownership.
- Keep ownership and business state persistent across saves and travel between regions.

### Travel and destination gameplay

- Airport flow: arrive at terminal, use ticket/check-in systems, pass appropriate in-game security, find the gate, board, fly, land, collect baggage, and leave the destination airport.
- Add flights between destination pairs, schedules, fares, travel time, delays, weather impacts, and destination discovery.
- Provide ground alternatives where appropriate: cars, taxis, buses, trains, ferries, and walking.
- Give each region signature activities, local businesses, jobs, events, architecture, climate, and NPC routines.
- Build travel as an actual playable loop rather than a menu that simply teleports the player everywhere.

### Delivery sequence for the expanded world

1. **San Aurelio district expansion:** establish a district map, named landmarks, residential and commercial zones, rural edges, and discoverable points of interest.
2. **Destination and travel framework:** create destination data, map/route selection, airport terminals, flight schedules, travel transitions, and save persistence.
3. **First additional destination:** deliver one compact but complete destination with unique landmarks, shops, homes, activities, and NPC routines before adding many empty regions.
4. **Everyday-life locations:** add a church/community venue, art gallery/studio, cemetery/memorial garden, courthouse, and jail visitation slice with appropriate interactions.
5. **Creative and civic progression:** deliver one complete creative career loop and a first local-election loop alongside existing career foundations.
6. **Property and business ownership:** add purchase, ownership persistence, furnishing/renovation, business operation, and lawful/criminal acquisition branches.
7. **Regional expansion:** add the remaining destinations in polished batches, with performance budgets and region-specific content.

### Location feature acceptance criteria

- A location is more than a map marker: the player can reach it, enter it where intended, interact with its core features, and leave.
- Travel preserves player state, owned property, relationships, career progress, and world events.
- Each released destination has a minimum set of meaningful activities, services, NPC routines, and visual identity.
- Cemetery and memorial interactions respect persistent story state; jail visits respect character eligibility and visit schedules.
- Churches and community venues are optional places to visit, with no forced religious choice or penalty for not attending.
- Property and business ownership persist and can be inspected after saving and loading.
- Automated tests cover destination transitions, travel state persistence, ownership, and key interactions; manual visual checks are documented.
- All destinations and activities are original fictional content. This catalogue is a development target, not a claim that these locations are already playable.


## Expansion: science fiction, extraterrestrial life, superpowers, and reincarnation

Armyverse may grow beyond a contemporary Earth setting into an optional science-fiction and supernatural sandbox. These systems should be discoverable through world events, character choices, missions, and separate destinations. They must not replace the grounded everyday-life experience; players who want an ordinary life should be able to ignore these storylines.

### Alien life and invasion scenarios
- Add UFO sightings, unexplained signals, alien visitors, first-contact missions, peaceful diplomacy, alien languages, and competing theories about extraterrestrial life.
- Build optional invasion story arcs with escalating public events, emergency broadcasts, evacuation choices, resistance groups, and recovery after the crisis.
- Allow players to cooperate with authorities, help civilians, investigate incidents, negotiate with alien factions, or join fictional alien-aligned groups.
- Include secret research sites, observatories, underground science facilities, crashed-object investigation locations, and public hearings about contact.
- Alien characters can become allies, rivals, companions, or romance candidates only where the character is an adult and the relationship is consensual.
- Make invasion outcomes persistent: districts may be damaged, evacuated, rebuilt, politically changed, or culturally transformed.

### Space travel and living beyond Earth
- Add a spaceport and a staged route from training and passenger travel to piloting spacecraft.
- Create several distinct fictional planets and moons, each with its own gravity, atmosphere, climate, ecosystems, settlements, hazards, and cultures.
- Let players visit, explore, work, own property, build homes, establish businesses, and eventually settle permanently on another planet.
- Add colony life: housing, food/water/energy needs, transport, research, construction, community leadership, trade, and relationships.
- Provide planetary exploration activities such as mapping, scientific surveys, rescue missions, archaeology, wildlife observation, and discovery of ancient ruins.
- Include return travel and the possibility of choosing an off-world home as the player's main residence.
- Make space exploration an optional expansion path, not a requirement for the base contemporary city experience.

### Superpowers and extraordinary abilities
- Powers may appear through rare events, alien encounters, experimental technology, ancient artifacts, inherited traits, or supernatural storylines.
- Possible abilities: flight, super strength, speed, enhanced senses, teleportation, invisibility, protective shields, healing, controlled energy projection, and limited time-related abilities.
- Use progression, stamina/energy costs, cooldowns, training, and situational consequences so abilities remain fun rather than making every challenge trivial.
- Let players conceal, reveal, register, study, or use powers publicly, with NPC and institutional reactions that depend on the world state.
- Add optional hero, vigilante, rescue, celebrity, research, and power-misuse storylines with consequences.
- Keep power systems modular so an ordinary character can remain entirely powerless.

### Death, resurrection, and remembered lives
- Treat death as a meaningful story system with clear player-facing rules, save protections, and optional settings for how permanent consequences should be.
- Add rare resurrection storylines, afterlife exploration, ghost encounters, and opportunities to return to life.
- Add a reincarnation mode where a new playable life can begin as a different person while retaining selected memories from the previous life.
- Past-life memories can reveal old relationships, unfinished promises, hidden locations, former enemies, family history, and personal skills.
- Keep the new character's identity, family, appearance, and circumstances distinct; past-life knowledge should create story possibilities rather than simply duplicate the old character.
- Allow players to choose whether reincarnation is enabled, how much memory carries forward, and whether the previous life remains part of the world's history.

## Expanded relationship, family, and social simulation

- Support dating, friendship, breakups, proposals, marriage, divorce, co-parenting, and blended families with NPCs.
- Add consensual relationship arrangements that may include open relationships or multiple spouses where the setting's rules and involved adult characters permit it.
- Let players pursue relationships with multiple NPCs, while giving each character their own boundaries, preferences, agency, and reactions. A relationship cannot be acquired or transferred like property; betrayal, deception, or interference can create believable relationship consequences.
- Add family trees, multiple households, stepfamilies, custody arrangements, child support, inheritance, family gatherings, and visits between relatives.
- Support multiple children and twins or other multiple births as optional family outcomes, with family schedules and age-appropriate non-sexual child gameplay.
- Add relationship milestones, anniversaries, shared homes, family travel, celebrations, arguments, reconciliation, and long-term memories.
- NPCs retain their own choices and can decline romance, end relationships, or pursue independent lives.

## Expanded fictional crime, investigation, and justice gameplay

Criminal play should be a choice among many possible lifestyles. The focus is on fictional missions, character drama, stealth/action challenges, risk, investigation, and consequences—not real-world instructions for committing crimes.

- **Vehicle crime stories:** fictional vehicle theft missions, getaway challenges, vehicle recovery investigations, chop-shop storylines, and consequences such as wanted status, impound, restitution, or arrest.
- **Business rivalry:** compete for customers, expose corrupt competitors, negotiate acquisitions, sabotage as an abstract mission event, or pursue a fictional criminal takeover with retaliation and legal risk.
- **Institutional intrigue:** investigate corruption, leak fictional documents, expose bribery, infiltrate story locations, recover stolen public assets, or face consequences for crimes against public institutions.
- **Restricted-location missions:** story-driven access challenges involving military installations, government buildings, research bases, and secure facilities. Keep these as fictional game scenarios with abstract objectives and no real-world security-bypass guidance.
- **Heists and capers:** multi-stage fictional missions with planning choices, crew personalities, disguises as a game mechanic, alarms, branching complications, escape sequences, and evidence consequences.
- **Fraud and scams:** abstract dialogue/puzzle missions, forged fictional documents as plot devices, identity mysteries, and investigations; do not reproduce real fraud methods or usable templates.
- **Smuggling and black-market plots:** fictional contraband storylines represented through abstract inventory and mission systems, with faction pressure, inspections as game events, and law-enforcement consequences.
- **Cybercrime fiction:** fictional hacking puzzles, computer terminals, network maps, and timed logic challenges that do not teach real intrusion or credential theft.
- **Political and corporate corruption:** blackmail-themed fictional story arcs, whistleblowing, campaign scandals, bribery investigations, corporate espionage as abstract narrative missions, and courtroom consequences.
- **Prison life and re-entry:** intake, cell routines, prison jobs, education, friendships and rivalries, visits, legal appeals, hearings, release planning, and rebuilding life after incarceration.
- **Courtroom gameplay:** attend hearings, meet legal counsel, present fictional evidence through simplified case mechanics, hear witness testimony, receive rulings, appeal outcomes, and experience sentencing or exoneration.
- **Consequences and redemption:** reputation, family strain, lost employment, asset seizure, fines, community service, probation-style objectives, restorative justice, and opportunities to rebuild a lawful life.

### More fun systemic events
- Dynamic world news, rumors, radio and television coverage, social media reactions, and NPC conversations responding to major player actions.
- Random but coherent events: celebrity visits, festivals, storms, blackouts, alien sightings, power awakenings, missing-person mysteries, public demonstrations, sports finals, and neighborhood emergencies.
- Factions with shifting alliances, rivalries, leadership changes, and memories of how the player treated them.
- Collectibles and discoveries with story value: old photographs, family letters, alien artifacts, historical records, and evidence tied to previous lives.
- Player-created legacy: businesses, buildings, family history, public monuments, memorials, and community changes can persist across generations or reincarnations.

## Expanded development sequencing

1. Build a modular world-event and faction framework that can support ordinary civic events and extraordinary incidents.
2. Add a small alien mystery storyline in San Aurelio before attempting a full invasion.
3. Prototype one off-world destination with a complete travel transition, exploration loop, and save persistence.
4. Prototype one balanced superpower and its progression/consequence loop before adding a full power catalogue.
5. Add optional death/rebirth rules and a small past-life memory prototype with persistent story flags.
6. Expand relationships and family state, including multiple-adult relationship arrangements and multiple-child household support.
7. Add one complete fictional heist/investigation/court/prison loop, then expand criminal variety.
8. Expand the systems into additional regions only after each slice is playable, tested, and performant.

### Additional acceptance criteria
- All alien, planetary, supernatural, and superpower content is optional and does not block ordinary life simulation.
- Space travel and planet settlement preserve inventory, relationships, finances, ownership, and save state.
- Rebirth preserves only the configured memories and world-history facts; the new life has its own identity and relationships.
- Relationship systems model adult consent, boundaries, and independent NPC agency.
- Criminal missions remain fictional and are tested for both success and consequence paths.
- Court, prison, and re-entry systems are playable interactions rather than decorative menu labels.
- These are proposed features until implemented and verified in the game.

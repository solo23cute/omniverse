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

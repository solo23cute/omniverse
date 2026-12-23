# Armyverse: San Aurelio — Expanded World & Life Simulation Roadmap

## Product direction

Armyverse: San Aurelio is an original adult-oriented open-world action and life simulation. It supports Windows PC as a first-class platform (keyboard/mouse and controller) while retaining a separately tested mobile path. The existing browser/Pocket 2D game remains preserved.

This roadmap describes intended development, not features that are already complete. Deliver features as small playable slices with automated checks and documented manual tests. Preserve offline single-player. Local multiplayer remains optional, private LAN/localhost only, and capped at two players total.

## Core design pillars

- **A living city:** pedestrians, patients, workers, public services, businesses, traffic, schedules, reactions, and changing city conditions.
- **Enterable places:** hospitals, police/fire stations, city hall, courts, offices, hotels, restaurants, bars, shops, banks, garages, and homes. Each location should gain distinctive interiors and interactions over time.
- **Careers with gameplay:** jobs are not menu-only labels. Each career has tasks, progression, pay, reputation, schedules, and consequences.
- **Player-directed stories:** players can pursue lawful careers, political leadership, entrepreneurship, or fictional criminal storylines.
- **Consequential leadership:** mayoral and presidential roles unlock elections, policy decisions, appointments, public approval, budgets, and visible city/world changes.
- **A broad but grounded world:** fictional cities and countries inspired by real-world places and institutions, without implying real people or institutions are part of the game.

## Career and activity catalogue

### Public service and healthcare
- Doctor, nurse, surgeon, paramedic, hospital administrator, and hospital security.
- Hospital gameplay: triage queues, patient check-ins, treatment objectives, staff routines, emergency events, and patient outcomes.
- Police officer, detective, firefighter, emergency dispatcher, corrections officer, and private security.

### Civic, legal, and political life
- Lawyer, prosecutor, public defender, judge (with carefully bounded gameplay), civil servant, city councillor, mayor, governor, and president.
- Campaigning, debates, elections, approval ratings, policy choices, public budgets, cabinet/department appointments, and civic missions.
- World-leader progression is a late-game system, not an instant menu selection. It requires a fictional political structure, election/appointment rules, and consequences.

### Civilian and business careers
- Mechanic, construction worker, delivery driver, taxi/rideshare driver, bus operator, shop worker, chef, bartender, hotel worker, journalist, property manager, entrepreneur, and other careers.
- Distinct job loops, skill progression, work locations, pay, schedules, and promotion paths.

### Fictional criminal storylines
- Heists, smuggling, theft, fraud investigations, underground businesses, organized-crime rivalries, and criminal-mastermind campaign arcs.
- Fictional violence may exist as part of an adult action game, with consequences such as police response, injuries, arrest, reputation, and mission failure.
- Keep criminal systems fictional and game-focused; do not provide real-world operational instructions for committing crimes.
- Extremist movements may appear as fictional antagonists or historical-threat storylines that players investigate and oppose. Do not create a playable Nazi identity/career, recruitment path, or propaganda.

## World simulation systems

1. **NPC schedules and roles:** citizens have routines, destinations, work shifts, needs, and context-sensitive reactions.
2. **Hospital simulation:** patients, doctors, nurses, beds, emergency intake, and role-specific interactions.
3. **Interior framework:** reusable but data-driven interior scenes, unique layouts, named interactables, occupancy, and mission hooks.
4. **Career framework:** job definitions, requirements, tasks, shifts, pay, experience, promotions, and save persistence.
5. **Economy and businesses:** wages, purchases, business operations, property ownership, maintenance, and balanced progression.
6. **Reputation and law:** witness/reporting logic, wanted state, evidence and investigation hooks, court outcomes, and recovery paths.
7. **Politics and governance:** campaign/election loop, public approval, budgets, policies, appointments, and visible world-state changes.
8. **World expansion:** additional fictional cities/territories connected through travel and story progression.

## PC and platform requirements

- Windows PC is a supported primary target, with keyboard/mouse prompts, scalable UI, configurable controls, windowed/fullscreen support, and controller support.
- Keep input actions abstracted so keyboard, mouse, controller, and mobile touch controls can coexist.
- Keep rendering and performance settings appropriate to PC hardware; profile before increasing NPC density or world scale.
- Mobile compatibility is a separate validation track. Do not assume a PC feature or renderer works on older Android devices without a device build and test.
- Preserve the existing browser/Pocket 2D edition while the Godot 3D game develops.

## Delivery plan

### Phase 1 — Foundations and first playable jobs
- Stabilize the current Godot PC build and input/UI scaling.
- Add player profile, job definitions, job selection, task objectives, pay, experience, and save/load.
- Deliver one complete civilian job loop and one public-service job loop.
- Add a career UI and job location markers.

### Phase 2 — Living city and public interiors
- Add NPC schedules and basic work/patient roles.
- Build the first hospital interior with patient intake, staff roles, and a small set of playable medical tasks.
- Add distinct interiors for city hall, police station, restaurant/bar, and selected shops.
- Add crowd/AI performance budgets and automated interaction tests.

### Phase 3 — Law, emergency services, and criminal campaign
- Deliver police/security and emergency-response job loops.
- Add wanted/reputation consequences and a coherent arrest/recovery loop.
- Deliver a fictional criminal mission chain with branching outcomes and non-criminal alternatives.

### Phase 4 — Business, property, and city economy
- Add business ownership and operations, rent/maintenance, wages, purchases, and progression.
- Connect economic state to NPC routines and district activity.

### Phase 5 — Elections and political leadership
- Add civic reputation, campaigning, candidate selection, voting, and election results.
- Deliver mayor gameplay first: policies, appointments, budgets, and visible city changes.
- Expand to governor and fictional national/world leadership only after the mayoral systems are stable.

### Phase 6 — More cities, activities, and release hardening
- Add more fictional regions, travel, unique venues, and storylines.
- Expand career variety and world events.
- Profile PC performance and validate controller, save data, and offline play.
- Run separate Android/device compatibility checks before claiming mobile support.

## Definition of done for each slice

- The feature is playable in the Godot project, not just represented by a menu label.
- Automated tests cover the core rules and regression cases.
- CI imports and launches the project successfully.
- A manual test checklist identifies what still requires a human, real controller, or physical device.
- Existing single-player, vehicles, building entry/exit, and browser/Pocket 2D functionality remain intact.
- Documentation states what is implemented versus planned.

## Current boundary

The current 3D project is an early playable foundation. The career catalogue, hospital simulation, political leadership, large-scale NPC simulation, and expanded criminal campaign are roadmap goals and are not represented as completed features yet.

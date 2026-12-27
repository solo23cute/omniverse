# Armyverse: Nightlife, Street Contacts & Open-World Activities

Status: feature specification / implementation plan  
Target: Armyverse (OMNIVERSE), separate from the other game universes  
Branch: `feature/nightlife-street-activities`

## Player experience

Armyverse should feel like a lively, mature-rated open-world crime-and-life sandbox. Players can explore after dark, visit nightlife venues, meet street contacts, take optional jobs, socialize, race, perform stunts, get into trouble, evade law enforcement, or choose a legitimate path. These are optional activities in the existing single-player open world; they must not block the main story or ordinary exploration.

All locations, characters, dialogue, logos, maps, music, missions and visual assets must be original Armyverse content. The design may take broad genre inspiration from open-world crime games, but must not reproduce GTA maps, characters, missions, branding, dialogue or proprietary assets.

## New activity categories

### 1. Nightlife venues

Add original adult nightlife locations to selected districts:
- Nightclubs with a dance floor, DJ booth, lighting rigs, music, bar service, bouncers and patrons.
- Adult entertainment clubs (strip-club-style venues) with an adults-only entrance, non-explicit performances, stage lighting, seating, private lounge areas and venue staff.
- Lounges, live-music bars, rooftop parties, casinos/arcades where legally appropriate to the fictional setting, and late-night restaurants.

Interactions: enter/leave, socialize, dance, buy fictional refreshments, request a song, start venue-specific side activities, earn reputation, and trigger optional story encounters. Do not depict explicit sexual acts or sexualized minors. Adult venues must be clearly marked and gated to adult player profiles; provide a content setting to hide or replace adult venues with neutral lounges.

### 2. Street contacts and fictional contraband missions

Introduce fictional street-dealer NPCs as optional mission contacts, not real-world instruction systems:
- Meet a contact in authored public locations and choose whether to accept, decline or walk away.
- Missions use invented, non-real substances/items and abstract inventory labels; no real drug recipes, sourcing, production, concealment or trafficking instructions.
- Gameplay is represented through simple fictional exchanges, timed deliveries, negotiation dialogue, rival encounters, stakeouts and escape/chase sequences.
- Choices affect cash, reputation, district heat, contact trust and police attention.
- Include non-criminal alternatives such as courier work, mechanic jobs, venue security, delivery shifts and reporting a crime.

### 3. Sandbox chaos and emergent activities

Build on the existing vehicles, weapons, businesses, robberies, wanted stars and mission systems:
- Street races, drift challenges, stunt jumps, vehicle trials and time attacks.
- Parties, dance challenges, pool/billiards, arcade games, sports and social hangouts.
- Optional brawls, rival-gang encounters, store/bank heists, getaways and police pursuits.
- Dynamic street events: arguments, vehicle breakdowns, traffic incidents, lost pets, emergency calls and random encounters.
- Player-owned venues/businesses can host events and generate optional income.

Violence and crime remain fictional game mechanics. Offer peaceful resolutions and avoid forcing criminal activity as the only progression route.

## World and NPC requirements

- Place venues and contacts in believable districts with distinct architecture, signage, street dressing, interiors and ambient audio.
- Keep adult venues away from child/family activity zones and make their age restriction visible before entry.
- NPCs need schedules (day/night), venue roles, greetings, reactions, crowd density limits and safe navigation around the player.
- Interiors must have functional doors, collision, lighting, exits and interaction prompts; avoid decorative doors that cannot be entered.
- Use original Armyverse art and procedural assets. Do not import GTA assets or imitate identifiable copyrighted characters or locations.
- Respect the existing 42-district San Aurelio and era/world travel systems. Each era should only contain venues appropriate to its setting; modern nightlife should not appear in ancient or prehistoric eras.

## Systems and UI

Add a Nightlife & Street Activities panel to the map/phone/activity menu:
- Filters: Nightlife, Social, Street Contacts, Races & Stunts, Jobs, Random Events.
- Each marker shows age restriction (where relevant), opening hours, activity type and whether it is currently available.
- Add a content preference: show adult venues / replace with neutral lounges.
- Show mission risks and rewards before acceptance; allow decline without penalty.
- Track activity completion, venue reputation, contact trust, district heat and cooldowns in save data.
- Do not let optional activity rewards break the existing economy or main-story balance.

## Safety, ratings and player controls

- Adult venues are fictional, non-explicit and inaccessible to underage profiles.
- No sexual content involving minors, coercion or non-consensual sexual activity.
- Street-dealer gameplay stays abstract and fictional; it must not teach real-world drug manufacture, procurement, concealment or distribution.
- Provide options to skip adult venues, decline missions, reduce violence, mute venue audio and disable random criminal encounters.
- Keep the experience single-player unless the project owner explicitly changes that scope.

## Implementation order

1. **Data and district pass:** define venue/contact schemas, opening hours, district placement and era restrictions in the existing data layer.
2. **World pass:** add exterior storefronts, signs, entrances and a small representative set of enterable interiors.
3. **Interaction pass:** implement door prompts, venue activities, contact dialogue and mission accept/decline flows.
4. **Activity pass:** add a small vertical slice: one nightclub, one adults-only entertainment club, one lounge, one fictional street contact mission, one race and one dynamic event.
5. **Progression pass:** persist reputation, contact trust, activity completion and district heat.
6. **Content pass:** expand across districts and suitable eras after the vertical slice is stable.
7. **Validation:** add automated tests for age gates, content preferences, mission decline, save/load, era appropriateness, NPC schedules, interior exits and activity rewards. Test on physical Android and desktop builds; do not make emulator-only results a release gate.

## Acceptance criteria

- Every new venue can be found on the map, approached, entered when open and exited safely.
- Adult venues are clearly age-gated and can be hidden/replaced through settings.
- Street-contact missions use fictional items and abstract mechanics only; the player can decline them.
- At least one non-criminal alternative activity is available in each activity category.
- Activity state survives save/load and does not corrupt existing player progress.
- Venue interiors, NPCs, prompts and activity UI work in both top-down and 3D modes where those modes support the feature.
- Era travel never places anachronistic venues or contacts in the wrong world.
- Existing missions, vehicles, businesses, wanted-star systems and tests continue to pass.

## Initial vertical-slice content proposal

- **Afterglow Club:** modern nightclub in a downtown entertainment district.
- **Velvet Room:** clearly marked adults-only, non-explicit entertainment club; optional neutral-lounge replacement.
- **Harborlight Lounge:** all-ages live-music/social venue.
- **Milo “Switch” Reyes:** fictional street contact offering abstract contraband-delivery story missions; missions can be declined.
- **Midnight Circuit:** street-race event with legal/illegal route variants.
- **District Pulse:** rotating dynamic event that can be a party, breakdown, lost-pet search, emergency call or rival encounter.

These are proposed original names and content, not existing implemented game assets.

# Armyverse Adult Nightlife Encounters

Status: feature specification / implementation proposal  
Target: Armyverse (`solo23cute/omniverse`), independent of the other game universes  
Branch: `feature/adult-nightlife-encounters`

## Player-facing concept

Add optional adult nightlife NPC encounters around selected clubs, lounges and entertainment streets. The characters are visibly and unambiguously adults. They may approach the player, ask for money, offer company, or invite the player to spend private time together. The player always controls the response.

This is a mature-rated fictional game system. It does not require explicit sexual animation, nudity or sexual imagery. If the player accepts a private encounter, use a brief non-explicit transition (for example, camera pulls away and fades to black), then return to ordinary gameplay with a contextual result message. Never show or describe sexual activity.

## Encounter locations and NPC presentation

- Spawn adult nightlife NPCs only in designated adult nightlife districts, outside approved club entrances, along entertainment streets and in nearby public areas.
- Give each NPC an original name, adult age metadata (21+), appearance, outfit, dialogue style, schedule and home venue.
- Use varied, grounded behavior: standing near a venue, talking with friends, checking a phone, greeting passersby, walking short routes, or approaching the player when appropriate.
- Keep NPCs out of child/family zones, schools and all-ages venues.
- Respect district population/performance budgets; spawn a small configurable number near active nightlife venues rather than filling every street.
- Do not use SpriteHollow pets/animals as adult nightlife characters; keep the universes' character roles distinct.

## Interaction flow

When the player enters an encounter radius, an optional contextual prompt can appear. The NPC may initiate a short, non-explicit line such as:
- "Hey, want some company?"
- "Could you help me out with a little cash?"
- "Want to get out of the crowd and talk for a while?"

Offer clear player choices:
1. **Decline** — polite refusal; NPC acknowledges and the player can continue.
2. **Walk away** — dismiss the prompt without penalty.
3. **Give money** — optional small fictional cash transfer, with the amount displayed before confirmation.
4. **Hang out** — choose a public activity such as talking, dancing, getting a non-alcoholic or fictional refreshment, or visiting a nearby lounge.
5. **Private time** — only when the player has explicitly enabled adult content and the encounter conditions are valid. The NPC and player affirm the choice; then transition to a parked, stationary vehicle or another private off-screen location, fade to black, and return to gameplay with a neutral, non-explicit summary.

The player must never be forced into an encounter. Declining, ignoring or walking away has no penalty and must not trigger hostility, pursuit or unwanted touching. The NPC must also be able to decline or end the interaction. Do not allow encounters while the player is driving, in a mission-critical sequence, in combat, wanted by police, or in a moving vehicle. The car must be safely parked before any private-time transition.

## Private-time transition and aftermath

- Use a brief, stylized privacy sequence: camera cuts to a neutral exterior/interior establishing shot, then applies a strong full-frame blur or frosted-glass effect with softened lighting and indistinct silhouettes only. Keep the scene non-explicit; do not render sexual activity, nudity, sexualized poses, body details or explicit dialogue.
- The blur is a visual censorship treatment, not a way to reveal explicit imagery underneath. No clear or partially visible sexual content may appear before, during or after the effect.
- Offer a content setting to choose **Blurred privacy scene** or **Fade to black**; default to fade-to-black until adult content is explicitly enabled.
- Return control to the player at the same safe parked location or an authored nearby exit point.
- Show only a neutral outcome line such as "You spent some time together." Avoid explicit descriptions.
- If a fictional payment is part of the interaction, display the exact amount and require confirmation before the encounter begins.
- No hidden charges, surprise deductions, forced payment or loss of control.
- Do not grant combat advantages, health boosts or progression shortcuts as a reward.
- Save encounter cooldowns and optional relationship/reputation flags without recording intimate details.

## Player settings and rating controls

Add a dedicated content setting:
- **Adult nightlife encounters: Off / On** (default Off for profiles not confirmed adult).
- If off, replace solicitation NPCs with ordinary nightlife patrons or neutral social NPCs.
- Add a separate setting to hide adult venue markers and dialogue.
- Gate the feature to an adult player profile (18+); never rely on an NPC's appearance alone to determine age.
- Show a content notice before enabling the feature.
- Provide an immediate way to disable the system at any time.

## Technical integration

- Reuse the existing district, NPC schedule, venue, interaction prompt and save systems where available.
- Add an encounter definition/data schema rather than hard-coding dialogue or NPC behavior into the main world builder.
- Keep the system single-player and optional.
- Keep encounters district- and era-appropriate; modern adult nightlife encounters must not appear in prehistoric, ancient, medieval or family-oriented worlds.
- In browser and Godot builds, expose the same choices and outcomes where those modes support NPC interactions.
- Make prompts keyboard, controller and touch accessible, with clear focus and readable labels.
- Ensure NPC navigation and vehicle checks cannot place characters inside traffic or block roads.

## Acceptance tests

1. Adult nightlife NPCs spawn only in approved districts and only when the setting is enabled.
2. NPC adult metadata is validated; invalid or underage profiles never spawn in this system.
3. The player can decline, ignore or walk away without penalty or retaliation.
4. Giving money shows the exact amount and requires confirmation; decline leaves the balance unchanged.
5. Hang-out choices remain non-explicit and can be ended by either participant.
6. Private time requires explicit opt-in by both participants, an adult player profile, a stationary parked vehicle or safe private location, and no conflicting mission/combat/police state.
7. Private time uses a fade-to-black transition and returns to a safe gameplay state without explicit content.
8. No encounter can start while driving or in a moving vehicle.
9. Turning the setting off immediately suppresses adult encounter spawns and prompts.
10. Encounter cooldowns/settings persist through save/load without storing intimate details.
11. Era travel never introduces modern adult nightlife NPCs into anachronistic worlds.
12. Existing driving, NPC, mission, wanted-level and save systems continue to work.

## Initial vertical slice

Implement one small, testable slice before expanding:
- One modern entertainment district outside a nightclub.
- Two or three original adult NPC archetypes with different non-explicit dialogue.
- Decline / walk away / give money / public hang-out / private-time choices.
- A simple parked-car fade-to-black and return transition.
- An adult-content setting that defaults off until explicitly enabled.
- Automated checks for age gating, consent, payment confirmation, vehicle state, fade transition and save/load.

This document describes the intended feature; it does not claim that the NPCs, dialogue, UI or encounter scenes are already implemented.

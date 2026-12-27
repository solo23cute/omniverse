# Armyverse: San Aurelio — visual art direction

## North star

Build an original, premium, photoreal-leaning open-world crime-and-life simulation. The target is the visual fidelity, cinematic presentation and believable human scale associated with the latest generation of big-budget open-world games. **Grand Theft Auto VI is a quality and mood reference only**: Armyverse must have its own identity, characters, silhouettes, wardrobe, logos, locations, props, UI, stories and visual assets. Do not copy Rockstar characters, screenshots, maps, logos, models, textures, animations or other protected assets.

## Character art

The current procedural primitive rig is a gameplay/animation placeholder, not the final character style. Production characters should use authored, realistic human meshes with:

- Natural adult human anatomy, believable height variation, body proportions, posture and weight distribution.
- Sculpted facial structure, distinct original faces, eye shape, eyelids, brows, nose, lips, ears and subtle asymmetry.
- High-quality skin shading with restrained roughness variation, pores and natural color variation; avoid waxy plastic skin.
- Groomed hair built from optimized hair cards or strand systems appropriate to the target hardware; believable facial hair where relevant.
- Layered, fitted clothing with fabric folds, stitching, seams, footwear, accessories and material-specific response.
- Rigged hands and fingers, facial blend shapes, eye aim, blinking, lip-sync hooks and expressive body language.
- A modular wardrobe system with swappable tops, bottoms, shoes, outerwear, hairstyles and accessories without obvious mesh intersections.

All named characters and NPCs must have original identities. Avoid generic duplicate crowds: vary face, build, age appearance (adults only for adult relationship content), clothing palette, hair, accessories and animation personality.

## Animation quality

Use a shared humanoid skeleton and retargetable animation library so authored characters can share animation sets. Prioritize grounded weight, foot contact, anticipation, follow-through, turning arcs and transitions rather than exaggerated gamey posing.

Initial animation families:
- Locomotion: idle variations, walk, jog, sprint, start/stop, turn-in-place, crouch, jump, land, stumble and recovery.
- Interaction: reach, pick up, inspect, use phone, open doors, sit, stand, lean, carry and hand over objects.
- Social: wave, greet, handshake, hug, dance, celebrate, conversation gestures, date interactions and non-graphic consensual affection between adults.
- Work: customer service, cooking, cleaning, driving, medical examination, non-graphic treatment, construction, repair, office work and public-service tasks.
- Action: defensive stances, punches, blocks, falls, hit reactions, restraint and arrest motions; injuries remain non-graphic.
- Vehicles: enter/exit by door, seat adjustment, steering, gear/hand controls, passenger idles and impact reactions.

Animation state machines should blend by speed, direction, grounded state, equipped item, interaction target and character mood. Use root motion only where it improves authored interactions; keep gameplay movement authoritative and responsive.

## World rendering

- Realistic scale, coherent architectural language, detailed street furniture, signs, storefronts, road markings and believable clutter.
- PBR materials with physically plausible roughness/metalness, high-quality normal maps and decals.
- Cinematic but readable lighting: physically based sun/sky, contact shadows, ambient occlusion, reflections where affordable, volumetric atmosphere selectively, and exposure tuned for day/night.
- Weather and time-of-day that affect lighting, wet surfaces, puddles, fog, wind and pedestrian clothing/behavior.
- Dense, layered environments: foreground props, active sidewalks, traffic, distant skyline, vegetation and interior light visible through windows.
- Vehicles with authored silhouettes, detailed interiors, paint/metal/glass/rubber materials, working lights and believable suspension motion.

## Camera and presentation

Third-person camera should feel cinematic but controllable: smooth follow, collision-aware camera placement, sensible shoulder framing, optional aim framing, head/upper-body awareness and motion settings. Cutscenes can use deliberate camera language, but gameplay camera must remain responsive. UI should be original, restrained and legible rather than copying another game's HUD.

## Asset pipeline and technical constraints

1. Keep gameplay APIs independent of the current primitive rig. Replace visuals through a character scene/model adapter, not by rewriting movement and network ownership.
2. Prefer glTF 2.0 assets with documented scale, skeleton naming, material slots, texture budgets and animation naming.
3. Author LODs, collision proxies, texture mipmaps and sensible draw-call budgets for crowds and city streaming.
4. Use shared skeletons and animation retargeting for NPC variety; reserve unique rigs for story-critical characters.
5. Keep the Compatibility renderer as the broad-compatibility path where feasible; evaluate higher-fidelity renderer features behind tested settings rather than breaking the Windows baseline.
6. Do not add unlicensed models, textures, sound, mocap or reference-game assets. Record provenance and license for every imported asset.
7. Test character readability and performance in a real Windows build at target camera distances and crowd densities.

## Delivery gates

- **Gate A — art prototype:** one original hero character, one NPC, one outfit set, face/eye rig, and polished idle/walk/run/turn/stop animations.
- **Gate B — gameplay integration:** retargetable animation controller integrated with walking, vehicles, interactions and network avatar visuals.
- **Gate C — crowd quality:** varied adult NPCs with LODs, schedules, reactions and stable performance.
- **Gate D — cinematic polish:** facial animation, dialogue lip-sync, weather response, high-quality lighting and cutscene support.

Do not call the game photorealistic or production-ready until authored assets are integrated and visually reviewed in a Windows build. The existing procedural rig remains a temporary functional placeholder until Gate A is complete.

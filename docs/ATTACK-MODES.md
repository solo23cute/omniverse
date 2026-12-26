# Attack Modes & Power Control — Armyverse: No Limits Design Plan

**Status: official design plan for Armyverse: No Limits (Godot, single-player).**
This document designs the **attack-mode system for the twin main characters** —
Ciro Ferreira (blue flame, sealed sword Vela) and Rio Ferreira (sealed ice) —
and registers it in `docs/features-config.json`. It builds on the twins'
existing entries (`blue_flame_heir_origin`, `twin_brother`,
`demon_incidents_thread`, `demon_friend_circle`) and on Solo's story rules
already recorded for them.

Solo's direction (2026-12-25): *"Add different attack modes that [Ciro] and
[Rio] can have in game, that they can have different skills from, if they learn
the proper way to control their powers."* Solo's addition, same day: **each
twin gets his own special pet that helps him with his powers** (Part 5).

## Solo's standing rules (apply to everything in this document)

- **Armyverse has NO DLC.** Everything below is **core base-game content** —
  real things you can actually do inside the one game, never an add-on, a
  pack, or a paid extra.
- **SINGLE-PLAYER ONLY** — no multiplayer, no server, no online requirement.
  The twins are the player's own single-player leads (lead-switching between
  them is the existing duo system).
- **Everything is ORIGINAL.** Anime power systems are *inspiration only* —
  the idea that a fighter's stance/form changes his skills. No name,
  technique, term, creature, or move is copied from any existing series.
  Every mode name, skill name, and pet in this document was invented for
  Armyverse.
- **THE BLUE-FLAME RULE (hard world rule, Solo):** Ciro's flame is BLUE
  FLAME, and **you can't break a blue flame**. Rio's ice — at any control
  stage, in any mode, with any pet's help — can **never surpass** Ciro's blue
  flame. Ice can out-think flame, out-last it, out-manoeuvre it. It cannot
  out-burn it. Every Rio entry below is written inside this rule.

---

## Part 1 — Power control: control is the progression, not power

The core idea of the whole system: **neither twin lacks power. Both lack
control.** Raw power is there from the start — sealed, sleeping, dangerous.
What the player actually levels up, story beat by story beat, is **control**:
the ability to call the power on purpose, aim it, shape it, and — the real
mastery tell — *put it away*.

- **Control stages, not power levels.** Each twin climbs his own ladder of
  control stages. A stage does not make his element stronger; it makes it
  *obedient*. New stages unlock new **attack modes** (Part 3 and 4), and each
  mode carries its own skill set.
- **Skills are learned inside modes.** A skill belongs to a mode, and a mode
  belongs to a stage. You cannot learn a Fully Drawn skill while the sword is
  still sealed — the body of the system enforces the story.
- **Losing control is a mechanic, not a cutscene.** Every mode has an
  overreach risk: push a half-controlled power too hard and it acts on its
  own — flare-ups for Ciro, involuntary freezes for Rio. Control stages shrink
  that risk; mastery removes it.
- **The twins' ladders are mirrors with different shapes.** Ciro's ladder is
  a *sword being drawn* — gradual, deliberate, his by choice at every step.
  Rio's ladder is a *seal breaking* — and his ladder **forks**, because Rio
  can reach power the wrong way (Solo's established arc: Rio forces the seal
  himself, chasing his brother; his growth is learning he can't get stronger
  that way and choosing to grow the right way, on his own terms).

### Ciro's ladder — the sword drawn in stages (Vela)

| Stage | Name | What it means |
|---|---|---|
| 0 | **Sheathed** | Vela stays sealed in its sheath; the flame sleeps. Ciro lives his undertaker's life. Power used: none — and that is a real choice with real advantages (see Candlekeeper). |
| 1 | **Stirred** | The flame wakes on its own in moments of danger, grief, or rage — blue wisps at the blade's edge, a candle-flame on the steel he didn't call. He can feel it now. He cannot aim it. |
| 2 | **Half-Drawn** | Ciro can draw Vela *partway* on purpose and hold the flame for short, controlled bursts. The skill is real but young: long fights strain it, and strain means flare risk. |
| 3 | **Fully Drawn** | The sword comes all the way out and the blue flame answers on command — full modes, full skills. Control is strong; the cost is visibility (Part 2). |
| 4 | **Mastered — the Steady Hand** | The flame obeys thought instead of temper. He can raise it to a bonfire or bank it to a single candle *instantly*, and nothing — pain, provocation, his brother falling apart in front of him — can force it out of his hand. Mastery is measured by how completely he can *not* burn. |

### Rio's ladder — the seal, and the fork

| Stage | Name | What it means |
|---|---|---|
| 0 | **Dormant** | Rio does not know what he is. The ice sleeps so deep it shows only as strangeness: cold rooms, uncanny steady hands, a luck with locks in winter. He is a human criminal — full stop, as far as he knows. |
| 1 | **Cracking** | The seal starts to leak. Solo's established beat: Rio's ice **first activated in one specific situation**, and recreating that kind of situation is what stirs it again. Frost on glass he touches. A lock that freezes and snaps in his hand. Power arriving *at* him, uninvited, at the worst moments. |
| 2 | **THE FORK** | Rio senses what is sealed inside him and reaches for it. Two ways down: **(a) the Forced Break** — Rio pushes and *shatters* the seal himself, on purpose, to take the power now (Solo: his motive is to be stronger than his brother — the one thing the blue-flame rule makes impossible). The power comes all at once: strong, wild, imprecise, and it *costs him* — frost creeps on his own body, skills misfire, everything near him freezes whether he meant it or not. **(b) the Learned Thaw** — the slow way: the seal loosened a crack at a time, with help (his brother, his pet, the ones who knew all along), each crack *understood* before the next. Weaker at first. Precise from the first day. And it keeps growing after the forced path has hit its ceiling — in control, never in raw burn. |
| 3 | **Mastered — Still Water** | Reached from either fork, but it is not the same mastery. From the Learned Thaw: ice lands exactly where he points it and nowhere else, and he can *thaw* — choose to undo, to warm, to let go — as finely as he freezes. From the Forced Break: he must first learn to *re-seal himself* — rebuilding, by hand, the control he smashed — which is his hardest story work and the heart of his redemption fork (family and a good life vs. the lonely world-takeover tragedy). Either way, mastered Rio is defined by the same tell as his brother: the power he can choose *not* to use. |

**Design note — the fork is a mode fork, not just a story fork.** The Forced
Break and the Learned Thaw each unlock a *different Stage-2 attack mode*
(Shatterborn vs. Gravefrost, Part 4). They are mutually exclusive per
playthrough path: the mode Rio fights in *is* the choice he made. His
mastered mode (Whiteout) is reachable from both, flavoured by the road taken.

---

## Part 2 — How modes work in the game

- **One mode at a time.** A mode is a stance: how the twin is holding his
  power right now. Switching modes out of combat is free and instant.
  Switching **in** combat takes a beat — a visible re-draw / re-centre — and
  leaves the twin briefly open. Control mastery shortens the switch; at
  Stage 4 it is a thought.
- **Modes gate power skills; they never gate the man.** Driving, shooting,
  fists, jobs, the criminal toolkit, school skills, brains — the whole human
  game stays available in every mode. A mode only governs what his *element*
  can do. Candlekeeper Ciro is not a weaker character; he is the same man
  with the sword asleep, and sometimes that is the smart way to walk into a
  room.
- **Shared vs. mode-exclusive skills.** Most skills live inside one mode and
  are only usable in it (they are *ways of holding the power*). A small set
  of **carry skills** — earned at mastery — cross modes, because at mastery
  the lesson has become part of the man rather than the stance (e.g. Ciro's
  Gentle Bank, Rio's Thaw). Everything else: wrong stance, no skill.
- **Overreach.** Modes above a twin's comfortable stage carry an overreach
  meter: sustained power use pushes toward loss of control (Ciro flares —
  bigger, wilder, evidentiary fire; Rio leaks — freezing what he touches,
  including cover, loot, and friends). Bond pets (Part 5) interact directly
  with this meter. Mastery empties the meter for good.
- **Wanted / heat interplay (with `gta_wanted_heat_system`).** Power is a
  *signature*. Blue flame is the most identifiable weapon in the world —
  witnesses, cameras, and the police Criminal Profile all log "blue fire" as
  a unique marker, and blue-flame incidents feed `demon_incidents_thread`
  through the scanner/social layer. Frost in a heatwave is nearly as loud.
  The twins' sealed/quiet modes (Candlekeeper, Coldhand) exist precisely to
  commit ordinary crimes with **no demon signature at all** — the system
  constantly prices power against identifiability. Rio's mastered Whiteout
  inverts it: a blizzard erases descriptions (nobody can describe what they
  could not see) while spiking the incidents thread (a blizzard that should
  not exist gets *talked about*).
- **NPCs and demon friends are unaffected.** Modes are a twin-only system,
  born of two sealed powers. Demon friends (`demon_friend_circle`) have their
  own fixed natures — a tide demon is a tide demon in every scene; they do
  not take modes, stages, or overreach. Human NPCs likewise. This keeps the
  twins' arc mechanically unique: they are the only two people in the world
  whose power has to be *learned*.
- **Brother interplay.** Flame and ice interact honestly, inside the
  blue-flame rule: Ciro's Smother can eat lesser fire but not Rio's ice;
  Rio's ice can slow a fire's spread, chill a room, freeze a door against
  flame — but it can never quench blue flame itself. Where the brothers
  fight *together* (lead-switching story beats), one shared trick exists that
  belongs to neither mode list: a **steam burst** — flame meeting ice at a
  point both twins choose — usable only when both are present and both are
  in control. On the Forced Break path, Rio cannot hold his half of it.

---

## Part 3 — Ciro's attack modes (blue flame + Vela)

### 3.1 Candlekeeper — *unlock: Stage 0 (always available)*
Vela sheathed and sleeping. The undertaker's working stance: quiet, precise,
invisible. This is the mode of the double life — funerals by day, secrets
buried by night — and of a man choosing to be a man.
- **Wick Sense** — an undertaker's feel for a room: sense recent death, demon
  traces, and disturbed ground nearby. The flame, asleep, still *smells*.
- **Steady Hands** — the funeral-home calm as a combat skill: accuracy and
  nerve bonuses; fear and provocation effects slide off.
- **Grave Muffle** — move in near-silence; the world expects an undertaker
  to be unobtrusive, and he is.
- **Last Rites** — a quiet, non-lethal finishing takedown: ends a fight
  without a body, without fire, and without the heat a killing brings.
- **Candle's Patience** — hold still and build focus; the longer the
  patience, the stronger the next action — the whole mode in one skill.
- **Strengths:** stealth, zero demon signature, works anywhere, no overreach.
  **Weaknesses:** no flame at all — against real demons he is a man with a
  sheathed sword and good manners.

### 3.2 Emberdraw — *unlock: Stage 2 (Half-Drawn)*
The blade partway out, blue flame licking the exposed edge. The learning
mode: real power, young control, everything in moderation because moderation
is all he has.
- **Ember Arc** — a short wave of flame thrown off the blade's edge; the
  first skill Ciro ever aims.
- **Blue Brand** — touch the half-drawn blade to a target (or what they
  touched) and leave a small flame-mark that smoulders, tracks, and can be
  called on later.
- **Wick Dash** — a short burst of flame-step speed along the ground — a
  candle blown sideways.
- **Blue Smoke Veil** — burn low and dirty to fill a space with blue-tinged
  smoke: cover for escape or approach.
- **Banked Heat** — hold flame in the blade instead of spending it; the next
  strike spends it all at once.
- **Strengths:** balanced, deniable-ish, the bridge between the man and the
  fire. **Weaknesses:** overreach is a live threat — long fights push the
  half-drawn blade toward a full draw he didn't choose.

### 3.3 Pyrebrand — *unlock: Stage 3 (Fully Drawn)*
Vela all the way out and the blue flame at full song. The demon-slayer mode,
the one the incidents thread is named for.
- **Pyrebrand Combo** — extended flame-sword combination chains; the blade
  leaves blue afterimages that keep burning a breath after the cut.
- **Cinderfall** — a leaping downward strike that lands in a ring of blue
  fire — his area answer.
- **Flame Ward** — a standing wall of blue fire that blocks passage and
  burns what crosses; lesser demons will not cross it at all.
- **Ashen Step** — step *through* his own flame to a Blue Brand mark: the
  fire carries him. (Emberdraw lays the marks; Pyrebrand spends them —
  modes are designed to be switched between, not lived in.)
- **Second Sunrise** — his signature: a radial burst of blue flame in every
  direction, bright enough to be seen across a district. Everyone knows.
  That's the point, and the cost.
- **Strengths:** highest damage in Ciro's kit, the anti-demon mode.
  **Weaknesses:** total visibility — maximum description/heat value, burns
  stamina hard, unusable anywhere subtlety matters.

### 3.4 Cinderveil — *unlock: Stage 3 (Fully Drawn)*
Flame not as a weapon but as a *place*: veils, walls, lines on the ground.
The protective mode — the undertaker standing between the living and the
fire.
- **Veil of Cinders** — a personal shield of slow-drifting embers that catch
  and burn incoming harm.
- **Hearth Line** — draw a line of blue flame along the ground: it holds,
  it warns, and it burns what crosses without permission.
- **Ashfall Field** — a drifting fall of ash over an area: slows everything
  in it and makes the invisible visible (footprints, shapes, the unseen).
- **Kindred Warmth** — turn the flame outward as shelter: shield and steady
  allies inside the veil — the skill of a man whose good ending is a family
  he protects.
- **Smother** — blue flame eats lesser fire: extinguish fires, smother
  explosions, starve an enemy's flame. (Does nothing to Rio's ice — see
  Part 2.)
- **Strengths:** defence, crowd control, protecting others, battlefield
  shaping. **Weaknesses:** low single-target burst; a wall does not chase.

### 3.5 Lastlight — *unlock: Stage 4 (Mastered)*
The mastered form, named for the last light the dying see — and for the
candle on the undertaker's table. Quiet, total, and almost never raised:
Lastlight is mostly the *absence* of everything that made the earlier modes
costly.
- **Lastlight Strike** — one perfectly controlled cut: flame exactly where
  he wills it and *nowhere* else — no spread, no scorch beyond the line of
  the blade.
- **Candle in the Storm** — nothing can force his flame out of his control:
  immune to provocation, flare-triggers, and wild-power interference — the
  direct answer to a brother's forced break, and he knows it.
- **Gentle Bank** — (carry skill) return to zero flame *instantly* from any
  mode: no lingering burn, no smoke, no evidence. Mastery as tidiness.
- **Undertaker's Promise** — once per fight, bring a downed ally back to
  their feet: the mode's heart is the choice not to abandon anyone — Rio
  first of all.
- **Blue Requiem** — the full-stop: a massive, perfectly precise area finish
  that ends a fight outright. Usable rarely, weighted heavily: the world
  *notices* a requiem (incidents thread, story flags).
- **Strengths:** everything Ciro does, without the costs. **Weaknesses:**
  none mechanical — it is gated by the story of becoming the man who
  doesn't need it.

---

## Part 4 — Rio's attack modes (ice)

### 4.1 Coldhand — *unlock: Stage 0 (Dormant)*
The human criminal. No ice he can name — just a man whose hands never shake,
whose presence cools a room, and whose luck with locks in winter is a running
joke among people who don't know it's not a joke.
- **Cold Read** — read a room, a mark, a lie: criminal instinct with a chill
  on it; flags who is afraid and of what.
- **Steady Nerves** — lockpicking, grip, aim: hands that never tremble, even
  before he knows why.
- **Slippery** — escape holds, shed pursuers, talk his way out: Rio is hard
  to hold in every sense.
- **Chilling Presence** — lean on a room: conversations cool, tempers check
  themselves. The people who *know* (the circle that watches Rio) recognise
  this for what it is; Rio thinks he's just intimidating.
- **Frost Accident** — the seal leaking: a lock he worries at freezes and
  snaps; a drink frosts in his hand during an argument. Unreliable,
  involuntary, unusable on purpose — and evidence, if anyone thinks to look.
- **Strengths:** the full criminal toolkit with no demon signature.
  **Weaknesses:** no real power — and the one power-flavoured skill fires
  when *it* wants.

### 4.2 Frostbite — *unlock: Stage 1 (Cracking)*
The seal leaking under stress. Ice that arrives like a panic response:
unaimed, unchosen, strongest exactly when Rio is frightened, hurt, or
cornered — the mode of a man being ambushed by his own nature.
- **Frostbite Touch** — melee contact freezes what he grabs — flesh, cloth,
  weapon — spreading further than he meant, every time.
- **Panic Glaze** — when he is hurt or overwhelmed, the ground around him
  sheets with ice: hazard to pursuers, allies, and Rio alike.
- **Numb** — he stops feeling pain: fights through damage that should stop
  him — and stops receiving the warnings that damage is *for*. He can bleed
  out politely.
- **Cold Snap** — an involuntary radial freeze burst at peak stress: ends
  the moment, starts the questions.
- **Brittle Grip** — what he seizes in a panic freezes through and shatters
  — doors, weapons, evidence, occasionally the thing he was trying to save.
- **Strengths:** raw, surprising, genuinely powerful bursts. **Weaknesses:**
  involuntary triggers, friendly fire, and frost in summer is a signed
  confession (incidents thread).

### 4.3 Shatterborn — *unlock: Stage 2, the FORCED BREAK path only*
The seal smashed open by Rio's own hands. The wrong way, taken on purpose:
all the power, none of the understanding. Shatterborn is terrifying the way
a burst dam is terrifying — and it is Rio's body that pays the pressure.
- **Shatterborn Rush** — an ice-armoured charge that freezes and breaks what
  it meets; the armour is crude because the control is.
- **Glacier Break** — a huge area freeze-and-shatter: the ground itself
  comes up in ice. No aim worth the name; a district notices.
- **Howling Field** — a standing storm of ice shards around him that chews
  everything inside it — enemies, cover, and (if he stands in it too long)
  Rio.
- **Frostbite Armour** — thick, fast, ugly ice plating: strong defence that
  slows him, cracks audibly, and leaves his skin frost-bitten underneath —
  the mode literally named for what it does to *him*.
- **Break the World** — the desperation move: freeze *everything* in a wide
  radius, once, at a price — frost creeps visibly over his own body and the
  story remembers that he reached for it. The world-takeover fork in a
  single skill.
- **Strengths:** the highest raw ice output Rio ever has; a one-man weather
  event. **Weaknesses:** unstable, imprecise, self-harming, maximum
  evidence — and the hard ceiling of the whole system: **it still cannot
  break blue flame.** Ciro's fire melts through Shatterborn's best work, and
  some part of Rio has always known it would. That failure is a designed
  story beat, not a balance bug.

### 4.4 Gravefrost — *unlock: Stage 2, the LEARNED THAW path only*
The right way: the seal loosened a crack at a time, each crack understood.
Named for the family trade and for frost that lies exactly where it is put —
quiet, precise, and *chosen*. Lower raw output than Shatterborn, by design:
Rio traded force for aim.
- **Gravefrost Needles** — surgical ice shards: small, exact, lethal or
  merciful at his discretion — a lock frozen from inside, a weapon frozen
  to a hand, a wound frozen shut.
- **Stillstep** — move over his own hair-thin ice in complete silence: no
  sound, no prints, no trace — the burglar his brother buries evidence for,
  perfected.
- **Cold Preservation** — freeze a thing *exactly as it is* and hold it: a
  bleeding wound, a burning fuse, a crime scene, a door against a crowd.
  The undertaker's brother, preserving instead of burying.
- **Glass Calm** — perfect stillness as a skill: focus and precision climb
  the longer he holds — his growth, made mechanical. (The mirror of
  Candle's Patience, learned the hard way.)
- **Thaw** — (becomes a carry skill at mastery) un-freeze his own ice
  *without damage*: undo a freeze cleanly, warm a room back, let a held
  thing go. The smallest skill on either list and the whole point of the
  path: control is the power to *reverse*.
- **Strengths:** precision, stealth, reversibility, near-zero evidence.
  **Weaknesses:** deliberately lower raw output; it asks patience of the
  player exactly as it asked patience of Rio.

### 4.5 Whiteout — *unlock: Stage 3 (Mastered), from either fork*
Rio mastered: a walking change in the weather, calm at the centre of it.
From the Learned Thaw, Whiteout is serenity. From the Forced Break, it is
what's left after he has rebuilt his seal by hand and learned to hold the
storm instead of being it — the skills are the same; the man using them is
the difference, and NPCs who knew the old Rio say so.
- **Whiteout** — the signature: a local blizzard with Rio untouched at its
  heart. Inside it, enemies lose sight, sound, and tracking — and
  afterwards, nobody can describe anyone (wanted descriptions wiped), while
  the incidents thread lights up about impossible weather.
- **Winter's Ledger** — mark targets with a touch of frost he can later
  shatter *or* thaw at will, at range: control kept like accounts — every
  debt callable, every debt forgivable.
- **Permafrost Prison** — encase a target completely: a capture, not a kill,
  unless he chooses otherwise — mercy as a mastered skill.
- **Deep Cold** — freeze machines, vehicles, and locks solid in seconds:
  the criminal toolkit, perfected by the power he once feared.
- **First Snow** — the peaceful signature: a gentle, deliberate snowfall
  over a small area, out of combat entirely — beauty as proof of control.
  On the good fork, it is the skill he shows his kids.
- **Strengths:** total area control, unmatched escape, non-lethal mastery.
  **Weaknesses:** the blue-flame rule still binds — Whiteout can hide Rio
  from anything except his brother's fire, which burns through weather
  itself; and a private blizzard is never *unnoticed*.

---

## Part 5 — The bond pets: one per twin, bound to the power

Solo's addition (2026-12-25): **each twin gets his own special pet that
helps him with his powers.** These are **bond pets**: exactly two exist in
the world, each bound to one twin and to one sealed power. They are story
characters, not collectibles.

### How bond pets differ from the general pet system
Armyverse's general pet system is wide and collectible: the 22 animal
species, puffle pets, and wildlife taming (`wild_taming`) — animals the
player finds, tames, keeps, and swaps. **Bond pets are none of that:**
- **Unique.** There is one Brasa and one Neve in the entire game. They cannot
  be bought, bred, traded, tamed in the wild, or collected — they *arrive*,
  bound to their twin, as story beats.
- **Bound to the power, not the species.** A bond pet is tied to the twin's
  *element and seal*: it senses the power, reacts to the control stages, and
  grows **when the twin's control grows** — its progression is the control
  ladder, not pet XP.
- **Characters.** They have opinions (shown in behaviour, not dialogue):
  where they will and won't go, whom they trust, what frightens them. On the
  Forced Break path, Neve's behaviour *is* the path indicator.
- **They cannot die.** A bond pet in danger withdraws — vanishes into ember
  or frost and returns when it's safe. They can be hurt, scared, and lost
  for a while (story stakes), never permanently killed.

### 5.1 Brasa, the Wickhound — Ciro's pet
A small hound-shaped creature of living ember and soft ash, long-eared, with
a **candle-flame tail** — found (story beat) as a spark-pup in the funeral
home's hearth the winter Ciro's power first stirred, and never explained
beyond what demonkind says: *the flame keeps a dog.*
- **A control gauge you can see.** Brasa's tail-flame *is* Ciro's control
  state: low and steady blue when he is calm, guttering when he strains,
  flaring wild when overreach nears. Grounding technique, taught by the pet
  before it was ever written down: *watch the tail, breathe, hold.* In play:
  her presence slows overreach build in Emberdraw and Pyrebrand — she
  steadies the mode by being watched.
- **Skill assists.** She can carry a mouthful of flame to a marked target
  (extending Blue Brand's reach), sit as the anchor of a Hearth Line, and
  her own ember-sense doubles the range of Candlekeeper's Wick Sense when
  they work a room together.
- **How she grows.** Spark-pup (orange, smoky, hiccups embers) at Sheathed →
  her coat ashes grey and her flame blues at the edges as Ciro climbs →
  at the Steady Hand, her whole tail burns steady blue and she can **bank a
  spare flame**: once per fight, she absorbs a flare that would have taken
  Ciro's control — or re-lights a mode he was forced out of.

### 5.2 Neve, the Glazehare — Rio's pet
A small, silent hare of pale frost-fur with **long ears tipped in living ice
crystal** — she came to Rio *before* the cracking (she knew; hares like her
always know), slipping into his life so quietly that for years he half
believed she was a stray someone else was feeding.
- **She senses the seal.** Neve's ear-crystals frost and chime — faintly,
  like glass in cold water — when Rio's power stirs: she is an early-warning
  system for Frost Accidents and Cold Snaps, and the reason some of the
  circle who watch Rio started watching the *hare*. In play: her warnings
  give the player a beat of notice before involuntary skills fire.
- **She steadies the Thaw.** On the Learned Thaw path she is the grounding
  Rio's brother is for Ciro: she can **bleed off a misfire** — drawing a
  leaking freeze into her own crystal ears to hold it safely — extending his
  control in Frostbite and Gravefrost. On the **Forced Break** path she
  *will not come near him* while Shatterborn is active: the pet's refusal is
  a mechanic (no assists, no warnings) and the story's clearest signal of
  what that path costs. She returns when he thaws something — anything — on
  purpose.
- **Skill assists.** Silent as he is, she pairs with Stillstep (two sets of
  no footprints), slips under doors and through grates to scout, and can
  carry a thread of frost to extend Cold Preservation to something Rio
  cannot touch.
- **How she grows.** Her ear-crystals mirror his road: **jagged** on the
  forced path, **smooth clear ice** on the learned one. At Still Water she
  can **hold a spare thaw**: once per fight, she undoes one of Rio's freezes
  for him — including one he didn't mean.
- **The rule holds through her too.** Neve's help is control, warning, and
  reach — never ceiling. Nothing she does lets Rio's ice surpass blue flame;
  her oldest instinct, older than Rio's knowledge of himself, is to go very
  still when Ciro's flame is drawn.

---

## Part 6 — Registered keys

15 new keys in `docs/features-config.json`, all **planned**, all from Solo —
features-config goes **155 → 170**:

| Key | Priority | What it is |
|---|---|---|
| `power_control_progression` | P1 | The control-stage ladders for both twins, incl. Rio's fork |
| `twin_attack_modes` | P1 | The mode framework: switching, shared vs. exclusive, heat interplay |
| `ciro_mode_candlekeeper` | P2 | Ciro Stage 0 — sheathed, stealth, no signature |
| `ciro_mode_emberdraw` | P2 | Ciro Stage 2 — half-drawn learning mode |
| `ciro_mode_pyrebrand` | P1 | Ciro Stage 3 — full flame swordsman |
| `ciro_mode_cinderveil` | P2 | Ciro Stage 3 — defensive flame-as-place mode |
| `ciro_mode_lastlight` | P2 | Ciro Stage 4 — mastered form |
| `rio_mode_coldhand` | P2 | Rio Stage 0 — human criminal, seal dormant |
| `rio_mode_frostbite` | P2 | Rio Stage 1 — involuntary cracking ice |
| `rio_mode_shatterborn` | P1 | Rio Stage 2 FORCED path — wild power, self-harm |
| `rio_mode_gravefrost` | P1 | Rio Stage 2 LEARNED path — precise, reversible ice |
| `rio_mode_whiteout` | P2 | Rio Stage 3 — mastered weather-walker |
| `twin_bond_pets` | P1 | The bond-pet system: two unique story companions |
| `ciro_pet_brasa` | P2 | Brasa, the Wickhound — Ciro's ember pet |
| `rio_pet_neve` | P2 | Neve, the Glazehare — Rio's frost pet |

**Counts:** features-config went **155 → 170** in this pass: **15 new keys**,
all `planned`, no existing key changed, nothing re-registered. Cross-links
run to `blue_flame_heir_origin`, `twin_brother`, `demon_incidents_thread`,
`demon_friend_circle`, `gta_wanted_heat_system`, and the general pet system
(`wild_taming` and the animal/puffle pet entries) — from which the bond pets
are explicitly distinct.

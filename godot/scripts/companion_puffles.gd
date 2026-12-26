class_name ArmyCompanions
extends RefCounted
## Companion Puffles — the sprite-inspired companion line (DESIGN.md §2/§3)
## and the Armyverse Puffle World data (§8.3 herds, §8.4 wariness).
##
## DATA ONLY plus model-path lookup: spawning still happens solely through
## ArmyPuffle.build(). Models are the approved one-true-body GLBs shipped
## as base64 text under res://assets/models/companions/ (see
## docs/PUFFLE-WORLD.md for exactly which type/finish combos have models;
## the full 20 x 8 grid below is design data, not 160 shipped models).

## type -> {display, temperament 0..1 (higher = warier), helps}
const TYPES := {
	"dripple": {"display": "Dripple", "temperament": 0.35, "helps": "Sliding & swimming"},
	"emburr": {"display": "Emburr", "temperament": 0.40, "helps": "Sprinting, campfires"},
	"booberry": {"display": "Booberry", "temperament": 0.55, "helps": "Gentle scares, night paths"},
	"vesper": {"display": "Vesper", "temperament": 0.90, "helps": "Stealth & shade"},
	"nanapuff": {"display": "Nanapuff", "temperament": 0.30, "helps": "Snacks & energy"},
	"ninjapaw": {"display": "Ninjapaw", "temperament": 0.95, "helps": "Sneaking, rooftops"},
	"paige": {"display": "Paige", "temperament": 0.25, "helps": "Hints, maps, lore"},
	"patcha": {"display": "Patcha", "temperament": 0.30, "helps": "Healing & revives"},
	"boltie": {"display": "Boltie", "temperament": 0.35, "helps": "Fixing, building"},
	"swirla": {"display": "Swirla", "temperament": 0.30, "helps": "Treats, celebrations"},
	"valor": {"display": "Valor", "temperament": 0.15, "helps": "Courage, guarding"},
	"ribbita": {"display": "Ribbita", "temperament": 0.45, "helps": "Jumping, ponds"},
	"scoutie": {"display": "Scoutie", "temperament": 0.20, "helps": "Exploring, camping"},
	"gloam": {"display": "Gloam", "temperament": 0.70, "helps": "Dark places, bravery"},
	"twirla": {"display": "Twirla", "temperament": 0.30, "helps": "Dancing, shows"},
	"snowbie": {"display": "Snowbie", "temperament": 0.50, "helps": "Snow days, sledding"},
	"shardie": {"display": "Shardie", "temperament": 0.55, "helps": "Mining, shiny things"},
	"dwellie": {"display": "Dwellie", "temperament": 0.10, "helps": "Home, resting"},
	"wickie": {"display": "Wickie", "temperament": 0.25, "helps": "Light, cozy corners"},
	"fizzit": {"display": "Fizzit", "temperament": 0.65, "helps": "Weird luck, surprises"},
}

## finish -> {display, rarity wariness added on top of temperament (§8.4)}
const FINISHES := {
	"classic": {"display": "Classic", "wariness": 0.00},
	"golden": {"display": "Golden", "wariness": 0.25},
	"gummy": {"display": "Gummy", "wariness": 0.20},
	"galaxy": {"display": "Galaxy", "wariness": 0.35},
	"gem": {"display": "Gem", "wariness": 0.30},
	"holofoil": {"display": "Holofoil", "wariness": 0.45},
	"frozen": {"display": "Frozen", "wariness": 0.40},
	"infinite": {"display": "Infinite", "wariness": 0.60},
	"mastered": {"display": "Mastered", "wariness": 0.00},
}

## §8.3 herds: which types are out, and which finishes the rotation
## scatters through that set. Spawn chooser picks type from the set and a
## finish weighted toward the set's first (everyday) finish.
const HERDS := {
	"dawn": {
		"types": ["wickie", "dripple", "paige"],
		"finishes": ["classic", "golden", "gummy", "galaxy", "gem", "holofoil"],
	},
	"day": {
		"types": ["nanapuff", "swirla", "twirla", "ribbita", "scoutie",
			"valor", "boltie", "patcha", "dwellie"],
		"finishes": ["classic"],
	},
	"dusk": {
		"types": ["emburr", "booberry", "shardie", "ninjapaw"],
		"finishes": ["classic", "golden", "gummy", "galaxy", "gem", "holofoil"],
	},
	"night": {
		"types": ["vesper", "gloam", "snowbie", "fizzit"],
		"finishes": ["classic", "frozen", "infinite"],
	},
}

## Type/finish combos that ship a real model file in this pass
## (name = "<type>_<finish>"); everything else is data-only for now.
const MODEL_KEYS := [
	"dripple_classic", "dripple_frozen", "dripple_infinite", "dripple_mastered",
	"dripple_golden", "dripple_gummy", "dripple_galaxy", "dripple_gem", "dripple_holofoil",
	"emburr_classic", "emburr_frozen", "emburr_infinite",
	"booberry_classic", "booberry_frozen", "booberry_infinite",
	"paige_classic", "paige_frozen", "paige_infinite",
	"paige_golden", "paige_gummy", "paige_galaxy", "paige_gem", "paige_holofoil",
	"vesper_classic", "nanapuff_classic", "ninjapaw_classic", "patcha_classic",
	"boltie_classic", "swirla_classic", "valor_classic", "ribbita_classic",
	"scoutie_classic", "gloam_classic", "twirla_classic", "snowbie_classic",
	"shardie_classic", "dwellie_classic", "wickie_classic", "fizzit_classic",
]

static func herd_name_for_hour(hour: float) -> String:
	if hour >= 5.0 and hour < 8.0:
		return "dawn"
	if hour >= 8.0 and hour < 17.0:
		return "day"
	if hour >= 17.0 and hour < 20.0:
		return "dusk"
	return "night"

static func herd_for_hour(hour: float) -> Dictionary:
	return HERDS[herd_name_for_hour(hour)]

## §8.4 wariness: type temperament + finish rarity, clamped 0..1.
## Dwellie barely looks up (0.10); an Infinite Ninjapaw bolts (0.95+0.60 -> 1).
static func wariness(type_id: String, finish_id: String) -> float:
	var t: Dictionary = TYPES.get(type_id, {})
	var f: Dictionary = FINISHES.get(finish_id, {})
	return clampf(float(t.get("temperament", 0.4)) + float(f.get("wariness", 0.0)), 0.0, 1.0)

static func has_model(type_id: String, finish_id: String) -> bool:
	return MODEL_KEYS.has(type_id + "_" + finish_id)

static func model_b64_path(type_id: String, finish_id: String) -> String:
	return "res://assets/models/companions/" + type_id + "_" + finish_id + ".glb.b64"

## Pick a spawnable (modeled) companion from the herd at `hour`: a type
## from the set with a finish the set rotates; if that exact combo has no
## model yet, fall back to the type's Classic model (finish recorded in
## meta by the caller stays the rolled one only when a model exists).
static func choose_spawn(hour: float, rng: RandomNumberGenerator) -> Dictionary:
	var herd: Dictionary = herd_for_hour(hour)
	var types: Array = herd["types"]
	var finishes: Array = herd["finishes"]
	var type_id: String = types[rng.randi_range(0, types.size() - 1)]
	var finish_id := "classic"
	# Everyday finish dominates; special finishes are scattered (§8.3).
	if finishes.size() > 1 and rng.randf() < 0.35:
		finish_id = finishes[rng.randi_range(0, finishes.size() - 1)]
	if not has_model(type_id, finish_id):
		finish_id = "classic"
	return {"type": type_id, "finish": finish_id,
		"wariness": wariness(type_id, finish_id)}

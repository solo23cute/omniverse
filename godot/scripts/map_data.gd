class_name ArmyMapData
## Builds the cartography model for Armyverse's in-game map (minimap +
## full-screen map, see map_view.gd / minimap.gd) from the game's REAL
## world data — nothing here is traced or copied from any other game:
##
## - land/water: the ocean is the base plane (main.gd _build_water) and
##   land is exactly the district squares from res://data/districts.json
##   (150 m pitch, centred on each district's x/z), so water is whatever
##   is not a district — bays, gaps and island clusters come out of the
##   data itself.
## - roads: the same network DistrictBuilder builds in 3D — each
##   district's edge ring roads (±71 m, shared with neighbours, deduped
##   here) as minor roads and its centre cross roads as major roads.
## - bridges: the two signature spans from district_signatures.gd — the
##   Causeway deck (210 m east over open water) and the Liberty Coast
##   harbour bridge — mirrored from that file's geometry constants.
## - transit: the El line and subway Line A from transit.gd's constants
##   (station positions and names), drawn at street level.
## - home: the player's spawn/safehouse in Port Solara (main.gd
##   _spawn_player). Portals: main.gd hands over ctx.portals at build.
##
## The model is plain dictionaries of Vector2s (x, z) so both map views
## can draw it with 2D primitives. Built once per area and cached — the
## views never touch the JSON or the 3D world per frame.

const HALF := 75.0        # district half-size (DistrictBuilder.HALF)
const RING := 71.0        # edge ring road offset (district_builder.gd)

# flat cartographic palette — dark slate map, high contrast, no photo
const WATER := Color(0.055, 0.135, 0.235)
const SHALLOW := Color(0.115, 0.255, 0.375)
const LAND_EDGE := Color(0.88, 0.91, 0.94, 0.38)
const COAST_SAND := Color(0.85, 0.76, 0.55, 0.55)
const ROAD_CASING := Color(0.04, 0.05, 0.07)
const ROAD_MINOR := Color(0.52, 0.56, 0.62)
const ROAD_MAJOR := Color(0.74, 0.77, 0.82)
const ROAD_BRIDGE := Color(0.80, 0.78, 0.70)
const EL_COLOR := Color(0.88, 0.32, 0.26)
const SUBWAY_COLOR := Color(0.36, 0.66, 0.96)
const HOME_COLOR := Color(1.0, 0.80, 0.30)
const PORTAL_COLOR := Color(0.72, 0.45, 0.98)

const REGION_TINTS := {
	"old": Color(0.400, 0.380, 0.335),
	"liberty": Color(0.345, 0.405, 0.470),
	"westside": Color(0.485, 0.425, 0.315),
	"beyond": Color(0.315, 0.455, 0.405),
	"time": Color(0.405, 0.365, 0.485),
	"space": Color(0.325, 0.330, 0.470),
}
const AREA_NAMES := {
	"mainland": "San Aurelio",
	"time": "Time Cluster",
	"planet": "Planet Row",
}

static var _cache: Dictionary = {}
static var _portals: Array = []   # main.gd: ctx.portals ({pos, label, district_id})

static func set_portals(portals: Array) -> void:
	_portals = portals
	_cache.clear()

static func area_name(area: String) -> String:
	return str(AREA_NAMES.get(area, area.capitalize()))

static func build(area: String) -> Dictionary:
	if _cache.has(area):
		return _cache[area]
	var model := {
		"area": area,
		"districts": [],
		"roads": [],
		"transit": [],
		"portals": [],
		"has_home": false,
		"home_pos": Vector2.ZERO,
		"bounds": Rect2(),
	}
	var minx := 1e18
	var minz := 1e18
	var maxx := -1e18
	var maxz := -1e18
	var road_keys := {}
	for d in GameState.districts:
		if str(d.get("area", "")) != area:
			continue
		var cx := float(d["x"])
		var cz := float(d["z"])
		var look: Dictionary = d.get("look", {})
		var tint: Color = REGION_TINTS.get(str(d.get("region", "")), Color(0.4, 0.42, 0.45))
		# per-district shade variation so neighbours read as separate areas
		var vary := float(abs(hash(str(d["id"]))) % 13 - 6) / 100.0
		tint = tint.lightened(vary) if vary > 0.0 else tint.darkened(-vary)
		if look.get("accent") != null:
			tint = tint.lerp(Army.col(look["accent"]), 0.16)
		model["districts"].append({
			"rect": Rect2(cx - HALF, cz - HALF, HALF * 2.0, HALF * 2.0),
			"name": str(d.get("name", "")),
			"tint": tint,
			"coast": bool(look.get("coast", false)),
		})
		minx = minf(minx, cx - HALF)
		maxx = maxf(maxx, cx + HALF)
		minz = minf(minz, cz - HALF)
		maxz = maxf(maxz, cz + HALF)
		# roads: edge ring (minor, deduped — neighbours share the edge)
		_add_road(model, road_keys, Vector2(cx - RING, cz - RING), Vector2(cx + RING, cz - RING), false, false)
		_add_road(model, road_keys, Vector2(cx - RING, cz + RING), Vector2(cx + RING, cz + RING), false, false)
		_add_road(model, road_keys, Vector2(cx - RING, cz - RING), Vector2(cx - RING, cz + RING), false, false)
		_add_road(model, road_keys, Vector2(cx + RING, cz - RING), Vector2(cx + RING, cz + RING), false, false)
		# roads: centre cross (major — 12 m avenues in the 3D build)
		_add_road(model, road_keys, Vector2(cx - HALF, cz), Vector2(cx + HALF, cz), true, false)
		_add_road(model, road_keys, Vector2(cx, cz - HALF), Vector2(cx, cz + HALF), true, false)
		# the starter safehouse: player spawn in Port Solara (main.gd)
		if str(d.get("id", "")) == "solara":
			model["has_home"] = true
			model["home_pos"] = Vector2(cx + 3.0, cz + 12.0)
	if model["districts"].is_empty():
		_cache[area] = model
		return model
	if area == "mainland":
		_add_signature_bridges(model, road_keys)
		_add_transit(model)
		# bridges can reach past the district grid (Causeway deck) —
		# grow the bounds to fit everything drawn
		for r in model["roads"]:
			if bool(r["bridge"]):
				minx = minf(minx, minf(r["a"].x, r["b"].x))
				maxx = maxf(maxx, maxf(r["a"].x, r["b"].x))
				minz = minf(minz, minf(r["a"].y, r["b"].y))
				maxz = maxf(maxz, maxf(r["a"].y, r["b"].y))
	for p in _portals:
		# portal entries carry no district_id (district_signatures.gd) —
		# the containing district, and so the area, comes from the position
		var pp: Vector3 = p.get("pos", Vector3.ZERO)
		var pd := GameState.district_at(pp)
		if str(pd.get("area", "")) != area:
			continue
		model["portals"].append({"pos": Vector2(pp.x, pp.z), "label": str(p.get("label", "Portal"))})
	model["bounds"] = Rect2(minx, minz, maxx - minx, maxz - minz)
	_cache[area] = model
	return model

static func _add_road(model: Dictionary, keys: Dictionary, a: Vector2, b: Vector2, major: bool, bridge: bool) -> void:
	var ka := "%d,%d" % [int(round(a.x)), int(round(a.y))]
	var kb := "%d,%d" % [int(round(b.x)), int(round(b.y))]
	var key := ka + "|" + kb if ka < kb else kb + "|" + ka
	if keys.has(key):
		# a shared ring edge already drawn as minor stays; a cross or
		# bridge passing over the same span upgrades it
		if major or bridge:
			for r in model["roads"]:
				if r["key"] == key:
					r["major"] = major or bool(r["major"])
					r["bridge"] = bridge or bool(r["bridge"])
					break
		return
	keys[key] = true
	model["roads"].append({"a": a, "b": b, "major": major, "bridge": bridge, "key": key})

## The two signature spans from district_signatures.gd, positioned from
## their districts' centres using that file's own offsets.
static func _add_signature_bridges(model: Dictionary, keys: Dictionary) -> void:
	var cw: Dictionary = GameState.district_by_id.get("causeway", {})
	if not cw.is_empty():
		var c := Vector2(float(cw["x"]), float(cw["z"]))
		# deck: 210 m east from the district edge (local x +75 .. +285)
		_add_road(model, keys, c + Vector2(75, 0), c + Vector2(285, 0), true, true)
	var lb: Dictionary = GameState.district_by_id.get("liberty", {})
	if not lb.is_empty():
		var c := Vector2(float(lb["x"]), float(lb["z"]))
		# harbour bridge deck: 120 m span at local z -95
		_add_road(model, keys, c + Vector2(-60, -95), c + Vector2(60, -95), true, true)

## El + subway Line A at street level, from transit.gd's constants.
static func _add_transit(model: Dictionary) -> void:
	var lb: Dictionary = GameState.district_by_id.get("liberty", {})
	var cc: Dictionary = GameState.district_by_id.get("centro", {})
	if lb.is_empty() or cc.is_empty():
		return
	var lc := Vector2(float(lb["x"]), float(lb["z"]))
	var el_a := lc + Vector2(ArmyTransit.EL_STATIONS[0], ArmyTransit.EL_Z)
	var el_b := lc + Vector2(ArmyTransit.EL_STATIONS[1], ArmyTransit.EL_Z)
	model["transit"].append({
		"kind": "el",
		"points": PackedVector2Array([el_a, el_b]),
		"stations": [
			{"pos": el_a, "name": "Liberty West"},
			{"pos": el_b, "name": "Liberty East"},
		],
	})
	var cen := Vector2(float(cc["x"]), float(cc["z"]))
	var sub_a := cen + Vector2(12, 16)     # Centro street entrance (transit.gd)
	var sub_b := lc + Vector2(-12, -16)    # Liberty Coast street entrance
	model["transit"].append({
		"kind": "subway",
		"points": PackedVector2Array([sub_a, sub_b]),
		"stations": [
			{"pos": sub_a, "name": "Centro"},
			{"pos": sub_b, "name": "Liberty Coast"},
		],
	})

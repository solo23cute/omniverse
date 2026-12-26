class_name DistrictBuilder
## Builds one district of San Aurelio from the data file (districts.json):
## ground, the shared road grid (edge ring + centre cross), buildings from
## the district's `mix` with names from BUILDING_TYPES, inset windows
## (accumulated into shared MultiMeshes), doors, lamps, trees and props in
## the district's own palette/architecture. Signature landmarks live in
## district_signatures.gd. Deterministic per district id — the same
## district builds the same way every visit, like the web build.

const HALF := 75.0

class Ctx:
	var win_dark: Array[Transform3D] = []
	var win_lit: Array[Transform3D] = []
	var trunk_xf: Array[Transform3D] = []
	var canopy_xf: Array = [[], [], []] # 3 colour families
	var lamp_xf: Array[Transform3D] = []
	var bulb_xf: Array[Transform3D] = []
	var crystal_xf: Array[Transform3D] = []
	var doors: Array = []        # {pos, kind, bname, district_id}
	var parked: Array = []       # {pos, rot_y, district_id}
	var traffic_loops: Array = []# {points, district_id, gridlock}
	var npc_loops: Array = []    # {points, district_id}
	var animals: Array = []      # {species, pos, home, district_id}
	var workout_spots: Array = []# Vector3 (Bear Den Gym + gym forecourts)
	var portals: Array = []      # {pos, target_pos, label, district_id}
	var tokens: Array = []       # Vector3 Bear Token pickups
	var stunt_ramps: Array = []  # Vector3

static func ground_tint(d: Dictionary) -> Color:
	var look: Dictionary = d.get("look", {})
	if look.get("ground") != null:
		return Army.col(look["ground"])
	var arch := str(look.get("arch", ""))
	var era := str(d.get("era", ""))
	if d.get("planet", false):
		match d["id"]:
			"xeno_prime": return Color(0.30, 0.22, 0.48)
			"crystal_wastes": return Color(0.24, 0.36, 0.52)
			"nebula_port": return Color(0.20, 0.16, 0.38)
			"glow_forest": return Color(0.10, 0.30, 0.20)
	match arch:
		"everglades", "wetland": return Color(0.30, 0.38, 0.20)
		"fort": return Color(0.55, 0.48, 0.34)
		"liberty": return Color(0.36, 0.34, 0.32)
	if era in ["wild_west"] or d["id"] in ["dust", "ceniza", "cantera"]:
		return Color(0.62, 0.52, 0.34)
	if d["id"] == "frost":
		return Color(0.82, 0.85, 0.90)
	if look.get("coast", false) or d["id"] in ["playa_sol", "los_cayos", "solara"]:
		return Color(0.55, 0.55, 0.38)
	return Color(0.32, 0.44, 0.24)

static func facade_palette(d: Dictionary) -> Array:
	var look: Dictionary = d.get("look", {})
	var b: Array = look.get("build", [])
	if not b.is_empty():
		return b.map(func(c): return Army.col(c))
	var era := str(d.get("era", ""))
	match era:
		"stone", "bronze": return [[0.55, 0.48, 0.38], [0.62, 0.55, 0.42], [0.48, 0.42, 0.34]]
		"medieval": return [[0.52, 0.50, 0.48], [0.60, 0.55, 0.48], [0.45, 0.40, 0.36]]
		"wild_west": return [[0.55, 0.42, 0.30], [0.62, 0.48, 0.34], [0.48, 0.36, 0.26]]
		"victorian": return [[0.45, 0.36, 0.34], [0.52, 0.42, 0.40], [0.38, 0.32, 0.34]]
		"fifties": return [[0.85, 0.78, 0.70], [0.80, 0.85, 0.88], [0.88, 0.80, 0.78]]
		"eighties": return [[0.70, 0.65, 0.80], [0.85, 0.70, 0.80], [0.65, 0.75, 0.85]]
		"future", "future2050", "future2200", "future2500":
			return [[0.75, 0.80, 0.88], [0.65, 0.72, 0.85], [0.80, 0.85, 0.92]]
		"dinosaur", "myth", "gods_war", "goddess_war", "continuum":
			return [[0.60, 0.58, 0.50], [0.68, 0.64, 0.55], [0.52, 0.50, 0.44]]
		"sun_kingdom", "eagle_empire", "marble_coast", "renaissance", "iron", "past":
			return [[0.78, 0.72, 0.60], [0.72, 0.66, 0.55], [0.82, 0.76, 0.64]]
	if d.get("planet", false):
		return [[0.45, 0.40, 0.65], [0.55, 0.45, 0.70], [0.40, 0.50, 0.68]]
	return [[0.80, 0.76, 0.70], [0.74, 0.70, 0.66], [0.84, 0.80, 0.74], [0.70, 0.68, 0.64]]

static func build(parent: Node, d: Dictionary, ctx: Ctx, types: Dictionary) -> void:
	var center := Vector3(float(d["x"]), 0, float(d["z"]))
	var look: Dictionary = d.get("look", {})
	var arch := str(look.get("arch", ""))
	var rng := Army.seeded_rng("district:" + str(d["id"]))
	var root := Node3D.new()
	root.name = "District_" + str(d["id"])
	root.position = center
	parent.add_child(root)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	root.add_child(body)

	_build_ground(root, body, d, rng)
	_build_roads(root, d)
	_build_district_sign(root, d)
	var plots := [Vector2(-22, -22), Vector2(22, -22), Vector2(-22, 22), Vector2(22, 22),
		Vector2(-50, -22), Vector2(50, -22), Vector2(-50, 22), Vector2(50, 22),
		Vector2(-22, -50), Vector2(22, -50), Vector2(-22, 50), Vector2(22, 50),
		Vector2(-50, -50), Vector2(50, -50), Vector2(-50, 50), Vector2(50, 50)]
	var mix: Array = d.get("mix", ["home", "store", "diner", "office"])
	for i in plots.size():
		var kind := str(mix[(i * 7 + plots.size()) % mix.size()])
		if str(d["id"]) == "solara" and i == 0:
			kind = "gym" # the Bear Den Gym anchors the starter district
		_build_building(root, body, ctx, d, types, plots[i], kind, i, rng)
	_build_trees(root, ctx, d, rng)
	_build_lamps(ctx, center, d)
	DistrictSignatures.build(root, body, ctx, d, rng)
	_register_spawns(ctx, center, d, rng)

static func _build_ground(root: Node, body: StaticBody3D, d: Dictionary, _rng: RandomNumberGenerator) -> void:
	var tint := ground_tint(d)
	var mat := Army.pbr("grass", tint, Vector3(26, 26, 26))
	if str(d["id"]) in ["isla_cepo", "plataforma_9"]:
		mat = Army.pbr("concrete", tint, Vector3(26, 26, 26))
	Army.box(root, Vector3(150, 0.2, 150), Vector3(0, -0.11, 0), mat)
	Army.collide(body, Vector3(150, 1, 150), Vector3(0, -0.55, 0))
	# sand ring for coastal districts
	if d.get("look", {}).get("coast", false):
		Army.box(root, Vector3(154, 0.1, 154), Vector3(0, -0.16, 0),
			Army.pbr("concrete", Color(0.85, 0.76, 0.55), Vector3(30, 30, 30)))

static func _build_roads(root: Node, d: Dictionary) -> void:
	var road_mat := Army.pbr("asphalt", Color(0.55, 0.55, 0.60), Vector3(2.2, 22, 2.2))
	var road_mat_v := Army.pbr("asphalt", Color(0.55, 0.55, 0.60), Vector3(22, 2.2, 2.2))
	# edge ring roads (shared with neighbours -> one continuous network)
	for s in [-1.0, 1.0]:
		Army.box(root, Vector3(8, 0.06, 150), Vector3(s * 71, 0.02, 0), road_mat)
		Army.box(root, Vector3(150, 0.06, 8), Vector3(0, 0.02, s * 71), road_mat_v)
	# centre cross avenues
	Army.box(root, Vector3(12, 0.06, 150), Vector3(0, 0.03, 0), road_mat)
	Army.box(root, Vector3(150, 0.06, 12), Vector3(0, 0.03, 0), road_mat_v)
	# sidewalks flanking the cross
	var walk := Army.pbr("concrete", Color(0.75, 0.72, 0.70), Vector3(1.2, 30, 1.2))
	for s in [-1.0, 1.0]:
		Army.box(root, Vector3(2.6, 0.16, 150), Vector3(s * 7.4, 0.06, 0), walk)
		Army.box(root, Vector3(150, 0.16, 2.6), Vector3(0, 0.06, s * 7.4), walk)
	# dashed centre lines on the cross
	var dash := Army.plain(Color(0.85, 0.82, 0.70), 0.6)
	for i in range(-16, 17):
		if absi(i) % 2 == 0:
			continue
		Army.box(root, Vector3(0.22, 0.02, 2.4), Vector3(0, 0.07, i * 4.4), dash)
		Army.box(root, Vector3(2.4, 0.02, 0.22), Vector3(i * 4.4, 0.07, 0), dash)
	if str(d.get("look", {}).get("arch", "")) == "strip":
		# the Strip's big hot parking lot over the south-east quadrant
		Army.box(root, Vector3(64, 0.05, 44), Vector3(38, 0.045, 40),
			Army.pbr("asphalt", Color(0.6, 0.6, 0.62), Vector3(10, 8, 10)))

static func _build_district_sign(root: Node, d: Dictionary) -> void:
	var accent := Army.col(d.get("look", {}).get("accent"), Color(0.4, 0.8, 1.0))
	var pole := Army.plain(Color(0.1, 0.1, 0.12), 0.5, 0.6)
	for sx in [-1.0, 1.0]:
		Army.cyl(root, 0.07, 0.09, 5.6, Vector3(8.6 * sx, 2.8, -8.6), pole)
	Army.box(root, Vector3(19.5, 1.7, 0.18), Vector3(0, 5.3, -8.6), Army.plain(Color(0.06, 0.06, 0.10), 0.4, 0.3))
	var l := Label3D.new()
	l.text = str(d["name"]).to_upper()
	l.font_size = 128
	l.pixel_size = 0.011
	l.modulate = accent
	l.outline_size = 14
	l.outline_modulate = Color(0, 0, 0, 0.9)
	l.position = Vector3(0, 5.3, -8.75)
	l.double_sided = true
	root.add_child(l)
	# accent ring at the intersection — matches the minimap accent
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 3.4
	tm.outer_radius = 3.85
	ring.mesh = tm
	ring.rotation.x = PI * 0.5
	ring.position = Vector3(0, 0.09, 0)
	ring.material_override = Army.emissive(accent, 1.1)
	root.add_child(ring)

static func _build_building(root: Node, body: StaticBody3D, ctx: Ctx, d: Dictionary, types: Dictionary,
		plot: Vector2, kind: String, idx: int, rng: RandomNumberGenerator) -> void:
	var look: Dictionary = d.get("look", {})
	var arch := str(look.get("arch", ""))
	var palette := facade_palette(d)
	var tint: Color = Army.col(palette[idx % palette.size()])
	var center: Vector3 = root.global_position
	var local := Vector3(plot.x, 0, plot.y)
	# face the nearest cross road
	var face_x := absi(int(plot.x)) < absi(int(plot.y))
	var w := rng.randf_range(13.0, 19.0)
	var dep := rng.randf_range(12.0, 17.0)
	var h := rng.randf_range(6.0, 13.0)
	match arch:
		"deco": h = rng.randf_range(15.0, 30.0)
		"liberty": h = rng.randf_range(11.0, 19.0)
		"retro": h = rng.randf_range(9.0, 16.0)
		"strip": h = rng.randf_range(4.5, 6.5)
		"fort": h = rng.randf_range(6.0, 10.0)
	if str(d.get("era", "")) in ["future", "future2050", "future2200", "future2500"]:
		h = rng.randf_range(18.0, 34.0)
	if d.get("planet", false):
		h = rng.randf_range(8.0, 20.0)
	var tex := "brick" if arch == "liberty" else "concrete"
	var mat := Army.pbr(tex, tint, Vector3(2.6, 2.6, 2.6))
	var b := Node3D.new()
	b.position = local
	root.add_child(b)
	if arch == "deco":
		Army.box(b, Vector3(w, h * 0.52, dep), Vector3(0, h * 0.26, 0), mat)
		Army.box(b, Vector3(w * 0.8, h * 0.30, dep * 0.8), Vector3(0, h * 0.67, 0), mat)
		Army.box(b, Vector3(w * 0.56, h * 0.18, dep * 0.56), Vector3(0, h * 0.91, 0), mat)
		var accent := Army.col(look.get("accent"), Color(1, 0.3, 0.8))
		Army.box(b, Vector3(0.5, 1.6, 0.5), Vector3(0, h + 0.8, 0), Army.emissive(accent, 3.0))
		Army.box(b, Vector3(w + 0.3, 0.16, dep + 0.3), Vector3(0, h * 0.52, 0), Army.emissive(accent, 2.0))
		Army.collide(body, Vector3(w, h, dep), local + Vector3(0, h * 0.5, 0))
	else:
		Army.box(b, Vector3(w, h, dep), Vector3(0, h * 0.5, 0), mat)
		var roof_c := Army.col(look.get("roof"), Color(0.35, 0.30, 0.28))
		Army.box(b, Vector3(w + 0.5, 0.35, dep + 0.5), Vector3(0, h + 0.15, 0), Army.plain(roof_c, 0.9))
		Army.collide(body, Vector3(w, h, dep), local + Vector3(0, h * 0.5, 0))
		if arch == "retro":
			var ac := Army.col(look.get("accent"), Color(0.15, 1, 0.8))
			Army.box(b, Vector3(w + 0.24, 0.14, dep + 0.24), Vector3(0, h * 0.66, 0), Army.emissive(ac, 2.4))
			Army.box(b, Vector3(w + 0.24, 0.14, dep + 0.24), Vector3(0, h * 0.33, 0), Army.emissive(ac, 2.4))
	# storefront band + door + sign for commercial kinds, plain door otherwise
	var tdef: Dictionary = types.get(kind, {"label": kind, "action": "talk", "names": [kind]})
	var names: Array = tdef.get("names", [kind])
	var bname := str(names[(idx + int(abs(hash(str(d["id"])))) % 7) % names.size()])
	if str(d["id"]) == "solara" and kind == "gym" and idx == 0:
		bname = "Bear Den Gym"
	var fdir := Vector3(0, 0, 0)
	if face_x:
		fdir = Vector3(-signf(plot.x), 0, 0)
	else:
		fdir = Vector3(0, 0, -signf(plot.y))
	var face_off := fdir * (w * 0.5 + 0.06 if face_x else dep * 0.5 + 0.06)
	var commercial := str(tdef.get("action", "talk")) != "talk" or kind in ["hotel", "apartment", "museum", "park", "plaza"]
	if commercial:
		var band_pos := Vector3(local.x, 1.5, local.z) + fdir * (w * 0.5 + 0.03 if face_x else dep * 0.5 + 0.03)
		var band_size := Vector3(0.12, 3.0, dep * 0.92) if face_x else Vector3(w * 0.92, 3.0, 0.12)
		Army.box(root, band_size, band_pos, Army.plain(Color(0.05, 0.05, 0.09), 0.25, 0.4))
		var sign_c := Army.col(look.get("accent"), Color(1, 0.85, 0.4))
		var sl := Label3D.new()
		sl.text = bname
		sl.font_size = 72
		sl.pixel_size = 0.0075
		sl.modulate = sign_c
		sl.outline_size = 8
		sl.outline_modulate = Color(0, 0, 0, 0.9)
		sl.position = Vector3(local.x, 3.6, local.z) + fdir * (w * 0.5 + 0.35 if face_x else dep * 0.5 + 0.35)
		sl.double_sided = true
		root.add_child(sl)
	# door: dark inset + step, recorded for the interaction system
	var door_pos: Vector3 = center + local + face_off + fdir * 0.4
	door_pos.y = 0.0
	var door_size := Vector3(0.18, 2.3, 1.15) if face_x else Vector3(1.15, 2.3, 0.18)
	Army.box(root, door_size, Vector3(local.x, 1.15, local.z) + face_off, Army.plain(Color(0.08, 0.06, 0.05), 0.6))
	ctx.doors.append({"pos": door_pos, "kind": kind, "bname": bname,
		"action": str(tdef.get("action", "talk")), "district_id": str(d["id"])})
	if kind == "gym":
		ctx.workout_spots.append(door_pos + fdir * 2.2)
	# windows on the road-facing facade (accumulated into shared MultiMeshes)
	var cols := int(w / 1.7) if face_x else int(dep / 1.7)
	var rows := int(h / 2.2)
	var lit_ratio := 0.34 if arch in ["deco", "retro"] else 0.22
	for c in cols:
		for r in rows:
			var wy := 2.8 + r * 2.1
			if wy > h - 1.0:
				continue
			var along := -((cols - 1) * 1.7) * 0.5 + c * 1.7
			var wp: Vector3 = center + local
			if face_x:
				wp += Vector3(fdir.x * (w * 0.5 + 0.05), wy, 0.0)
				wp.z = center.z + local.z + along * 0.9
			else:
				wp += Vector3(along * 0.9, wy, fdir.z * (dep * 0.5 + 0.05))
			var t := Transform3D(Basis(Vector3.UP, PI * 0.5 if face_x else 0.0), wp)
			if rng.randf() < lit_ratio:
				ctx.win_lit.append(t)
			else:
				ctx.win_dark.append(t)

static func _build_trees(root: Node, ctx: Ctx, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var arch := str(d.get("look", {}).get("arch", ""))
	var center: Vector3 = root.global_position
	var tree_kind := "leafy"
	match arch:
		"causeway", "beach", "coastal": tree_kind = "palm"
		"everglades", "wetland": tree_kind = "mangrove"
	if str(d["id"]) in ["sierra_negra", "frost"]:
		tree_kind = "pine"
	if str(d["id"]) in ["dust", "ceniza", "cantera"] or str(d.get("era", "")) == "wild_west":
		tree_kind = "cactus"
	if d.get("planet", false):
		tree_kind = "crystal"
	var n := 10 if tree_kind != "cactus" else 7
	for i in n:
		var px := rng.randf_range(-66.0, 66.0)
		var pz := rng.randf_range(-66.0, 66.0)
		if absf(px) < 11.0 or absf(pz) < 11.0:
			continue # keep the cross roads clear
		var pos: Vector3 = center + Vector3(px, 0, pz)
		var s := rng.randf_range(0.85, 1.3)
		if tree_kind == "crystal":
			ctx.crystal_xf.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s), pos + Vector3(0, 0.8 * s, 0)))
			continue
		ctx.trunk_xf.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s), pos + Vector3(0, 1.1 * s, 0)))
		var fam := 0
		if tree_kind == "pine":
			fam = 1
		elif tree_kind in ["mangrove", "palm"]:
			fam = 2
		var cy := 2.6 * s if tree_kind != "pine" else 2.2 * s
		ctx.canopy_xf[fam].append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s), pos + Vector3(0, cy, 0)))

static func _build_lamps(ctx: Ctx, center: Vector3, _d: Dictionary) -> void:
	for s in [-1.0, 1.0]:
		var p := -60.0
		while p < 62.0:
			ctx.lamp_xf.append(Transform3D(Basis(), center + Vector3(s * 6.4, 2.4, p)))
			ctx.bulb_xf.append(Transform3D(Basis(), center + Vector3(s * 5.6, 4.75, p)))
			ctx.lamp_xf.append(Transform3D(Basis(), center + Vector3(p, 2.4, s * 6.4)))
			ctx.bulb_xf.append(Transform3D(Basis(), center + Vector3(p, 4.75, s * 5.6)))
			p += 24.0

static func _register_spawns(ctx: Ctx, center: Vector3, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var did := str(d["id"])
	# parked cars by the cross roads
	for i in 2:
		var side := 1.0 if i == 0 else -1.0
		ctx.parked.append({"pos": center + Vector3(side * 9.5, 0, rng.randf_range(-40.0, 40.0)),
			"rot_y": 0.0 if side > 0.0 else PI, "district_id": did})
	# traffic loop: the district's edge ring, lane-inset
	var pts: Array = []
	for c in [Vector2(-66, -66), Vector2(66, -66), Vector2(66, 66), Vector2(-66, 66)]:
		pts.append(center + Vector3(c.x, 0, c.y))
	ctx.traffic_loops.append({"points": pts, "district_id": did,
		"gridlock": bool(d.get("look", {}).get("gridlock", false))})
	# NPC sidewalk loops around the cross
	for k in 2:
		var off := 9.5 + k * 3.0
		var loop: Array = []
		for c in [Vector2(-58, -off), Vector2(58, -off), Vector2(58, off), Vector2(-58, off),
				Vector2(off, 58), Vector2(-off, 58), Vector2(-off, -58), Vector2(off, -58)]:
			loop.append(center + Vector3(c.x, 0, c.y))
		ctx.npc_loops.append({"points": loop, "district_id": did})
	# wildlife by district
	var wild := {
		"dust": ["donkey", "cow"], "ceniza": ["cow", "donkey"], "cantera": ["donkey"],
		"sierra_negra": ["deer", "wolf", "bear"], "colinas_verdes": ["deer", "cat"],
		"mangrove": ["fox", "hawk"], "marisma": ["fox", "cat"], "frost": ["wolf", "stag"],
		"solara": ["cat"], "dinosaur_age": ["trex", "raptor", "triceratops", "stegosaurus", "apatosaurus"],
		"myth_age": ["whitehorse", "horse"], "wild_west": ["horse", "donkey"],
		"stone_age": ["wolf", "bear"], "glow_forest": ["fox", "deer"],
		"crystal_wastes": ["raptor"], "los_cayos": ["cat"], "playa_sol": ["cat"],
	}
	if wild.has(did):
		for sp in wild[did]:
			var hp := center + Vector3(rng.randf_range(-55.0, 55.0), 0, rng.randf_range(-55.0, 55.0))
			ctx.animals.append({"species": sp, "pos": hp, "home": hp, "district_id": did})
	# Bear Tokens (hidden packages, P1): two per mainland district
	if str(d.get("area", "")) == "mainland":
		for i in 2:
			ctx.tokens.append(center + Vector3(rng.randf_range(-60.0, 60.0), 0.8, rng.randf_range(-60.0, 60.0)))

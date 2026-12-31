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
	# building pass: showcase-district window dressing (frames, sills,
	# varied glass, AC units) accumulated as unit-box/glass transforms
	var win_frame_xf: Array[Transform3D] = []
	var win_sill_xf: Array[Transform3D] = []
	var win_glass2_xf: Array[Transform3D] = []
	var ac_xf: Array[Transform3D] = []
	var ac_face_xf: Array[Transform3D] = []
	var detailed_buildings := 0
	var trunk_xf: Array[Transform3D] = []
	var canopy_xf: Array = [[], [], []] # 3 colour families
	var canopy2_xf: Array[Transform3D] = [] # offset blob layer — trees stop being balls
	var canopy3_xf: Array[Transform3D] = [] # top blob layer
	var cone_xf: Array[Transform3D] = []    # pine tiers (two per pine, baked into transforms)
	var lamp_xf: Array[Transform3D] = []
	var bulb_xf: Array[Transform3D] = []
	var crystal_xf: Array[Transform3D] = []
	# nature pass (see nature.gd): species tree parts, flushed as
	# world MultiMeshes in main.gd alongside the sets above
	var nat_trunk: Array[Transform3D] = []
	var nat_branch: Array[Transform3D] = []
	var nat_canopy_a: Array[Transform3D] = [] # oak green, mid
	var nat_canopy_b: Array[Transform3D] = [] # oak green, light
	var nat_canopy_c: Array[Transform3D] = [] # mangrove green, flat blobs
	var nat_pine: Array[Transform3D] = []     # conifer tiers
	var nat_snow: Array[Transform3D] = []     # snow caps + drifts
	var nat_frond: Array[Transform3D] = []    # palm fronds
	var nat_scrub: Array[Transform3D] = []    # desert scrub puffs
	var nat_dead: Array[Transform3D] = []     # bare grey wood (dead trees, scrub twigs)
	var nat_alien_trunk: Array[Transform3D] = []
	var nat_glow_a: Array[Transform3D] = []   # emissive cyan crowns
	var nat_glow_b: Array[Transform3D] = []   # emissive magenta crowns
	var nat_stem: Array[Transform3D] = []     # mushroom stems
	var nat_cap: Array[Transform3D] = []      # emissive mushroom caps
	var nat_rock: Array[Transform3D] = []
	var nat_reed: Array[Transform3D] = []     # pond-edge reeds
	var nat_tuft: Array[Transform3D] = []     # grass/fern tufts
	var ponds: Array = []        # {pos, radius, district_id, kind}
	var forests: Array = []      # district ids carrying a grove
	var nature_trees: int = 0
	var nature_glow_trees: int = 0
	# per-district unique ground/road materials + flags, for the weather
	# system: {district_id, ground: Material, roads: Array, low: bool}
	var surfaces: Array = []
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

## Districts whose streets sit low enough to flood in a hurricane event.
## Everywhere else stays dry even then — flooding is an event, never a
## default texture (Solo's rule from the detail pass).
const LOW_DISTRICTS := ["solara", "neon", "playa_sol", "causeway", "fort",
	"liberty", "los_muelles", "mangrove", "marisma", "los_cayos",
	"isla_cepo", "plataforma_9"]

## World-flavour pass (Solo's standing principle: "we're building a world —
## it's No Limits"): districts borrow their character from real places all
## over the world, implemented originally. One flavour per district drives
## rooflines, trims, props and palettes in _build_building/_build_flavor.
static func flavor_for(d: Dictionary) -> String:
	match str(d["id"]):
		"casco_viejo": return "oldtown"     # old-town: shutters, balconies, market row
		"neon": return "neon"               # neon alley blades off the Deco strip
		"playa_sol", "los_cayos": return "med"  # pastel Mediterranean waterfront
		"westside", "dust", "ceniza", "cantera": return "adobe" # desert adobe + vigas
		"los_muelles": return "dock"        # working harbour sheds + bollards
		"centro": return "downtown"         # taller setbacks, awnings, plaza
		"liberty": return "tenement"        # brick tenements, fire-escape balconies
		"solara", "marisma": return "coastal"
	match str(d.get("look", {}).get("arch", "")):
		"deco": return "deco"
		"retro": return "retro"
		"strip": return "strip"
		"fort": return "fort"
		"everglades", "wetland": return "swamp"
	return "plain"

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

	_build_ground(root, body, d, ctx, rng)
	_build_roads(root, body, d, ctx)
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
	ArmyNature.build(root, ctx, d, rng)
	_build_lamps(ctx, center, d)
	DistrictSignatures.build(root, body, ctx, d, rng)
	_build_flavor_props(root, body, d, rng)
	_register_spawns(ctx, center, d, rng)

static func _build_ground(root: Node, body: StaticBody3D, d: Dictionary, ctx: Ctx, _rng: RandomNumberGenerator) -> void:
	var tint := ground_tint(d)
	# UNIQUE material per district (not the shared cache) so rain can wet
	# this district's ground without shining the whole world at once.
	var mat := Army.pbr_unique("grass", tint, Vector3(26, 26, 26))
	if str(d["id"]) in ["isla_cepo", "plataforma_9"]:
		mat = Army.pbr_unique("concrete", tint, Vector3(26, 26, 26))
	# building pass: grass_rough.jpg sits at ~0.26 green, so the ground's
	# effective roughness was ~0.26 — a GLOSSY ground plane that mirrors
	# the sky and reads as standing water (the core of Solo's Westside
	# "flooded" read, on the ground even more than the roads). Drop the
	# roughness texture so main.gd's dry/wet scalars (1.0 / 0.55) rule,
	# and calm the normal map that rippled like water at street angles.
	mat.roughness_texture = null
	mat.normal_scale = 0.5
	Army.box(root, Vector3(150, 0.2, 150), Vector3(0, -0.11, 0), mat)
	# collider top exactly at the grass surface (visual box top, -0.01):
	# it used to top out at -0.05, so everything resting on the district
	# sat 4 cm inside the visible ground — part of the sinking-cars bug
	Army.collide(body, Vector3(150, 1, 150), Vector3(0, -0.51, 0))
	ctx.surfaces.append({"district_id": str(d["id"]), "ground": mat, "roads": [],
		"low": str(d["id"]) in LOW_DISTRICTS, "base_tint": tint})
	# sand ring for coastal districts (walk_mat: matte like the sidewalks)
	if d.get("look", {}).get("coast", false):
		Army.box(root, Vector3(154, 0.1, 154), Vector3(0, -0.16, 0),
			Army.walk_mat(Color(0.85, 0.76, 0.55), Vector3(30, 30, 30)))

static func _build_roads(root: Node, body: StaticBody3D, d: Dictionary, ctx: Ctx) -> void:
	# UNIQUE materials per district — the flood fix. The old build shared
	# two cached asphalt materials across all 49 districts, so storm mode
	# turned every road on the map into a mirror at once (Westside's
	# "flooded desert"). Now main.gd wets only the districts where it is
	# actually raining, plus genuinely wet places.
	# building pass: road_mat drops the ~0.52 roughness TEXTURE that was
	# silently halving the dry roughness the wetness system sets — dry
	# streets are matte now; wet (roughness 0.22 + metallic, rain/flood
	# districts only) is set on these same materials by main.gd.
	var road_mat := Army.road_mat(Color(0.55, 0.55, 0.60), Vector3(2.2, 22, 2.2))
	var road_mat_v := Army.road_mat(Color(0.55, 0.55, 0.60), Vector3(22, 2.2, 2.2))
	for s in ctx.surfaces:
		if str(s["district_id"]) == str(d["id"]):
			s["roads"] = [road_mat, road_mat_v]
	# edge ring roads (shared with neighbours -> one continuous network)
	# the road slabs carry no colliders of their own — traffic rests on
	# the district ground plane — so their tops sit a hair (5 mm) above
	# the grass surface (-0.01) instead of raised: as slabs with tops at
	# +0.05/+0.06, cars resting on the ground plane read sunk ~6 cm into
	# the asphalt — the road half of Solo's sinking-cars report. (Exactly
	# flush would z-fight with the grass top; 5 mm reads as flush.)
	for s in [-1.0, 1.0]:
		Army.box(root, Vector3(8, 0.06, 150), Vector3(s * 71, -0.035, 0), road_mat)
		Army.box(root, Vector3(150, 0.06, 8), Vector3(0, -0.035, s * 71), road_mat_v)
	# centre cross avenues
	Army.box(root, Vector3(12, 0.06, 150), Vector3(0, -0.035, 0), road_mat)
	Army.box(root, Vector3(150, 0.06, 12), Vector3(0, -0.035, 0), road_mat_v)
	# GROUND-COLLISION FIX (Solo, 2026-12-30): the road slabs used to
	# carry NO colliders, so feet stood on the district ground plane
	# 5 mm under the asphalt. Every road now gets a collider whose top
	# is EXACTLY the visible surface (-0.005).
	Army.collide(body, Vector3(8, 0.1, 150), Vector3(-71, -0.055, 0))
	Army.collide(body, Vector3(8, 0.1, 150), Vector3(71, -0.055, 0))
	Army.collide(body, Vector3(150, 0.1, 8), Vector3(0, -0.055, -71))
	Army.collide(body, Vector3(150, 0.1, 8), Vector3(0, -0.055, 71))
	Army.collide(body, Vector3(12, 0.1, 150), Vector3(0, -0.055, 0))
	Army.collide(body, Vector3(150, 0.1, 12), Vector3(0, -0.055, 0))
	# sidewalks flanking the cross (walk_mat: matte, same fix as the roads)
	var walk := Army.walk_mat(Color(0.75, 0.72, 0.70), Vector3(1.2, 30, 1.2))
	for s in [-1.0, 1.0]:
		Army.box(root, Vector3(2.6, 0.16, 150), Vector3(s * 7.4, 0.06, 0), walk)
		Army.box(root, Vector3(150, 0.16, 2.6), Vector3(0, 0.06, s * 7.4), walk)
	# GROUND-COLLISION FIX: the sidewalk slabs were visual-only — feet
	# sank the full 0.15 m curb height THROUGH the concrete to the
	# ground plane below (Solo: "the legs are going under the
	# concrete"). Colliders now top out exactly at the visible
	# sidewalk surface (0.14); the 0.15 m step up from road/grass is a
	# real curb, climbed by the controllers' step-up assist.
	Army.collide(body, Vector3(2.6, 0.1, 150), Vector3(-7.4, 0.09, 0))
	Army.collide(body, Vector3(2.6, 0.1, 150), Vector3(7.4, 0.09, 0))
	Army.collide(body, Vector3(150, 0.1, 2.6), Vector3(0, 0.09, -7.4))
	Army.collide(body, Vector3(150, 0.1, 2.6), Vector3(0, 0.09, 7.4))
	# dashed centre lines on the cross (ride on the lowered avenue tops)
	var dash := Army.plain(Color(0.85, 0.82, 0.70), 0.6)
	for i in range(-16, 17):
		if absi(i) % 2 == 0:
			continue
		Army.box(root, Vector3(0.22, 0.02, 2.4), Vector3(0, 0.005, i * 4.4), dash)
		Army.box(root, Vector3(2.4, 0.02, 0.22), Vector3(i * 4.4, 0.005, 0), dash)
	if str(d.get("look", {}).get("arch", "")) == "strip":
		# the Strip's big hot parking lot over the south-east quadrant
		# (top a hair above the ground surface too — same sinking fix)
		Army.box(root, Vector3(64, 0.05, 44), Vector3(38, -0.03, 40),
			Army.road_mat(Color(0.6, 0.6, 0.62), Vector3(10, 8, 10)))
		# GROUND-COLLISION FIX: the lot was visual-only (feet sank to
		# the ground plane); collider top flush with its surface.
		Army.collide(body, Vector3(64, 0.1, 44), Vector3(38, -0.055, 40))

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
	ring.position = Vector3(0, 0.025, 0)
	ring.material_override = Army.emissive(accent, 1.1)
	root.add_child(ring)

static func _build_building(root: Node, body: StaticBody3D, ctx: Ctx, d: Dictionary, types: Dictionary,
		plot: Vector2, kind: String, idx: int, rng: RandomNumberGenerator) -> void:
	var look: Dictionary = d.get("look", {})
	var arch := str(look.get("arch", ""))
	var flavor := flavor_for(d)
	var palette := facade_palette(d)
	var tint: Color = Army.col(palette[idx % palette.size()])
	if flavor == "med":
		# pastel Mediterranean waterfront palette (original, not copied)
		var med_pal := [Color(0.96, 0.87, 0.78), Color(0.98, 0.80, 0.72), Color(0.85, 0.90, 0.95),
			Color(0.97, 0.90, 0.82), Color(0.90, 0.85, 0.92), Color(0.82, 0.92, 0.86)]
		tint = med_pal[idx % med_pal.size()]
	elif flavor == "adobe":
		tint = tint.lerp(Color(0.85, 0.62, 0.42), 0.45) # sun-baked adobe warmth
	var center: Vector3 = root.global_position
	var local := Vector3(plot.x, 0, plot.y)
	# building pass proof slice: Liberty Coast + Westside Basin get the
	# full facade treatment — procedural PBR walls at world scale,
	# dressed windows, cornices, storefronts, rooftop clutter
	var showcase := str(d["id"]) in ["liberty", "westside"]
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
	if showcase:
		var fstyle := "brick" if arch == "liberty" else ("panel" if kind in ["office", "apartment"] else "stucco")
		mat = Army.facade_mat(fstyle, tint, idx % 6)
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
		Army.collide(body, Vector3(w, h, dep), local + Vector3(0, h * 0.5, 0))
		var roof_c := Army.col(look.get("roof"), Color(0.35, 0.30, 0.28))
		# rooflines vary now — gabled tile roofs in the old town and on the
		# pastel waterfront, parapets and rooftop boxes elsewhere, so the
		# skyline stops reading as identical slabs
		if flavor in ["oldtown", "med"] and rng.randf() < 0.6:
			var tile := Army.plain(Color(0.62, 0.30, 0.20), 0.85) if flavor == "med" else Army.plain(roof_c, 0.9)
			_gable_roof(b, w, dep, h, tile)
		else:
			Army.box(b, Vector3(w + 0.5, 0.35, dep + 0.5), Vector3(0, h + 0.15, 0), Army.plain(roof_c, 0.9))
			if rng.randf() < 0.65:
				_parapet(b, w, dep, h, mat)
			if rng.randf() < 0.4:
				Army.box(b, Vector3(w * 0.3, 1.1, dep * 0.3), Vector3(w * 0.18, h + 0.55, -dep * 0.15), mat)
			if flavor == "downtown" and h > 13.0:
				Army.box(b, Vector3(w * 0.7, 1.7, dep * 0.7), Vector3(0, h + 0.85, 0), mat) # setback crown
			if flavor == "adobe":
				_parapet(b, w, dep, h, mat) # adobe blocks always carry a parapet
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
	if showcase and arch != "deco":
		_building_detail(b, w, dep, h, face_x, fdir, commercial, rng, tint, str(d["id"]))
		ctx.detailed_buildings += 1
	if showcase and commercial:
		_storefront_detail(root, local, w, dep, face_x, fdir)
	elif showcase:
		_entrance_detail(root, local, w, dep, face_x, fdir, tint)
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
	_facade_details(root, local, w, dep, h, flavor, face_x, fdir, commercial, rng, look)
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
			if showcase:
				_dress_window(ctx, fdir, face_x, wp, wy, rng, lit_ratio)
			else:
				var t := Transform3D(Basis(Vector3.UP, PI * 0.5 if face_x else 0.0), wp)
				if rng.randf() < lit_ratio:
					ctx.win_lit.append(t)
				else:
					ctx.win_dark.append(t)

## Building pass: one dressed window for the showcase districts — glass
## INSET behind a four-rail frame with a sill under it (the old windows
## were flat panes stuck proud of the wall), three glass reads (lit,
## sky-reflective, dark) instead of one, and a chance of an AC unit with
## its grille facing the street. Frame/sill/AC transforms are scaled
## unit boxes, accumulated for main.gd's MultiMeshes.
static func _dress_window(ctx: Ctx, fdir: Vector3, face_x: bool, wp: Vector3, wy: float,
		rng: RandomNumberGenerator, lit_ratio: float) -> void:
	var ang := fdir.x * PI * 0.5 if face_x else (0.0 if fdir.z > 0.0 else PI)
	var basis := Basis(Vector3.UP, ang)
	var gt := Transform3D(basis, wp - fdir * 0.03)
	var roll := rng.randf()
	if roll < lit_ratio:
		ctx.win_lit.append(gt)
	elif roll < lit_ratio + 0.30:
		ctx.win_glass2_xf.append(gt)
	else:
		ctx.win_dark.append(gt)
	var rails: Array = [
		[Vector3(0, 0.70, 0), Vector3(1.28, 0.11, 0.13)],
		[Vector3(0, -0.70, 0), Vector3(1.28, 0.11, 0.13)],
		[Vector3(-0.62, 0, 0), Vector3(0.11, 1.30, 0.13)],
		[Vector3(0.62, 0, 0), Vector3(0.11, 1.30, 0.13)],
	]
	for spec in rails:
		var off: Vector3 = spec[0]
		var scl: Vector3 = spec[1]
		ctx.win_frame_xf.append(Transform3D(basis * Basis.from_scale(scl), wp + basis * off))
	ctx.win_sill_xf.append(Transform3D(basis * Basis.from_scale(Vector3(1.42, 0.10, 0.30)),
		wp + basis * Vector3(0, -0.80, 0.06)))
	if wy > 3.4 and rng.randf() < 0.30:
		var ac_pos := wp + basis * Vector3(0, -1.12, 0) + fdir * 0.14
		ctx.ac_xf.append(Transform3D(basis * Basis.from_scale(Vector3(0.85, 0.55, 0.48)), ac_pos))
		ctx.ac_face_xf.append(Transform3D(basis * Basis.from_scale(Vector3(0.74, 0.44, 0.04)),
			ac_pos + fdir * 0.25))

## Building pass, building-local detail (children of the building node):
## cornice band + crown cap, string courses at every floor line on the
## street face, a grime skirt at the splash zone, facade vents, and
## rooftop clutter — HVAC boxes everywhere, and a wooden water tank on
## some Liberty tenements. Occupant-led variety: tidy blocks get trim
## and tanks, scruffier rolls get vents and ACs and plainer crowns.
static func _building_detail(b: Node, w: float, dep: float, h: float, face_x: bool,
		fdir: Vector3, commercial: bool, rng: RandomNumberGenerator, tint: Color,
		district_id: String) -> void:
	var trim := Army.plain(tint.lerp(Color(0.78, 0.76, 0.73), 0.45), 0.8)
	var metal := Army.plain(Color(0.42, 0.44, 0.47), 0.5, 0.65)
	var half := w * 0.5 if face_x else dep * 0.5
	var span := dep if face_x else w
	Army.box(b, Vector3(w + 0.4, 0.34, dep + 0.4), Vector3(0, h - 0.5, 0), trim)
	Army.box(b, Vector3(w + 0.55, 0.12, dep + 0.55), Vector3(0, h + 0.60, 0), trim)
	var rows := int(h / 2.2)
	for r in range(1, rows):
		var y := 2.8 + r * 2.1 - 1.05
		if y > h - 1.2:
			break
		if face_x:
			Army.box(b, Vector3(0.16, 0.20, span * 0.98), Vector3(fdir.x * (half + 0.03), y, 0), trim)
		else:
			Army.box(b, Vector3(span * 0.98, 0.20, 0.16), Vector3(0, y, fdir.z * (half + 0.03)), trim)
	if not commercial:
		Army.box(b, Vector3(w + 0.16, 1.0, dep + 0.16), Vector3(0, 0.5, 0),
			Army.plain(tint.darkened(0.45), 0.95))
	var vent_mat := Army.plain(Color(0.15, 0.15, 0.17), 0.6, 0.4)
	for i in 2:
		var vy := rng.randf_range(3.2, maxf(h - 1.6, 3.4))
		var along := rng.randf_range(-span * 0.3, span * 0.3)
		if face_x:
			Army.box(b, Vector3(0.10, 0.40, 0.55), Vector3(fdir.x * (half + 0.04), vy, along), vent_mat)
		else:
			Army.box(b, Vector3(0.55, 0.40, 0.10), Vector3(along, vy, fdir.z * (half + 0.04)), vent_mat)
	if rng.randf() < 0.7:
		Army.box(b, Vector3(w * 0.24, 0.85, dep * 0.24), Vector3(-w * 0.2, h + 0.75, dep * 0.12), metal)
		Army.box(b, Vector3(w * 0.12, 0.5, dep * 0.12), Vector3(w * 0.22, h + 0.57, -dep * 0.18), metal)
	if district_id == "liberty" and rng.randf() < 0.4:
		var wood := Army.plain(Color(0.36, 0.27, 0.19), 0.9)
		var tx := w * 0.28
		var tz := -dep * 0.22
		var base_y := h + 0.35
		for lx in [-0.8, 0.8]:
			for lz in [-0.8, 0.8]:
				Army.box(b, Vector3(0.12, 1.3, 0.12), Vector3(tx + lx, base_y + 0.65, tz + lz), wood)
		Army.cyl(b, 1.05, 1.05, 2.0, Vector3(tx, base_y + 2.3, tz), wood)
		var cone := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.05
		cm.bottom_radius = 1.3
		cm.height = 0.8
		cone.mesh = cm
		cone.position = Vector3(tx, base_y + 3.7, tz)
		cone.material_override = Army.plain(Color(0.20, 0.18, 0.17), 0.85)
		b.add_child(cone)

## Building pass storefront, root space like the glass band it dresses:
## a sign board behind the floating name label, mullions + transom over
## the glass, and a kick plate at the base — a shopfront with joinery
## instead of a black slab with a word over it.
static func _storefront_detail(root: Node, local: Vector3, w: float, dep: float,
		face_x: bool, fdir: Vector3) -> void:
	var half := w * 0.5 if face_x else dep * 0.5
	var span := dep if face_x else w
	var dark_metal := Army.plain(Color(0.13, 0.13, 0.15), 0.45, 0.6)
	var board_size := Vector3(0.16, 1.0, span * 0.94) if face_x else Vector3(span * 0.94, 1.0, 0.16)
	Army.box(root, board_size, local + Vector3(0, 3.6, 0) + fdir * (half + 0.17),
		Army.plain(Color(0.07, 0.07, 0.09), 0.4, 0.3))
	# reflective shop glass over the black band, behind the mullions —
	# a storefront should read as glass, not as a black slab
	var pane_size := Vector3(0.05, 2.55, span * 0.90) if face_x else Vector3(span * 0.90, 2.55, 0.05)
	Army.box(root, pane_size, local + Vector3(0, 1.5, 0) + fdir * (half + 0.055), Army.glass2())
	for i in 5:
		var along := -span * 0.4 + i * span * 0.2
		var mp := local + fdir * (half + 0.10) + (Vector3(0, 1.5, along) if face_x else Vector3(along, 1.5, 0))
		Army.box(root, Vector3(0.12, 2.9, 0.10) if face_x else Vector3(0.10, 2.9, 0.12), mp, dark_metal)
	var tp := local + fdir * (half + 0.10) + Vector3(0, 2.45, 0)
	Army.box(root, Vector3(0.10, 0.12, span * 0.92) if face_x else Vector3(span * 0.92, 0.12, 0.10), tp, dark_metal)
	var kp := local + fdir * (half + 0.09) + Vector3(0, 0.28, 0)
	Army.box(root, Vector3(0.08, 0.55, span * 0.92) if face_x else Vector3(span * 0.92, 0.55, 0.08), kp, dark_metal)

## Building pass entrance for plain (residential) fronts: pilasters and
## a lintel around the door, and a real step up to it.
static func _entrance_detail(root: Node, local: Vector3, w: float, dep: float,
		face_x: bool, fdir: Vector3, tint: Color) -> void:
	var half := w * 0.5 if face_x else dep * 0.5
	var trim := Army.plain(tint.lerp(Color(0.78, 0.76, 0.73), 0.45), 0.8)
	for s in [-1.0, 1.0]:
		var pp := local + fdir * (half + 0.08) + (Vector3(0, 1.3, s * 0.85) if face_x else Vector3(s * 0.85, 1.3, 0))
		Army.box(root, Vector3(0.14, 2.6, 0.30) if face_x else Vector3(0.30, 2.6, 0.14), pp, trim)
	var lp := local + fdir * (half + 0.08) + Vector3(0, 2.72, 0)
	Army.box(root, Vector3(0.14, 0.30, 2.0) if face_x else Vector3(2.0, 0.30, 0.14), lp, trim)
	var sp := local + fdir * (half + 0.35) + Vector3(0, 0.09, 0)
	Army.box(root, Vector3(0.8, 0.18, 1.8) if face_x else Vector3(1.8, 0.18, 0.8), sp,
		Army.plain(Color(0.45, 0.43, 0.41), 0.9))

## Two sloped slabs meeting at a ridge — a real gable roofline.
static func _gable_roof(parent: Node, w: float, dep: float, h: float, mat: Material) -> void:
	var rh := clampf(minf(w, dep) * 0.20, 1.0, 2.6)
	if w >= dep:
		var ang := atan2(rh, dep * 0.5)
		var sl := sqrt(dep * dep * 0.25 + rh * rh) + 0.4
		for s in [-1.0, 1.0]:
			var slab := Army.box(parent, Vector3(w + 0.7, 0.16, sl), Vector3(0, h + rh * 0.5, s * dep * 0.25), mat)
			slab.rotation.x = s * ang
	else:
		var ang := atan2(rh, w * 0.5)
		var sl := sqrt(w * w * 0.25 + rh * rh) + 0.4
		for s in [-1.0, 1.0]:
			var slab := Army.box(parent, Vector3(sl, 0.16, dep + 0.7), Vector3(s * w * 0.25, h + rh * 0.5, 0), mat)
			slab.rotation.z = -s * ang

static func _parapet(parent: Node, w: float, dep: float, h: float, mat: Material) -> void:
	var t := 0.28
	var ph := 0.55
	Army.box(parent, Vector3(w + t, ph, t), Vector3(0, h + ph * 0.5, dep * 0.5), mat)
	Army.box(parent, Vector3(w + t, ph, t), Vector3(0, h + ph * 0.5, -dep * 0.5), mat)
	Army.box(parent, Vector3(t, ph, dep + t), Vector3(w * 0.5, h + ph * 0.5, 0), mat)
	Army.box(parent, Vector3(t, ph, dep + t), Vector3(-w * 0.5, h + ph * 0.5, 0), mat)

## Facade life by flavour: awnings over shops everywhere; shutters and
## balconies in the old town; white trim on the pastel waterfront; viga
## beam-ends on adobe; stacked fire-escape balconies on tenements.
static func _facade_details(root: Node, local: Vector3, w: float, dep: float, h: float,
		flavor: String, face_x: bool, fdir: Vector3, commercial: bool,
		rng: RandomNumberGenerator, look: Dictionary) -> void:
	var accent := Army.col(look.get("accent"), Color(0.9, 0.5, 0.3))
	var half := w * 0.5 if face_x else dep * 0.5
	var span := dep if face_x else w # length along the facade
	var dark_metal := Army.plain(Color(0.16, 0.16, 0.19), 0.5, 0.7)
	if commercial:
		var awn_mat := Army.plain(accent.darkened(0.15), 0.8)
		if face_x:
			var awn := Army.box(root, Vector3(1.7, 0.08, span * 0.8),
				local + Vector3(fdir.x * (half + 0.75), 3.15, 0), awn_mat)
			awn.rotation.z = -fdir.x * 0.42
		else:
			var awn2 := Army.box(root, Vector3(span * 0.8, 0.08, 1.7),
				local + Vector3(0, 3.15, fdir.z * (half + 0.75)), awn_mat)
			awn2.rotation.x = fdir.z * 0.42
	match flavor:
		"oldtown":
			var shut := Army.plain(accent.darkened(0.35), 0.85)
			for along in [-span * 0.26, span * 0.26]:
				for wy in [4.6, 6.8]:
					if wy > h - 1.2:
						continue
					for s in [-1.0, 1.0]:
						var off := Vector3(fdir.x * (half + 0.07), wy, along + s * 0.85) if face_x \
							else Vector3(along + s * 0.85, wy, fdir.z * (half + 0.07))
						var sz := Vector3(0.1, 1.35, 0.55) if face_x else Vector3(0.55, 1.35, 0.1)
						Army.box(root, sz, local + off, shut)
			if rng.randf() < 0.55 and h > 6.5:
				_balcony(root, local, half, span * 0.5, 5.4, face_x, fdir, Army.plain(Color(0.42, 0.30, 0.20), 0.9))
		"med":
			Army.box(root, Vector3(w + 0.26, 0.32, dep + 0.26), local + Vector3(0, h * 0.8, 0),
				Army.plain(Color(0.97, 0.96, 0.94), 0.7)) # white trim band
			if rng.randf() < 0.5 and h > 6.0:
				_balcony(root, local, half, span * 0.45, 4.9, face_x, fdir, Army.plain(Color(0.97, 0.96, 0.94), 0.7))
		"tenement":
			if rng.randf() < 0.6:
				for lvl in range(1, 4):
					var wy := 3.4 + lvl * 2.4
					if wy > h - 1.0:
						break
					_balcony(root, local, half, span * 0.7, wy, face_x, fdir, dark_metal)
		"adobe":
			var viga := Army.plain(Color(0.40, 0.28, 0.16), 0.95)
			var n := int(span / 2.2)
			for i in n:
				var along := -span * 0.5 + 1.1 + i * 2.2
				var vp := local + (Vector3(fdir.x * (half + 0.25), h - 0.8, along) if face_x
					else Vector3(along, h - 0.8, fdir.z * (half + 0.25)))
				var v := Army.cyl(root, 0.09, 0.09, 0.8, vp, viga)
				if face_x:
					v.rotation.z = PI * 0.5
				else:
					v.rotation.x = PI * 0.5

static func _balcony(root: Node, local: Vector3, half: float, width: float, y: float,
		face_x: bool, fdir: Vector3, mat: Material) -> void:
	if face_x:
		Army.box(root, Vector3(1.15, 0.16, width), local + Vector3(fdir.x * (half + 0.55), y, 0), mat)
		Army.box(root, Vector3(0.08, 0.7, width), local + Vector3(fdir.x * (half + 1.1), y + 0.4, 0), mat)
	else:
		Army.box(root, Vector3(width, 0.16, 1.15), local + Vector3(0, y, fdir.z * (half + 0.55)), mat)
		Army.box(root, Vector3(width, 0.7, 0.08), local + Vector3(0, y + 0.4, fdir.z * (half + 1.1)), mat)

# ------------------------------------------------------------ flavour props
## District-scale flavour: Casco Viejo's market row, Neon Reach's alley
## blades, the pastel waterfront's boardwalk, the harbour's sheds and
## bollards, Centro's plaza fountain, desert boulders out west.
static func _build_flavor_props(root: Node, body: StaticBody3D, d: Dictionary, rng: RandomNumberGenerator) -> void:
	match flavor_for(d):
		"oldtown":
			var wood := Army.plain(Color(0.45, 0.34, 0.22), 0.9)
			var accent := Army.col(d.get("look", {}).get("accent"), Color(0.9, 0.4, 0.3))
			for sx in [-1.0, 1.0]:
				for i in 3:
					var x: float = sx * (15.0 + i * 10.0)
					var stall := Node3D.new()
					stall.position = Vector3(x, 0, 36)
					root.add_child(stall)
					Army.box(stall, Vector3(3.2, 0.9, 1.6), Vector3(0, 0.65, 0), wood)
					for px in [-1.4, 1.4]:
						for pz in [-0.9, 0.9]:
							Army.box(stall, Vector3(0.14, 2.3, 0.14), Vector3(px, 1.15, pz), wood)
					var stripe := accent if i % 2 == 0 else Color(0.95, 0.93, 0.88)
					var can := Army.box(stall, Vector3(3.8, 0.1, 2.6), Vector3(0, 2.45, 0), Army.plain(stripe, 0.85))
					can.rotation.x = 0.16
					Army.box(stall, Vector3(0.7, 0.55, 0.7), Vector3(1.9, 0.28, 0.6), Army.plain(Color(0.55, 0.42, 0.25), 0.9))
					Army.box(stall, Vector3(0.6, 0.45, 0.6), Vector3(-1.9, 0.23, -0.5), Army.plain(Color(0.6, 0.3, 0.2), 0.9))
					Army.label3d(stall, "MERCADO", Vector3(0, 3.3, 0), 54, accent, 0.005)
		"neon":
			var cols := [Color(1.0, 0.25, 0.75), Color(0.2, 0.9, 1.0), Color(1.0, 0.6, 0.15), Color(0.65, 0.4, 1.0)]
			var pole := Army.plain(Color(0.10, 0.10, 0.13), 0.5, 0.6)
			var k := 0
			for sx in [-1.0, 1.0]:
				for sz in [-1.0, 1.0]:
					Army.cyl(root, 0.06, 0.08, 4.6, Vector3(sx * 10.5, 2.3, sz * 10.5), pole)
					Army.box(root, Vector3(0.35, 2.9, 1.05), Vector3(sx * 10.5, 3.9, sz * 10.5),
						Army.emissive(cols[k % cols.size()], 2.2))
					k += 1
		"med":
			var wood2 := Army.plain(Color(0.52, 0.40, 0.26), 0.9)
			Army.box(root, Vector3(120, 0.18, 5), Vector3(0, 0.1, 63), wood2) # boardwalk
			var ucols := [Color(0.95, 0.45, 0.4), Color(0.4, 0.75, 0.95), Color(0.98, 0.85, 0.35), Color(0.55, 0.9, 0.6)]
			for i in 6:
				var ux := -50.0 + i * 20.0
				Army.cyl(root, 0.05, 0.05, 2.3, Vector3(ux, 1.15, 69), wood2)
				var cone := MeshInstance3D.new()
				var cm := CylinderMesh.new()
				cm.top_radius = 0.06
				cm.bottom_radius = 1.7
				cm.height = 0.75
				cone.mesh = cm
				cone.position = Vector3(ux, 2.45, 69)
				cone.material_override = Army.plain(ucols[i % ucols.size()], 0.8)
				root.add_child(cone)
		"dock":
			var shed_mat := Army.pbr("concrete", Color(0.55, 0.58, 0.62), Vector3(4, 2, 4))
			for sx in [-32.0, 32.0]:
				Army.box(root, Vector3(26, 6, 14), Vector3(sx, 3, -56), shed_mat)
				Army.collide(body, Vector3(26, 6, 14), Vector3(sx, 3, -56))
				Army.box(root, Vector3(27, 0.4, 15), Vector3(sx, 6.2, -56), Army.plain(Color(0.30, 0.32, 0.36), 0.7, 0.4))
				Army.box(root, Vector3(6, 4.4, 0.3), Vector3(sx, 2.2, -48.9), Army.plain(Color(0.22, 0.24, 0.28), 0.5, 0.6))
			var pier_mat := Army.plain(Color(0.45, 0.36, 0.24), 0.9)
			Army.box(root, Vector3(7, 0.4, 22), Vector3(0, 0.25, -70), pier_mat)
			var bol := Army.plain(Color(0.15, 0.15, 0.18), 0.4, 0.8)
			for i in 5:
				for s in [-1.0, 1.0]:
					Army.cyl(root, 0.16, 0.2, 0.7, Vector3(s * 3.1, 0.6, -62 - i * 4.4), bol)
		"downtown":
			var basin := MeshInstance3D.new()
			var bm := CylinderMesh.new()
			bm.top_radius = 4.2
			bm.bottom_radius = 4.6
			bm.height = 0.85
			basin.mesh = bm
			basin.position = Vector3(0, 0.42, -38)
			basin.material_override = Army.pbr("concrete", Color(0.75, 0.73, 0.70), Vector3(3, 1, 3))
			root.add_child(basin)
			var disc := MeshInstance3D.new()
			var dm := CylinderMesh.new()
			dm.top_radius = 3.9
			dm.bottom_radius = 3.9
			dm.height = 0.1
			disc.mesh = dm
			disc.position = Vector3(0, 0.82, -38)
			disc.material_override = Army.water_mat(Color(0.02, 0.20, 0.32, 0.9), Color(0.45, 0.65, 0.85, 0.9), 1.4, 0.5, 0.01, 0.4)
			root.add_child(disc)
			Army.cyl(root, 0.35, 0.5, 1.9, Vector3(0, 1.3, -38), basin.material_override)
			Army.label3d(root, "⛲ PLAZA CENTRAL", Vector3(0, 4.4, -38), 64, Color(0.85, 0.92, 1.0), 0.006)
		"adobe":
			var rock := Army.plain(Color(0.50, 0.42, 0.35), 0.95)
			for i in 6:
				var rx := rng.randf_range(-64.0, 64.0)
				var rz := rng.randf_range(-64.0, 64.0)
				if absf(rx) < 13.0 or absf(rz) < 13.0:
					continue
				var rm := MeshInstance3D.new()
				var sm := SphereMesh.new()
				sm.radius = rng.randf_range(0.9, 2.2)
				sm.height = sm.radius * 1.3
				rm.mesh = sm
				rm.scale = Vector3(1.25, 0.62, 1.0)
				rm.rotation.y = rng.randf() * TAU
				rm.position = Vector3(rx, 0.25, rz)
				rm.material_override = rock
				root.add_child(rm)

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
		var yaw := rng.randf() * TAU
		var ybasis := Basis(Vector3.UP, yaw)
		if tree_kind == "pine":
			# a pine silhouette: short trunk + two stacked cone tiers,
			# replacing the old elongated green ball
			ctx.trunk_xf.append(Transform3D(ybasis.scaled(Vector3(s, s * 0.75, s)), pos + Vector3(0, 0.8 * s, 0)))
			ctx.cone_xf.append(Transform3D(ybasis.scaled(Vector3.ONE * s), pos + Vector3(0, 2.6 * s, 0)))
			ctx.cone_xf.append(Transform3D(ybasis.scaled(Vector3.ONE * s * 0.66), pos + Vector3(0, 4.2 * s, 0)))
			continue
		ctx.trunk_xf.append(Transform3D(ybasis.scaled(Vector3.ONE * s), pos + Vector3(0, 1.1 * s, 0)))
		var fam := 0
		if tree_kind in ["mangrove", "palm"]:
			fam = 2
		var cy := 2.6 * s
		ctx.canopy_xf[fam].append(Transform3D(ybasis.scaled(Vector3.ONE * s), pos + Vector3(0, cy, 0)))
		if tree_kind == "palm":
			# a second, spun frond layer lifts the crown off the trunk
			var b2 := Basis(Vector3.UP, yaw + 0.7).scaled(Vector3(s * 1.12, s * 0.8, s * 1.12))
			ctx.canopy_xf[2].append(Transform3D(b2, pos + Vector3(0, cy + 0.42 * s, 0)))
		else:
			# two offset blobs break the perfect-ball silhouette
			var o1: Vector3 = (ybasis * Vector3(0.85, 0, 0.3)) * s
			ctx.canopy2_xf.append(Transform3D(Basis(Vector3.UP, yaw * 1.7).scaled(Vector3.ONE * s * 0.66),
				pos + Vector3(o1.x, cy + 0.55 * s, o1.z)))
			var o2: Vector3 = (ybasis * Vector3(-0.6, 0, -0.45)) * s
			ctx.canopy3_xf.append(Transform3D(Basis(Vector3.UP, yaw * 0.6).scaled(Vector3.ONE * s * 0.5),
				pos + Vector3(o2.x, cy + 1.05 * s, o2.z)))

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

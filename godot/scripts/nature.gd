class_name ArmyNature
## Nature pass (Solo, 2026-12-26): "realistic trees and forests and ponds
## and areas and alien type trees and different environments."
##
## What this module adds, generator-level, for every district:
##  - REAL SPECIES TREES built for their climate — oaks with branched
##    trunks and multi-blob crowns, pines in stacked tiers, palms with
##    curved trunks and frond crowns, mangroves on prop roots, and a
##    snow-capped winter pine for Frostbay — replacing the lone green
##    ball on a stick as the world's default tree. (The old scatter in
##    DistrictBuilder._build_trees still runs; this pass layers the
##    species planting on top of it.)
##  - ENTERABLE FORESTS: dense groves along the open edge strips and
##    inter-plot bands of the wild districts (Sierra Negra first of
##    all), with undergrowth — bushes, ferns, grass tufts, rocks — and
##    tree spacing a person can walk between. No fences, no colliders
##    on trunks, same as the rest of the world's trees: you walk in.
##  - PONDS & LAKES: the still-water half of the `scattered_waters`
##    design — a mud rim, the shared animated water shader, rocks and
##    reeds at the edge, shallow enough to wade. Placed where the
##    design says they belong: Mangrove/Marisma backcountry, the
##    Solara and Colinas park districts, a two-disc lake in the
##    Westside Basin country, the jungle, the Marble Coast gardens,
##    a frozen pond in Frostbay and a glowing pool in the Glow Forest.
##  - ALIEN FLORA: glow trees (dark violet trunks, emissive cyan and
##    magenta crowns), spore mushrooms and crystal clusters for the
##    planet districts, with the Glow Forest as the showcase grove.
##  - CLIMATE-TIED PLACEMENT: every district's planting follows its
##    climate — lush / coastal / desert scrub / bayou / snow / jungle /
##    alien — derived from the district's own data (region, era, coast,
##    planet), never one green template pasted everywhere.
##
## All tree parts accumulate into DistrictBuilder.Ctx transform arrays
## and flush as world-level MultiMeshes in main.gd, exactly like the
## existing tree/lamp/window sets — no per-tree nodes, phone-viable.
## Ponds are a handful of real nodes per pond district (water material
## per pond kind), built under the district root like the signatures.
## Deterministic per district id, like the rest of the builder.

# ------------------------------------------------------------- climates
## The climate a district's planting follows. Derived from the
## district's own data so a new district plants itself correctly.
static func climate_for(d: Dictionary) -> String:
	if d.get("planet", false):
		return "alien"
	var did := str(d["id"])
	var era := str(d.get("era", ""))
	if did == "frost":
		return "snow"
	if did in ["dust", "ceniza", "cantera"] or era == "wild_west":
		return "desert"
	if did in ["mangrove", "marisma"]:
		return "bayou"
	if era == "dinosaur":
		return "jungle"
	if did in ["isla_cepo", "plataforma_9"]:
		return "none" # concrete and steel — no planting
	if bool(d.get("look", {}).get("coast", false)) or did in ["playa_sol", "los_cayos", "solara", "neon"]:
		return "coastal"
	return "lush"

## Districts that carry a real forest grove (not just scattered trees):
## the wild and green districts, planted along their open edges.
const GROVES := {
	"sierra_negra": "pine_oak",
	"colinas_verdes": "oak",
	"dinosaur_age": "jungle",
	"glow_forest": "alien",
	"medieval": "oak",
	"stone_age": "pine_oak",
	"frost": "snowpine",
	"crystal_wastes": "crystal",
}

## Building plot centres (district-local) — planting keeps clear of
## them, of the cross roads and of the ring roads, the same discipline
## as DistrictBuilder._build_trees.
const PLOTS := [Vector2(-22, -22), Vector2(22, -22), Vector2(-22, 22), Vector2(22, 22),
	Vector2(-50, -22), Vector2(50, -22), Vector2(-50, 22), Vector2(50, 22),
	Vector2(-22, -50), Vector2(22, -50), Vector2(-22, 50), Vector2(22, 50),
	Vector2(-50, -50), Vector2(50, -50), Vector2(-50, 50), Vector2(50, 50)]

static func _clear_of_plots(p: Vector2, margin: float) -> bool:
	if absf(p.x) < 12.0 or absf(p.y) < 12.0:
		return false # the cross roads
	for plot in PLOTS:
		if p.distance_to(plot) < margin:
			return false
	return true

# ---------------------------------------------------------------- entry
static func build(root: Node, ctx: DistrictBuilder.Ctx, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var climate := climate_for(d)
	if climate == "none":
		return
	var center: Vector3 = root.global_position
	match climate:
		"lush":
			for i in 8:
				_scatter(root, ctx, d, rng, "oak")
			for i in 3:
				_scatter(root, ctx, d, rng, "pine")
		"coastal":
			for i in 7:
				_scatter(root, ctx, d, rng, "palm")
			for i in 3:
				_scatter(root, ctx, d, rng, "oak")
		"desert":
			for i in 6:
				_scatter(root, ctx, d, rng, "scrub")
			for i in 2:
				_scatter(root, ctx, d, rng, "dead")
			for i in 3:
				_rock(ctx, center + Vector3(rng.randf_range(-64, 64), 0, rng.randf_range(-64, 64)), rng)
		"bayou":
			_bayou_planting(root, ctx, d, rng)
		"snow":
			for i in 9:
				_scatter(root, ctx, d, rng, "snowpine")
		"jungle":
			for i in 8:
				_scatter(root, ctx, d, rng, "palm")
			for i in 5:
				_scatter(root, ctx, d, rng, "oak", 1.45)
		"alien":
			_alien_planting(root, ctx, d, rng)
	if GROVES.has(str(d["id"])):
		_grove(root, ctx, d, rng, str(GROVES[str(d["id"])]))
	_ponds(root, ctx, d, rng)

## One scattered species tree at a random clear spot in the district.
static func _scatter(root: Node, ctx: DistrictBuilder.Ctx, d: Dictionary,
		rng: RandomNumberGenerator, species: String, scale_mul: float = 1.0) -> void:
	for tries in 8:
		var p := Vector2(rng.randf_range(-66, 66), rng.randf_range(-66, 66))
		if not _clear_of_plots(p, 13.5):
			continue
		var center: Vector3 = root.global_position
		_tree(ctx, center + Vector3(p.x, 0, p.y), species, rng, scale_mul)
		return

# ------------------------------------------------------------ tree kinds
## Append one tree of the given species at a WORLD position.
## Parts land in the ctx arrays; main.gd flushes them as MultiMeshes.
static func _tree(ctx: DistrictBuilder.Ctx, pos: Vector3, species: String,
		rng: RandomNumberGenerator, scale_mul: float = 1.0) -> void:
	var s := rng.randf_range(0.85, 1.3) * scale_mul
	var yaw := rng.randf() * TAU
	match species:
		"oak": _oak(ctx, pos, s, yaw, rng)
		"pine": _pine(ctx, pos, s, yaw, rng, false)
		"snowpine": _pine(ctx, pos, s, yaw, rng, true)
		"palm": _palm(ctx, pos, s, yaw, rng)
		"mangrove": _mangrove(ctx, pos, s, yaw, rng)
		"scrub": _scrub(ctx, pos, s, yaw, rng)
		"dead": _dead(ctx, pos, s, yaw, rng)
		"glowtree": _glowtree(ctx, pos, s, yaw, rng)
	ctx.nature_trees += 1
	if species == "glowtree":
		ctx.nature_glow_trees += 1

static func _trunk(ctx: DistrictBuilder.Ctx, pos: Vector3, h: float, r: float, yaw: float) -> void:
	# unit cylinder (r≈0.2, h=1, centred) scaled to a trunk of height h
	ctx.nat_trunk.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(r / 0.2, h, r / 0.2)),
		pos + Vector3(0, h * 0.5, 0)))

static func _branch(ctx: DistrictBuilder.Ctx, from: Vector3, dir: Vector3, len: float, r: float, arr: Array) -> void:
	# a cylinder from `from` along `dir`: basis with Y mapped to dir
	var y := dir.normalized()
	var x := y.cross(Vector3.FORWARD).normalized()
	if x.length() < 0.1:
		x = y.cross(Vector3.RIGHT).normalized()
	var z := x.cross(y).normalized()
	var b := Basis(x, y, z).scaled(Vector3(r / 0.2, len, r / 0.2))
	arr.append(Transform3D(b, from + y * len * 0.5))

static func _blob(ctx: DistrictBuilder.Ctx, arr: Array, pos: Vector3, r: float, squash: float, yaw: float) -> void:
	ctx_blob(arr, Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(r, r * squash, r)), pos))

static func ctx_blob(arr: Array, xf: Transform3D) -> void:
	arr.append(xf)

static func _oak(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator) -> void:
	var th := 2.7 * s
	_trunk(ctx, pos, th, 0.26 * s, yaw)
	var top := pos + Vector3(0, th, 0)
	# three branches reaching out and up into the crown
	for i in 3:
		var a := yaw + i * (TAU / 3.0) + rng.randf_range(-0.3, 0.3)
		var dir := Vector3(cos(a) * 0.62, 0.78, sin(a) * 0.62)
		_branch(ctx, top - Vector3(0, 0.35 * s, 0), dir, 1.5 * s, 0.10 * s, ctx.nat_branch)
	# a broad, broken crown: four to five offset blobs in two greens
	var fams: Array = [ctx.nat_canopy_a, ctx.nat_canopy_b, ctx.nat_canopy_a, ctx.nat_canopy_c]
	for i in 4 + (1 if rng.randf() < 0.5 else 0):
		var a2 := yaw + i * 1.7
		var off := Vector3(cos(a2) * 0.85, 0.35 + (i % 2) * 0.5, sin(a2) * 0.85) * s
		_blob(ctx, fams[i % fams.size()], top + off + Vector3(0, 0.75 * s, 0),
			rng.randf_range(1.35, 1.8) * s, 0.82, yaw + i)
	_blob(ctx, ctx.nat_canopy_b, top + Vector3(0, 1.75 * s, 0), 1.45 * s, 0.8, yaw)

static func _pine(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator, snow: bool) -> void:
	var th := 2.3 * s
	_trunk(ctx, pos, th, 0.17 * s, yaw)
	# three stacked tiers, narrowing and rising — a conifer silhouette
	var tiers := [[2.05, 1.55], [3.05, 1.18], [3.95, 0.78]]
	for t in tiers:
		var y: float = t[0] * s
		var r: float = t[1] * s
		ctx.nat_pine.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(r, 1.55 * s, r)),
			pos + Vector3(0, y, 0)))
		if snow:
			# a white cap riding each tier — Frostbay's winter pines
			ctx.nat_snow.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(r * 0.94, 1.5 * s, r * 0.94)),
				pos + Vector3(0, y + 0.16 * s, 0)))

static func _palm(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator) -> void:
	# curved trunk: three stacked segments, each leaning a little further
	var lean := Vector3(cos(yaw), 0, sin(yaw)) * 0.35
	var p := pos
	for i in 3:
		var seg_h := 1.55 * s
		var seg_top := p + lean * float(i) * s + Vector3(0, seg_h, 0)
		_branch(ctx, p, (seg_top - p).normalized(), seg_h * 1.04, 0.15 * s, ctx.nat_trunk)
		p = seg_top - Vector3(0, 0.1, 0)
	var crown := p
	# two frond layers: long arcs drooping out, shorter ones standing up
	for i in 7:
		var a := yaw + i * (TAU / 7.0)
		var dir := Vector3(cos(a), 0, sin(a))
		var mid := crown + dir * 1.25 * s + Vector3(0, 0.55 * s, 0)
		var xf := Transform3D(Basis(Vector3.UP, -a).scaled(Vector3(1.5 * s, 0.5 * s, 1.5 * s)), mid)
		ctx.nat_frond.append(xf)
	for i in 5:
		var a2 := yaw + 0.45 + i * (TAU / 5.0)
		var dir2 := Vector3(cos(a2), 0, sin(a2))
		var mid2 := crown + dir2 * 0.95 * s + Vector3(0, 0.95 * s, 0)
		ctx.nat_frond.append(Transform3D(Basis(Vector3.UP, -a2).scaled(Vector3(1.15 * s, 0.42 * s, 1.15 * s)), mid2))

static func _mangrove(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator) -> void:
	# prop roots arcing out of the water/mud into a short trunk
	for i in 5:
		var a := yaw + i * (TAU / 5.0)
		var foot := pos + Vector3(cos(a) * 1.05, 0, sin(a) * 1.05) * s
		_branch(ctx, foot, (pos + Vector3(0, 1.25 * s, 0) - foot).normalized(),
			foot.distance_to(pos + Vector3(0, 1.25 * s, 0)) * 1.02, 0.07 * s, ctx.nat_branch)
	_trunk(ctx, pos + Vector3(0, 0.9 * s, 0), 1.7 * s, 0.20 * s, yaw)
	var top := pos + Vector3(0, 2.6 * s, 0)
	for i in 3:
		var a2 := yaw + i * 2.1
		_blob(ctx, ctx.nat_canopy_c, top + Vector3(cos(a2) * 0.7, 0.3 * (i % 2), sin(a2) * 0.7) * s,
			rng.randf_range(1.25, 1.6) * s, 0.62, yaw + i)

static func _scrub(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator) -> void:
	# desert scrub: a twiggy base under two or three dry olive puffs
	for i in 3:
		var a := yaw + i * 2.2
		_branch(ctx, pos + Vector3(0, 0.05, 0), Vector3(cos(a) * 0.5, 0.85, sin(a) * 0.5),
			0.85 * s, 0.05 * s, ctx.nat_dead)
	for i in 3:
		var a2 := yaw + i * 2.4
		_blob(ctx, ctx.nat_scrub, pos + Vector3(cos(a2) * 0.45, 0.72 + (i % 2) * 0.28, sin(a2) * 0.45) * s,
			rng.randf_range(0.55, 0.85) * s, 0.78, yaw + i)

static func _dead(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator) -> void:
	# a bare desert tree: grey trunk, empty reaching branches
	ctx.nat_dead.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(0.9 * s, 3.0 * s, 0.9 * s)),
		pos + Vector3(0, 1.5 * s, 0)))
	for i in 4:
		var a := yaw + i * 1.65
		_branch(ctx, pos + Vector3(0, 2.6 * s, 0), Vector3(cos(a) * 0.75, 0.6, sin(a) * 0.75),
			1.35 * s, 0.06 * s, ctx.nat_dead)

static func _glowtree(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float, rng: RandomNumberGenerator) -> void:
	# alien glow tree: near-black violet trunk, emissive crown blobs
	ctx.nat_alien_trunk.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(1.1 * s, 3.1 * s, 1.1 * s)),
		pos + Vector3(0, 1.55 * s, 0)))
	for i in 3:
		var a := yaw + i * 2.2
		_branch(ctx, pos + Vector3(0, 2.7 * s, 0), Vector3(cos(a) * 0.6, 0.75, sin(a) * 0.6),
			1.3 * s, 0.08 * s, ctx.nat_alien_trunk)
	var glow_arr: Array = ctx.nat_glow_a if rng.randf() < 0.55 else ctx.nat_glow_b
	for i in 4:
		var a2 := yaw + i * 1.8
		_blob(ctx, glow_arr, pos + Vector3(cos(a2) * 0.8, 3.6 * s + (i % 2) * 0.5 * s, sin(a2) * 0.8),
			rng.randf_range(1.0, 1.45) * s, 0.85, yaw + i)
	_blob(ctx, glow_arr, pos + Vector3(0, 4.6 * s, 0), 1.15 * s, 0.85, yaw)

static func _shroom(ctx: DistrictBuilder.Ctx, pos: Vector3, s: float, yaw: float) -> void:
	ctx.nat_stem.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(0.55 * s, 1.15 * s, 0.55 * s)),
		pos + Vector3(0, 0.55 * s, 0)))
	ctx.nat_cap.append(Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(1.05 * s, 0.55 * s, 1.05 * s)),
		pos + Vector3(0, 1.2 * s, 0)))

static func _rock(ctx: DistrictBuilder.Ctx, pos: Vector3, rng: RandomNumberGenerator) -> void:
	var r := rng.randf_range(0.45, 1.15)
	ctx.nat_rock.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(r * 1.25, r * 0.6, r)),
		pos + Vector3(0, r * 0.18, 0)))

static func _undergrowth(ctx: DistrictBuilder.Ctx, pos: Vector3, climate: String, rng: RandomNumberGenerator) -> void:
	# low planting at a tree's feet: bushes, ferns, tufts — never blocking
	var roll := rng.randf()
	if climate == "alien":
		if roll < 0.6:
			_shroom(ctx, pos + Vector3(rng.randf_range(-1.4, 1.4), 0, rng.randf_range(-1.4, 1.4)),
				rng.randf_range(0.4, 0.9), rng.randf() * TAU)
		return
	if climate == "desert":
		if roll < 0.45:
			_rock(ctx, pos + Vector3(rng.randf_range(-1.6, 1.6), 0, rng.randf_range(-1.6, 1.6)), rng)
		return
	if roll < 0.4:
		_blob(ctx, ctx.nat_canopy_b, pos + Vector3(rng.randf_range(-1.3, 1.3), 0.42, rng.randf_range(-1.3, 1.3)),
			rng.randf_range(0.45, 0.75), 0.75, rng.randf() * TAU) # a bush
	elif roll < 0.75:
		for i in 3: # fern / grass tuft cluster: thin green cones
			ctx.nat_tuft.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(0.5, rng.randf_range(0.5, 0.85), 0.5)),
				pos + Vector3(rng.randf_range(-0.9, 0.9), 0.3, rng.randf_range(-0.9, 0.9))))
	elif roll < 0.88:
		_rock(ctx, pos + Vector3(rng.randf_range(-1.5, 1.5), 0, rng.randf_range(-1.5, 1.5)), rng)

# --------------------------------------------------------------- bayou
static func _bayou_planting(root: Node, ctx: DistrictBuilder.Ctx, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var center: Vector3 = root.global_position
	# mangroves stand along the sawgrass channel banks (channels run at
	# local z = -34, -4, +26 with widths 7, 9, 11 — see signatures)
	for ch in [[-34.0, 7.0], [-4.0, 9.0], [26.0, 11.0]]:
		for i in 5:
			var x := rng.randf_range(-66, 66)
			if absf(x) < 12.0:
				continue
			var side := 1.0 if i % 2 == 0 else -1.0
			var z: float = ch[0] + side * (ch[1] * 0.5 + rng.randf_range(1.2, 2.6))
			_tree(ctx, center + Vector3(x, 0, z), "mangrove", rng)
	# and a few oaks on the dry ground between channels
	for i in 3:
		_scatter(root, ctx, d, rng, "oak")

# --------------------------------------------------------------- alien
static func _alien_planting(root: Node, ctx: DistrictBuilder.Ctx, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var center: Vector3 = root.global_position
	var did := str(d["id"])
	match did:
		"glow_forest":
			for i in 10:
				_scatter(root, ctx, d, rng, "glowtree")
			for i in 6:
				_scatter_shroom(ctx, center, rng)
		"crystal_wastes":
			# crystal fields: clusters of the world's crystal spires with
			# glow shrooms at their feet
			for c in 5:
				var base := Vector3(rng.randf_range(-58, 58), 0, rng.randf_range(-58, 58))
				if absf(base.x) < 12.0 or absf(base.z) < 12.0:
					continue
				for i in 4:
					var off := Vector3(rng.randf_range(-3.5, 3.5), 0, rng.randf_range(-3.5, 3.5))
					var s := rng.randf_range(0.8, 2.3)
					ctx.crystal_xf.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s),
						center + base + off + Vector3(0, 0.8 * s, 0)))
				_shroom(ctx, center + base + Vector3(2.5, 0, 1.5), rng.randf_range(0.5, 1.0), rng.randf() * TAU)
			for i in 3:
				_scatter(root, ctx, d, rng, "glowtree")
		"xeno_prime":
			# a planted garden ring around the portal plaza (local ~(0,-20))
			for i in 6:
				var a := i * (TAU / 6.0) + 0.3
				_tree(ctx, center + Vector3(cos(a) * 9.5, 0, -20 + sin(a) * 9.5), "glowtree", rng)
			for i in 4:
				_scatter_shroom(ctx, center, rng)
		"nebula_port":
			for i in 5:
				_scatter(root, ctx, d, rng, "glowtree")
			for i in 5:
				_scatter_shroom(ctx, center, rng)
		_:
			for i in 5:
				_scatter(root, ctx, d, rng, "glowtree")

static func _scatter_shroom(ctx: DistrictBuilder.Ctx, center: Vector3, rng: RandomNumberGenerator) -> void:
	for tries in 6:
		var p := Vector2(rng.randf_range(-62, 62), rng.randf_range(-62, 62))
		if not _clear_of_plots(p, 13.0):
			continue
		_shroom(ctx, center + Vector3(p.x, 0, p.y), rng.randf_range(0.5, 1.3), rng.randf() * TAU)
		return

# --------------------------------------------------------------- groves
## A forest grove: jittered-grid planting along the district's open
## edge strips and inter-plot bands, with undergrowth. Enterable —
## spacing stays walkable and nothing fences it in.
static func _grove(root: Node, ctx: DistrictBuilder.Ctx, d: Dictionary, rng: RandomNumberGenerator, kind: String) -> void:
	var center: Vector3 = root.global_position
	var rects: Array = []
	match str(d["id"]):
		"sierra_negra":
			rects = [Rect2(-67, -67, 134, 7), Rect2(-67, -40, 7, 80), Rect2(-40, -39, 80, 7)]
		"colinas_verdes":
			rects = [Rect2(60, -67, 7, 134), Rect2(-40, 32, 80, 7)]
		"dinosaur_age":
			rects = [Rect2(-67, 60, 134, 7), Rect2(60, -40, 7, 80)]
		"glow_forest":
			rects = [Rect2(-67, -67, 134, 7), Rect2(60, -40, 7, 80), Rect2(-40, 32, 80, 7)]
		"medieval":
			rects = [Rect2(-67, -40, 7, 80)]
		"stone_age":
			rects = [Rect2(-67, -67, 134, 7)]
		"frost":
			rects = [Rect2(-67, -67, 134, 7), Rect2(-67, 32, 80, 7)]
		"crystal_wastes":
			rects = [Rect2(-67, -67, 134, 7), Rect2(-67, 60, 134, 7)]
	if rects.is_empty():
		return
	ctx.forests.append(str(d["id"]))
	var step := 4.4
	for r in rects:
		var rect: Rect2 = r
		var x := rect.position.x
		while x < rect.position.x + rect.size.x:
			var z := rect.position.y
			while z < rect.position.y + rect.size.y:
				var p := Vector2(x + rng.randf_range(-1.4, 1.4), z + rng.randf_range(-1.4, 1.4))
				z += step
				if rng.randf() < 0.15:
					continue # gaps in the wood — clearings happen
				if not _clear_of_plots(p, 13.0):
					continue
				var species := _grove_species(kind, rng)
				_tree(ctx, center + Vector3(p.x, 0, p.y), species, rng,
					rng.randf_range(1.0, 1.25) if kind == "jungle" else 1.0)
				_undergrowth(ctx, center + Vector3(p.x, 0, p.y),
					"alien" if kind == "alien" else ("desert" if kind == "crystal" else "lush"), rng)
			x += step

static func _grove_species(kind: String, rng: RandomNumberGenerator) -> String:
	match kind:
		"pine_oak":
			return "pine" if rng.randf() < 0.6 else "oak"
		"oak":
			return "oak" if rng.randf() < 0.8 else "pine"
		"jungle":
			return "palm" if rng.randf() < 0.45 else "oak"
		"alien":
			return "glowtree"
		"snowpine":
			return "snowpine"
		"crystal":
			return "glowtree" # sparse among the crystal fields
	return "oak"

# ---------------------------------------------------------------- ponds
## Pond spots by district (local pos, radius, kind) — hand-placed in
## the free band crossings, clear of every building plot and signature,
## where the scattered-waters design says still water belongs.
const PONDS := {
	"solara": [[-36, -36, 5.5, "clear"]],
	"colinas_verdes": [[36, -36, 5.5, "clear"]],
	"westside": [[-36, 36, 5.5, "clear"], [-35, 26, 5.0, "clear"]],
	"mangrove": [[35, 39, 4.5, "murky"]],
	"marisma": [[-35, 39, 4.5, "murky"]],
	"dinosaur_age": [[36, 36, 5.5, "murky"]],
	"marble_coast": [[-36, 36, 5.5, "clear"]],
	"medieval": [[36, 36, 5.0, "clear"]],
	"stone_age": [[-36, -36, 5.0, "murky"]],
	"frost": [[-36, 36, 5.5, "ice"]],
	"glow_forest": [[36, -36, 5.5, "glow"]],
}

static func _ponds(root: Node, ctx: DistrictBuilder.Ctx, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var did := str(d["id"])
	if not PONDS.has(did):
		return
	var center: Vector3 = root.global_position
	for spec in PONDS[did]:
		var local := Vector3(float(spec[0]), 0, float(spec[1]))
		var radius := float(spec[2])
		var kind := str(spec[3])
		_build_pond(root, local, radius, kind, rng)
		# rim life in the world transform arrays: rocks + reeds + a tree
		for i in 8:
			var a := rng.randf() * TAU
			var rp := center + local + Vector3(cos(a) * (radius + 0.55), 0, sin(a) * (radius + 0.55))
			if kind == "ice":
				ctx.nat_snow.append(Transform3D(Basis(Vector3.UP, a).scaled(Vector3(0.8, 0.35, 0.8)),
					rp + Vector3(0, 0.1, 0))) # snowdrift rim
			else:
				_rock(ctx, rp, rng)
			if kind in ["clear", "murky"]:
				var a2 := rng.randf() * TAU
				ctx.nat_reed.append(Transform3D(Basis(Vector3.UP, a2).scaled(Vector3(0.35, rng.randf_range(0.8, 1.3), 0.35)),
					center + local + Vector3(cos(a2) * (radius * 0.94), 0.35, sin(a2) * (radius * 0.94))))
		var tree_species := "oak"
		match kind:
			"murky": tree_species = "mangrove" if did in ["mangrove", "marisma"] else "oak"
			"ice": tree_species = "snowpine"
			"glow": tree_species = "glowtree"
		_tree(ctx, center + local + Vector3(radius + 2.6, 0, -radius * 0.4), tree_species, rng)
		ctx.ponds.append({"pos": center + local, "radius": radius,
			"district_id": did, "kind": kind})

static func _build_pond(root: Node, local: Vector3, radius: float, kind: String, _rng: RandomNumberGenerator) -> void:
	if kind != "ice":
		# wet-earth basin: a dark disc sunk just over the grass
		var mud := MeshInstance3D.new()
		var mm := CylinderMesh.new()
		mm.top_radius = radius
		mm.bottom_radius = radius * 1.04
		mm.height = 0.07
		mud.mesh = mm
		mud.position = local + Vector3(0, 0.025, 0)
		mud.material_override = Army.plain(Color(0.23, 0.18, 0.11) if kind != "glow" else Color(0.13, 0.10, 0.22), 1.0)
		root.add_child(mud)
	var disc := MeshInstance3D.new()
	var dm := CylinderMesh.new()
	dm.top_radius = radius * 0.92
	dm.bottom_radius = radius * 0.92
	dm.height = 0.06
	disc.mesh = dm
	disc.position = local + Vector3(0, 0.055, 0)
	match kind:
		"clear":
			disc.material_override = Army.water_mat(Color(0.04, 0.22, 0.36, 0.92), Color(0.45, 0.68, 0.92, 0.92),
				0.8, 0.30, 0.05, 0.45)
		"murky":
			disc.material_override = Army.water_mat(Color(0.05, 0.17, 0.09, 0.94), Color(0.32, 0.46, 0.33, 0.94),
				0.55, 0.26, 0.03, 0.4)
		"glow":
			disc.material_override = Army.water_mat(Color(0.03, 0.42, 0.50, 0.92), Color(0.45, 0.95, 1.0, 0.92),
				1.1, 0.30, 0.08, 0.5)
		"ice":
			disc.material_override = Army.plain(Color(0.78, 0.87, 0.96), 0.22, 0.05)
	root.add_child(disc)
	if kind == "glow":
		# a soft light over the pool so the showcase reads at dusk too
		var omni := OmniLight3D.new()
		omni.light_color = Color(0.4, 0.9, 1.0)
		omni.light_energy = 0.7
		omni.omni_range = radius * 2.4
		omni.position = local + Vector3(0, 1.6, 0)
		root.add_child(omni)

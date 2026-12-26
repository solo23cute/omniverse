class_name DistrictSignatures
## Signature landmarks per district (from docs/DISTRICT-MAP.md): the
## Causeway deck over open water, Fort Aurelio's stone walls and cannons,
## the Old District rail yard, Liberty Coast's elevated train and bridge
## towers, Westside's Lowrider Row, the Mangrove airboat dock, the Strip's
## pylon sign, Plataforma 9's crane deck, Isla Cepo's prison walls, era
## landmarks (pyramid, temple, castle) and the portals that tie the time
## and planet districts to the mainland. Original builds, primitive geometry
## + the repo's photo textures — detailed models are the next pass.

static func build(root: Node, body: StaticBody3D, ctx: DistrictBuilder.Ctx, d: Dictionary, rng: RandomNumberGenerator) -> void:
	var did := str(d["id"])
	var center := Vector3(float(d["x"]), 0, float(d["z"]))
	match did:
		"causeway": _causeway(root, body, ctx, center)
		"fort": _fort(root, body, center)
		"old_district":
			_railyard(root, center)
			_portal(root, ctx, center, Vector3(15, 0, -15), "time", Color(0.15, 0.95, 0.85))
			_portal(root, ctx, center, Vector3(-15, 0, -15), "space", Color(0.75, 0.4, 1.0))
		"liberty": _liberty(root, body, center)
		"westside": _westside(root, ctx, center)
		"mangrove": _mangrove(root, center, false)
		"marisma": _mangrove(root, center, true)
		"strip": _strip_sign(root, center)
		"plataforma_9":
			_platform(root, body, center)
			_portal(root, ctx, center, Vector3(18, 0, 18), "space", Color(0.75, 0.4, 1.0))
		"isla_cepo": _prison(root, body, center)
		"medieval": _castle(root, body, center)
		"sun_kingdom": _pyramid(root, center)
		"myth_age": _temple(root, center)
		"eagle_empire": _arena(root, center)
		"dinosaur_age": _rocks(root, ctx, center, rng)
		"continuum_age": _starpath(root, center)
		"xeno_prime":
			_portal_ring(root, center + Vector3(0, 0, -20), Color(0.75, 0.4, 1.0))
	if str(d.get("area", "")) in ["time", "planet"]:
		# every off-mainland district gets a way home
		_portal(root, ctx, center, Vector3(11, 0, 11), "home", Color(1.0, 0.75, 0.3))
	if did in ["causeway", "cantera", "westside"]:
		ctx.stunt_ramps.append(center + Vector3(0, 0, 30))

# ------------------------------------------------------------------ portals
static func _portal(root: Node, ctx: DistrictBuilder.Ctx, center: Vector3, local: Vector3, kind: String, color: Color) -> void:
	var pos := center + local
	_portal_ring(root, local, color)
	var target := Vector3.ZERO
	var label := ""
	var od: Dictionary = GameState.district_by_id.get("old_district", {})
	var home_pos := Vector3(float(od.get("x", 0)) + 6, 0, float(od.get("z", 0)) + 6)
	match kind:
		"time":
			var t: Dictionary = GameState.district_by_id.get("san_aurelio_1925", {})
			target = Vector3(float(t.get("x", 0)), 0, float(t.get("z", 0)))
			label = "Time Portal — the Eras"
		"space":
			var t2: Dictionary = GameState.district_by_id.get("xeno_prime", {})
			target = Vector3(float(t2.get("x", 0)), 0, float(t2.get("z", 0)))
			label = "Star Portal — Xeno Prime"
		"home":
			target = home_pos
			label = "Portal home — Old District"
	ctx.portals.append({"pos": pos, "target_pos": target, "label": label})
	Army.label3d(root, label, local + Vector3(0, 4.6, 0), 64, color, 0.006)

static func _portal_ring(parent: Node, local: Vector3, color: Color) -> void:
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 1.7
	tm.outer_radius = 2.05
	ring.mesh = tm
	ring.position = local + Vector3(0, 2.1, 0)
	ring.material_override = Army.emissive(color, 2.6)
	parent.add_child(ring)
	Army.box(parent, Vector3(4.6, 0.12, 4.6), local + Vector3(0, 0.06, 0), Army.emissive(color.darkened(0.4), 0.9))

# ---------------------------------------------------------------- causeway
static func _causeway(root: Node, body: StaticBody3D, ctx: DistrictBuilder.Ctx, center: Vector3) -> void:
	# building pass: road_mat — the shared pbr asphalt sat at ~0.52
	# effective roughness and read wet in full sun (Solo's causeway shot)
	var deck_mat := Army.road_mat(Color(0.6, 0.6, 0.64), Vector3(30, 2, 2))
	var rail := Army.plain(Color(0.75, 0.78, 0.8), 0.35, 0.7)
	# deck runs east from the district edge, 210 m over open water
	Army.box(root, Vector3(210, 0.5, 13), Vector3(75 + 105, 0.55, 0), deck_mat)
	# collider top exactly at the deck surface (0.80): it used to top out
	# at 0.70, 10 cm under the visible deck, so cars on the Causeway sat
	# sunk into the deck — the causeway half of Solo's sinking report
	Army.collide(body, Vector3(210, 1.2, 13), Vector3(75 + 105, 0.2, 0))
	for s in [-1.0, 1.0]:
		Army.box(root, Vector3(210, 0.7, 0.25), Vector3(75 + 105, 1.35, s * 6.2), rail)
		for i in range(0, 210, 18):
			Army.box(root, Vector3(0.3, 1.1, 0.3), Vector3(75 + i, 0.9, s * 6.2), rail)
			if i % 36 == 0:
				ctx.bulb_xf.append(Transform3D(Basis(), center + Vector3(75 + i, 3.4, s * 5.4)))
				ctx.lamp_xf.append(Transform3D(Basis(), center + Vector3(75 + i, 1.6, s * 5.4)))
	# fishing pier + boats on the south side
	var wood := Army.plain(Color(0.45, 0.34, 0.22), 0.9)
	Army.box(root, Vector3(4, 0.25, 26), Vector3(30, 0.5, 20), wood)
	Army.label3d(root, "🎣 CAUSEWAY PIER", Vector3(30, 3.4, 8), 72, Color(0.65, 0.95, 1.0), 0.007)
	for i in 3:
		var boat := Node3D.new()
		boat.position = Vector3(46 + i * 26, -0.2, 34 + (i % 2) * 10)
		boat.rotation.y = 0.4 * i
		root.add_child(boat)
		Army.box(boat, Vector3(2.2, 0.8, 6.5), Vector3(0, 0.3, 0), Army.plain(Color(0.9, 0.9, 0.92), 0.5))
		Army.box(boat, Vector3(1.6, 0.7, 2.0), Vector3(0, 0.95, -0.8), Army.plain(Color(0.2, 0.45, 0.6), 0.5))

# --------------------------------------------------------------------- fort
static func _fort(root: Node, body: StaticBody3D, _center: Vector3) -> void:
	var stone := Army.pbr("concrete", Color(0.62, 0.56, 0.44), Vector3(6, 2, 6))
	var cx := -38.0
	var cz := -38.0
	var w := 46.0
	var dep := 36.0
	var h := 7.0
	for wz in [cz - dep / 2, cz + dep / 2]: # walls running along X
		Army.box(root, Vector3(w, h, 1.6), Vector3(cx, h / 2, wz), stone)
		Army.collide(body, Vector3(w, h, 1.6), Vector3(cx, h / 2, wz))
	for wx in [cx - w / 2, cx + w / 2]: # walls running along Z
		Army.box(root, Vector3(1.6, h, dep), Vector3(wx, h / 2, cz), stone)
		Army.collide(body, Vector3(1.6, h, dep), Vector3(wx, h / 2, cz))
	for sx in [-1.0, 1.0]:
		for sz in [-1.0, 1.0]:
			var tx: float = cx + sx * w / 2
			var tz: float = cz + sz * dep / 2
			Army.cyl(root, 3.0, 3.4, 10.5, Vector3(tx, 5.25, tz), stone)
			Army.cyl(root, 3.5, 3.5, 0.8, Vector3(tx, 10.9, tz), Army.plain(Color(0.42, 0.30, 0.20), 0.9))
			Army.collide(body, Vector3(6, 11, 6), Vector3(tx, 5.5, tz))
			# cannon on the courtyard side of each tower
			var cn := Node3D.new()
			cn.position = Vector3(tx - sx * 4.5, 1.0, tz - sz * 4.5)
			cn.rotation.y = atan2(-sx, -sz)
			root.add_child(cn)
			Army.box(cn, Vector3(1.1, 0.7, 1.6), Vector3(0, 0.35, 0), Army.plain(Color(0.25, 0.20, 0.16), 0.8))
			Army.cyl(cn, 0.16, 0.22, 2.4, Vector3(0, 0.85, 0.9), Army.plain(Color(0.12, 0.12, 0.14), 0.4, 0.8))
	# flagpole with the red/black bear flag
	Army.cyl(root, 0.09, 0.12, 13, Vector3(cx, 6.5, cz), Army.plain(Color(0.7, 0.7, 0.72), 0.4, 0.7))
	Army.box(root, Vector3(3.4, 1.0, 0.08), Vector3(cx + 1.75, 12.2, cz), Army.plain(Color(0.08, 0.08, 0.08), 0.8))
	Army.box(root, Vector3(3.4, 1.0, 0.08), Vector3(cx + 1.75, 11.1, cz), Army.plain(Color(0.75, 0.08, 0.10), 0.8))
	Army.label3d(root, "FORT AURELIO · EST. 1847", Vector3(cx, 9.6, cz + dep / 2 + 2.5), 84, Color(1.0, 0.85, 0.55), 0.008)

# --------------------------------------------------------------- rail yard
static func _railyard(root: Node, center: Vector3) -> void:
	var rail := Army.plain(Color(0.55, 0.57, 0.6), 0.3, 0.9)
	var bed := Army.plain(Color(0.23, 0.20, 0.18), 0.95)
	var z0 := 46.0
	Army.box(root, Vector3(140, 0.08, 7), Vector3(0, 0.05, z0), bed)
	for t in [-1.8, 1.8]:
		Army.box(root, Vector3(140, 0.1, 0.28), Vector3(0, 0.13, z0 + t), rail)
	for i in range(-15, 16):
		Army.box(root, Vector3(0.5, 0.05, 4.6), Vector3(i * 4.4, 0.08, z0), Army.plain(Color(0.35, 0.27, 0.19), 0.95))
	var cont_cols := [Color(0.70, 0.25, 0.15), Color(0.15, 0.40, 0.65), Color(0.20, 0.55, 0.30), Color(0.75, 0.55, 0.15)]
	for i in 6:
		var c: Color = cont_cols[i % cont_cols.size()]
		Army.box(root, Vector3(11, 2.6, 2.6), Vector3(-52 + i * 13.0, 1.3, z0 + 8.5), Army.plain(c, 0.6, 0.4))
		if i % 2 == 0:
			Army.box(root, Vector3(11, 2.6, 2.6), Vector3(-52 + i * 13.0, 3.9, z0 + 8.5), Army.plain(cont_cols[(i + 1) % 4], 0.6, 0.4))
	# switch tower
	Army.box(root, Vector3(5, 8, 5), Vector3(58, 4, z0 + 9), Army.pbr("brick", Color(0.6, 0.5, 0.45), Vector3(2, 3, 2)))
	Army.box(root, Vector3(6, 0.4, 6), Vector3(58, 8.2, z0 + 9), Army.plain(Color(0.2, 0.2, 0.24), 0.8))
	Army.label3d(root, "🚂 OLD DISTRICT RAIL YARD", Vector3(0, 6.4, z0 + 6), 76, Color(0.5, 1.0, 0.9), 0.007)
	# a parked freight wagon on the tracks
	Army.box(root, Vector3(16, 3.0, 3.2), Vector3(-30, 1.9, z0), Army.plain(Color(0.45, 0.22, 0.12), 0.6, 0.3))
	Army.box(root, Vector3(10, 2.6, 3.0), Vector3(-12, 1.75, z0), Army.plain(Color(0.25, 0.35, 0.5), 0.6, 0.3))

# ------------------------------------------------------------------ liberty
static func _liberty(root: Node, body: StaticBody3D, center: Vector3) -> void:
	var steel := Army.plain(Color(0.30, 0.33, 0.38), 0.45, 0.7)
	# The elevated line itself (structure, stations, the rideable train) is
	# built by ArmyTransit now — the old static slab + parked "train" boxes
	# that Solo called out are gone. What stays here is the harbour bridge.
	# suspension bridge towers at the north water edge
	for sx in [-14.0, 14.0]:
		Army.box(root, Vector3(2.6, 26, 2.6), Vector3(sx, 13, -78), steel)
		Army.box(root, Vector3(31, 1.6, 2.0), Vector3(0, 24.5, -78), steel)
	Army.box(root, Vector3(120, 0.7, 9), Vector3(0, 6.5, -95), Army.road_mat(Color(0.5, 0.5, 0.55), Vector3(16, 2, 2)))
	# the bridge deck had NO collider at all — anything up there fell
	# straight through it. This one's top matches the deck surface (6.85),
	# so a car on the harbour bridge rests on it like any other road.
	Army.collide(body, Vector3(120, 0.7, 9), Vector3(0, 6.5, -95))
	Army.label3d(root, "🌉 LIBERTY COAST", Vector3(0, 20, -74), 88, Color(1.0, 0.8, 0.15), 0.009)

# ----------------------------------------------------------------- westside
static func _westside(root: Node, ctx: DistrictBuilder.Ctx, center: Vector3) -> void:
	# Lowrider Row: three classic lowriders parked at the plaza
	var cols := [Color(0.65, 0.08, 0.35), Color(0.10, 0.45, 0.65), Color(0.85, 0.55, 0.08)]
	for i in 3:
		ctx.parked.append({"pos": center + Vector3(26 + i * 7.5, 0, 30), "rot_y": PI * 0.5,
			"district_id": "westside", "kind": "lowrider", "color": cols[i]})
	Army.label3d(root, "🌇 WESTSIDE BASIN · LOWRIDER ROW", Vector3(33, 4.6, 26), 76, Color(1.0, 0.7, 0.35), 0.007)
	# hills with slope mansions ringing the west edge
	var hill_mat := Army.pbr("grass", Color(0.45, 0.42, 0.28), Vector3(8, 8, 8))
	for i in 3:
		var hill := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 26.0
		sm.height = 52.0
		hill.mesh = sm
		hill.scale = Vector3(1.4, 0.55, 1.1)
		hill.position = Vector3(-88, -4, -50 + i * 50)
		hill.material_override = hill_mat
		root.add_child(hill)
		Army.box(root, Vector3(9, 4.5, 8), Vector3(-80, 11.5, -50 + i * 50), Army.plain(Color(0.92, 0.88, 0.80), 0.6))
		Army.box(root, Vector3(10, 0.5, 9), Vector3(-80, 14.0, -50 + i * 50), Army.plain(Color(0.65, 0.35, 0.22), 0.8))

# ----------------------------------------------------------------- mangrove
static func _mangrove(root: Node, center: Vector3, small: bool) -> void:
	# the sawgrass channels run the shared animated water shader now —
	# green-brown swamp water that actually moves
	var water := Army.water_mat(Color(0.05, 0.16, 0.10, 0.92), Color(0.30, 0.45, 0.32, 0.92),
		0.7, 0.22, 0.02, 0.4)
	# sawgrass channels cutting the district
	for i in 3:
		Army.box(root, Vector3(150, 0.07, 7 + i * 2.0), Vector3(0, 0.045, -34 + i * 30), water)
	var wood := Army.plain(Color(0.45, 0.34, 0.22), 0.9)
	# airboat dock: pier + flat hull + caged fan
	Army.box(root, Vector3(3.6, 0.25, 22), Vector3(28, 0.45, -6), wood)
	var boat := Node3D.new()
	boat.position = Vector3(28, 0.1, 8)
	root.add_child(boat)
	Army.box(boat, Vector3(3.4, 0.5, 6.4), Vector3(0, 0.35, 0), Army.plain(Color(0.35, 0.42, 0.30), 0.6, 0.3))
	Army.box(boat, Vector3(2.6, 0.5, 1.4), Vector3(0, 0.85, 0.8), Army.plain(Color(0.55, 0.58, 0.55), 0.5, 0.4))
	var fan := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.85
	tm.outer_radius = 1.05
	fan.mesh = tm
	fan.position = Vector3(0, 1.5, -2.6)
	fan.material_override = Army.plain(Color(0.2, 0.2, 0.2), 0.5, 0.6)
	boat.add_child(fan)
	var prop := Army.cyl(boat, 0.08, 0.08, 1.5, Vector3(0, 1.5, -2.6), Army.plain(Color(0.15, 0.15, 0.15), 0.5))
	prop.rotation.x = PI * 0.5
	Army.label3d(root, "🐊 AIRBOAT DOCK" if not small else "🌾 MARSH CHANNELS", Vector3(28, 3.6, -14), 72, Color(0.75, 0.95, 0.55), 0.007)

# -------------------------------------------------------------------- strip
static func _strip_sign(root: Node, _center: Vector3) -> void:
	Army.cyl(root, 0.35, 0.45, 17, Vector3(52, 8.5, -30), Army.plain(Color(0.4, 0.4, 0.44), 0.4, 0.7))
	Army.box(root, Vector3(13, 5.5, 0.4), Vector3(52, 15.5, -30), Army.plain(Color(0.10, 0.08, 0.08), 0.5))
	Army.label3d(root, "THE STRIP", Vector3(52, 17.2, -30.4), 110, Color(1.0, 0.78, 0.35), 0.010)
	Army.label3d(root, "PAWN · PAYDAY · LAUNDRY · GROCER", Vector3(52, 14.2, -30.4), 56, Color(1, 1, 1), 0.006)

# ---------------------------------------------------------------- platform
static func _platform(root: Node, body: StaticBody3D, _center: Vector3) -> void:
	var steel := Army.plain(Color(0.35, 0.38, 0.42), 0.5, 0.6)
	# crane
	Army.box(root, Vector3(2.2, 30, 2.2), Vector3(-30, 15, -30), steel)
	Army.box(root, Vector3(34, 1.8, 1.8), Vector3(-16, 29, -30), steel)
	Army.box(root, Vector3(0.25, 9, 0.25), Vector3(0, 24.5, -30), steel)
	Army.box(root, Vector3(3.2, 2.2, 3.2), Vector3(0, 19.5, -30), Army.plain(Color(0.8, 0.5, 0.1), 0.6, 0.3))
	var cont_cols := [Color(0.70, 0.25, 0.15), Color(0.15, 0.40, 0.65), Color(0.20, 0.55, 0.30)]
	for i in 5:
		Army.box(root, Vector3(11, 2.6, 2.6), Vector3(18 + (i % 3) * 12.0, 1.3, 34 - (i / 3) * 4.0), Army.plain(cont_cols[i % 3], 0.6, 0.4))
	# helipad
	var pad := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 9.0
	cm.bottom_radius = 9.0
	cm.height = 0.15
	pad.mesh = cm
	pad.position = Vector3(38, 0.1, -38)
	pad.material_override = Army.plain(Color(0.16, 0.16, 0.18), 0.7)
	root.add_child(pad)
	Army.label3d(root, "H", Vector3(38, 0.6, -38), 160, Color(1, 0.9, 0.3), 0.012)

# ------------------------------------------------------------------- prison
static func _prison(root: Node, body: StaticBody3D, _center: Vector3) -> void:
	var wall_mat := Army.pbr("concrete", Color(0.55, 0.55, 0.58), Vector3(8, 2, 8))
	var h := 6.5
	for wall in [Vector2(0, -42), Vector2(0, 42)]:
		Army.box(root, Vector3(86, h, 1.4), Vector3(wall.x, h / 2, wall.y), wall_mat)
		Army.collide(body, Vector3(86, h, 1.4), Vector3(wall.x, h / 2, wall.y))
	for wall in [Vector2(-42, 0), Vector2(42, 0)]:
		Army.box(root, Vector3(1.4, h, 86), Vector3(wall.x, h / 2, wall.y), wall_mat)
		Army.collide(body, Vector3(1.4, h, 86), Vector3(wall.x, h / 2, wall.y))
	for sx in [-42.0, 42.0]:
		for sz in [-42.0, 42.0]:
			Army.box(root, Vector3(4.5, 11, 4.5), Vector3(sx, 5.5, sz), wall_mat)
			Army.box(root, Vector3(6, 0.5, 6), Vector3(sx, 11.2, sz), Army.plain(Color(0.2, 0.2, 0.22), 0.7))
	Army.label3d(root, "ISLA CEPO — STATE PENITENTIARY", Vector3(0, 9.5, -44), 76, Color(0.9, 0.9, 0.95), 0.007)

# ------------------------------------------------------------------- castle
static func _castle(root: Node, body: StaticBody3D, _center: Vector3) -> void:
	var stone := Army.pbr("concrete", Color(0.58, 0.56, 0.54), Vector3(5, 2, 5))
	var cx := 0.0
	var cz := -44.0
	Army.box(root, Vector3(30, 9, 3), Vector3(cx, 4.5, cz), stone)
	Army.collide(body, Vector3(30, 9, 3), Vector3(cx, 4.5, cz))
	for sx in [-15.0, 15.0]:
		Army.cyl(root, 3.2, 3.8, 14, Vector3(cx + sx, 7, cz), stone)
		Army.cyl(root, 0.2, 3.6, 4.5, Vector3(cx + sx, 16.2, cz), Army.plain(Color(0.35, 0.25, 0.45), 0.8))
		Army.collide(body, Vector3(7, 14, 7), Vector3(cx + sx, 7, cz))
	Army.box(root, Vector3(8, 11, 8), Vector3(cx, 5.5, cz), stone)
	Army.label3d(root, "🏰 CASTLE KINGDOM", Vector3(cx, 13.5, cz + 4), 76, Color(0.95, 0.9, 0.8), 0.007)

static func _pyramid(root: Node, _center: Vector3) -> void:
	var pyr := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.0
	cm.bottom_radius = 21.0
	cm.height = 17.0
	cm.radial_segments = 4
	pyr.mesh = cm
	pyr.rotation.y = PI * 0.25
	pyr.position = Vector3(-40, 8.5, -40)
	pyr.material_override = Army.pbr("concrete", Color(0.85, 0.72, 0.45), Vector3(4, 4, 4))
	root.add_child(pyr)
	Army.label3d(root, "☀ SUN KINGDOM", Vector3(-40, 21, -40), 84, Color(1.0, 0.85, 0.4), 0.008)

static func _temple(root: Node, _center: Vector3) -> void:
	var marble := Army.plain(Color(0.90, 0.90, 0.88), 0.55)
	for i in 5:
		Army.cyl(root, 0.55, 0.65, 7.5, Vector3(24 + i * 4.2, 3.75, -36), marble)
		Army.cyl(root, 0.55, 0.65, 7.5, Vector3(24 + i * 4.2, 3.75, -27), marble)
	Army.box(root, Vector3(22, 1.2, 12), Vector3(32.4, 8.1, -31.5), marble)
	Army.box(root, Vector3(22, 1.0, 12), Vector3(32.4, 0.5, -31.5), marble)
	Army.label3d(root, "🏛 TEMPLE OF HEROES", Vector3(32.4, 10.6, -31.5), 72, Color(0.95, 0.95, 1.0), 0.007)

static func _arena(root: Node, _center: Vector3) -> void:
	var stone := Army.pbr("concrete", Color(0.72, 0.66, 0.58), Vector3(6, 2, 6))
	for i in 14:
		var a := TAU * i / 14.0
		var p := Vector3(cos(a) * 20.0, 3.4, -38 + sin(a) * 20.0)
		var seg := Army.box(root, Vector3(9.4, 6.8, 1.6), p, stone)
		seg.rotation.y = -a + PI * 0.5
	Army.label3d(root, "🦅 THE GREAT ARENA", Vector3(0, 10.5, -38), 76, Color(1.0, 0.9, 0.7), 0.007)

static func _rocks(root: Node, ctx: DistrictBuilder.Ctx, center: Vector3, rng: RandomNumberGenerator) -> void:
	var rock := Army.plain(Color(0.45, 0.38, 0.32), 0.95)
	for i in 7:
		var rock_mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = rng.randf_range(1.6, 3.6)
		sm.height = sm.radius * 1.4
		rock_mi.mesh = sm
		rock_mi.scale = Vector3(1.2, 0.7, 1.0)
		rock_mi.position = Vector3(rng.randf_range(-60, 60), 0.4, rng.randf_range(-60, 60))
		rock_mi.material_override = rock
		root.add_child(rock_mi)

static func _starpath(root: Node, _center: Vector3) -> void:
	for i in 16:
		var t := i / 15.0
		Army.box(root, Vector3(1.1, 0.1, 1.1), Vector3(-52 + t * 104, 0.08, sin(t * 5.0) * 16.0),
			Army.emissive(Color(0.9, 0.85, 1.0), 1.8))
	Army.label3d(root, "✦ THE STAR PATH ✦", Vector3(0, 5.5, 0), 84, Color(0.9, 0.88, 1.0), 0.008)

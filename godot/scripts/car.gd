class_name ArmyCar
extends CharacterBody3D
## Arcade car for the Armyverse Godot port. One class, three lives:
## parked (enterable), traffic (drives a waypoint loop on the district road
## grid), and player-driven (entered with the interact key).
## Bodies are lofted procedurally with PBR clearcoat paint (vehicle pass —
## see docs/VEHICLE-PASS.md). Kinds: sedan, cab, suv, pickup, lowrider,
## sports, classic, truck — mixed-era traffic, per the world design.

var kind := "sedan"
var paint_color := Color(0.4, 0.4, 0.45)
var mode := "parked"               # parked | traffic | player
var max_speed := 26.0
var accel := 14.0
var speed := 0.0
var route: Array = []              # Array of Vector3 waypoints (traffic)
var route_i := 0
var cruise_speed := 9.0
var district_id := ""
var _wheels: Array = []
var _front_wheels: Array = []
var _steer_vis := 0.0
var _beam: OmniLight3D

const ERA_KINDS := ["sedan", "suv", "pickup", "lowrider", "classic", "sports", "truck"]

static func build_car(parent: Node, pos: Vector3, rot_y: float, p_kind: String, p_color: Color, p_district := "") -> ArmyCar:
	var car := ArmyCar.new()
	car.kind = p_kind
	car.paint_color = p_color
	car.district_id = p_district
	car.position = pos
	car.rotation.y = rot_y
	parent.add_child(car)
	return car

func _ready() -> void:
	collision_layer = 2
	collision_mask = 1 | 4
	var cs := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	cs.position.y = 0.75
	if kind == "truck":
		shape.size = Vector3(2.1, 1.8, 5.6)
	elif kind == "suv":
		shape.size = Vector3(1.95, 1.5, 4.7)
		cs.position.y = 0.95
	elif kind == "pickup":
		shape.size = Vector3(2.0, 1.5, 5.2)
		cs.position.y = 0.95
	else:
		shape.size = Vector3(1.9, 1.1, 4.4)
	cs.shape = shape
	shape.size = Vector3(1.9, 1.3, 4.4) if kind != "truck" else Vector3(2.1, 1.8, 5.6)
	cs.shape = shape
	# the box bottom sits exactly on the wheel-contact plane (the car
	# origin, where the tyre bottoms are). The old shape's bottom floated
	# at +0.20, so every car — parked, traffic, driven — came to rest
	# sunk 20 cm into the ground under it (Solo's "cars seeping into the
	# grass" report). The box top stays where it was (1.30 / 1.80).
	cs.position.y = 0.65 if kind != "truck" else 0.9
	add_child(cs)
	_build_visuals()
	add_to_group("interactable")
	set_meta("interact_kind", "car")

func interact_label() -> String:
	return "Get in — %s" % kind.capitalize()

# ------------------------------------------------------------------ visuals
## Vehicle pass (Solo's verdict: the cars looked like boxes). Bodies are
## now LOFTED from rounded cross-sections — sloped hoods, raked
## glasshouses, curved shoulders — with real-car detailing: shaped tinted
## glass, wheel-arch discs, torus-profile tyres with spoked rims, mirrors,
## handles, grilles, blank plates, exhausts. All original designs in the
## style of real car classes (sedan, SUV, pickup, sports, lowrider,
## classic, cab, truck); no badges or logos. Everything is generated in
## code at runtime (the repo's text-only pipeline). Collision shapes and
## driving behaviour are unchanged — this is a visual rebuild only.
##
## Ground contact: standard cars rest with their origin at y = -0.25
## (measured), so the tyre patch sits at local CONTACT_Y to meet the road
## surface. The truck's collision bottom sits lower (its rest origin is
## +0.10), so the truck's visual root is offset down by the difference.

const CONTACT_Y := 0.30

var _wheel_r := 0.335

func _paint_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = paint_color
	m.metallic = 0.55
	m.roughness = 0.34
	m.roughness_texture = _flake_texture()
	m.clearcoat_enabled = true
	m.clearcoat = 0.9
	m.clearcoat_roughness = 0.12
	return m

static var _flake_tex: Texture2D

## Fine metallic-flake roughness variation for the paint clearcoat.
static func _flake_texture() -> Texture2D:
	if _flake_tex:
		return _flake_tex
	var img := Image.create(128, 128, false, Image.FORMAT_L8)
	var noise := FastNoiseLite.new()
	noise.seed = 777
	noise.frequency = 0.9
	noise.fractal_octaves = 2
	for y in 128:
		for x in 128:
			var v := clampf(0.82 + noise.get_noise_2d(x, y) * 0.30, 0.45, 1.0)
			img.set_pixel(x, y, Color(v, v, v))
	_flake_tex = ImageTexture.create_from_image(img)
	return _flake_tex

static var _tread_tex: Texture2D

## Circumferential tread grooves as a tangent-space normal map.
static func _tread_texture() -> Texture2D:
	if _tread_tex:
		return _tread_tex
	var nimg := Image.create(64, 64, false, Image.FORMAT_RGB8)
	for y in 64:
		for x in 64:
			var d := cos(float(x) * PI / 8.0) * 0.6
			var n := Vector3(d, 0.0, 0.8).normalized()
			nimg.set_pixel(x, y, Color(n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, n.z * 0.5 + 0.5))
	_tread_tex = ImageTexture.create_from_image(nimg)
	return _tread_tex

func _car_glass() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.05, 0.08, 0.12)
	m.metallic = 0.9
	m.roughness = 0.06
	m.clearcoat_enabled = true
	m.clearcoat = 1.0
	m.clearcoat_roughness = 0.05
	m.set_meta("breakable", true) # Solo's world rule: windows can break
	return m

## Loft a closed body from rounded cross-sections. Each section is
## [z, half_width, y_bottom, y_top]; the shoulder corner radius is
## `corner` (the side runs vertical to y_top-corner, then arcs to the flat
## top). Sections are ordered rear -> front (increasing z). Indexed +
## generate_normals gives smooth shading across the arcs.
func _loft(parent: Node, sections: Array, mat: Material, corner: float) -> MeshInstance3D:
	var arc := 4
	var rings: Array = []
	for s in sections:
		var hw := float(s[1])
		var yb := float(s[2])
		var yt := float(s[3])
		var ys := yt - corner
		var pts: Array = []
		pts.append(Vector2(-hw, yb))
		pts.append(Vector2(-hw, ys))
		for i in range(1, arc + 1):
			var a := PI - (PI * 0.5) * float(i) / float(arc)
			pts.append(Vector2(-hw + corner + corner * cos(a), ys + corner * sin(a)))
		pts.append(Vector2(hw - corner, yt))
		for i in range(1, arc + 1):
			var a2 := (PI * 0.5) - (PI * 0.5) * float(i) / float(arc)
			pts.append(Vector2(hw - corner + corner * cos(a2), ys + corner * sin(a2)))
		pts.append(Vector2(hw, yb))
		rings.append(pts)
	var np := (rings[0] as Array).size()
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for r in rings.size() - 1:
		for j in np:
			var j2 := (j + 1) % np
			var pa: Vector2 = rings[r][j]
			var pb: Vector2 = rings[r][j2]
			var pc: Vector2 = rings[r + 1][j2]
			var pd: Vector2 = rings[r + 1][j]
			var za := float(sections[r][0])
			var zb := float(sections[r + 1][0])
			var a := Vector3(pa.x, pa.y, za)
			var b := Vector3(pb.x, pb.y, za)
			var c := Vector3(pc.x, pc.y, zb)
			var d := Vector3(pd.x, pd.y, zb)
			st.set_uv(Vector2(float(j) / float(np), za * 0.35)); st.add_vertex(a)
			st.set_uv(Vector2(float(j2) / float(np), zb * 0.35)); st.add_vertex(c)
			st.set_uv(Vector2(float(j2) / float(np), za * 0.35)); st.add_vertex(b)
			st.set_uv(Vector2(float(j) / float(np), za * 0.35)); st.add_vertex(a)
			st.set_uv(Vector2(float(j) / float(np), zb * 0.35)); st.add_vertex(d)
			st.set_uv(Vector2(float(j2) / float(np), zb * 0.35)); st.add_vertex(c)
	for end in [0, rings.size() - 1]:
		var ez := float(sections[end][0])
		var cen := Vector3.ZERO
		for j in np:
			var pp: Vector2 = rings[end][j]
			cen += Vector3(pp.x, pp.y, ez)
		cen /= float(np)
		for j in np:
			var j2 := (j + 1) % np
			var pj: Vector2 = rings[end][j]
			var pj2: Vector2 = rings[end][j2]
			st.set_uv(Vector2(0.5, 0.5)); st.add_vertex(cen)
			if end == 0:
				st.set_uv(Vector2(0.5, 0.5)); st.add_vertex(Vector3(pj.x, pj.y, ez))
				st.set_uv(Vector2(0.5, 0.5)); st.add_vertex(Vector3(pj2.x, pj2.y, ez))
			else:
				st.set_uv(Vector2(0.5, 0.5)); st.add_vertex(Vector3(pj2.x, pj2.y, ez))
				st.set_uv(Vector2(0.5, 0.5)); st.add_vertex(Vector3(pj.x, pj.y, ez))
	st.index()
	st.generate_normals()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mat
	parent.add_child(mi)
	return mi

func _detail_box(parent: Node, size: Vector3, pos: Vector3, mat: Material, rot := Vector3.ZERO) -> MeshInstance3D:
	var mi := Army.box(parent, size, pos, mat)
	mi.rotation = rot
	return mi

## One wheel: torus-profile tyre (rounded shoulders read as rubber, not a
## slab), rim barrel + face + five spokes + hub, optional whitewall ring.
## Returns the spin/steer pivot (same structure the old build used).
func _build_wheel(parent: Node, pos: Vector3, r: float, w: float, whitewall: bool,
		tyre_mat: Material, rim_mat: Material, dark_mat: Material) -> Node3D:
	var pivot := Node3D.new()
	pivot.position = pos
	pivot.rotation.z = PI * 0.5
	parent.add_child(pivot)
	var tyre := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = r - w
	tm.outer_radius = r
	tm.rings = 26
	tm.ring_segments = 24
	tyre.mesh = tm
	tyre.material_override = tyre_mat
	pivot.add_child(tyre)
	if whitewall:
		for s in [-1.0, 1.0]:
			var ring := MeshInstance3D.new()
			var wm := TorusMesh.new()
			wm.inner_radius = r * 0.52
			wm.outer_radius = r * 0.80
			wm.rings = 24
			wm.ring_segments = 6
			ring.mesh = wm
			ring.position.y = s * (w * 0.5 - 0.045)
			ring.material_override = Army.plain(Color(0.88, 0.87, 0.84), 0.6)
			pivot.add_child(ring)
	var barrel := MeshInstance3D.new()
	var bm := CylinderMesh.new()
	bm.top_radius = r * 0.58
	bm.bottom_radius = r * 0.58
	bm.height = w * 0.92
	bm.radial_segments = 20
	barrel.mesh = bm
	barrel.material_override = dark_mat
	pivot.add_child(barrel)
	for s in [-1.0, 1.0]:
		var face := MeshInstance3D.new()
		var fm := CylinderMesh.new()
		fm.top_radius = r * 0.57
		fm.bottom_radius = r * 0.57
		fm.height = 0.024
		fm.radial_segments = 20
		face.mesh = fm
		face.position.y = s * (w * 0.5 - 0.012)
		face.material_override = rim_mat
		pivot.add_child(face)
		for k in 5:
			var spoke := MeshInstance3D.new()
			var sm := BoxMesh.new()
			sm.size = Vector3(r * 0.15, 0.028, r * 0.95)
			spoke.mesh = sm
			spoke.position.y = s * (w * 0.5 - 0.006)
			spoke.rotation.y = float(k) * PI / 5.0
			spoke.material_override = rim_mat
			pivot.add_child(spoke)
		var hub := MeshInstance3D.new()
		var hm := CylinderMesh.new()
		hm.top_radius = r * 0.15
		hm.bottom_radius = r * 0.15
		hm.height = 0.036
		hm.radial_segments = 12
		hub.mesh = hm
		hub.position.y = s * (w * 0.5 - 0.002)
		hub.material_override = dark_mat
		pivot.add_child(hub)
	return pivot

## Wheels + arch discs for one car. The dark disc behind each wheel —
## its ring around the tyre reads as the wheel-arch opening on the
## lofted (arch-less) body side.
func _finish_car(root: Node, spec: Dictionary, dark: Material, well: Material) -> void:
	var wr := float(spec["wheel_r"])
	var ww := float(spec["wheel_w"])
	var wx := float(spec["wheel_x"])
	_wheel_r = wr
	var tyre := Army.plain(Color(0.03, 0.03, 0.035), 0.94)
	var rim := Army.plain(Color(0.62, 0.64, 0.68), 0.30, 0.9)
	var whitewall := bool(spec.get("whitewall", false))
	for sx in [-wx, wx]:
		for wz in [float(spec["wheel_zf"]), float(spec["wheel_zr"])]:
			var disc := MeshInstance3D.new()
			var cm := CylinderMesh.new()
			cm.top_radius = wr + 0.075
			cm.bottom_radius = wr + 0.075
			cm.height = 0.03
			cm.radial_segments = 24
			disc.mesh = cm
			disc.rotation.z = PI * 0.5
			disc.position = Vector3(sx + signf(sx) * (ww * 0.5 - 0.015), CONTACT_Y + wr, wz)
			disc.material_override = well
			root.add_child(disc)
			var pivot := _build_wheel(root, Vector3(sx, CONTACT_Y + wr, wz), wr, ww, whitewall, tyre, rim, dark)
			_wheels.append(pivot)
			if wz > 0.0:
				_front_wheels.append(pivot)

## Glasshouse pillars: A (raked), B (vertical), C (raked) over the glass.
## Each entry: [x, y, z, height, depth, rot_x] (mirrored for -x by caller).
## Pillars are BLACKED OUT, not body-coloured: on real cars they hide
## behind the glass edges, so the glasshouse reads as one dark band with
## a body-colour roof — red posts over the glass read as a roll cage.
func _pillars(root: Node, paint: Material, specs: Array) -> void:
	var pillar_mat := Army.plain(Color(0.02, 0.02, 0.025), 0.35, 0.7)
	for p in specs:
		_detail_box(root, Vector3(0.03, float(p[3]), float(p[4]) * 0.8),
			Vector3(float(p[0]), float(p[1]), float(p[2])), pillar_mat, Vector3(float(p[5]), 0, 0))

## Shared detail kit for the lofted cars: lights, grille, blank plates,
## mirrors, handles, rub strips, rocker line, exhaust. belt_y is the
## glasshouse base height; glass_front_z is the A-pillar base z.
func _car_details(root: Node, p_kind: String, hw: float, front_z: float, rear_z: float,
		belt_y: float, glass_front_z: float, paint: Material, chrome: Material, dark: Material) -> void:
	var lens_mat := Army.emissive(Color(0.92, 0.96, 1.0), 2.0)
	var tail_mat := Army.emissive(Color(1.0, 0.07, 0.10), 2.6)
	var plate_mat := Army.plain(Color(0.82, 0.84, 0.88), 0.5, 0.1)
	if p_kind == "classic":
		for sx in [-0.60, 0.60]:
			var bucket := MeshInstance3D.new()
			var bcm := CylinderMesh.new()
			bcm.top_radius = 0.105
			bcm.bottom_radius = 0.115
			bcm.height = 0.10
			bcm.radial_segments = 16
			bucket.mesh = bcm
			bucket.rotation.x = PI * 0.5
			bucket.position = Vector3(sx, 0.88, front_z + 0.02)
			bucket.material_override = chrome
			root.add_child(bucket)
			var lens := MeshInstance3D.new()
			var lm := SphereMesh.new()
			lm.radius = 0.095
			lm.height = 0.19
			lm.radial_segments = 16
			lm.rings = 8
			lens.mesh = lm
			lens.scale = Vector3(1, 1, 0.45)
			lens.position = Vector3(sx, 0.88, front_z + 0.07)
			lens.material_override = Army.emissive(Color(1.0, 0.95, 0.85), 3.0)
			root.add_child(lens)
			var tl := MeshInstance3D.new()
			var tlm := SphereMesh.new()
			tlm.radius = 0.055
			tlm.height = 0.11
			tl.mesh = tlm
			tl.scale = Vector3(1, 1, 0.5)
			tl.position = Vector3(sx, 0.82, rear_z - 0.03)
			tl.material_override = tail_mat
			root.add_child(tl)
	else:
		for sx in [-0.58, 0.58]:
			var bucket := MeshInstance3D.new()
			var sm := SphereMesh.new()
			sm.radius = 0.105
			sm.height = 0.21
			sm.radial_segments = 14
			sm.rings = 8
			bucket.mesh = sm
			bucket.scale = Vector3(1.45, 0.62, 0.5)
			bucket.position = Vector3(sx, belt_y - 0.24, front_z - 0.045)
			bucket.material_override = chrome
			root.add_child(bucket)
			var lens := MeshInstance3D.new()
			lens.mesh = sm
			lens.scale = Vector3(1.38, 0.56, 0.5)
			lens.position = Vector3(sx, belt_y - 0.24, front_z - 0.028)
			lens.material_override = lens_mat
			root.add_child(lens)
		_detail_box(root, Vector3(1.30, 0.035, 0.03), Vector3(0, belt_y - 0.13, front_z - 0.01), lens_mat)
		_detail_box(root, Vector3(1.34, 0.075, 0.035), Vector3(0, belt_y - 0.16, rear_z + 0.012), tail_mat)
		_detail_box(root, Vector3(1.14, 0.23, 0.03), Vector3(0, belt_y - 0.44, front_z - 0.002), chrome)
		_detail_box(root, Vector3(1.06, 0.17, 0.05), Vector3(0, belt_y - 0.44, front_z + 0.004), dark)
	_detail_box(root, Vector3(0.46, 0.115, 0.025), Vector3(0, belt_y - 0.52, front_z + 0.005), plate_mat)
	_detail_box(root, Vector3(0.46, 0.115, 0.025), Vector3(0, belt_y - 0.30, rear_z - 0.005), plate_mat)
	for s in [-1.0, 1.0]:
		_detail_box(root, Vector3(0.13, 0.02, 0.02), Vector3(s * (hw + 0.035), belt_y + 0.12, glass_front_z), dark)
		_detail_box(root, Vector3(0.045, 0.08, 0.12), Vector3(s * (hw + 0.095), belt_y + 0.14, glass_front_z), dark)
		for dz in [0.52, -0.58]:
			_detail_box(root, Vector3(0.018, 0.028, 0.17), Vector3(s * (hw + 0.004), belt_y - 0.10, dz), chrome)
		_detail_box(root, Vector3(0.02, 0.05, 2.55), Vector3(s * (hw - 0.005), belt_y - 0.44, -0.05), dark)
		_detail_box(root, Vector3(0.03, 0.09, 2.85), Vector3(s * (hw - 0.045), CONTACT_Y + 0.075, -0.05), dark)
	_detail_box(root, Vector3(0.09, 0.06, 0.14), Vector3(0.52, CONTACT_Y + 0.055, rear_z + 0.03), chrome)
	if p_kind == "sports":
		_detail_box(root, Vector3(0.09, 0.06, 0.14), Vector3(-0.52, CONTACT_Y + 0.055, rear_z + 0.03), chrome)

func _build_visuals() -> void:
	var paint := _paint_material()
	var glass := _car_glass()
	var chrome := Army.plain(Color(0.78, 0.80, 0.84), 0.16, 1.0)
	var dark := Army.plain(Color(0.05, 0.05, 0.06), 0.9)
	var well := Army.plain(Color(0.015, 0.015, 0.018), 0.98)
	var root := Node3D.new()
	root.name = "visuals"
	root.rotation.y = PI # visuals are modelled front-at-+Z; Godot forward is -Z
	if kind == "truck":
		root.position.y = -0.345 # truck collision bottom sits 0.345 lower
	add_child(root)
	match kind:
		"truck":
			_build_truck(root, paint, glass, chrome, dark, well)
		"pickup":
			_build_pickup(root, paint, glass, chrome, dark, well)
		"suv":
			_build_suv(root, paint, glass, chrome, dark, well)
		"sports":
			_build_sports(root, paint, glass, chrome, dark, well)
		"lowrider":
			_build_lowrider(root, paint, glass, chrome, dark, well)
		"classic":
			_build_classic(root, paint, glass, chrome, dark, well)
		_: # sedan + cab share the body
			_build_sedan(root, paint, glass, chrome, dark, well)
			if kind == "cab":
				_detail_box(root, Vector3(0.92, 0.17, 0.42), Vector3(0, 1.72, -0.10),
					Army.emissive(Color(1.0, 0.8, 0.2), 1.6))
				Army.label3d(root, "TAXI", Vector3(0, 2.02, -0.10), 72, Color(1, 0.85, 0.3), 0.006)
	_beam = OmniLight3D.new()
	_beam.position = Vector3(0, 1.05 if kind == "truck" else 0.7, 2.6)
	_beam.light_color = Color(1.0, 0.9, 0.75)
	_beam.light_energy = 0.0
	_beam.omni_range = 7.0
	root.add_child(_beam)

func _build_sedan(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[-2.28, 0.80, 0.40, 1.02], [-2.08, 0.88, 0.36, 1.08], [-1.20, 0.90, 0.35, 1.10],
		[0.30, 0.90, 0.35, 1.09], [1.30, 0.89, 0.36, 1.03], [1.95, 0.86, 0.38, 0.97],
		[2.28, 0.78, 0.44, 0.88]], paint, 0.15)
	var gh := _loft(root, [
		[-1.58, 0.58, 0.98, 1.16], [-1.08, 0.69, 0.98, 1.50], [-0.55, 0.72, 0.98, 1.58],
		[0.35, 0.72, 0.98, 1.58], [0.85, 0.69, 0.98, 1.44], [1.28, 0.62, 0.98, 1.10]], glass, 0.13)
	gh.name = "glasshouse"
	_loft(root, [
		[-1.00, 0.70, 1.52, 1.60], [-0.55, 0.735, 1.57, 1.615], [0.35, 0.735, 1.57, 1.615],
		[0.78, 0.70, 1.49, 1.53]], paint, 0.05)
	_pillars(root, paint, [
		[0.67, 1.27, 1.05, 0.55, 0.11, -0.85], [-0.67, 1.27, 1.05, 0.55, 0.11, -0.85],
		[0.725, 1.28, 0.10, 0.56, 0.13, 0.0], [-0.725, 1.28, 0.10, 0.56, 0.13, 0.0],
		[0.64, 1.33, -1.33, 0.60, 0.12, 0.97], [-0.64, 1.33, -1.33, 0.60, 0.12, 0.97]])
	_finish_car(root, {"wheel_r": 0.335, "wheel_w": 0.23, "wheel_x": 0.80,
		"wheel_zf": 1.42, "wheel_zr": -1.42}, dark, well)
	_car_details(root, kind, 0.90, 2.28, -2.28, 0.98, 1.02, paint, chrome, dark)
	_detail_box(root, Vector3(0.025, 0.07, 0.15), Vector3(0, 1.63, -0.72), dark)

func _build_sports(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[-2.20, 0.82, 0.38, 0.86], [-1.95, 0.93, 0.34, 0.92], [-0.80, 0.96, 0.33, 0.94],
		[0.60, 0.95, 0.33, 0.90], [1.55, 0.92, 0.35, 0.86], [2.20, 0.84, 0.42, 0.78]], paint, 0.13)
	var gh := _loft(root, [
		[-1.45, 0.55, 0.86, 1.02], [-0.95, 0.66, 0.86, 1.22], [-0.45, 0.69, 0.86, 1.27],
		[0.25, 0.68, 0.86, 1.24], [0.75, 0.62, 0.86, 1.02]], glass, 0.11)
	gh.name = "glasshouse"
	_loft(root, [
		[-0.90, 0.675, 1.25, 1.285], [-0.45, 0.70, 1.29, 1.295], [0.25, 0.69, 1.27, 1.27],
		[0.55, 0.65, 1.18, 1.19]], paint, 0.045)
	_finish_car(root, {"wheel_r": 0.35, "wheel_w": 0.27, "wheel_x": 0.82,
		"wheel_zf": 1.40, "wheel_zr": -1.40}, dark, well)
	_car_details(root, kind, 0.95, 2.20, -2.20, 0.86, 0.62, paint, chrome, dark)
	for sx in [-0.55, 0.55]:
		_detail_box(root, Vector3(0.05, 0.17, 0.05), Vector3(sx, 0.99, -2.02), dark)
	_detail_box(root, Vector3(1.55, 0.045, 0.34), Vector3(0, 1.09, -2.06), paint, Vector3(0.10, 0, 0))

func _build_suv(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[-2.32, 0.84, 0.46, 1.16], [-2.10, 0.91, 0.42, 1.22], [-1.00, 0.93, 0.41, 1.24],
		[0.60, 0.93, 0.41, 1.22], [1.60, 0.91, 0.43, 1.16], [2.32, 0.82, 0.50, 1.06]], paint, 0.16)
	var gh := _loft(root, [
		[-2.05, 0.74, 1.10, 1.30], [-1.85, 0.76, 1.10, 1.72], [-1.20, 0.78, 1.10, 1.80],
		[0.55, 0.78, 1.10, 1.80], [1.05, 0.75, 1.10, 1.62], [1.45, 0.70, 1.10, 1.24]], glass, 0.10)
	gh.name = "glasshouse"
	_loft(root, [
		[-1.80, 0.775, 1.75, 1.815], [-1.20, 0.79, 1.81, 1.83], [0.55, 0.79, 1.81, 1.83],
		[0.95, 0.765, 1.71, 1.75]], paint, 0.045)
	_pillars(root, paint, [
		[0.755, 1.45, 1.22, 0.62, 0.11, -0.62], [-0.755, 1.45, 1.22, 0.62, 0.11, -0.62],
		[0.785, 1.45, 0.0, 0.68, 0.12, 0.0], [-0.785, 1.45, 0.0, 0.68, 0.12, 0.0],
		[0.775, 1.45, -1.55, 0.66, 0.12, 0.0], [-0.775, 1.45, -1.55, 0.66, 0.12, 0.0]])
	_finish_car(root, {"wheel_r": 0.385, "wheel_w": 0.26, "wheel_x": 0.83,
		"wheel_zf": 1.50, "wheel_zr": -1.50}, dark, well)
	_car_details(root, kind, 0.93, 2.32, -2.32, 1.10, 1.28, paint, chrome, dark)
	for s in [-1.0, 1.0]:
		_detail_box(root, Vector3(0.05, 0.05, 2.30), Vector3(s * 0.52, 1.865, -0.60), dark)

func _build_pickup(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[-2.48, 0.84, 0.44, 1.06], [-2.30, 0.90, 0.40, 1.10], [-0.60, 0.92, 0.39, 1.12],
		[0.80, 0.92, 0.39, 1.10], [1.80, 0.90, 0.41, 1.04], [2.48, 0.80, 0.48, 0.96]], paint, 0.15)
	var gh := _loft(root, [
		[-0.05, 0.62, 1.00, 1.18], [0.35, 0.70, 1.00, 1.58], [0.75, 0.72, 1.00, 1.64],
		[1.35, 0.70, 1.00, 1.55], [1.70, 0.64, 1.00, 1.16]], glass, 0.12)
	gh.name = "glasshouse"
	_loft(root, [
		[0.40, 0.715, 1.60, 1.655], [0.75, 0.73, 1.65, 1.665], [1.30, 0.715, 1.58, 1.62]], paint, 0.045)
	_detail_box(root, Vector3(1.72, 0.07, 2.24), Vector3(0, 0.80, -1.32), dark)
	for s in [-1.0, 1.0]:
		_detail_box(root, Vector3(0.07, 0.36, 2.30), Vector3(s * 0.885, 0.99, -1.32), paint)
	_detail_box(root, Vector3(1.80, 0.36, 0.07), Vector3(0, 0.99, -2.44), paint)
	_detail_box(root, Vector3(1.80, 0.36, 0.07), Vector3(0, 0.99, -0.20), paint)
	_finish_car(root, {"wheel_r": 0.375, "wheel_w": 0.26, "wheel_x": 0.83,
		"wheel_zf": 1.58, "wheel_zr": -1.62}, dark, well)
	_car_details(root, kind, 0.92, 2.48, -2.48, 1.00, 1.55, paint, chrome, dark)

func _build_lowrider(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[-2.52, 0.82, 0.32, 0.98], [-2.30, 0.90, 0.28, 1.04], [-1.00, 0.92, 0.27, 1.06],
		[0.80, 0.92, 0.27, 1.04], [1.90, 0.90, 0.29, 0.99], [2.52, 0.82, 0.36, 0.90]], paint, 0.17)
	var gh := _loft(root, [
		[-1.50, 0.60, 0.92, 1.12], [-1.00, 0.70, 0.92, 1.46], [-0.45, 0.73, 0.92, 1.52],
		[0.45, 0.73, 0.92, 1.52], [0.95, 0.69, 0.92, 1.38], [1.35, 0.62, 0.92, 1.08]], glass, 0.13)
	gh.name = "glasshouse"
	_loft(root, [
		[-0.95, 0.715, 1.44, 1.535], [-0.45, 0.74, 1.49, 1.545], [0.45, 0.74, 1.49, 1.545],
		[0.88, 0.705, 1.40, 1.475]], paint, 0.05)
	_finish_car(root, {"wheel_r": 0.335, "wheel_w": 0.22, "wheel_x": 0.81,
		"wheel_zf": 1.55, "wheel_zr": -1.55, "whitewall": true}, dark, well)
	_car_details(root, kind, 0.92, 2.52, -2.52, 0.92, 1.22, paint, chrome, dark)
	for s in [-1.0, 1.0]:
		_detail_box(root, Vector3(0.02, 0.045, 3.60), Vector3(s * 0.925, 0.72, 0.0), chrome)
	_detail_box(root, Vector3(1.94, 0.15, 0.14), Vector3(0, 0.42, 2.56), chrome)
	_detail_box(root, Vector3(1.94, 0.15, 0.14), Vector3(0, 0.42, -2.56), chrome)

func _build_classic(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[-2.42, 0.80, 0.40, 1.02], [-2.15, 0.90, 0.36, 1.08], [-1.00, 0.93, 0.35, 1.10],
		[0.80, 0.93, 0.35, 1.08], [1.90, 0.90, 0.37, 1.00], [2.42, 0.80, 0.44, 0.92]], paint, 0.20)
	var gh := _loft(root, [
		[-1.35, 0.62, 1.00, 1.18], [-1.05, 0.68, 1.00, 1.52], [-0.60, 0.70, 1.00, 1.58],
		[0.40, 0.70, 1.00, 1.58], [0.80, 0.67, 1.00, 1.46], [1.15, 0.62, 1.00, 1.14]], glass, 0.10)
	gh.name = "glasshouse"
	var cream := Army.plain(Color(0.92, 0.90, 0.86), 0.4, 0.2)
	_loft(root, [
		[-1.00, 0.69, 1.50, 1.595], [-0.60, 0.71, 1.55, 1.605], [0.40, 0.71, 1.55, 1.605],
		[0.74, 0.685, 1.47, 1.55]], cream, 0.045)
	_finish_car(root, {"wheel_r": 0.35, "wheel_w": 0.21, "wheel_x": 0.82,
		"wheel_zf": 1.50, "wheel_zr": -1.50, "whitewall": true}, dark, well)
	_car_details(root, kind, 0.93, 2.42, -2.42, 1.00, 1.05, paint, chrome, dark)
	_detail_box(root, Vector3(1.98, 0.14, 0.16), Vector3(0, 0.48, 2.50), chrome)
	_detail_box(root, Vector3(1.98, 0.14, 0.16), Vector3(0, 0.48, -2.50), chrome)

func _build_truck(root: Node, paint: Material, glass: Material, chrome: Material, dark: Material, well: Material) -> void:
	_loft(root, [
		[0.55, 0.88, 0.40, 1.30], [0.90, 0.95, 0.38, 1.55], [1.60, 0.97, 0.38, 1.92],
		[2.10, 0.96, 0.38, 1.98], [2.52, 0.88, 0.46, 1.86]], paint, 0.12)
	var shield := _detail_box(root, Vector3(1.62, 0.56, 0.05), Vector3(0, 1.62, 2.47), glass)
	shield.name = "glasshouse"
	for s in [-1.0, 1.0]:
		_detail_box(root, Vector3(0.04, 0.46, 0.95), Vector3(s * 0.965, 1.64, 1.72), glass)
	_detail_box(root, Vector3(1.80, 0.30, 3.60), Vector3(0, 0.42, -0.85), dark)
	var cargo_mat := Army.plain(Color(0.82, 0.82, 0.85), 0.5, 0.3)
	_detail_box(root, Vector3(2.06, 1.98, 3.30), Vector3(0, 1.37, -0.90), cargo_mat)
	for sx in [-1.0, 1.0]:
		for zz in [-2.52, 0.72]:
			_detail_box(root, Vector3(0.10, 2.00, 0.10), Vector3(sx * 1.0, 1.37, zz), chrome)
		for yy in [0.72, 1.98]:
			_detail_box(root, Vector3(0.04, 0.08, 3.28), Vector3(sx * 1.045, yy, -0.90), chrome)
	_detail_box(root, Vector3(0.035, 1.80, 0.03), Vector3(0, 1.37, -2.565), dark)
	_detail_box(root, Vector3(1.90, 0.035, 0.03), Vector3(0, 1.37, -2.565), dark)
	for sx in [-0.85, 0.85]:
		_detail_box(root, Vector3(0.30, 0.12, 0.04), Vector3(sx, 0.55, -2.56), Army.emissive(Color(1.0, 0.08, 0.12), 2.6))
	_detail_box(root, Vector3(1.50, 0.52, 0.06), Vector3(0, 0.82, 2.52), dark)
	_detail_box(root, Vector3(2.10, 0.18, 0.14), Vector3(0, 0.44, 2.55), chrome)
	for sx in [-0.72, 0.72]:
		_detail_box(root, Vector3(0.36, 0.15, 0.05), Vector3(sx, 1.06, 2.52), Army.emissive(Color(0.92, 0.96, 1.0), 2.0))
	for s in [-1.0, 1.0]:
		_detail_box(root, Vector3(0.14, 0.025, 0.025), Vector3(s * 1.02, 1.86, 2.28), dark)
		_detail_box(root, Vector3(0.05, 0.20, 0.13), Vector3(s * 1.10, 1.82, 2.28), paint)
		_detail_box(root, Vector3(0.46, 0.43, 0.04), Vector3(s * 0.83, 0.53, -2.35), dark)
	var tank := MeshInstance3D.new()
	var tcm := CylinderMesh.new()
	tcm.top_radius = 0.19
	tcm.bottom_radius = 0.19
	tcm.height = 0.95
	tcm.radial_segments = 14
	tank.mesh = tcm
	tank.rotation.x = PI * 0.5
	tank.position = Vector3(0.99, 0.55, 0.95)
	tank.material_override = chrome
	root.add_child(tank)
	_finish_car(root, {"wheel_r": 0.42, "wheel_w": 0.30, "wheel_x": 0.88,
		"wheel_zf": 1.75, "wheel_zr": -1.90}, dark, well)


func set_beam(on: bool) -> void:
	if _beam:
		_beam.light_energy = 1.3 if on else 0.0

func start_traffic(p_route: Array, p_speed: float) -> void:
	mode = "traffic"
	route = p_route
	cruise_speed = p_speed
	route_i = 0
	# start by aiming at the nearest waypoint
	var best := 1e18
	for i in route.size():
		var d := global_position.distance_squared_to(route[i])
		if d < best:
			best = d
			route_i = i

func start_player_drive() -> void:
	mode = "player"
	speed = 0.0
	set_beam(true)

func stop_player_drive() -> void:
	mode = "parked"
	speed = 0.0
	set_beam(false)

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= 22.0 * delta
	else:
		velocity.y = -1.0
	match mode:
		"traffic":
			# traffic will not drive into a flooded street (event water only)
			if GameState.flood_height_at(global_position) > 0.55:
				speed = move_toward(speed, 0.0, 20.0 * delta)
				velocity.x = 0.0
				velocity.z = 0.0
				move_and_slide()
			else:
				_drive_traffic(delta)
		"player":
			_drive_player(delta)
		_:
			speed = move_toward(speed, 0.0, 20.0 * delta)
			velocity.x = 0.0
			velocity.z = 0.0
			move_and_slide()

func _apply_drive(delta: float, steer: float) -> void:
	_steer_vis = lerpf(_steer_vis, steer, 8.0 * delta)
	rotation.y -= _steer_vis * delta * (1.6 if speed >= 0.0 else -1.6) * clampf(absf(speed) / 6.0, 0.0, 1.0)
	var fwd := -global_transform.basis.z
	velocity.x = fwd.x * speed
	velocity.z = fwd.z * speed
	move_and_slide()
	if get_slide_collision_count() > 0 and absf(speed) > 6.0:
		speed *= 0.55 # crash thud: shed speed
	for w in _wheels:
		w.rotation.x += speed * delta / _wheel_r
	for w in _front_wheels:
		w.rotation.y = -_steer_vis * 0.42

func _drive_traffic(delta: float) -> void:
	if route.is_empty():
		return
	var target: Vector3 = route[route_i]
	var to := target - global_position
	to.y = 0.0
	if to.length() < 4.0:
		route_i = (route_i + 1) % route.size()
		return
	var want_yaw := atan2(-to.x, -to.z) # forward is -Z
	var dyaw := wrapf(want_yaw - rotation.y, -PI, PI)
	var steer := clampf(dyaw * 1.4, -0.85, 0.85)
	var target_speed := cruise_speed * (1.0 - clampf(absf(dyaw), 0.0, 1.2) * 0.45)
	speed = move_toward(speed, target_speed, accel * 0.6 * delta)
	_apply_drive(delta, steer)

func _drive_player(delta: float) -> void:
	# flood water: a driven car bogs down in deep event water and stalls
	# past wading depth (hurricane events only — roads are dry otherwise)
	var flood := GameState.flood_height_at(global_position)
	var cap := max_speed
	if flood > 0.05:
		cap = max_speed * clampf(1.0 - flood * 0.55, 0.0, 1.0)
		if flood > 1.15:
			cap = 0.0
			if absf(speed) > 0.5 and Engine.get_physics_frames() % 240 == 0:
				GameState.emit_toast("🚗 The engine flooded out! Wait for the water to drop.", "bad")
	var throttle := 0.0
	var steer := 0.0
	if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP):
		throttle += 1.0
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN):
		throttle -= 1.0
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT):
		steer -= 1.0
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT):
		steer += 1.0
	throttle += -GameState.touch_move.y
	steer += GameState.touch_move.x
	var braking := Input.is_action_pressed("jump")
	if braking:
		speed = move_toward(speed, 0.0, 34.0 * delta)
	elif throttle > 0.05:
		speed = move_toward(speed, cap * throttle, accel * delta)
	elif throttle < -0.05:
		speed = move_toward(speed, -8.0, accel * 0.7 * delta)
	else:
		speed = move_toward(speed, 0.0, 4.5 * delta) # engine drag
	_apply_drive(delta, clampf(steer, -1.0, 1.0))

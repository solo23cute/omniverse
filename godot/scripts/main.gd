extends Node3D
## Armyverse: No Limits — Godot proof of look.
## Builds ONE district, Neon Reach, at golden hour turning to night, with:
##  - the repo's real ambientCG photo/PBR textures (CC0) on roads, sidewalks, facades
##  - detailed Deco geometry: stepped towers, inset window grids, emissive cornices,
##    neon blade signs with real light pools
##  - detailed primitive-built cars (bevelled forms, PBR paint, glass, emissive lights)
##  - the repo's real MakeHuman human model (CC0) as the third-person character
##  - engine realism: real-time shadows, ACES tonemapping, glow/bloom, fog,
##    reflection probe for PBR ambience
## Single-player only. Original implementation; no GTA assets or names.
##
## Capture mode (for screenshots):
##   godot --path . -- --capture --prefix=phone --out=/abs/dir
## saves <prefix>-street-closeup.png and <prefix>-district-wide.png, then quits.

const Player := preload("res://scripts/player.gd")

var rng := RandomNumberGenerator.new()
var window_xforms_dark: Array[Transform3D] = []
var window_xforms_lit: Array[Transform3D] = []
var player: CharacterBody3D
var capture_cam: Camera3D

const NEON_PINK := Color(1.0, 0.18, 0.55)
const NEON_CYAN := Color(0.15, 0.85, 1.0)
const NEON_GOLD := Color(1.0, 0.62, 0.25)

func _ready() -> void:
	rng.seed = 20261225
	_build_environment()
	_build_ground_and_street()
	_build_buildings()
	_build_windows()
	_build_lamps()
	_build_car(Vector3(3.1, 0, 13.5), 0.06, Color(0.45, 0.02, 0.08)) # hero car, cherry-black
	_build_car(Vector3(-2.9, 0, -11.0), PI - 0.04, Color(0.02, 0.25, 0.35)) # teal sedan
	_build_car(Vector3(3.2, 0, -30.0), 0.0, Color(0.75, 0.55, 0.1)) # parked cab-yellow
	_spawn_player()
	var args := OS.get_cmdline_user_args()
	if "--capture" in args:
		_run_capture(args)

# ---------------------------------------------------------------- environment
func _build_environment() -> void:
	var we := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.05, 0.05, 0.20)
	sky_mat.sky_horizon_color = Color(1.0, 0.42, 0.18)
	sky_mat.sky_curve = 0.12
	sky_mat.ground_bottom_color = Color(0.05, 0.03, 0.08)
	sky_mat.ground_horizon_color = Color(0.30, 0.16, 0.16)
	sky_mat.sun_angle_max = 18.0
	sky_mat.sun_curve = 0.06
	sky.sky_material = sky_mat
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.7
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.25
	env.tonemap_white = 6.0
	env.glow_enabled = true
	env.glow_intensity = 0.65
	env.glow_strength = 1.15
	env.glow_bloom = 0.12
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN
	env.set("glow_levels/1", 0.6)
	env.set("glow_levels/3", 0.9)
	env.set("glow_levels/5", 0.6)
	env.fog_enabled = true
	env.fog_light_color = Color(0.34, 0.20, 0.28)
	env.fog_light_energy = 0.7
	env.fog_sun_scatter = 0.25
	env.fog_density = 0.008
	env.fog_height = 26.0
	env.fog_height_density = 0.012
	we.environment = env
	add_child(we)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-24.0, -52.0, 0.0)
	sun.light_color = Color(1.0, 0.58, 0.34)
	sun.light_energy = 1.9
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 160.0
	sun.shadow_opacity = 0.75
	add_child(sun)

	# Cool blue "sky bounce" fill from the opposite side so shadow sides
	# read as night, not as flat black.
	var fill := DirectionalLight3D.new()
	fill.rotation_degrees = Vector3(-40.0, 140.0, 0.0)
	fill.light_color = Color(0.30, 0.42, 0.75)
	fill.light_energy = 0.35
	fill.shadow_enabled = false
	add_child(fill)

	var probe := ReflectionProbe.new()
	probe.position = Vector3(0, 4, 0)
	probe.size = Vector3(46, 16, 130)
	probe.box_projection = true
	probe.interior = false
	probe.update_mode = ReflectionProbe.UPDATE_ONCE
	add_child(probe)

# ------------------------------------------------------------------- helpers
func _pbr(base: String, tint: Color, uv_scale: Vector3, rough: float = 1.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.albedo_texture = load("res://assets/textures/%s_color.jpg" % base)
	m.normal_enabled = true
	m.normal_texture = load("res://assets/textures/%s_normal.jpg" % base)
	m.normal_scale = 0.9
	m.roughness = rough
	m.roughness_texture = load("res://assets/textures/%s_rough.jpg" % base)
	m.uv1_scale = uv_scale
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

func _plain(color: Color, rough: float = 0.85, metallic: float = 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rough
	m.metallic = metallic
	return m

func _emissive(color: Color, energy: float = 2.5) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.emission_enabled = true
	m.emission = color
	m.emission_energy_multiplier = energy
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = color * energy
	return m

func _box(parent: Node, size: Vector3, pos: Vector3, mat: Material, rot_y: float = 0.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.position = pos
	mi.rotation.y = rot_y
	if mat:
		mi.material_override = mat
	parent.add_child(mi)
	return mi

# ------------------------------------------------------------ ground & street
func _build_ground_and_street() -> void:
	var world := Node3D.new()
	world.name = "Street"
	add_child(world)

	var body := StaticBody3D.new()
	var cs := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(120, 1, 160)
	cs.shape = shape
	cs.position.y = -0.5
	body.add_child(cs)
	world.add_child(body)

	var ground_mat := _pbr("grass", Color(0.16, 0.20, 0.13), Vector3(30, 30, 30))
	_box(world, Vector3(120, 0.1, 160), Vector3(0, -0.06, 0), ground_mat)

	var road_mat := _pbr("asphalt", Color(0.55, 0.55, 0.60), Vector3(2.2, 24, 2.2))
	_box(world, Vector3(11, 0.08, 130), Vector3(0, 0.0, 0), road_mat)

	var walk_mat := _pbr("concrete", Color(0.75, 0.72, 0.70), Vector3(1.4, 36, 1.4))
	for side in [-1.0, 1.0]:
		_box(world, Vector3(5, 0.22, 130), Vector3(side * 8.0, 0.05, 0), walk_mat)
		# curb glow strip where sidewalk meets the road (Neon Reach signature)
		_box(world, Vector3(0.14, 0.05, 130), Vector3(side * 5.6, 0.10, 0),
			_emissive(NEON_CYAN if side > 0.0 else NEON_PINK, 1.4))

	# dashed centre line
	var dash_mat := _plain(Color(0.85, 0.82, 0.70), 0.6)
	for i in range(-15, 16):
		_box(world, Vector3(0.22, 0.02, 2.4), Vector3(0, 0.05, i * 4.2), dash_mat)
	# crosswalk near the player spawn
	var cw_mat := _plain(Color(0.80, 0.80, 0.80), 0.6)
	for i in range(-2, 3):
		_box(world, Vector3(0.9, 0.02, 3.4), Vector3(i * 2.1, 0.05, 7.6), cw_mat)

# ----------------------------------------------------------------- buildings
func _build_buildings() -> void:
	var facades: Array[Color] = [
		Color(0.92, 0.80, 0.72), Color(0.72, 0.88, 0.82), Color(0.95, 0.72, 0.78),
		Color(0.80, 0.82, 0.95), Color(0.96, 0.88, 0.70), Color(0.85, 0.75, 0.88),
	]
	var district := Node3D.new()
	district.name = "NeonReach"
	add_child(district)
	var sign_words := ["HOTEL", "NEON", "CLUB", "BEAR DEN", "PALMS", "BAR", "DINER", "LOUNGE"]
	var sign_i := 0
	for side in [-1.0, 1.0]:
		var z := -56.0
		while z < 54.0:
			var w := rng.randf_range(9.0, 12.5)
			var h := rng.randf_range(13.0, 27.0)
			var tint: Color = facades[rng.randi() % facades.size()]
			var mat := _pbr("concrete", tint, Vector3(3.0, 3.0, 3.0))
			var cx: float = side * 13.6
			var cz := z + w * 0.5
			var b := Node3D.new()
			b.position = Vector3(cx, 0, cz)
			district.add_child(b)
			# stepped Deco massing: three tiers + fin
			_box(b, Vector3(6.4, h * 0.52, w), Vector3(0, h * 0.26, 0), mat)
			_box(b, Vector3(5.2, h * 0.30, w * 0.82), Vector3(0, h * 0.67, 0), mat)
			_box(b, Vector3(3.8, h * 0.18, w * 0.58), Vector3(0, h * 0.91, 0), mat)
			var accent: Color = NEON_PINK if sign_i % 2 == 0 else NEON_CYAN
			_box(b, Vector3(0.5, 1.6, 0.5), Vector3(0, h + 0.8, 0), _emissive(accent, 3.0))
			# glowing cornice strips at each setback
			_box(b, Vector3(6.7, 0.16, w + 0.3), Vector3(0, h * 0.52, 0), _emissive(accent, 2.2))
			_box(b, Vector3(5.5, 0.14, w * 0.82 + 0.3), Vector3(0, h * 0.82, 0), _emissive(accent, 1.8))
			# storefront band + blade sign
			_box(b, Vector3(6.5, 3.1, w * 0.92), Vector3(0, 1.55, 0), _plain(Color(0.05, 0.05, 0.09), 0.25, 0.4))
			var sign_x: float = -side * 4.3
			_box(b, Vector3(0.18, 2.4, 0.9), Vector3(sign_x, 4.6, w * 0.22), _emissive(accent, 3.2))
			var label := Label3D.new()
			label.text = sign_words[sign_i % sign_words.size()]
			label.font_size = 96
			label.pixel_size = 0.0062
			label.modulate = Color(1, 1, 1)
			label.outline_size = 12
			label.outline_modulate = accent.darkened(0.35)
			label.position = Vector3(-side * 3.35, 3.75, w * 0.22)
			label.rotation.y = -side * PI * 0.5
			b.add_child(label)
			# a real light pool under every third sign
			if sign_i % 3 == 0:
				var omni := OmniLight3D.new()
				omni.position = Vector3(-side * 5.4, 4.2, w * 0.22)
				omni.light_color = accent
				omni.light_energy = 2.6
				omni.omni_range = 11.0
				omni.omni_attenuation = 1.4
				b.add_child(omni)
			# register window transforms on the street-facing facade
			var face_x: float = cx - side * 3.21
			var cols := int(w / 1.55)
			var rows := int(h / 2.1)
			for c in range(cols):
				for r in range(rows):
					var wy := 2.6 + r * 1.95
					if wy > h - 1.2:
						continue
					var wz := cz - w * 0.5 + 1.1 + c * 1.55
					var t := Transform3D(Basis(Vector3.UP, PI * 0.5), Vector3(face_x, wy, wz))
					if rng.randf() < 0.34:
						window_xforms_lit.append(t)
					else:
						window_xforms_dark.append(t)
			sign_i += 1
			z += w + rng.randf_range(0.6, 1.6)

func _build_windows() -> void:
	var mesh := BoxMesh.new()
	mesh.size = Vector3(0.95, 1.25, 0.07)
	var glass := StandardMaterial3D.new()
	glass.albedo_color = Color(0.04, 0.07, 0.11)
	glass.metallic = 0.85
	glass.roughness = 0.12
	var lit := StandardMaterial3D.new()
	lit.albedo_color = Color(1.0, 0.72, 0.38) * 1.6
	lit.emission_enabled = true
	lit.emission = Color(1.0, 0.66, 0.30)
	lit.emission_energy_multiplier = 1.7
	lit.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	lit.albedo_color = Color(1.0, 0.72, 0.38) * 1.6
	_make_multimesh(mesh, glass, window_xforms_dark)
	_make_multimesh(mesh, lit, window_xforms_lit)

func _make_multimesh(mesh: Mesh, mat: Material, xforms: Array[Transform3D]) -> void:
	if xforms.is_empty():
		return
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = xforms.size()
	for i in xforms.size():
		mm.set_instance_transform(i, xforms[i])
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = mat
	add_child(mmi)

# --------------------------------------------------------------------- lamps
func _build_lamps() -> void:
	var pole_mat := _plain(Color(0.08, 0.08, 0.10), 0.5, 0.6)
	var lamp_mat := _emissive(Color(1.0, 0.75, 0.45), 3.0)
	var lamp_i := 0
	for side in [-1.0, 1.0]:
		var z := -52.0
		while z < 56.0:
			var p := Node3D.new()
			p.position = Vector3(side * 6.1, 0, z)
			add_child(p)
			var pole := CylinderMesh.new()
			pole.top_radius = 0.05
			pole.bottom_radius = 0.07
			pole.height = 4.8
			var pole_mi := MeshInstance3D.new()
			pole_mi.mesh = pole
			pole_mi.position.y = 2.4
			pole_mi.material_override = pole_mat
			p.add_child(pole_mi)
			_box(p, Vector3(1.4, 0.09, 0.09), Vector3(-side * 0.65, 4.75, 0), pole_mat)
			var bulb := SphereMesh.new()
			bulb.radius = 0.14
			bulb.height = 0.28
			var bulb_mi := MeshInstance3D.new()
			bulb_mi.mesh = bulb
			bulb_mi.position = Vector3(-side * 1.3, 4.62, 0)
			bulb_mi.material_override = lamp_mat
			p.add_child(bulb_mi)
			if lamp_i % 2 == 0:
				var omni := OmniLight3D.new()
				omni.position = bulb_mi.position
				omni.light_color = Color(1.0, 0.72, 0.42)
				omni.light_energy = 1.8
				omni.omni_range = 10.0
				p.add_child(omni)
			lamp_i += 1
			z += 17.0

# ----------------------------------------------------------------------- car
## The most detailed car we can build from primitives: bevelled stacked forms,
## PBR clearcoat-look paint, glossy glass, chrome, emissive lights, real wheels.
## (No license-safe detailed car model exists in the repo yet — see migration doc.)
func _build_car(pos: Vector3, rot_y: float, paint_color: Color) -> Node3D:
	var car := Node3D.new()
	car.position = pos
	car.rotation.y = rot_y
	add_child(car)
	var paint := StandardMaterial3D.new()
	paint.albedo_color = paint_color
	paint.metallic = 0.75
	paint.roughness = 0.28
	paint.clearcoat_enabled = true
	paint.clearcoat = 0.8
	paint.clearcoat_roughness = 0.22
	var glass := StandardMaterial3D.new()
	glass.albedo_color = Color(0.03, 0.05, 0.08)
	glass.metallic = 0.9
	glass.roughness = 0.06
	var chrome := _plain(Color(0.75, 0.78, 0.82), 0.18, 1.0)
	var rubber := _plain(Color(0.02, 0.02, 0.02), 0.92)
	# lower body, shoulder, hood taper — stacked boxes with shrinking sizes
	# fake the bevelled, rounded read of a real car body.
	_box(car, Vector3(1.82, 0.52, 4.3), Vector3(0, 0.52, 0), paint)
	_box(car, Vector3(1.70, 0.30, 4.05), Vector3(0, 0.86, 0), paint)
	_box(car, Vector3(1.62, 0.16, 2.2), Vector3(0, 1.02, 0.55), paint) # hood slope mass
	var cabin := _box(car, Vector3(1.56, 0.52, 2.05), Vector3(0, 1.22, -0.28), glass)
	cabin.scale = Vector3(1.0, 1.0, 1.0)
	_box(car, Vector3(1.60, 0.10, 1.7), Vector3(0, 1.50, -0.30), paint) # roof panel
	_box(car, Vector3(1.86, 0.16, 0.5), Vector3(0, 0.30, 2.12), chrome) # front bumper
	_box(car, Vector3(1.86, 0.16, 0.5), Vector3(0, 0.30, -2.12), chrome) # rear bumper
	_box(car, Vector3(1.5, 0.10, 0.12), Vector3(0, 0.62, 2.16), _emissive(Color(0.9, 0.95, 1.0), 2.0)) # grille light bar
	# headlights / taillights
	for sx in [-0.62, 0.62]:
		var hl := SphereMesh.new()
		hl.radius = 0.09
		hl.height = 0.18
		var hl_mi := MeshInstance3D.new()
		hl_mi.mesh = hl
		hl_mi.position = Vector3(sx, 0.68, 2.14)
		hl_mi.material_override = _emissive(Color(1.0, 0.95, 0.85), 3.5)
		car.add_child(hl_mi)
	_box(car, Vector3(1.45, 0.09, 0.08), Vector3(0, 0.72, -2.16), _emissive(Color(1.0, 0.08, 0.12), 3.0))
	# wheels: tyre + rim + hub
	for wx in [-0.86, 0.86]:
		for wz in [-1.42, 1.42]:
			var wheel := Node3D.new()
			wheel.position = Vector3(wx, 0.36, wz)
			wheel.rotation.z = PI * 0.5
			car.add_child(wheel)
			var tyre := CylinderMesh.new()
			tyre.top_radius = 0.36
			tyre.bottom_radius = 0.36
			tyre.height = 0.24
			var tyre_mi := MeshInstance3D.new()
			tyre_mi.mesh = tyre
			tyre_mi.material_override = rubber
			wheel.add_child(tyre_mi)
			var rim := CylinderMesh.new()
			rim.top_radius = 0.20
			rim.bottom_radius = 0.20
			rim.height = 0.26
			var rim_mi := MeshInstance3D.new()
			rim_mi.mesh = rim
			rim_mi.material_override = chrome
			wheel.add_child(rim_mi)
	# headlight glow on the street
	var beam := OmniLight3D.new()
	beam.position = Vector3(0, 0.7, 2.4)
	beam.light_color = Color(1.0, 0.9, 0.75)
	beam.light_energy = 1.2
	beam.omni_range = 6.0
	car.add_child(beam)
	return car

# -------------------------------------------------------------------- player
func _spawn_player() -> void:
	player = Player.new()
	player.position = Vector3(2.3, 0.1, 4.2)
	add_child(player)
	var args := OS.get_cmdline_user_args()
	if "--capture" in args:
		player.set_capture_mode(true)

# ------------------------------------------------------------------- capture
func _run_capture(args: PackedStringArray) -> void:
	var prefix := "shot"
	var out_dir := "/tmp"
	for a in args:
		if a.begins_with("--prefix="):
			prefix = a.trim_prefix("--prefix=")
		if a.begins_with("--out="):
			out_dir = a.trim_prefix("--out=")
	if prefix == "phone":
		get_window().size = Vector2i(844, 390)
	elif prefix == "desktop":
		get_window().size = Vector2i(1280, 720)
	capture_cam = Camera3D.new()
	capture_cam.fov = 58.0
	add_child(capture_cam)
	capture_cam.current = true
	await get_tree().create_timer(2.0).timeout
	# Shot 1: street close-up — character in the street, hero car + neon behind.
	await _take_shot(Vector3(5.6, 1.75, 9.8), Vector3(2.3, 1.15, 4.2),
		"%s/%s-street-closeup.png" % [out_dir, prefix])
	# Shot 2: wide district view down the avenue.
	await _take_shot(Vector3(8.6, 7.2, 29.0), Vector3(0, 2.0, -8.0),
		"%s/%s-district-wide.png" % [out_dir, prefix])
	print("CAPTURE_DONE ", prefix)
	get_tree().quit()

func _take_shot(cam_pos: Vector3, look_target: Vector3, path: String) -> void:
	capture_cam.position = cam_pos
	capture_cam.look_at(look_target, Vector3.UP)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	var err := img.save_png(path)
	print("SHOT ", path, " err=", err, " size=", img.get_size())

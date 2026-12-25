class_name Army
## Shared static helpers for the Armyverse Godot port: PBR/plain/emissive
## materials built from the repo's ambientCG (CC0) photo textures, box/cylinder
## node builders, colour conversion from the district data file, and a
## deterministic per-district RNG so the same district builds the same way
## every visit (mirrors the web build's seeded building choices).

static var _mat_cache: Dictionary = {}
static var _tex_cache: Dictionary = {}

static func col(arr, fallback := Color(0.8, 0.8, 0.8)) -> Color:
	if arr == null or typeof(arr) != TYPE_ARRAY or arr.size() < 3:
		return fallback
	return Color(float(arr[0]), float(arr[1]), float(arr[2]))

static func hex_col(s: String, fallback := Color(0.8, 0.8, 0.8)) -> Color:
	if s.length() >= 7 and s.begins_with("#"):
		return Color.html(s)
	return fallback

static func tex(base: String, map: String) -> Texture2D:
	var key := base + "_" + map
	if _tex_cache.has(key):
		return _tex_cache[key]
	var path := "res://assets/textures/%s_%s.jpg" % [base, map]
	var t: Texture2D = null
	if ResourceLoader.exists(path):
		t = load(path)
	_tex_cache[key] = t
	return t

static func pbr(base: String, tint: Color, uv_scale: Vector3, rough: float = 1.0) -> StandardMaterial3D:
	var key := "pbr|%s|%s|%s|%f" % [base, tint.to_html(), uv_scale, rough]
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.albedo_texture = tex(base, "color")
	m.normal_enabled = true
	m.normal_texture = tex(base, "normal")
	m.normal_scale = 0.9
	m.roughness = rough
	m.roughness_texture = tex(base, "rough")
	m.uv1_scale = uv_scale
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	_mat_cache[key] = m
	return m

## Like pbr() but NOT shared through the cache: every call returns a fresh
## material. District ground/road surfaces use this so the weather system
## can wet or dry each district on its own (the detail pass's flood fix —
## the old shared road material made the whole world mirror-shiny at once).
static func pbr_unique(base: String, tint: Color, uv_scale: Vector3, rough: float = 1.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.albedo_texture = tex(base, "color")
	m.normal_enabled = true
	m.normal_texture = tex(base, "normal")
	m.normal_scale = 0.9
	m.roughness = rough
	m.roughness_texture = tex(base, "rough")
	m.uv1_scale = uv_scale
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

static var _water_shader: Shader

## Shared water ShaderMaterial (res://shaders/water.gdshader). One material
## per parameter set, cached — ocean, channels and flood water differ only
## by uniforms.
static func water_mat(deep: Color, sky: Color, speed: float = 1.0, scale: float = 0.16,
		height: float = 0.05, chop: float = 0.55) -> ShaderMaterial:
	var key := "water|%s|%s|%f|%f|%f|%f" % [deep.to_html(), sky.to_html(), speed, scale, height, chop]
	if _mat_cache.has(key):
		return _mat_cache[key]
	if _water_shader == null:
		_water_shader = load("res://shaders/water.gdshader")
	var m := ShaderMaterial.new()
	m.shader = _water_shader
	m.set_shader_parameter("deep_color", deep)
	m.set_shader_parameter("sky_color", sky)
	m.set_shader_parameter("wave_speed", speed)
	m.set_shader_parameter("wave_scale", scale)
	m.set_shader_parameter("wave_height", height)
	m.set_shader_parameter("choppiness", chop)
	_mat_cache[key] = m
	return m

static func plain(color: Color, rough: float = 0.85, metallic: float = 0.0) -> StandardMaterial3D:
	var key := "plain|%s|%f|%f" % [color.to_html(), rough, metallic]
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rough
	m.metallic = metallic
	_mat_cache[key] = m
	return m

static func emissive(color: Color, energy: float = 2.5) -> StandardMaterial3D:
	var key := "emis|%s|%f" % [color.to_html(), energy]
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = color * energy
	m.emission_enabled = true
	m.emission = color
	m.emission_energy_multiplier = energy
	_mat_cache[key] = m
	return m

static func glass(dark := Color(0.13, 0.19, 0.27)) -> StandardMaterial3D:
	var key := "glass|" + dark.to_html()
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = dark
	m.metallic = 0.85
	m.roughness = 0.12
	_mat_cache[key] = m
	return m

static func lit_window() -> StandardMaterial3D:
	var key := "litwin"
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = Color(1.0, 0.72, 0.38) * 1.6
	m.emission_enabled = true
	m.emission = Color(1.0, 0.66, 0.30)
	m.emission_energy_multiplier = 1.7
	_mat_cache[key] = m
	return m

static func box(parent: Node, size: Vector3, pos: Vector3, mat: Material, rot_y: float = 0.0) -> MeshInstance3D:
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

static func cyl(parent: Node, r_top: float, r_bot: float, h: float, pos: Vector3, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = r_top
	cm.bottom_radius = r_bot
	cm.height = h
	cm.radial_segments = 10
	mi.mesh = cm
	mi.position = pos
	if mat:
		mi.material_override = mat
	parent.add_child(mi)
	return mi

## Add a box collider to a shared district StaticBody3D.
static func collide(body: StaticBody3D, size: Vector3, pos: Vector3) -> void:
	var cs := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	cs.shape = shape
	cs.position = pos
	body.add_child(cs)

static func label3d(parent: Node, text: String, pos: Vector3, size: int = 96, color := Color(1, 1, 1), pixel := 0.008) -> Label3D:
	var l := Label3D.new()
	l.text = text
	l.font_size = size
	l.pixel_size = pixel
	l.modulate = color
	l.outline_size = 10
	l.outline_modulate = Color(0, 0, 0, 0.85)
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.position = pos
	parent.add_child(l)
	return l

## Deterministic RNG seeded from a string (district id + salt).
static func seeded_rng(seed_text: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = int(abs(hash(seed_text)))
	return r

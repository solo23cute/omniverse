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

# ------------------------------------------------------- realism pass (procedural detail)
## Everything in this section is generated in code at runtime — no new
## binary assets. The realism pass (docs/REALISM-PASS.md) needed tactile
## paving, fur coats for the texture-less Quaternius animals and streaked
## hair for Ciro, and the repo rule is that binaries are never committed,
## so the textures are synthesised from seeded noise instead.

static var _coat_cache: Dictionary = {}

## Value-noise heightfield sampled from FastNoiseLite, returned as floats.
static func _noise_field(size: int, seed_val: int, freq: float, y_stretch: float = 1.0) -> PackedFloat32Array:
	var n := FastNoiseLite.new()
	n.seed = seed_val
	n.noise_type = FastNoiseLite.TYPE_PERLIN
	n.frequency = freq
	n.fractal_octaves = 4
	var out := PackedFloat32Array()
	out.resize(size * size)
	for y in size:
		for x in size:
			out[y * size + x] = n.get_noise_2d(float(x), float(y) * y_stretch) * 0.5 + 0.5
	return out

static func _height_to_normal(field: PackedFloat32Array, size: int, strength: float) -> Image:
	var img := Image.create(size, size, false, Image.FORMAT_RGB8)
	for y in size:
		for x in size:
			var xl := field[y * size + maxi(x - 1, 0)]
			var xr := field[y * size + mini(x + 1, size - 1)]
			var yu := field[maxi(y - 1, 0) * size + x]
			var yd := field[mini(y + 1, size - 1) * size + x]
			var v := Vector3((xl - xr) * strength, (yu - yd) * strength, 1.0).normalized()
			img.set_pixel(x, y, Color(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, v.z * 0.5 + 0.5))
	return img

## Fur-coat maps for the Quaternius animals: they ship with NO UVs and flat
## vertex colours, which is exactly why they read as plastic toys. A bright
## mottled albedo (multiplied over the vertex colour, so each species keeps
## its own colours) plus a matching normal map, projected triplanar, gives
## the coat visible grain and strand streaks. Returns {albedo, normal} as
## ImageTextures, generated once and shared.
static func coat_maps(seed_val: int) -> Dictionary:
	if _coat_cache.has(seed_val):
		return _coat_cache[seed_val]
	var size := 256
	# strands: noise stretched vertically so the grain runs in streaks
	var field := _noise_field(size, seed_val, 0.055, 0.35)
	var fine := _noise_field(size, seed_val + 7, 0.35, 0.6)
	var alb := Image.create(size, size, true, Image.FORMAT_RGB8)
	for i in size * size:
		var v := clampf(0.80 + (field[i] - 0.5) * 0.38 + (fine[i] - 0.5) * 0.16, 0.55, 1.05)
		alb.set_pixel(i % size, i / size, Color(v, v, v))
	alb.generate_mipmaps()
	var maps := {
		"albedo": ImageTexture.create_from_image(alb),
		"normal": ImageTexture.create_from_image(_height_to_normal(field, size, 2.2)),
	}
	_coat_cache[seed_val] = maps
	return maps

## A tactile-paving strip (truncated-dome bumps) built as one MultiMesh —
## the platform-edge warning surface real stations have. Bumps run in two
## rows along +x from `origin`, in the parent node's local space.
static func tactile_strip(parent: Node, origin: Vector3, length: float, mat: Material) -> MultiMeshInstance3D:
	var bump := CylinderMesh.new()
	bump.top_radius = 0.028
	bump.bottom_radius = 0.042
	bump.height = 0.018
	bump.radial_segments = 8
	var per_row := int(length / 0.30)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = bump
	mm.instance_count = per_row * 2
	var idx := 0
	for r in 2:
		for i in per_row:
			var t := Transform3D(Basis.IDENTITY, origin + Vector3(0.15 + i * 0.30, 0.0, -0.09 + r * 0.18))
			mm.set_instance_transform(idx, t)
			idx += 1
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	if mat:
		mmi.material_override = mat
	parent.add_child(mmi)
	return mmi

## Paint blue streaks onto a copy of the man's hair texture (Ciro's demon
## streaks, per docs/MAIN-CHARACTER.md). Wavy vertical bands, soft edges,
## following the strand direction of the MakeHuman hair sheet.
static func streaked_hair(base: Texture2D) -> Texture2D:
	if base == null:
		return null
	var img := base.get_image()
	if img == null:
		return null
	img = img.duplicate()
	if img.is_compressed():
		img.decompress()
	img.convert(Image.FORMAT_RGBA8)
	var w := img.get_width()
	var h := img.get_height()
	var blue := Color(0.16, 0.45, 1.0)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20251225
	for s in 7:
		var cx := rng.randf_range(0.08, 0.92) * float(w)
		var width := rng.randf_range(5.0, 11.0)
		var phase := rng.randf_range(0.0, 6.28)
		for y in h:
			var sway := sin(phase + float(y) / float(h) * 5.0) * 3.0
			for dx in range(-int(width), int(width) + 1):
				var x := int(cx + sway) + dx
				if x < 0 or x >= w:
					continue
				var a := clampf(1.0 - absf(float(dx)) / width, 0.0, 1.0) * 0.62
				var p := img.get_pixel(x, y)
				img.set_pixel(x, y, p.lerp(blue, a))
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)

## Strand texture for Ciro's long-hair panels: near-black strands with the
## same blue streaks, generated so the panels match the streaked base hair.
static func hair_panel_texture() -> Texture2D:
	if _coat_cache.has("hair_panel"):
		return _coat_cache["hair_panel"]
	var size := 256
	var strands := _noise_field(size, 991, 0.10, 0.25)
	var img := Image.create(size, size, true, Image.FORMAT_RGBA8)
	var rng := RandomNumberGenerator.new()
	rng.seed = 4242
	var streaks: Array = []
	for s in 6:
		streaks.append([rng.randf_range(0.05, 0.95) * float(size), rng.randf_range(4.0, 8.0), rng.randf_range(0.0, 6.28)])
	for y in size:
		for x in size:
			var v := 0.16 + strands[y * size + x] * 0.22
			var c := Color(v * 0.9, v * 0.85, v)
			for st in streaks:
				var sway := sin(st[2] + float(y) / float(size) * 5.0) * 3.0
				var d := absf(float(x) - (st[0] + sway))
				if d < st[1]:
					c = c.lerp(Color(0.16, 0.45, 1.0), (1.0 - d / st[1]) * 0.40)
			img.set_pixel(x, y, c)
	img.generate_mipmaps()
	var tex := ImageTexture.create_from_image(img)
	_coat_cache["hair_panel"] = tex
	return tex

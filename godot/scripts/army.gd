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

## Road surface for district streets: the photo asphalt, but with NO
## roughness texture and a calmer normal map. The shipped asphalt_rough.jpg
## sits at ~0.52 green everywhere, and Godot multiplies it into the
## material roughness — so even with the wetness system (main.gd) setting
## dry roughness to 1.0, the road's real roughness was ~0.52: a semi-gloss
## slab that throws a broad sky sheen at street angles and reads FLOODED
## in full sun (Solo's Westside complaint, twice). With the scalar alone
## in charge, dry = 1.0 matte and the wet state (0.22 + metallic, set by
## main.gd only where it is actually raining/flooded) finally contrasts.
static func road_mat(tint: Color, uv_scale: Vector3) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.albedo_texture = tex("asphalt", "color")
	m.normal_enabled = true
	m.normal_texture = tex("asphalt", "normal")
	m.normal_scale = 0.45
	m.roughness = 1.0
	m.uv1_scale = uv_scale
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

## Sidewalk concrete, same fix as road_mat: concrete_rough.jpg also sits
## at ~0.52, and the sidewalks were never in the wetness system at all —
## permanently semi-gloss. Matte scalar roughness, calmer normals.
static func walk_mat(tint: Color, uv_scale: Vector3) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.albedo_texture = tex("concrete", "color")
	m.normal_enabled = true
	m.normal_texture = tex("concrete", "normal")
	m.normal_scale = 0.4
	m.roughness = 1.0
	m.uv1_scale = uv_scale
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

## Brighter daytime glass for window variety (building pass): sky-toned,
## near-mirror, so some windows catch the sky like real office glass
## instead of every pane reading as the same dark hole.
static func glass2() -> StandardMaterial3D:
	var key := "glass2"
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.36, 0.46, 0.58)
	m.metallic = 0.9
	m.roughness = 0.07
	_mat_cache[key] = m
	return m

# ------------------------------------------------------- building pass (facades)
## Procedural 1024px facade map sets (albedo + normal + roughness),
## generated in code like everything else in this project — the grain fix
## and the detail fix in one:
##  * The shipped facade photos are 512px, JPEG-noisy, and shipped with
##    mipmaps OFF, so at street distance they shimmered into static —
##    the "grainy" read in Solo's verdict. These maps are 1024px, carry
##    mipmaps, keep fine detail in the NORMAL and ROUGHNESS channels
##    (albedo stays calm), and vary roughness per material the way real
##    walls do (mortar rougher than brick faces, panel seams rougher
##    than panel faces, rain streaks washed smoother).
##  * Applied TRIPLANAR at a fixed world scale (one tile = FACADE_SPAN
##    metres), so a brick is the same size on a cottage and a tower —
##    the old box-UV stretch made brick size depend on building size.
## Three original styles: "brick" (Liberty tenements), "panel" (concrete
## panel blocks), "stucco" (Westside plaster/adobe). Per-building variety
## comes from the district palette tint + a triplanar offset variant.

const FACADE_SPAN := 7.5

static var _facade_cache: Dictionary = {}

static func facade_mat(style: String, tint: Color, variant: int) -> StandardMaterial3D:
	var key := "facade|%s|%s|%d" % [style, tint.to_html(), variant]
	if _mat_cache.has(key):
		return _mat_cache[key]
	var maps := facade_maps(style)
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.albedo_texture = maps["albedo"]
	m.normal_enabled = true
	m.normal_texture = maps["normal"]
	m.normal_scale = float({"brick": 0.6, "panel": 0.7, "stucco": 0.35}.get(style, 0.7))
	m.roughness = 1.0
	m.roughness_texture = maps["rough"]
	m.uv1_triplanar = true
	m.uv1_scale = Vector3.ONE * (1.0 / FACADE_SPAN)
	m.uv1_offset = Vector3(float(variant % 3) * 0.37, float((variant / 3) % 3) * 0.53, 0.0)
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	_mat_cache[key] = m
	return m

static func facade_maps(style: String) -> Dictionary:
	if _facade_cache.has(style):
		return _facade_cache[style]
	var size := 1024
	var alb := Image.create(size, size, false, Image.FORMAT_RGB8)
	var hgt := Image.create(size, size, false, Image.FORMAT_RGB8)
	var rgh := Image.create(size, size, false, Image.FORMAT_RGB8)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7100 + (style.hash() & 0xffff)
	match style:
		"brick": _paint_brick(alb, hgt, rgh, size, rng)
		"panel": _paint_panel(alb, hgt, rgh, size, rng)
		_: _paint_stucco(alb, hgt, rgh, size, rng)
	_weather_facade(alb, rgh, size, rng,
		float({"brick": 0.10, "panel": 0.08, "stucco": 0.16}.get(style, 0.1)),
		int({"brick": 22, "panel": 16, "stucco": 8}.get(style, 12)))
	alb.generate_mipmaps()
	rgh.generate_mipmaps()
	# the normal map needs mipmaps too — without them the brick courses
	# moiré into waves at district distance (first building-pass shots)
	var nimg := _normal_from_height_img(hgt, size,
		float({"brick": 1.5, "panel": 2.2, "stucco": 2.6}.get(style, 2.0)))
	nimg.generate_mipmaps()
	var maps := {
		"albedo": ImageTexture.create_from_image(alb),
		"normal": ImageTexture.create_from_image(nimg),
		"rough": ImageTexture.create_from_image(rgh),
	}
	_facade_cache[style] = maps
	return maps

## Brickwork at real scale: 75mm courses, 215mm bricks, half-bond.
## Albedo stays near-white (the district palette tint does the colouring);
## per-brick value/hue jitter stops the wall reading as one flat stamp.
static func _paint_brick(alb: Image, hgt: Image, rgh: Image, size: int, rng: RandomNumberGenerator) -> void:
	alb.fill(Color(0.80, 0.77, 0.73))            # mortar — lighter than the bricks
	hgt.fill(Color(0.40, 0.40, 0.40))
	rgh.fill(Color(0.96, 0.96, 0.96))
	var course := 10                            # px per course (~75mm)
	var blen := 29                              # px per brick (~215mm)
	var rows := size / course + 1
	for r in rows:
		var off := -blen + (blen / 2 if r % 2 == 1 else 0)
		var bx := off
		while bx < size:
			var v := rng.randf_range(0.78, 1.08)
			var c := Color(1.0 * v, 0.84 * v, 0.74 * v)
			var roll := rng.randf()
			if roll < 0.05:
				c = c * Color(0.72, 0.66, 0.66)         # burnt header
			elif roll < 0.10:
				c = c * Color(1.05, 1.0, 0.94)          # pale brick
			elif roll < 0.16:
				c = c * Color(1.03, 0.90, 0.84)         # redder brick
			var rect := Rect2i(bx + 2, r * course + 2, blen - 4, course - 3)
			alb.fill_rect(rect, c)
			hgt.fill_rect(rect, Color(0.78, 0.78, 0.78))
			var rv := rng.randf_range(0.78, 0.90)
			rgh.fill_rect(rect, Color(rv, rv, rv))
			bx += blen

## Precast concrete panels: 1.875m grid, recessed seams, tie holes.
static func _paint_panel(alb: Image, hgt: Image, rgh: Image, size: int, rng: RandomNumberGenerator) -> void:
	alb.fill(Color(0.88, 0.87, 0.85))
	hgt.fill(Color(0.55, 0.55, 0.55))
	rgh.fill(Color(0.88, 0.88, 0.88))
	var cell := size / 4
	for px in 4:
		for py in 4:
			var v := rng.randf_range(0.95, 1.03)
			alb.fill_rect(Rect2i(px * cell, py * cell, cell, cell),
				Color(0.89 * v, 0.88 * v, 0.86 * v))
			var rv := rng.randf_range(0.84, 0.92)
			rgh.fill_rect(Rect2i(px * cell, py * cell, cell, cell), Color(rv, rv, rv))
	# seams on top of the panel fills
	for i in 5:
		var p := i * cell - 3
		if p < 0:
			p = 0
		alb.fill_rect(Rect2i(p, 0, 6, size), Color(0.52, 0.51, 0.49))
		alb.fill_rect(Rect2i(0, p, size, 6), Color(0.52, 0.51, 0.49))
		hgt.fill_rect(Rect2i(p, 0, 6, size), Color(0.12, 0.12, 0.12))
		hgt.fill_rect(Rect2i(0, p, size, 6), Color(0.12, 0.12, 0.12))
		rgh.fill_rect(Rect2i(p, 0, 6, size), Color(0.96, 0.96, 0.96))
		rgh.fill_rect(Rect2i(0, p, size, 6), Color(0.96, 0.96, 0.96))
	# formwork tie holes near the grid intersections
	for gx in 4:
		for gy in 4:
			for s in [Vector2i(30, 30), Vector2i(cell - 37, 30), Vector2i(30, cell - 37), Vector2i(cell - 37, cell - 37)]:
				var r := Rect2i(gx * cell + s.x, gy * cell + s.y, 7, 7)
				alb.fill_rect(r, Color(0.45, 0.44, 0.42))
				hgt.fill_rect(r, Color(0.28, 0.28, 0.28))

## Smooth plaster: the texture lives in the weathering pass (mottle +
## grain); height gets a whisper of the grain field so light rakes it.
static func _paint_stucco(alb: Image, hgt: Image, rgh: Image, size: int, _rng: RandomNumberGenerator) -> void:
	alb.fill(Color(0.94, 0.92, 0.89))
	rgh.fill(Color(0.93, 0.93, 0.93))
	var grain := _noise_field(256, 8811, 0.6)
	var data := PackedByteArray()
	data.resize(size * size * 3)
	for y in size:
		for x in size:
			var g := grain[(y % 256) * 256 + (x % 256)]
			var b := int(clampf(0.42 + g * 0.16, 0.0, 1.0) * 255.0)
			var i := (y * size + x) * 3
			data[i] = b
			data[i + 1] = b
			data[i + 2] = b
	hgt.set_data(size, size, false, Image.FORMAT_RGB8, data)

## Weathering shared by all three styles, done on raw bytes for speed:
## large soft tonal mottle (kills the tiled-stamp read), fine grain into
## the roughness channel (roughness VARIATION is what sells a wall), and
## soft vertical rain streaks running down from random heights.
static func _weather_facade(alb: Image, rgh: Image, size: int, rng: RandomNumberGenerator,
		mottle_strength: float, streaks: int) -> void:
	var mottle := _noise_field(256, 3107, 0.012)
	var grain := _noise_field(256, 4711, 0.6)
	var ad := alb.get_data()
	var rd := rgh.get_data()
	for y in size:
		var mrow := (y >> 2) * 256
		var grow := (y % 256) * 256
		for x in size:
			var i := (y * size + x) * 3
			var f := 1.0 + (mottle[mrow + (x >> 2)] - 0.5) * mottle_strength * 2.0 \
				+ (grain[grow + (x % 256)] - 0.5) * 0.05
			ad[i] = clampi(int(float(ad[i]) * f), 0, 255)
			ad[i + 1] = clampi(int(float(ad[i + 1]) * f), 0, 255)
			ad[i + 2] = clampi(int(float(ad[i + 2]) * f), 0, 255)
			var rv := clampf(float(rd[i]) / 255.0 + (grain[grow + (x % 256)] - 0.5) * 0.09, 0.55, 1.0)
			var rb := int(rv * 255.0)
			rd[i] = rb
			rd[i + 1] = rb
			rd[i + 2] = rb
	alb.set_data(size, size, false, Image.FORMAT_RGB8, ad)
	rgh.set_data(size, size, false, Image.FORMAT_RGB8, rd)
	# rain streaks: darker, slightly smoother runs down the wall
	for s in streaks:
		var sx := rng.randi_range(0, size - 10)
		var sw := rng.randi_range(3, 9)
		var sy := rng.randi_range(0, size / 2)
		var sl := rng.randi_range(180, 640)
		for yy in sl:
			var y := sy + yy
			if y >= size:
				break
			var fade := 1.0 - float(yy) / float(sl) * 0.55
			for xx in sw:
				var p := alb.get_pixel(sx + xx, y)
				alb.set_pixel(sx + xx, y, p * (1.0 - 0.13 * fade))
				var rp := rgh.get_pixel(sx + xx, y)
				rgh.set_pixel(sx + xx, y, Color(
					clampf(rp.r - 0.05 * fade, 0.5, 1.0), clampf(rp.g - 0.05 * fade, 0.5, 1.0),
					clampf(rp.b - 0.05 * fade, 0.5, 1.0)))

## Tangent-space normal map from an RGB8 height image (red channel),
## byte-based twin of _height_to_normal for the 1024px facade maps.
static func _normal_from_height_img(hgt: Image, size: int, strength: float) -> Image:
	var h := hgt.get_data()
	var out := PackedByteArray()
	out.resize(size * size * 3)
	for y in size:
		for x in size:
			var i := y * size + x
			var xl := float(h[(i - 1) * 3]) if x > 0 else float(h[i * 3])
			var xr := float(h[(i + 1) * 3]) if x < size - 1 else float(h[i * 3])
			var yu := float(h[(i - size) * 3]) if y > 0 else float(h[i * 3])
			var yd := float(h[(i + size) * 3]) if y < size - 1 else float(h[i * 3])
			var v := Vector3((xl - xr) / 255.0 * strength, (yu - yd) / 255.0 * strength, 1.0).normalized()
			out[i * 3] = int((v.x * 0.5 + 0.5) * 255.0)
			out[i * 3 + 1] = int((v.y * 0.5 + 0.5) * 255.0)
			out[i * 3 + 2] = int((v.z * 0.5 + 0.5) * 255.0)
	return Image.create_from_data(size, size, false, Image.FORMAT_RGB8, out)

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

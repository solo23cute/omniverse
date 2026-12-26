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

# ------------------------------------------------------- character pass (human skin system)
## Character pass (docs/CHARACTER-PASS.md). Solo's verdict on the realism
## pass close-ups: the twins "look very grainy and not very human-like".
## Diagnosis, from the model files themselves:
##   * the skin albedo is a 1024px JPEG for the WHOLE body — the face gets
##     a few hundred noisy pixels, JPEG block artefacts included;
##   * the skin material has NO normal map at all, so the only surface
##     detail is that noisy albedo — flat clay lit by JPEG grain;
##   * skin roughness comes from a 512px map (blotchy shine), the eyes
##     share one 512px sheet for both eyeballs, and the hair has an
##     albedo but no normal map either;
##   * the imported materials use the project-default texture filter
##     (no anisotropic filtering), so skin and hair shimmer at angles.
## Everything below is generated in code at runtime from the model's own
## textures — no new binary assets, per the repo rule — and cached, so
## the man and the woman each pay the build cost once and every NPC,
## the player and the twins share the result.

static var _char_cache: Dictionary = {}
static var _skin_shader: Shader

## MakeHuman head island in the skin sheet (image fractions, x right,
## y down): the head/face unwrap lives on the right of the sheet, face
## features centred near (0.86, 0.52). Used for the T-zone oil and the
## extra pore weight on the face.
const SKIN_HEAD_U := Vector2(0.585, 1.0)
const SKIN_HEAD_V := Vector2(0.08, 0.84)
const SKIN_TZONE_C := Vector2(0.86, 0.52)
const SKIN_TZONE_R := Vector2(0.095, 0.115)

static func _char_tex_image(t: Texture2D) -> Image:
	if t == null:
		return null
	var img := t.get_image()
	if img == null or img.is_empty():
		return null
	img = img.duplicate()
	if img.is_compressed():
		img.decompress()
	img.convert(Image.FORMAT_RGBA8)
	# Imported textures carry a mipmap chain, and get_data() returns it
	# appended after the base level — which makes create_from_data()
	# reject the buffer downstream. Rebuild a clean base-level-only
	# image (mipmaps are regenerated on the generated textures instead).
	var w := img.get_width()
	var h := img.get_height()
	var data := img.get_data()
	var need := w * h * 4
	if data.size() < need:
		return null
	if data.size() > need:
		data.resize(need)
	return Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, data)

static func _field_gray(size: int, seed_val: int, freq: float, y_stretch: float = 1.0) -> Image:
	var f := _noise_field(size, seed_val, freq, y_stretch)
	var img := Image.create(size, size, false, Image.FORMAT_RGBA8)
	var data := PackedByteArray()
	data.resize(size * size * 4)
	for i in size * size:
		var b := int(clampf(f[i], 0.0, 1.0) * 255.0)
		data[i * 4] = b
		data[i * 4 + 1] = b
		data[i * 4 + 2] = b
		data[i * 4 + 3] = 255
	img.set_data(size, size, false, Image.FORMAT_RGBA8, data)
	return img

## Sobel normal map from a height byte array (square, RGBA stride 4,
## height read from the R channel). Anisotropic strengths let strand-like
## surfaces (hair) take more across-strand than along-strand relief.
static func _normal_from_height(height: PackedByteArray, size: int, sx: float, sy: float) -> Image:
	var out := PackedByteArray()
	out.resize(size * size * 4)
	for y in size:
		var yu := maxi(y - 1, 0) * size
		var yd := mini(y + 1, size - 1) * size
		var yr := y * size
		for x in size:
			var xl := maxi(x - 1, 0)
			var xr := mini(x + 1, size - 1)
			var gx := (float(height[(yr + xl) * 4]) - float(height[(yr + xr) * 4])) * sx \
				+ (float(height[(yu + xl) * 4]) - float(height[(yu + xr) * 4])) * sx * 0.5 \
				+ (float(height[(yd + xl) * 4]) - float(height[(yd + xr) * 4])) * sx * 0.5
			var gy := (float(height[(yu + x) * 4]) - float(height[(yd + x) * 4])) * sy \
				+ (float(height[(yu + xl) * 4]) - float(height[(yd + xl) * 4])) * sy * 0.5 \
				+ (float(height[(yu + xr) * 4]) - float(height[(yd + xr) * 4])) * sy * 0.5
			var v := Vector3(gx / 255.0, gy / 255.0, 1.0).normalized()
			var o := (yr + x) * 4
			out[o] = int((v.x * 0.5 + 0.5) * 255.0)
			out[o + 1] = int((v.y * 0.5 + 0.5) * 255.0)
			out[o + 2] = int((v.z * 0.5 + 0.5) * 255.0)
			out[o + 3] = 255
	var img := Image.create_from_data(size, size, false, Image.FORMAT_RGBA8, out)
	img.generate_mipmaps()
	return img

static func _head_mask(u: float, v: float) -> float:
	var mx := smoothstep(SKIN_HEAD_U.x - 0.03, SKIN_HEAD_U.x + 0.05, u)
	var my := smoothstep(SKIN_HEAD_V.x - 0.04, SKIN_HEAD_V.x + 0.06, v) \
		* (1.0 - smoothstep(SKIN_HEAD_V.y - 0.06, SKIN_HEAD_V.y + 0.04, v))
	return mx * my

## The skin map set: {albedo 2048, normal 1024, rough 2048} generated from
## the model's own skin albedo + roughness textures.
static func skin_maps(albedo_tex: Texture2D, rough_tex: Texture2D) -> Dictionary:
	var key := "skin|" + (albedo_tex.resource_path if albedo_tex else str(albedo_tex))
	if _char_cache.has(key):
		return _char_cache[key]
	var out: Dictionary = {}
	var src := _char_tex_image(albedo_tex)
	if src == null:
		_char_cache[key] = out
		return out
	var t0 := Time.get_ticks_msec()
	const S := 2048
	# --- albedo: upscale (the cubic resample already softens the JPEG
	# blocks), then re-detail with tonal mottling + pore grain so the
	# surface has SKIN grain instead of compression grain.
	var alb := src.duplicate() as Image
	alb.resize(S, S, Image.INTERPOLATE_CUBIC)
	var alb_data := alb.get_data()
	if alb_data.size() < S * S * 4:
		_char_cache[key] = out
		return out
	var mottle := _field_gray(256, 7301, 0.012)
	mottle.resize(S, S, Image.INTERPOLATE_BILINEAR)
	var mot := mottle.get_data()
	var pore_big := _field_gray(1024, 7313, 0.55)
	var pore := pore_big.duplicate() as Image
	pore.resize(S, S, Image.INTERPOLATE_BILINEAR)
	var por := pore.get_data()
	for i in S * S:
		var o := i * 4
		var f := 1.0 + (float(mot[o]) / 255.0 - 0.5) * 0.075 + (float(por[o]) / 255.0 - 0.5) * 0.030
		alb_data[o] = clampi(int(float(alb_data[o]) * f), 0, 255)
		alb_data[o + 1] = clampi(int(float(alb_data[o + 1]) * f), 0, 255)
		alb_data[o + 2] = clampi(int(float(alb_data[o + 2]) * f), 0, 255)
	var alb_img := Image.create_from_data(S, S, false, Image.FORMAT_RGBA8, alb_data)
	alb_img.generate_mipmaps()
	out["albedo"] = ImageTexture.create_from_image(alb_img)
	# --- normal: height = broad facial/body shading from the albedo's own
	# luminance (brow, nose, lips, eyelid creases) + mottling + pores,
	# with extra pore weight inside the head island.
	const N := 1024
	var small := alb_img.duplicate() as Image
	small.resize(N, N, Image.INTERPOLATE_BILINEAR)
	var sd := small.get_data()
	var pore_n := pore_big.duplicate() as Image
	var pn := pore_n.get_data()
	var mot_n := _field_gray(256, 7301, 0.012)
	mot_n.resize(N, N, Image.INTERPOLATE_BILINEAR)
	var mn := mot_n.get_data()
	var height := PackedByteArray()
	height.resize(N * N * 4)
	for y in N:
		var v := float(y) / float(N)
		for x in N:
			var i := y * N + x
			var o := i * 4
			var lum := (float(sd[o]) * 0.35 + float(sd[o + 1]) * 0.5 + float(sd[o + 2]) * 0.15) / 255.0
			var hm := _head_mask(float(x) / float(N), v)
			var h := 0.5 + (lum - 0.5) * 0.55 + (float(mn[o]) / 255.0 - 0.5) * 0.30 \
				+ (float(pn[o]) / 255.0 - 0.5) * (0.85 + 0.55 * hm)
			var hb := clampi(int(h * 255.0), 0, 255)
			height[o] = hb
			height[o + 1] = hb
			height[o + 2] = hb
			height[o + 3] = 255
	out["normal"] = ImageTexture.create_from_image(_normal_from_height(height, N, 2.1, 2.1))
	# --- roughness: the model's own roughness (G channel, glTF packing),
	# modulated by the same mottling/pores, with an oilier T-zone on the
	# face and matter cheeks around it.
	var base_val := 150.0
	var rdata: PackedByteArray
	if rough_tex != null:
		var rimg := _char_tex_image(rough_tex)
		if rimg != null:
			rimg.resize(S, S, Image.INTERPOLATE_CUBIC)
			rdata = rimg.get_data()
		else:
			rdata = PackedByteArray()
	if rdata.size() < S * S * 4:
		rdata = PackedByteArray()
		rdata.resize(S * S * 4)
		for i in S * S:
			rdata[i * 4] = int(base_val)
			rdata[i * 4 + 1] = int(base_val)
			rdata[i * 4 + 2] = int(base_val)
			rdata[i * 4 + 3] = 255
	var rough_data := PackedByteArray()
	rough_data.resize(S * S * 4)
	for y in S:
		var v := float(y) / float(S)
		for x in S:
			var i := y * S + x
			var o := i * 4
			var r := float(rdata[o + 1]) # glTF roughness lives in G
			r *= 1.0 + (float(mot[o]) / 255.0 - 0.5) * 0.20 + (float(por[o]) / 255.0 - 0.5) * 0.10
			var u := float(x) / float(S)
			if u > 0.72 and u < 0.99 and v > 0.36 and v < 0.70:
				var dx := (u - SKIN_TZONE_C.x) / SKIN_TZONE_R.x
				var dy := (v - SKIN_TZONE_C.y) / SKIN_TZONE_R.y
				var d2 := dx * dx + dy * dy
				if d2 < 1.0:
					var fall := 1.0 - d2
					fall = fall * fall * (3.0 - 2.0 * fall)
					r *= 1.0 - 0.32 * fall # oily T-zone
			var rb := clampi(int(r), 26, 242)
			rough_data[o] = rb
			rough_data[o + 1] = rb
			rough_data[o + 2] = rb
			rough_data[o + 3] = 255
	var rough_img := Image.create_from_data(S, S, false, Image.FORMAT_RGBA8, rough_data)
	rough_img.generate_mipmaps()
	out["rough"] = ImageTexture.create_from_image(rough_img)
	_char_cache[key] = out
	print("CHARPASS skin maps built in ", Time.get_ticks_msec() - t0, " ms")
	return out

## Enhanced eye texture (1024): the model's own eye sheet upscaled, with
## the two irises found by colour clustering, then given radial striation
## detail and a proper dark limbal ring — the ring is the single strongest
## "real eye" cue at portrait distance.
static func enhanced_eye_texture(base: Texture2D) -> Texture2D:
	var key := "eyes|" + (base.resource_path if base else str(base))
	if _char_cache.has(key):
		return _char_cache[key]
	var img := _char_tex_image(base)
	if img == null:
		return base
	var w := img.get_width()
	var h := img.get_height()
	var data := img.get_data()
	# find saturated mid-tone pixels = iris pigment
	var pts: Array[Vector2] = []
	for y in h:
		for x in w:
			var o := (y * w + x) * 4
			var r := int(data[o])
			var g := int(data[o + 1])
			var b := int(data[o + 2])
			var mx := maxi(r, maxi(g, b))
			var mn := mini(r, mini(g, b))
			if mx - mn > 38 and mx > 50 and mx < 205:
				pts.append(Vector2(x, y))
	var irises: Array = [] # [{c: Vector2, r: float}] in source pixels
	if pts.size() > 200:
		# two clusters: seed with the topmost point and the farthest from it
		var a := pts[0]
		for p in pts:
			if p.y < a.y:
				a = p
		var b := a
		var bd := -1.0
		for p in pts:
			var d := a.distance_squared_to(p)
			if d > bd:
				bd = d
				b = p
		var ca := a
		var cb := b
		for _it in 6:
			var sa := Vector2.ZERO
			var sb := Vector2.ZERO
			var na := 0
			var nb := 0
			for p in pts:
				if p.distance_squared_to(ca) <= p.distance_squared_to(cb):
					sa += p
					na += 1
				else:
					sb += p
					nb += 1
			if na > 0:
				ca = sa / float(na)
			if nb > 0:
				cb = sb / float(nb)
		var counts := [0, 0]
		for p in pts:
			counts[0 if p.distance_squared_to(ca) <= p.distance_squared_to(cb) else 1] += 1
		irises.append({"c": ca, "r": sqrt(float(counts[0]) / PI) * 1.10})
		irises.append({"c": cb, "r": sqrt(float(counts[1]) / PI) * 1.10})
	# upscale, then paint the iris detail at 2x
	const T := 1024
	var scale := float(T) / float(w)
	img.resize(T, T, Image.INTERPOLATE_CUBIC)
	var td := img.get_data()
	for iris in irises:
		var c := (iris["c"] as Vector2) * scale
		var r_out := float(iris["r"]) * scale
		var x0 := maxi(int(c.x - r_out - 2.0), 0)
		var x1 := mini(int(c.x + r_out + 2.0), T - 1)
		var y0 := maxi(int(c.y - r_out - 2.0), 0)
		var y1 := mini(int(c.y + r_out + 2.0), T - 1)
		for y in range(y0, y1 + 1):
			for x in range(x0, x1 + 1):
				var dx := float(x) - c.x
				var dy := float(y) - c.y
				var dist := sqrt(dx * dx + dy * dy)
				if dist > r_out or dist < 1.0:
					continue
				var t := dist / r_out
				var ang := atan2(dy, dx)
				var stri := 0.5 + 0.5 * sin(ang * 30.0 + dist * 0.55) * sin(ang * 13.0 - dist * 0.21)
				var shade := 1.0 + (stri - 0.5) * 0.17 * sin(t * PI) # striations, mid-iris
				if t < 0.38:
					shade *= 1.0 + 0.10 * (0.38 - t) / 0.38 # collarette lift near the pupil
				if t > 0.80:
					var ring := smoothstep(0.80, 1.0, t)
					shade *= 1.0 - 0.48 * ring # limbal ring
				var o := (y * T + x) * 4
				td[o] = clampi(int(float(td[o]) * shade), 0, 255)
				td[o + 1] = clampi(int(float(td[o + 1]) * shade), 0, 255)
				td[o + 2] = clampi(int(float(td[o + 2]) * shade), 0, 255)
	var out_img := Image.create_from_data(T, T, false, Image.FORMAT_RGBA8, td)
	out_img.generate_mipmaps()
	var tex := ImageTexture.create_from_image(out_img)
	_char_cache[key] = tex
	return tex

## Hair maps from the model's own hair albedo: a strand normal map
## (strong across the strands, weak along them — the sheet's strands run
## vertically) and a varied roughness so the sheen breaks up like hair.
static func hair_maps(albedo_tex: Texture2D) -> Dictionary:
	var key := "hair|" + (albedo_tex.resource_path if albedo_tex else str(albedo_tex))
	if _char_cache.has(key):
		return _char_cache[key]
	var out: Dictionary = {}
	var img := _char_tex_image(albedo_tex)
	if img == null:
		_char_cache[key] = out
		return out
	const N := 1024
	img.resize(N, N, Image.INTERPOLATE_BILINEAR)
	var data := img.get_data()
	var height := PackedByteArray()
	height.resize(N * N * 4)
	var rough := PackedByteArray()
	rough.resize(N * N * 4)
	for i in N * N:
		var o := i * 4
		var lum := (float(data[o]) * 0.35 + float(data[o + 1]) * 0.5 + float(data[o + 2]) * 0.15) / 255.0
		var hb := clampi(int(lum * 255.0), 0, 255)
		height[o] = hb
		height[o + 1] = hb
		height[o + 2] = hb
		height[o + 3] = 255
		var rb := clampi(int((0.60 - lum * 0.16) * 255.0), 90, 190)
		rough[o] = rb
		rough[o + 1] = rb
		rough[o + 2] = rb
		rough[o + 3] = 255
	out["normal"] = ImageTexture.create_from_image(_normal_from_height(height, N, 2.6, 0.8))
	var rimg := Image.create_from_data(N, N, false, Image.FORMAT_RGBA8, rough)
	rimg.generate_mipmaps()
	out["rough"] = ImageTexture.create_from_image(rimg)
	_char_cache[key] = out
	return out

## Strand normal + roughness for Ciro's long-hair panels (the panel
## texture from the realism pass), matching the base-hair treatment.
static func hair_panel_maps() -> Dictionary:
	if _char_cache.has("hair_panel_maps"):
		return _char_cache["hair_panel_maps"]
	var out: Dictionary = {}
	var tex := hair_panel_texture()
	if tex != null:
		out = hair_maps(tex)
	_char_cache["hair_panel_maps"] = out
	return out

## Fabric maps for the suit: the model's existing cloth normal map gets a
## fine woven perturbation folded in, plus a woven roughness variation —
## cloth that reads as cloth instead of painted plastic.
static func fabric_maps(albedo_tex: Texture2D, normal_tex: Texture2D) -> Dictionary:
	var key := "fabric|" + (albedo_tex.resource_path if albedo_tex else str(albedo_tex))
	if _char_cache.has(key):
		return _char_cache[key]
	var out: Dictionary = {}
	var img := _char_tex_image(albedo_tex)
	if img == null:
		_char_cache[key] = out
		return out
	const N := 1024
	img.resize(N, N, Image.INTERPOLATE_BILINEAR)
	var data := img.get_data()
	# weave height: a 2px cross-hatch plus the cloth's own luminance
	var height := PackedByteArray()
	height.resize(N * N * 4)
	var rough := PackedByteArray()
	rough.resize(N * N * 4)
	var mot := _field_gray(256, 9102, 0.03)
	mot.resize(N, N, Image.INTERPOLATE_BILINEAR)
	var md := mot.get_data()
	for y in N:
		for x in N:
			var i := y * N + x
			var o := i * 4
			var lum := (float(data[o]) * 0.35 + float(data[o + 1]) * 0.5 + float(data[o + 2]) * 0.15) / 255.0
			var weave := (1.0 if (x % 4) < 2 else -1.0) * (1.0 if (y % 4) < 2 else -1.0)
			var hb := clampi(int((0.5 + (lum - 0.5) * 0.4 + weave * 0.16) * 255.0), 0, 255)
			height[o] = hb
			height[o + 1] = hb
			height[o + 2] = hb
			height[o + 3] = 255
			var rb := clampi(int((0.84 + (float(md[o]) / 255.0 - 0.5) * 0.10 - lum * 0.03) * 255.0), 170, 245)
			rough[o] = rb
			rough[o + 1] = rb
			rough[o + 2] = rb
			rough[o + 3] = 255
	var weave_normal := _normal_from_height(height, N, 1.4, 1.4)
	if normal_tex != null:
		# fold the weave into the model's own cloth normal map
		var nimg := _char_tex_image(normal_tex)
		if nimg != null:
			nimg.resize(N, N, Image.INTERPOLATE_BILINEAR)
			var nd := nimg.get_data()
			var wd := weave_normal.get_data()
			var combined := PackedByteArray()
			combined.resize(N * N * 4)
			for i in N * N:
				var o := i * 4
				var v := Vector3(
					float(nd[o]) / 255.0 * 2.0 - 1.0 + (float(wd[o]) / 255.0 * 2.0 - 1.0) * 0.45,
					float(nd[o + 1]) / 255.0 * 2.0 - 1.0 + (float(wd[o + 1]) / 255.0 * 2.0 - 1.0) * 0.45,
					float(nd[o + 2]) / 255.0 * 2.0 - 1.0).normalized()
				combined[o] = int((v.x * 0.5 + 0.5) * 255.0)
				combined[o + 1] = int((v.y * 0.5 + 0.5) * 255.0)
				combined[o + 2] = int((v.z * 0.5 + 0.5) * 255.0)
				combined[o + 3] = 255
			var cimg := Image.create_from_data(N, N, false, Image.FORMAT_RGBA8, combined)
			cimg.generate_mipmaps()
			out["normal"] = ImageTexture.create_from_image(cimg)
	else:
		out["normal"] = ImageTexture.create_from_image(weave_normal)
	var rimg := Image.create_from_data(N, N, false, Image.FORMAT_RGBA8, rough)
	rimg.generate_mipmaps()
	out["rough"] = ImageTexture.create_from_image(rimg)
	_char_cache[key] = out
	return out

static func _human_surface(mi: MeshInstance3D, mat_name: String, fallback: int) -> int:
	for i in mi.mesh.get_surface_count():
		var m := mi.mesh.surface_get_material(i)
		if m != null and m.resource_name == mat_name:
			return i
	return fallback

## The material currently in effect for a surface: an override wins over
## the mesh's own material (so the twins' tint/streak work, applied as
## overrides before this runs, is respected as the source).
static func _human_source_mat(mi: MeshInstance3D, idx: int) -> StandardMaterial3D:
	var over := mi.get_surface_override_material(idx)
	if over is StandardMaterial3D:
		return over
	return mi.mesh.surface_get_material(idx) as StandardMaterial3D

static func _human_dup(mi: MeshInstance3D, idx: int) -> StandardMaterial3D:
	var src := _human_source_mat(mi, idx)
	if src == null:
		return null
	var m := src.duplicate() as StandardMaterial3D
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	mi.set_surface_override_material(idx, m)
	return m

## Run the full character treatment over a human model's mesh: skin
## shader + generated skin maps, layered eyes, strand hair, woven cloth.
## Returns true if the skin (the headline surface) was treated.
static func humanize(mi: MeshInstance3D) -> bool:
	if mi == null or mi.mesh == null:
		return false
	var treated := false
	# ---- skin: the wrap-light skin shader over the generated map set
	var si := _human_surface(mi, "Skin", 0)
	if si >= 0 and si < mi.mesh.get_surface_count():
		var src := _human_source_mat(mi, si)
		if src != null and src.albedo_texture != null:
			var maps := skin_maps(src.albedo_texture, src.roughness_texture)
			if not maps.is_empty():
				if _skin_shader == null:
					_skin_shader = load("res://shaders/skin.gdshader")
				if _skin_shader != null:
					var sm := ShaderMaterial.new()
					sm.shader = _skin_shader
					sm.set_shader_parameter("tex_albedo", maps["albedo"])
					sm.set_shader_parameter("tex_normal", maps["normal"])
					sm.set_shader_parameter("tex_rough", maps["rough"])
					mi.set_surface_override_material(si, sm)
					treated = true
	# ---- eyes: enhanced iris texture + a wet clearcoat layer
	var ei := _human_surface(mi, "Eyes", 2)
	if ei >= 0 and ei < mi.mesh.get_surface_count():
		var em := _human_dup(mi, ei)
		if em != null and em.albedo_texture != null:
			em.albedo_texture = enhanced_eye_texture(em.albedo_texture)
			em.roughness = 0.06
			em.clearcoat_enabled = true
			em.clearcoat = 0.9
			em.clearcoat_roughness = 0.12
	# ---- hair: strand normal + varied roughness over the existing albedo
	var hi := _human_surface(mi, "Hair", 9)
	if hi >= 0 and hi < mi.mesh.get_surface_count():
		var hm := _human_dup(mi, hi)
		if hm != null and hm.albedo_texture != null:
			var hmaps := hair_maps(hm.albedo_texture)
			if not hmaps.is_empty():
				hm.normal_enabled = true
				hm.normal_texture = hmaps["normal"]
				hm.normal_scale = 0.8
				hm.roughness_texture = hmaps["rough"]
				hm.roughness = 1.0
	# ---- outfit: woven cloth normal + roughness over the existing tint
	var oi := _human_surface(mi, "Outfit", 8)
	if oi >= 0 and oi < mi.mesh.get_surface_count():
		var om := _human_dup(mi, oi)
		if om != null and om.albedo_texture != null:
			var fmaps := fabric_maps(om.albedo_texture, om.normal_texture)
			if not fmaps.is_empty():
				om.normal_enabled = true
				om.normal_texture = fmaps["normal"]
				om.normal_scale = 0.85
				om.roughness_texture = fmaps["rough"]
				om.roughness = 1.0
	return treated

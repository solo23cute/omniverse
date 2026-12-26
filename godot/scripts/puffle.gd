class_name ArmyPuffle
extends Node3D
## A puffle — SpriteHollow's alien creature, visiting Armyverse as a pet
## (the pet system in docs/FEATURES-BY-GAME.md). Built for the realism
## pass to Solo's creature rule: puffles are ALIEN animals, so this keeps
## their own round style and gives them real creature detail instead of
## an Earth-animal look — a grained coat (generated fur texture), a soft
## fresnel fuzz shell on the silhouette, layered glossy eyes with
## catchlights that blink, and a breathing / hopping idle life.
##
## Everything is procedural (code + one small shader); no new binaries.

var _t := 0.0
var _base_y := 0.0
var _hop_at := 5.0
var _hop_t := -1.0
var _blink_at := 2.6
var _blink_t := -1.0
var _eyes: Array = []
var _body: Node3D
var _rng := RandomNumberGenerator.new()

static func build(parent: Node, pos: Vector3, body_col := Color(0.42, 0.30, 0.78),
		companion: Dictionary = {}) -> ArmyPuffle:
	var p := ArmyPuffle.new()
	p.position = pos
	parent.add_child(p)
	if companion.is_empty():
		p._build_body(body_col)
	else:
		p._build_companion(companion)
	return p

## Companion Puffles (DESIGN.md §8): the approved one-true-body GLB,
## shipped as base64 text and loaded at runtime via GLTFDocument
## (PR #45's pattern). Body geometry is never touched here — the model
## is only scaled (uniformly) and placed. Falls back to the procedural
## body if the model file cannot be read, so a missing asset never
## breaks the world.
func _build_companion(companion: Dictionary) -> void:
	_rng.randomize()
	_base_y = position.y
	_body = Node3D.new()
	add_child(_body)
	var type_id := String(companion.get("type", "dripple"))
	var finish_id := String(companion.get("finish", "classic"))
	set_meta("is_puffle", true)
	set_meta("is_companion", true)
	set_meta("companion_type", type_id)
	set_meta("companion_finish", finish_id)
	set_meta("wariness", float(companion.get("wariness",
		ArmyCompanions.wariness(type_id, finish_id))))
	var loaded := false
	var path := ArmyCompanions.model_b64_path(type_id, finish_id)
	if FileAccess.file_exists(path):
		var b64 := FileAccess.get_file_as_string(path).strip_edges()
		var raw := Marshalls.base64_to_raw(b64)
		if raw.size() > 0:
			var doc := GLTFDocument.new()
			var state := GLTFState.new()
			if doc.append_from_buffer(raw, "", state) == OK:
				var scene := doc.generate_scene(state)
				if scene != null:
					# Source body is ~3.0 tall; uniform scale only.
					scene.scale = Vector3.ONE * 0.22
					scene.position.y = 0.01
					_body.add_child(scene)
					loaded = true
	if not loaded:
		_build_body(Color(0.42, 0.30, 0.78))
		return
	var tinfo: Dictionary = ArmyCompanions.TYPES.get(type_id, {})
	Army.label3d(self, String(tinfo.get("display", type_id.capitalize())),
		Vector3(0, 0.86, 0), 56, Color(0.85, 0.80, 1.0), 0.005)

func _build_body(body_col: Color) -> void:
	_rng.randomize()
	_base_y = position.y
	_body = Node3D.new()
	add_child(_body)
	var light_col := body_col.lightened(0.35)
	# ---- coat: grained, not flat — generated fur texture over the colour
	var coat := Army.coat_maps(5177)
	var fur := StandardMaterial3D.new()
	fur.albedo_color = body_col
	fur.albedo_texture = coat["albedo"]
	fur.normal_enabled = true
	fur.normal_texture = coat["normal"]
	fur.normal_scale = 0.55
	fur.roughness = 0.94
	fur.uv1_scale = Vector3(3.0, 3.0, 3.0)
	var body := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.30
	sm.height = 0.60
	sm.radial_segments = 36
	sm.rings = 24
	body.mesh = sm
	body.scale = Vector3(1.0, 0.94, 0.96)
	body.position.y = 0.36
	body.material_override = fur
	_body.add_child(body)
	# ---- fuzz shell: soft furry silhouette
	var shell := MeshInstance3D.new()
	var shm := SphereMesh.new()
	shm.radius = 0.315
	shm.height = 0.63
	shm.radial_segments = 36
	shm.rings = 24
	shell.mesh = shm
	shell.scale = body.scale
	shell.position = body.position
	var fz := ShaderMaterial.new()
	fz.shader = load("res://shaders/puffle_fuzz.gdshader")
	fz.set_shader_parameter("tint", body_col.lightened(0.45))
	shell.material_override = fz
	_body.add_child(shell)
	# ---- belly patch (lighter, smoother)
	var belly := MeshInstance3D.new()
	var bm := SphereMesh.new()
	bm.radius = 0.235
	bm.height = 0.47
	bm.radial_segments = 28
	bm.rings = 18
	belly.mesh = bm
	belly.scale = Vector3(0.82, 0.9, 0.55)
	belly.position = Vector3(0, 0.30, 0.135)
	var bmat := StandardMaterial3D.new()
	bmat.albedo_color = light_col.lightened(0.25)
	bmat.roughness = 0.9
	belly.material_override = bmat
	_body.add_child(belly)
	# ---- eyes: white / iris / pupil / catchlight, glossy clearcoat
	for s in [-1.0, 1.0]:
		var eye := Node3D.new()
		eye.position = Vector3(s * 0.105, 0.44, 0.245)
		_body.add_child(eye)
		_eyes.append(eye)
		var white := _ball(eye, 0.072, Vector3.ZERO, _eye_mat(Color(0.97, 0.96, 0.94), 0.25))
		white.scale = Vector3(1.0, 1.12, 0.62)
		_ball(eye, 0.047, Vector3(0, 0.004, 0.038), _eye_mat(Color(0.30, 0.16, 0.42), 0.12)) # violet iris
		_ball(eye, 0.026, Vector3(0, 0.004, 0.058), _eye_mat(Color(0.03, 0.02, 0.05), 0.05)) # pupil
		var cl := _ball(eye, 0.013, Vector3(0.018, 0.026, 0.066), Army.emissive(Color(1, 1, 1), 1.2))
		cl.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# ---- cheek blush + tiny fangs (the SpriteHollow lineage look)
	for s in [-1.0, 1.0]:
		var blush := _ball(_body, 0.034, Vector3(s * 0.185, 0.335, 0.225),
			Army.plain(Color(0.92, 0.55, 0.62), 0.9))
		blush.scale = Vector3(1.0, 0.7, 0.4)
		var fang := MeshInstance3D.new()
		var fm := CylinderMesh.new()
		fm.top_radius = 0.0
		fm.bottom_radius = 0.011
		fm.height = 0.035
		fm.radial_segments = 8
		fang.mesh = fm
		fang.position = Vector3(s * 0.045, 0.295, 0.272)
		fang.rotation.x = PI # point down
		fang.material_override = Army.plain(Color(0.96, 0.95, 0.92), 0.4)
		_body.add_child(fang)
	# ---- ears (little cat-like nubs) + head tuft
	for s in [-1.0, 1.0]:
		var ear := MeshInstance3D.new()
		var em := CylinderMesh.new()
		em.top_radius = 0.0
		em.bottom_radius = 0.055
		em.height = 0.11
		em.radial_segments = 10
		ear.mesh = em
		ear.position = Vector3(s * 0.155, 0.635, 0.0)
		ear.rotation.z = -s * 0.18
		ear.material_override = fur
		_body.add_child(ear)
		var inner := MeshInstance3D.new()
		var im := CylinderMesh.new()
		im.top_radius = 0.0
		im.bottom_radius = 0.030
		im.height = 0.07
		im.radial_segments = 8
		inner.mesh = im
		inner.position = Vector3(s * 0.148, 0.625, 0.028)
		inner.rotation.z = -s * 0.18
		inner.material_override = Army.plain(Color(0.93, 0.62, 0.70), 0.85)
		_body.add_child(inner)
	for i in 3:
		_ball(_body, 0.045 - i * 0.008, Vector3((i - 1) * 0.05, 0.665, -0.01), fur)
	# ---- feet
	for s in [-1.0, 1.0]:
		var foot := _ball(_body, 0.075, Vector3(s * 0.115, 0.045, 0.10),
			Army.plain(body_col.darkened(0.35), 0.9))
		foot.scale = Vector3(1.0, 0.55, 1.35)
	Army.label3d(self, "Puffle", Vector3(0, 0.86, 0), 56, Color(0.85, 0.80, 1.0), 0.005)
	set_meta("is_puffle", true)

func _eye_mat(c: Color, rough: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	m.clearcoat_enabled = true
	m.clearcoat = 0.7
	m.clearcoat_roughness = 0.22
	return m

func _ball(parent: Node, r: float, pos: Vector3, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = r
	sm.height = r * 2.0
	sm.radial_segments = 20
	sm.rings = 14
	mi.mesh = sm
	mi.position = pos
	mi.material_override = mat
	parent.add_child(mi)
	return mi

## Idle life: breathing bob, a blink every few seconds, a happy hop now
## and then, and a slow look around — a creature, not a statue.
func _process(delta: float) -> void:
	_t += delta
	if _body == null:
		return
	var hop := 0.0
	if _hop_t >= 0.0:
		_hop_t += delta
		var k := _hop_t / 0.42
		if k >= 1.0:
			_hop_t = -1.0
			_hop_at = _t + _rng.randf_range(4.0, 8.0)
		else:
			hop = sin(k * PI) * 0.09
	elif _t >= _hop_at:
		_hop_t = 0.0
	_body.position.y = hop + sin(_t * 2.1) * 0.006
	_body.scale.y = 1.0 + sin(_t * 2.1) * 0.012
	_body.rotation.y = sin(_t * 0.35) * 0.22
	if _blink_t >= 0.0:
		_blink_t += delta
		var b := _blink_t / 0.16
		if b >= 1.0:
			_blink_t = -1.0
			_blink_at = _t + _rng.randf_range(2.2, 4.5)
			for e in _eyes:
				(e as Node3D).scale.y = 1.0
		else:
			for e in _eyes:
				(e as Node3D).scale.y = 1.0 - sin(b * PI) * 0.88
	elif _t >= _blink_at:
		_blink_t = 0.0

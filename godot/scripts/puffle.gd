class_name ArmyPuffle
extends Node3D
## A puffle — SpriteHollow's alien creature, visiting Armyverse as a pet
## (the pet system in docs/FEATURES-BY-GAME.md).
##
## PUFFLE FIX (Solo's verdict, 2026-12-25): the realism-pass puffle had
## drifted into a generic fuzz-ball that didn't read as Solo's puffles.
## This rebuild follows the established design — the Puffle Rush 3D
## puffle as built in the Super Bear Rush proof (course.gd
## _make_puffle_visual), cross-checked against the Puffle Rush face
## texture (puffle_face.png) and the SpriteHollow collection sheet:
##   * squashed round body (scale 1, 0.88, 1) resting ON the ground —
##     no feet, the body itself sits on the floor
##   * pale cream belly patch on the lower front, whatever the body colour
##   * THREE tapered tuft spikes on top in a CONTRASTING tuft colour
##   * small eyes: a white ball with a plain near-black OVAL pupil and
##     one tiny white highlight dot low in the pupil — no coloured iris,
##     no anime shine
##   * NO ears, NO fangs, NO blush cheeks — none of those are puffle parts
##   * NO fresnel fuzz shell: the silhouette stays clean like the design;
##     the alien-creature detail lives in a fine coat grain instead
## Puffles are Solo's ALIEN creatures: their own design, rendered with
## real detail — never Earth animals, never a generic plush ball.
##
## Everything is procedural (code only); no new binaries.

var _t := 0.0
var _hop_at := 5.0
var _hop_t := -1.0
var _body: Node3D
var _held := false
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
## body_col is the type's fluff colour; tuft_col its contrasting tuft /
## accent colour (SpriteHollow palettes carry both per type — e.g. the
## violet puffle wears a yellow tuft, like Charm and Potion on the
## collection sheet).
static func build(parent: Node, pos: Vector3, body_col := Color(0.42, 0.30, 0.78),
		tuft_col := Color(0.98, 0.80, 0.25)) -> ArmyPuffle:
	var p := ArmyPuffle.new()
	p.position = pos
	parent.add_child(p)
	p._build_body(body_col, tuft_col)
	return p

func _build_body(body_col: Color, tuft_col: Color) -> void:
	_rng.randomize()
	_body = Node3D.new()
	add_child(_body)
	# ---- coat: fine grain only — detail without the fuzz-ball silhouette
	var coat := Army.coat_maps(5177)
	var fur := StandardMaterial3D.new()
	fur.albedo_color = body_col
	fur.albedo_texture = coat["albedo"]
	fur.normal_enabled = true
	fur.normal_texture = coat["normal"]
	fur.normal_scale = 0.32
	fur.roughness = 0.92
	fur.uv1_scale = Vector3(2.5, 2.5, 2.5)
	# ---- body: the squashed round puffle body, resting on the ground
	var body := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.32
	sm.height = 0.64
	sm.radial_segments = 36
	sm.rings = 24
	body.mesh = sm
	body.scale = Vector3(1.0, 0.88, 1.0)
	body.position.y = 0.282 # bottom of the squash sits at y = 0
	body.material_override = fur
	_body.add_child(body)
	# ---- belly patch: pale cream, low on the front, every type
	var belly := MeshInstance3D.new()
	var bm := SphereMesh.new()
	bm.radius = 0.216
	bm.height = 0.432
	bm.radial_segments = 28
	bm.rings = 18
	belly.mesh = bm
	belly.scale = Vector3(1.0, 0.85, 0.55)
	belly.position = Vector3(0, 0.227, 0.205)
	belly.material_override = Army.plain(Color(0.99, 0.97, 0.92), 0.85)
	_body.add_child(belly)
	# ---- eyes: white ball + near-black oval pupil + one low highlight
	# (the Puffle Rush face texture) — small, centred, no coloured iris
	for s in [-1.0, 1.0]:
		var eye := Node3D.new()
		eye.position = Vector3(s * 0.113, 0.357, 0.263)
		_body.add_child(eye)
		_eyes.append(eye)
		_ball(eye, 0.070, Vector3.ZERO, _eye_mat(Color(0.98, 0.97, 0.95), 0.28))
		var pupil := _ball(eye, 0.036, Vector3(0, 0.004, 0.058),
			Army.plain(Color(0.05, 0.04, 0.06), 0.25))
		pupil.scale = Vector3(0.82, 1.3, 0.55) # the tall oval pupil
		var cl := _ball(eye, 0.011, Vector3(0.0, -0.018, 0.080),
			Army.emissive(Color(1, 1, 1), 1.0))
		cl.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# ---- tuft: three tapered spikes in the contrasting tuft colour
	var tuft_mat := Army.plain(tuft_col, 0.6)
	for off in [Vector3(0, 0.597, 0), Vector3(0.095, 0.562, 0.03), Vector3(-0.095, 0.562, -0.03)]:
		var spike := MeshInstance3D.new()
		var tm := CylinderMesh.new()
		tm.top_radius = 0.014
		tm.bottom_radius = 0.047
		tm.height = 0.15
		tm.radial_segments = 10
		spike.mesh = tm
		spike.position = off
		spike.rotation.z = -off.x * 2.2
		spike.material_override = tuft_mat
		_body.add_child(spike)
	Army.label3d(self, "Puffle", Vector3(0, 0.84, 0), 56, Color(0.85, 0.80, 1.0), 0.005)
	set_meta("is_puffle", true)
	set_meta("puffle_design", "puffle-rush-3d")

func _eye_mat(c: Color, rough: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	m.clearcoat_enabled = true
	m.clearcoat = 0.4
	m.clearcoat_roughness = 0.25
	return m

## Captures hold the puffle still, facing front.
func hold_still() -> void:
	_held = true
	if _body != null:
		_body.position.y = 0.0
		_body.rotation.y = 0.0
		_body.scale.y = 1.0

## Idle life: breathing bob, a happy hop now and then, and a slow look
## around — a creature, not a statue. (The old code puffle blinked by
## scaling built eye nodes; the real models carry their eyes in their
## atlas, so the blink went with the code body. The life that remains is
## the same motion the code puffle had.)
func _process(delta: float) -> void:
	if _held or _body == null:
		return
	_t += delta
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

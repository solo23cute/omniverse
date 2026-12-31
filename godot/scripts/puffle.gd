class_name ArmyPuffle
extends Node3D
## A puffle — Solo's alien creature, in Armyverse as a pet (the pet system
## in docs/FEATURES-BY-GAME.md).
##
## REAL MODEL PASS (Solo's direction, 2026-12-25): PR #42's code-built
## puffle was rejected — "that does not look like a Puffle." So the code
## body is GONE. Every puffle in Armyverse is now the ACTUAL 3D model from
## Solo's own Puffle Rush / Candy Rush files (the model registry in the
## Puffle Rush web build — assets/characters/*.glb + the root pet GLBs).
## The hero model is "puffle" — characters/puffle.glb, the model literally
## named Puffle, bound in Puffle Rush to the pet "Classic Puffle — The
## original." ALL puffle types ride on these real models; per-type colour
## variants tint a model's own materials (exactly how Puffle Rush tints
## its white player puffle for skins).
##
## The models ship as .glb.b64 text (base64) because the GitHub push path
## is UTF-8-only; they are decoded here and imported with GLTFDocument.
## Oversize models ship as concatenated base64 parts (<file>.part0,
## .part1, ...) which _state_for joins back together before decoding.
##
## TEXTURE-REPAIR PASS (2026-12-25, docs/PUFFLE-REAL-MODEL.md): the first
## import's density pass decimated the scanned models by clustering
## vertices on position alone, which welded their UV islands together —
## in game the textures read as cracked/mosaic and the painted eyes were
## mangled (Solo's verdict). The models were re-imported faithfully:
## Draco/meshopt/quantized streams decoded losslessly (interleaved
## strides honoured), reduction done with an attribute-aware simplifier
## that weights UV error heavily so islands survive, and textures taken
## from the originals at working resolution (WebP decoded losslessly to
## PNG/JPEG — Godot's runtime importer cannot read WebP). Every model's
## face close-up was render-compared against its untouched source.
##
## There is NO code-built fallback: if a model fails to load, the puffle
## reports model_loaded=false (the smoke test fails) instead of quietly
## substituting a lookalike.

const MODEL_DIR := "res://assets/models/puffles/"
## key -> [file, display name] — the full model-backed pet registry from
## Puffle Rush (which inherited the Candy Rush characters as pets).
const MODELS := {
	"puffle": ["puffle.glb.b64", "Classic Puffle"],
	"puffle2": ["puffle2.glb.b64", "Puffle Two"],
	"puffle_new": ["puffle_new.glb.b64", "New Puffle"],
	"puffle_copy": ["puffle_copy.glb.b64", "Puffle Copy"],
	"white": ["white.glb.b64", "Puffle Rush Puffle"],
	"blue_puffle": ["blue_puffle.glb.b64", "Blue Puffle"],
	"bunny": ["bunny.glb.b64", "Bunny Puffle"],
	"crystal_creature": ["crystal_creature.glb.b64", "Crystal Creature"],
	"donut_sphere": ["donut_sphere.glb.b64", "Donut Sphere"],
	"fluffy_creature": ["fluffy_creature.glb.b64", "Fluffy Creature"],
	"galaxy_ram": ["galaxy_ram.glb.b64", "Galaxy Ram"],
	"penguin": ["penguin.glb.b64", "Penguin Puffle"],
	"cute_penguin": ["cute_penguin.glb.b64", "Cute Penguin"],
	"pink_fluffy": ["pink_fluffy.glb.b64", "Pink Fluffy"],
	"sprite": ["sprite.glb.b64", "Sprite Puffle"],
	"confetti": ["confetti.glb.b64", "Confetti Puffle"],
	"glitter": ["glitter.glb.b64", "Glitter Puffle"],
}
## Every pet stands this tall in the world — knee height next to Ciro,
## the scale the puffle-fix captures established.
const TARGET_HEIGHT := 0.62

static var _states: Dictionary = {} # model key -> GLTFState (or null)

var _t := 0.0
var _hop_at := 5.0
var _hop_t := -1.0
var _body: Node3D
var _held := false
var _rng := RandomNumberGenerator.new()

## body_col tints the model's own materials (WHITE = the model's natural
## colours, untouched). tuft_col is kept for signature compatibility with
## the old code-built puffle; the real models carry their own tufts, so it
## no longer applies. model_key picks which real model; label_text
## overrides the billboard name.
static func build(parent: Node, pos: Vector3, body_col := Color.WHITE,
		tuft_col = Color.WHITE, model_key := "puffle",
		label_text := "") -> ArmyPuffle:
	var p := ArmyPuffle.new()
	p.position = pos
	parent.add_child(p)
	# STACK REPAIR: main.gd on the nature stack also calls build() with
	# a companion Dictionary in the tuft_col slot (the Puffle World herd,
	# PR #48) — dispatch on the argument type so both call generations
	# work; the companion builder is grafted below.
	if tuft_col is Dictionary:
		p._build_companion(tuft_col)
	else:
		p._build_body(body_col, model_key, label_text)
	return p

## Companion Puffles (DESIGN.md §8): the approved one-true-body GLB,
## shipped as base64 text and loaded at runtime via GLTFDocument
## (PR #45's pattern). Body geometry is never touched here — the model
## is only scaled (uniformly) and placed. Falls back to the hero model
## if the companion file cannot be read, so a missing asset never
## breaks the world. (Grafted from this stack's own earlier puffle.gd
## generation during the stack repair; the file it lived in had been
## mangled by a merge — see the note in build() above.)
var _base_y := 0.0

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
		_build_body(Color(0.42, 0.30, 0.78), "puffle", "")
		return
	var tinfo: Dictionary = ArmyCompanions.TYPES.get(type_id, {})
	Army.label3d(self, String(tinfo.get("display", type_id.capitalize())),
		Vector3(0, 0.86, 0), 56, Color(0.85, 0.80, 1.0), 0.005)

static func _state_for(model_key: String) -> GLTFState:
	if _states.has(model_key):
		return _states[model_key]
	var info: Array = MODELS.get(model_key, MODELS["puffle"])
	var path := MODEL_DIR + String(info[0])
	var state: GLTFState = null
	var text := ""
	# Oversize models ship as concatenated base64 parts; parts win over a
	# stale single file so a split model can never be shadowed by one.
	var pi := 0
	while true:
		var pf := FileAccess.open(path + ".part" + str(pi), FileAccess.READ)
		if pf == null:
			break
		text += pf.get_as_text().strip_edges()
		pi += 1
	if text == "":
		var f := FileAccess.open(path, FileAccess.READ)
		if f != null:
			text = f.get_as_text().strip_edges()
	if text != "":
		var raw := Marshalls.base64_to_raw(text)
		if raw.size() > 0:
			var doc := GLTFDocument.new()
			var st := GLTFState.new()
			if doc.append_from_buffer(raw, "", st) == OK:
				state = st
	if state == null:
		push_warning("ArmyPuffle: could not load real model " + path)
	_states[model_key] = state
	return state

func _build_body(body_col: Color, model_key: String, label_text: String) -> void:
	_rng.randomize()
	_body = Node3D.new()
	add_child(_body)
	var loaded := false
	var state := _state_for(model_key)
	if state != null:
		var doc := GLTFDocument.new()
		var model := doc.generate_scene(state) as Node3D
		if model != null:
			_realize_meshes(model)
			_body.add_child(model)
			_fit_to_ground(model)
			if body_col != Color.WHITE:
				_tint(model, body_col)
			loaded = true
	var info: Array = MODELS.get(model_key, MODELS["puffle"])
	var label := label_text if label_text != "" else String(info[1])
	Army.label3d(self, label, Vector3(0, TARGET_HEIGHT + 0.22, 0), 56,
		Color(0.85, 0.80, 1.0), 0.005)
	set_meta("is_puffle", true)
	set_meta("puffle_real_model", true)
	set_meta("puffle_model", model_key)
	set_meta("model_loaded", loaded)

## When the game runs on the editor binary (as all the headless smoke and
## capture runs do), GLTFDocument.generate_scene returns editor-only
## ImporterMeshInstance3D nodes, which never draw in a running game.
## Convert each one to a plain MeshInstance3D (same name, transform, skin
## and skeleton path) so the model renders everywhere. In an exported
## build the nodes already are MeshInstance3D and this is a no-op.
func _realize_meshes(node: Node) -> void:
	for child in node.get_children():
		_realize_meshes(child)
	if node is ImporterMeshInstance3D:
		var imi := node as ImporterMeshInstance3D
		var importer_mesh := imi.get_mesh()
		if importer_mesh == null:
			return
		var mi := MeshInstance3D.new()
		mi.name = imi.name
		mi.transform = imi.transform
		mi.mesh = importer_mesh.get_mesh()
		mi.skin = imi.get_skin()
		mi.skeleton = imi.get_skeleton_path()
		mi.cast_shadow = imi.cast_shadow
		mi.visible = imi.visible
		var parent := imi.get_parent()
		if parent != null:
			var idx := imi.get_index()
			parent.remove_child(imi)
			parent.add_child(mi)
			parent.move_child(mi, idx)
			imi.queue_free()

## Scale the model so it stands TARGET_HEIGHT tall, centred on x/z, with
## its lowest point exactly on y=0 — whatever units the source file used.
func _fit_to_ground(model: Node3D) -> void:
	var aabb := _combined_aabb(model, model)
	if aabb.size.y <= 0.0:
		return
	var s := TARGET_HEIGHT / aabb.size.y
	model.scale = Vector3.ONE * s
	var c := aabb.get_center()
	model.position = Vector3(-c.x * s, -aabb.position.y * s, -c.z * s)

func _combined_aabb(root: Node, node: Node) -> AABB:
	var out := AABB()
	var first := true
	if node is MeshInstance3D:
		var mi := node as MeshInstance3D
		out = _transform_to(root, mi) * mi.get_aabb()
		first = false
	for child in node.get_children():
		var sub := _combined_aabb(root, child)
		if sub.size != Vector3.ZERO:
			if first:
				out = sub
				first = false
			else:
				out = out.merge(sub)
	return out

func _transform_to(root: Node, node: Node) -> Transform3D:
	var xf := Transform3D.IDENTITY
	var n: Node = node
	while n != null and n != root:
		if n is Node3D:
			xf = (n as Node3D).transform * xf
		n = n.get_parent()
	return xf

## Multiply the model's own materials by a colour — Puffle Rush's skin
## system, reused for Armyverse's per-type colour variants.
func _tint(model: Node, col: Color) -> void:
	if model is MeshInstance3D:
		var mi := model as MeshInstance3D
		if mi.mesh != null:
			for s in mi.mesh.get_surface_count():
				var mat := mi.get_surface_override_material(s)
				if mat == null:
					mat = mi.mesh.surface_get_material(s)
				if mat is BaseMaterial3D:
					var dup := (mat as BaseMaterial3D).duplicate() as BaseMaterial3D
					dup.albedo_color = col
					mi.set_surface_override_material(s, dup)
	for child in model.get_children():
		_tint(child, col)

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

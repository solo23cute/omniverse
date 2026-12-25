class_name ArmyAnimal
extends CharacterBody3D
## Wildlife & pets for the Godot port: the repo's real rigged animal GLBs
## (Quaternius CC0; cat/bear/hawk CC-BY 3.0 — see ASSETS-LICENSE.md),
## extracted from the web build by tools/extract_assets.py.
## Wild animals wander a home patch in the rural / era districts they belong
## to; one adopted Shiba Inu is the player's pet and follows them everywhere.

var species := "shiba"
var is_pet := false
var home := Vector3.ZERO
var wander_r := 14.0
var walk_speed := 1.4
var model: Node3D
var anim: AnimationPlayer
var target: Vector3
var _wait := 0.0
var _rng := RandomNumberGenerator.new()
var follow_target: Node3D

const SCALE := {
	"shiba": 0.62, "husky": 0.72, "cat": 0.4, "rat": 0.3, "fox": 0.6, "wolf": 0.85,
	"deer": 1.0, "stag": 1.1, "horse": 1.05, "whitehorse": 1.05, "donkey": 0.95,
	"cow": 1.0, "bull": 1.05, "alpaca": 0.95, "bear": 1.15, "hawk": 0.5,
	"trex": 2.6, "raptor": 1.3, "triceratops": 2.2, "stegosaurus": 2.4,
	"apatosaurus": 3.2, "parasaurolophus": 2.2,
}

static func spawn(parent: Node, pos: Vector3, p_species: String, p_home: Vector3, p_wander: float) -> ArmyAnimal:
	var a := ArmyAnimal.new()
	a.species = p_species
	a.position = pos
	a.home = p_home
	a.wander_r = p_wander
	parent.add_child(a)
	return a

static func spawn_pet(parent: Node, pos: Vector3, follow: Node3D) -> ArmyAnimal:
	var a := ArmyAnimal.new()
	a.species = "shiba"
	a.is_pet = true
	a.position = pos
	a.follow_target = follow
	a.walk_speed = 3.4
	parent.add_child(a)
	return a

func _ready() -> void:
	_rng.randomize()
	collision_layer = 4
	collision_mask = 1
	var cs := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	var s: float = SCALE.get(species, 0.8)
	cap.radius = 0.35 * s
	cap.height = 1.0 * s
	cs.shape = cap
	cs.position.y = 0.5 * s
	add_child(cs)
	var path := "res://assets/models/animals/%s.glb" % species
	if ResourceLoader.exists(path):
		var packed: PackedScene = load(path)
		if packed:
			model = packed.instantiate()
			model.scale = Vector3.ONE * s
			add_child(model)
			anim = _find_anim(model)
			if anim:
				anim.playback_default_blend_time = 0.2
				_resolve_anims()
				_play("Idle")
			_apply_coat_detail(model)
	target = global_position
	if is_pet:
		add_to_group("interactable")
		set_meta("interact_kind", "pet")

func _find_anim(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var f := _find_anim(c)
		if f:
			return f
	return null

## Species that already carry real photo textures — left untouched.
const COAT_SKIP := ["bear", "cat"]
## Surface names that are coat/fur on the Quaternius rigs.
const FUR_SURFACES := ["Main", "Main_Light", "Main_Dark", "Hair", "Grey", "Black", "Muzzle"]

## Realism pass — Earth animals. The Quaternius models ship with NO UVs
## and flat vertex colours, which is exactly the plastic-toy read Solo
## flagged ("certain animals still look cartoonish"). This gives every
## fur surface a generated grain coat — a bright mottled albedo plus a
## strand normal map, projected TRIPLANAR so it needs no UVs and moves
## with the body — and gives eyes (and noses) a wet clearcoat shine.
## The geometry stays low-poly; the coat is what changes. See
## docs/REALISM-PASS.md for the honest limits.
func _apply_coat_detail(root: Node) -> void:
	if species in COAT_SKIP or root == null:
		return
	var coat := Army.coat_maps(3100 + (abs(species.hash()) % 977))
	var treated := false
	for mi in _mesh_instances(root):
		for i in mi.mesh.get_surface_count():
			var mat := mi.mesh.surface_get_material(i) as StandardMaterial3D
			if mat == null:
				continue
			var mname := mat.resource_name
			if mname.begins_with("Eye") or mname == "Nose":
				if mname.contains("Black") or mname.contains("Pupil") or mname == "Nose":
					var shiny := mat.duplicate() as StandardMaterial3D
					shiny.roughness = 0.12
					shiny.clearcoat_enabled = true
					shiny.clearcoat = 0.65
					shiny.clearcoat_roughness = 0.25
					mi.set_surface_override_material(i, shiny)
				continue
			var is_fur := false
			for f in FUR_SURFACES:
				if mname == f:
					is_fur = true
					break
			if not is_fur:
				continue
			var dup := mat.duplicate() as StandardMaterial3D
			dup.albedo_texture = coat["albedo"]
			dup.normal_enabled = true
			dup.normal_texture = coat["normal"]
			dup.normal_scale = 0.7
			dup.uv1_triplanar = true
			dup.uv1_scale = Vector3(2.2, 2.2, 2.2)
			dup.roughness = 0.95
			mi.set_surface_override_material(i, dup)
			treated = true
	if treated:
		set_meta("coat_detail", true)

func _mesh_instances(n: Node) -> Array:
	var out: Array = []
	if n is MeshInstance3D and n.mesh != null:
		out.append(n)
	for c in n.get_children():
		out.append_array(_mesh_instances(c))
	return out

func interact_label() -> String:
	return "Pet the dog"

func pet() -> void:
	GameState.emit_toast("🐾 Your Shiba wags its whole back end. Loyal since Port Solara.", "social")
	GameState.add_combo(5, "good dog")

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= 22.0 * delta
	else:
		velocity.y = -0.5
	var goal := target
	var speed := walk_speed
	if is_pet and follow_target:
		goal = follow_target.global_position
		var d := global_position.distance_to(goal)
		if d < 2.2:
			_idle(delta)
			move_and_slide()
			return
		speed = walk_speed if d < 9.0 else 6.4
	elif _wait > 0.0:
		_wait -= delta
		_idle(delta)
		move_and_slide()
		return
	var to := goal - global_position
	to.y = 0.0
	if to.length() < 0.8:
		if not is_pet:
			target = home + Vector3(_rng.randf_range(-wander_r, wander_r), 0, _rng.randf_range(-wander_r, wander_r))
			_wait = _rng.randf_range(1.5, 5.0)
		_idle(delta)
	else:
		var dir := to.normalized()
		velocity.x = dir.x * speed
		velocity.z = dir.z * speed
		if model:
			model.rotation.y = lerp_angle(model.rotation.y, atan2(dir.x, dir.z), 6.0 * delta)
		_play("Walk")
	move_and_slide()

func _idle(_delta: float) -> void:
	velocity.x = 0.0
	velocity.z = 0.0
	_play("Idle")

var _anim_names: Dictionary = {}

## Some GLBs name clips "Idle"/"Walk", the dinosaurs/rat use prefixed
## names ("TRex_Idle"), the hawk only has "Fly", bear/cat have none.
## Resolve each intent to a real clip once, at load.
func _resolve_anims() -> void:
	if anim == null:
		return
	var list := anim.get_animation_list()
	for want in ["Idle", "Walk"]:
		if list.has(want):
			_anim_names[want] = want
			continue
		for n in list:
			if str(n).to_lower().ends_with(want.to_lower()):
				_anim_names[want] = n
				break
	if not _anim_names.has("Walk") and list.has("Fly"):
		_anim_names["Walk"] = "Fly"
	if not _anim_names.has("Idle") and not list.is_empty():
		_anim_names["Idle"] = list[0]

func _play(want: String) -> void:
	if anim == null:
		return
	var real: String = _anim_names.get(want, want)
	if anim.current_animation != real and anim.has_animation(real):
		anim.play(real)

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

class_name ArmyNPC
extends CharacterBody3D
## A San Aurelio pedestrian: one of the repo's real MakeHuman models (CC0)
## wandering a waypoint loop on its district's sidewalks. Shows a name label
## (gang-coloured in gang districts) and can be talked to — talk lines come
## from the district's life/crime hooks and feed the social layer.

var display_name := "Local"
var gang_id := ""
var district: Dictionary = {}
var waypoints: Array = []
var wp_i := 0
var walk_speed := 1.6
var model: Node3D
var anim: AnimationPlayer
var _talk_lines: Array = []
var _rng := RandomNumberGenerator.new()

const NAMES := ["Marisol", "Dre", "Paloma", "Tito", "Rosa", "Khalil", "Bea", "Marco",
	"Luz", "Deshawn", "Carmen", "Yusuf", "Nena", "Rafael", "Tanya", "Omar",
	"Isabel", "Curtis", "Alba", "Jerome", "Selena", "Hugo", "Maya", "Felix"]

static func spawn(parent: Node, pos: Vector3, p_district: Dictionary, p_waypoints: Array, seed_text: String) -> ArmyNPC:
	var npc := ArmyNPC.new()
	npc.position = pos
	npc.district = p_district
	npc.waypoints = p_waypoints
	npc.gang_id = str(p_district.get("gang", ""))
	var r := Army.seeded_rng(seed_text)
	npc.display_name = NAMES[r.randi() % NAMES.size()]
	parent.add_child(npc)
	return npc

func _ready() -> void:
	_rng.randomize()
	collision_layer = 4
	collision_mask = 1 | 2
	# GROUND-COLLISION FIX (Solo, 2026-12-30): same snap as the player.
	floor_snap_length = 0.30
	var cs := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.32
	cap.height = 1.7
	cs.shape = cap
	cs.position.y = 0.85
	add_child(cs)
	var which := "woman" if _rng.randf() < 0.5 else "man"
	var packed: PackedScene = load("res://assets/models/human-%s.glb" % which)
	if packed:
		model = packed.instantiate()
		add_child(model)
		anim = _find_anim(model)
		if anim:
			anim.playback_default_blend_time = 0.25
			anim.play("Walk")
		# Character pass: every pedestrian gets the skin system too
		# (maps are generated once per model and shared — see Army).
		var mi := _find_mesh(model)
		if mi:
			Army.humanize(mi)
	var label_color := Color(1, 1, 1)
	if gang_id != "":
		label_color = Army.hex_col(GameState.gang_colors(gang_id)[0], Color(1, 1, 1))
	Army.label3d(self, display_name, Vector3(0, 2.05, 0), 64, label_color, 0.0055)
	_talk_lines = [
		str(district.get("life", "Living my life in San Aurelio.")),
		str(district.get("crime", "Keep your head down around here.")),
		"This is %s. %s" % [str(district.get("name", "")), str(district.get("vibe", ""))],
	]
	add_to_group("interactable")
	set_meta("interact_kind", "npc")

func _find_anim(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var f := _find_anim(c)
		if f:
			return f
	return null

func _find_mesh(n: Node) -> MeshInstance3D:
	if n is MeshInstance3D and n.mesh != null and n.mesh.get_surface_count() > 1:
		return n
	for c in n.get_children():
		var f := _find_mesh(c)
		if f:
			return f
	return null

func interact_label() -> String:
	return "Talk — %s" % display_name

func talk() -> String:
	var line: String = _talk_lines[_rng.randi() % _talk_lines.size()]
	GameState.emit_toast("💬 %s: %s" % [display_name, line], "social")
	if gang_id != "" and _rng.randf() < 0.35:
		GameState.add_respect(gang_id, 1, "word on the street in %s" % str(district.get("name", "")))
	return line

func _physics_process(delta: float) -> void:
	if waypoints.is_empty():
		return
	if not is_on_floor():
		velocity.y -= 22.0 * delta
	else:
		velocity.y = -0.5
	var target: Vector3 = waypoints[wp_i]
	var to := target - global_position
	to.y = 0.0
	if to.length() < 1.2:
		wp_i = (wp_i + 1) % waypoints.size()
		velocity.x = 0.0
		velocity.z = 0.0
		if anim and anim.current_animation != "Idle":
			anim.play("Idle")
	else:
		var dir := to.normalized()
		velocity.x = dir.x * walk_speed
		velocity.z = dir.z * walk_speed
		if model:
			model.rotation.y = lerp_angle(model.rotation.y, atan2(dir.x, dir.z), 8.0 * delta)
		if anim and anim.current_animation != "Walk":
			anim.play("Walk")
	_grounded_move()

## Step-up assist, same as the player's (see player.gd for the full
## story): without it an NPC bonks on the sidewalk curb and never
## reaches its next waypoint.
const STEP_HEIGHT := 0.30

func _grounded_move() -> void:
	var intent := velocity
	var start := global_position
	var was_floor := is_on_floor()
	var want := Vector3(intent.x, 0.0, intent.z) * get_physics_process_delta_time()
	move_and_slide()
	if not was_floor or want.length() < 0.002 or not is_on_wall():
		return
	var got := Vector3(global_position.x - start.x, 0.0, global_position.z - start.z)
	if got.length() >= want.length() * 0.8:
		return
	global_position = start
	velocity = intent
	move_and_collide(Vector3.UP * STEP_HEIGHT)
	velocity = intent
	move_and_slide()
	velocity.x = intent.x
	velocity.z = intent.z

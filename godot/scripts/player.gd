class_name ArmyPlayer
extends CharacterBody3D
## The player: one of the repo's real MakeHuman models (CC0) chosen in the
## Creator (woman/man), with the Bear Den Gym fitness system — fitness
## visibly widens the body's build (abs/bulk, PR #27 design) and is driven
## by GameState.fitness. Third-person orbit camera, top-down homage camera
## (T), swimming in open water, and a workout state used by gyms.

var model: Node3D
var anim: AnimationPlayer
var pivot: Node3D
var spring: SpringArm3D
var cam: Camera3D
var yaw := 0.0
var pitch := -0.30
var walk_speed := 3.4
var run_speed := 6.8
var capture_mode := false
var topdown := false
var swimming := false
var working_out := false
var workout_time := 0.0
var controls_locked := false   # creator panel / interior menus open

func _ready() -> void:
	collision_layer = 4
	collision_mask = 1 | 2
	# GROUND-COLLISION FIX (Solo, 2026-12-30): snap keeps the feet
	# glued through small drops so curbs read as steps, not bumps.
	floor_snap_length = 0.30
	var cs := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.32
	cap.height = 1.7
	cs.shape = cap
	cs.position.y = 0.85
	add_child(cs)
	_build_model()
	pivot = Node3D.new()
	pivot.position.y = 1.55
	add_child(pivot)
	spring = SpringArm3D.new()
	spring.spring_length = 5.2
	spring.margin = 0.3
	pivot.add_child(spring)
	cam = Camera3D.new()
	cam.fov = 62.0
	spring.add_child(cam)
	if not capture_mode:
		cam.current = true

func _build_model() -> void:
	if model:
		model.queue_free()
		model = null
		anim = null
	var packed: PackedScene = load("res://assets/models/human-%s.glb" % GameState.model_choice)
	if packed:
		model = packed.instantiate()
		add_child(model)
		anim = _find_anim(model)
		if anim:
			anim.playback_default_blend_time = 0.25
			anim.play("Idle")
		# Character pass: the player's own body gets the skin system.
		var mi := _find_mesh(model)
		if mi:
			Army.humanize(mi)
	apply_fitness()

## Fitness shows on the body: shoulders/torso widen with training.
func apply_fitness() -> void:
	if model:
		var bulk := 0.94 + GameState.fitness * 0.22
		model.scale = Vector3(bulk, 1.0, bulk)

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

func set_capture_mode(on: bool) -> void:
	capture_mode = on
	if cam:
		cam.current = not on

func set_topdown(on: bool) -> void:
	topdown = on
	if topdown:
		spring.spring_length = 46.0
		pitch = -1.45
	else:
		spring.spring_length = 5.2
		pitch = -0.30

func start_workout(seconds: float) -> void:
	working_out = true
	workout_time = seconds
	if anim:
		anim.play("Run") # on-the-spot training loop

func _unhandled_input(event: InputEvent) -> void:
	if capture_mode or controls_locked:
		return
	if event is InputEventMouseButton and event.pressed and not GameState.driving:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	if event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		yaw -= event.relative.x * 0.0032
		if not topdown:
			pitch = clampf(pitch - event.relative.y * 0.0032, -1.1, 0.45)

func _physics_process(delta: float) -> void:
	if capture_mode:
		return
	if working_out:
		workout_time -= delta
		velocity.x = 0.0
		velocity.z = 0.0
		if not is_on_floor():
			velocity.y -= 22.0 * delta
		else:
			velocity.y = -0.5
		move_and_slide()
		if workout_time <= 0.0:
			working_out = false
			if anim:
				anim.play("Idle")
			GameState.fitness = clampf(GameState.fitness + 0.06, 0.0, 1.0)
			apply_fitness()
			GameState.add_combo(40, "workout done — gains!")
			GameState.stats_changed.emit()
		return
	pivot.rotation = Vector3(pitch, yaw, 0.0)

	var input_dir := Vector2.ZERO
	if not controls_locked and not GameState.driving:
		if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT):
			input_dir.x -= 1.0
		if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT):
			input_dir.x += 1.0
		if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP):
			input_dir.y -= 1.0
		if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN):
			input_dir.y += 1.0
		input_dir += GameState.touch_move
		input_dir = input_dir.limit_length(1.0)
		# on touch devices the camera follows behind the movement direction
		if GameState.touch_move.length() > 0.1 and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
			var want_yaw := atan2(-input_dir.x, input_dir.y) + PI
			yaw = lerp_angle(yaw, want_yaw, 3.5 * delta)

	# GROUND-COLLISION FIX: interiors live at y = -300, far below the
	# swim line — indoors the player "swam" and floated up through the
	# ceiling. Never swim inside a building.
	swimming = global_position.y < -0.25 and not GameState.in_interior
	var running := (Input.is_action_pressed("sprint") or GameState.touch_run) and not swimming
	var speed := walk_speed
	if running:
		speed = run_speed
	if swimming:
		speed = 1.7
	# flood water (hurricane events only — everyday ground is dry): wading
	# slows you down; deep water is a struggle, never an instant kill
	var flood := GameState.flood_height_at(global_position)
	if flood > 0.05 and global_position.y < flood:
		speed *= clampf(1.0 - flood * 0.45, 0.35, 1.0)
		if flood > 1.0:
			speed = minf(speed, 1.6)
	var basis_yaw := Basis(Vector3.UP, yaw)
	var dir := basis_yaw * Vector3(input_dir.x, 0.0, input_dir.y)

	if swimming:
		velocity.y = move_toward(velocity.y, -global_position.y - 0.15, 6.0 * delta)
	elif not is_on_floor():
		velocity.y -= 22.0 * delta
	else:
		velocity.y = -0.5
		if Input.is_action_just_pressed("jump") and not controls_locked and not GameState.driving:
			velocity.y = 8.0

	if dir.length() > 0.05 and not GameState.driving:
		velocity.x = dir.x * speed
		velocity.z = dir.z * speed
		if model:
			var target_yaw := atan2(dir.x, dir.z)
			model.rotation.y = lerp_angle(model.rotation.y, target_yaw, 12.0 * delta)
		if anim and not swimming:
			var want := "Run" if running else "Walk"
			if anim.current_animation != want:
				anim.play(want)
	else:
		velocity.x = move_toward(velocity.x, 0.0, speed)
		velocity.z = move_toward(velocity.z, 0.0, speed)
		if anim and anim.current_animation != "Idle":
			anim.play("Idle")
	_grounded_move()

## Step-up assist: city curbs (sidewalk 0.15 from grass, station slab
## 0.19, club stage 0.26) are steeper than the capsule's round bottom can
## climb (the curb edge meets the capsule at ~58 degrees, past
## floor_max_angle), so without this the player bonks on every curb.
## When a grounded horizontal move is blocked, lift the body by
## STEP_HEIGHT and re-run the move from the lifted pose: as the capsule
## crosses the edge its support becomes the step's top face and gravity
## + floor snap settle it there. A tall wall still blocks the re-run —
## the body just falls back to the floor it came from.
const STEP_HEIGHT := 0.30

func _grounded_move() -> void:
	if swimming or velocity.y > 0.5:
		move_and_slide()
		return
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

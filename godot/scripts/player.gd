extends CharacterBody3D
## Third-person player for the Godot proof: the real MakeHuman woman model
## (CC0, see ASSETS-LICENSE.md in the repo) with Idle / Walk / Run animations.
## WASD or arrow keys to walk, Shift to run, mouse (click to capture) orbits
## the camera, Esc releases the mouse. Driving is the next step after the proof.

var model: Node3D
var anim: AnimationPlayer
var pivot: Node3D
var cam: Camera3D
var yaw := 0.0
var pitch := -0.30
var walk_speed := 3.2
var run_speed := 6.5
var capture_mode := false

func _ready() -> void:
	var cs := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.32
	cap.height = 1.7
	cs.shape = cap
	cs.position.y = 0.85
	add_child(cs)

	var packed: PackedScene = load("res://assets/models/human-woman.glb")
	if packed:
		model = packed.instantiate()
		add_child(model)
		anim = _find_animation_player(model)
		if anim:
			anim.playback_default_blend_time = 0.25
			anim.play("Idle")

	pivot = Node3D.new()
	pivot.position.y = 1.55
	add_child(pivot)
	var spring := SpringArm3D.new()
	spring.spring_length = 5.0
	spring.margin = 0.3
	pivot.add_child(spring)
	cam = Camera3D.new()
	cam.fov = 62.0
	spring.add_child(cam)
	if not capture_mode:
		cam.current = true

func _find_animation_player(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var found := _find_animation_player(c)
		if found:
			return found
	return null

func set_capture_mode(on: bool) -> void:
	capture_mode = on
	if cam:
		cam.current = not on

func _unhandled_input(event: InputEvent) -> void:
	if capture_mode:
		return
	if event is InputEventMouseButton and event.pressed:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	if event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		yaw -= event.relative.x * 0.0032
		pitch = clampf(pitch - event.relative.y * 0.0032, -1.1, 0.45)

func _physics_process(delta: float) -> void:
	if capture_mode:
		return
	pivot.rotation = Vector3(pitch, yaw, 0.0)

	var input_dir := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT):
		input_dir.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT):
		input_dir.x += 1.0
	if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP):
		input_dir.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN):
		input_dir.y += 1.0
	input_dir = input_dir.normalized()

	var running := Input.is_physical_key_pressed(KEY_SHIFT)
	var speed := run_speed if running else walk_speed
	var basis_yaw := Basis(Vector3.UP, yaw)
	var dir := (basis_yaw * Vector3(input_dir.x, 0.0, input_dir.y))

	if not is_on_floor():
		velocity.y -= 22.0 * delta
	else:
		velocity.y = -0.5

	if dir.length() > 0.05:
		velocity.x = dir.x * speed
		velocity.z = dir.z * speed
		if model:
			var target_yaw := atan2(dir.x, dir.z)
			model.rotation.y = lerp_angle(model.rotation.y, target_yaw, 12.0 * delta)
		if anim:
			var want := "Run" if running else "Walk"
			if anim.current_animation != want:
				anim.play(want)
	else:
		velocity.x = move_toward(velocity.x, 0.0, speed)
		velocity.z = move_toward(velocity.z, 0.0, speed)
		if anim and anim.current_animation != "Idle":
			anim.play("Idle")

	move_and_slide()
	# Proof bounds: keep the player on the Neon Reach street.
	position.x = clampf(position.x, -9.5, 9.5)
	position.z = clampf(position.z, -58.0, 58.0)

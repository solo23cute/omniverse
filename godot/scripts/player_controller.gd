extends CharacterBody3D
class_name OmniversePlayerController

@export var walk_speed: float = 5.2
@export var sprint_speed: float = 8.4
@export var ground_acceleration: float = 22.0
@export var air_acceleration: float = 7.0
@export var jump_velocity: float = 4.6
@export var mouse_sensitivity: float = 0.0024
@export var controller_look_speed: float = 2.2

@onready var camera_pivot: Node3D = $CameraPivot
@onready var spring_arm: SpringArm3D = $CameraPivot/SpringArm3D

var _pitch: float = -0.22

func _ready() -> void:
	add_to_group("local_player")
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	if SaveManager.load_player(self):
		_pitch = spring_arm.rotation.x

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		camera_pivot.rotate_y(-event.relative.x * mouse_sensitivity)
		_pitch = clampf(_pitch - event.relative.y * mouse_sensitivity, -0.95, 0.12)
		spring_arm.rotation.x = _pitch
	elif event is InputEventKey and event.pressed:
		if event.keycode == KEY_ESCAPE:
			Input.mouse_mode = Input.MOUSE_MODE_VISIBLE if Input.mouse_mode == Input.MOUSE_MODE_CAPTURED else Input.MOUSE_MODE_CAPTURED
		elif event.keycode == KEY_F5:
			var save_error: Error = SaveManager.save_player(self)
			if save_error == OK:
				print("Armyverse: game saved.")
			else:
				push_warning("Armyverse: save failed (error %d)." % save_error)
		elif event.keycode == KEY_F9:
			if SaveManager.load_player(self):
				_pitch = spring_arm.rotation.x
				print("Armyverse: game loaded.")
			else:
				print("Armyverse: no valid save was found.")

func _physics_process(delta: float) -> void:
	_apply_controller_camera(delta)
	if Input.is_action_just_pressed("interact"):
		_try_interact()
	if Input.is_action_just_pressed("exit_interior"):
		var managers := get_tree().get_nodes_in_group("interior_manager")
		if not managers.is_empty():
			managers[0].call("exit_building", self)
	var move_input: Vector2 = Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var camera_basis: Basis = camera_pivot.global_transform.basis
	var move_direction: Vector3 = camera_basis.x * move_input.x + camera_basis.z * move_input.y
	move_direction.y = 0.0
	move_direction = move_direction.normalized()
	var target_speed: float = sprint_speed if Input.is_action_pressed("sprint") else walk_speed
	var acceleration: float = ground_acceleration if is_on_floor() else air_acceleration
	velocity.x = move_toward(velocity.x, move_direction.x * target_speed, acceleration * delta)
	velocity.z = move_toward(velocity.z, move_direction.z * target_speed, acceleration * delta)
	if not is_on_floor():
		velocity.y -= float(ProjectSettings.get_setting("physics/3d/default_gravity")) * delta
	elif Input.is_action_just_pressed("jump"):
		velocity.y = jump_velocity
	move_and_slide()
	var horizontal_speed := Vector2(velocity.x, velocity.z).length()
	$CharacterVisuals.set_motion_state(horizontal_speed, velocity.y, is_on_floor())
	if move_direction.length_squared() > 0.01:
		var target_yaw: float = atan2(move_direction.x, move_direction.z)
		$CharacterVisuals.rotation.y = lerp_angle($CharacterVisuals.rotation.y, target_yaw, minf(1.0, delta * 10.0))

func _apply_controller_camera(delta: float) -> void:
	var look := Vector2(
		Input.get_axis("camera_look_left", "camera_look_right"),
		Input.get_axis("camera_look_up", "camera_look_down")
	)
	if look.length_squared() < 0.01:
		return
	camera_pivot.rotate_y(-look.x * controller_look_speed * delta)
	_pitch = clampf(_pitch + look.y * controller_look_speed * delta, -0.95, 0.12)
	spring_arm.rotation.x = _pitch

func _try_interact() -> void:
	var nearest_vehicle: Node3D
	var nearest_vehicle_distance: float = 4.5
	for candidate in get_tree().get_nodes_in_group("drivable_vehicle"):
		if candidate is Node3D:
			var distance: float = global_position.distance_to(candidate.global_position)
			if distance < nearest_vehicle_distance:
				nearest_vehicle = candidate
				nearest_vehicle_distance = distance
	if nearest_vehicle != null:
		nearest_vehicle.call("enter_vehicle", self)
		return
	var nearest_entrance: Node3D
	var nearest_entrance_distance: float = 3.5
	for candidate in get_tree().get_nodes_in_group("building_entrance"):
		if candidate is Node3D:
			var distance: float = global_position.distance_to(candidate.global_position)
			if distance < nearest_entrance_distance:
				nearest_entrance = candidate
				nearest_entrance_distance = distance
	if nearest_entrance != null:
		nearest_entrance.call("enter_building", self)

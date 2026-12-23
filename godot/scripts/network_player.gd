extends CharacterBody3D
class_name ArmyverseNetworkPlayer

@export var move_speed: float = 5.0
@export var sprint_speed: float = 7.8
@export var jump_velocity: float = 4.4

var _gravity: float = 9.8
@onready var _visuals: ArmyverseCharacterVisuals = $CharacterVisuals

func _ready() -> void:
	var owns_avatar := is_multiplayer_authority()
	set_physics_process(owns_avatar)
	set_process_unhandled_input(owns_avatar)
	if owns_avatar:
		var camera := Camera3D.new()
		camera.name = "LocalCamera"
		camera.position = Vector3(0.0, 2.8, 6.2)
		camera.rotation_degrees = Vector3(-14.0, 0.0, 0.0)
		camera.current = true
		add_child(camera)

func _physics_process(delta: float) -> void:
	if not is_multiplayer_authority():
		return

	var input_vector := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := Vector3(input_vector.x, 0.0, input_vector.y).normalized()
	var speed := sprint_speed if Input.is_action_pressed("sprint") else move_speed
	velocity.x = move_toward(velocity.x, direction.x * speed, 20.0 * delta)
	velocity.z = move_toward(velocity.z, direction.z * speed, 20.0 * delta)

	if not is_on_floor():
		velocity.y -= _gravity * delta
	elif Input.is_action_just_pressed("jump"):
		velocity.y = jump_velocity

	move_and_slide()
	_visuals.set_motion_state(Vector2(velocity.x, velocity.z).length(), velocity.y, is_on_floor())
	if direction.length_squared() > 0.01:
		rotation.y = lerp_angle(rotation.y, atan2(direction.x, direction.z), minf(1.0, delta * 10.0))

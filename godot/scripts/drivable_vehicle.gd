extends CharacterBody3D
class_name ArmyverseDrivableVehicle

@export var acceleration: float = 18.0
@export var reverse_acceleration: float = 10.0
@export var max_forward_speed: float = 24.0
@export var max_reverse_speed: float = 9.0
@export var steering_rate: float = 1.65
@export var friction_rate: float = 8.0

var driver: CharacterBody3D
var speed: float = 0.0
var _camera: Camera3D
var _camera_pivot: Node3D
var _camera_pitch: float = -0.12
@export var controller_look_speed: float = 2.2
var _body_mesh: MeshInstance3D
var _wheel_nodes: Array[MeshInstance3D] = []

func _ready() -> void:
	add_to_group("drivable_vehicle")
	_build_vehicle()
	_build_camera()

func _build_vehicle() -> void:
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(1.9, 1.0, 4.0)
	collision.shape = shape
	collision.position.y = 0.65
	add_child(collision)

	_body_mesh = MeshInstance3D.new()
	var body := BoxMesh.new()
	body.size = Vector3(1.9, 0.72, 4.0)
	_body_mesh.mesh = body
	_body_mesh.position.y = 0.82
	var paint := StandardMaterial3D.new()
	paint.albedo_color = Color("287ca5")
	paint.metallic = 0.35
	paint.roughness = 0.38
	_body_mesh.material_override = paint
	add_child(_body_mesh)

	var cabin := MeshInstance3D.new()
	var cabin_mesh := BoxMesh.new()
	cabin_mesh.size = Vector3(1.55, 0.72, 1.8)
	cabin.mesh = cabin_mesh
	cabin.position = Vector3(0, 1.48, -0.25)
	var glass := StandardMaterial3D.new()
	glass.albedo_color = Color("8ebac8")
	glass.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	glass.albedo_color.a = 0.72
	cabin.material_override = glass
	add_child(cabin)

	for x in [-0.98, 0.98]:
		for z in [-1.25, 1.25]:
			var wheel := MeshInstance3D.new()
			var wheel_mesh := CylinderMesh.new()
			wheel_mesh.top_radius = 0.38
			wheel_mesh.bottom_radius = 0.38
			wheel_mesh.height = 0.22
			wheel.mesh = wheel_mesh
			wheel.rotation.z = PI * 0.5
			wheel.position = Vector3(x, 0.42, z)
			var rubber := StandardMaterial3D.new()
			rubber.albedo_color = Color("202226")
			wheel.material_override = rubber
			add_child(wheel)
			_wheel_nodes.append(wheel)

func _build_camera() -> void:
	var pivot := Node3D.new()
	_camera_pivot = pivot
	pivot.name = "VehicleCameraPivot"
	pivot.position = Vector3(0, 2.6, 0.8)
	add_child(pivot)
	var camera := Camera3D.new()
	camera.position = Vector3(0, 1.0, 7.0)
	camera.rotation.x = -0.12
	camera.current = false
	pivot.add_child(camera)
	_camera = camera

func enter_vehicle(player: CharacterBody3D) -> void:
	if driver != null:
		return
	driver = player
	driver.set_physics_process(false)
	driver.set_process_unhandled_input(false)
	driver.visible = false
	_camera.current = true

func exit_vehicle() -> void:
	if driver == null:
		return
	var exiting_player := driver
	driver = null
	exiting_player.global_position = global_position + global_transform.basis.x * 2.2 + Vector3.UP * 0.2
	exiting_player.velocity = Vector3.ZERO
	exiting_player.visible = true
	exiting_player.set_physics_process(true)
	exiting_player.set_process_unhandled_input(true)
	var player_camera := exiting_player.get_node("CameraPivot/SpringArm3D/Camera3D") as Camera3D
	player_camera.current = true

func _physics_process(delta: float) -> void:
	if driver != null:
		_apply_controller_camera(delta)
	if driver != null and Input.is_action_just_pressed("vehicle_exit"):
		exit_vehicle()
		return
	if driver == null:
		speed = move_toward(speed, 0.0, friction_rate * delta)
		return
	var throttle := Input.get_axis("vehicle_reverse", "vehicle_accelerate")
	if throttle > 0.0:
		speed = move_toward(speed, max_forward_speed, acceleration * throttle * delta)
	elif throttle < 0.0:
		speed = move_toward(speed, -max_reverse_speed, reverse_acceleration * -throttle * delta)
	else:
		speed = move_toward(speed, 0.0, friction_rate * delta)
	if Input.is_action_pressed("vehicle_brake"):
		speed = move_toward(speed, 0.0, 30.0 * delta)

	var steer := Input.get_axis("vehicle_steer_left", "vehicle_steer_right")
	if absf(speed) > 0.2:
		rotate_y(-steer * steering_rate * delta * clampf(absf(speed) / 8.0, 0.25, 1.0) * signf(speed))
	velocity = -global_transform.basis.z * speed
	move_and_slide()
	for wheel in _wheel_nodes:
		wheel.rotate_x(-speed * delta / 0.38)

func _apply_controller_camera(delta: float) -> void:
	var look := Vector2(
		Input.get_axis("camera_look_left", "camera_look_right"),
		Input.get_axis("camera_look_up", "camera_look_down")
	)
	if look.length_squared() < 0.01:
		return
	_camera_pivot.rotate_y(-look.x * controller_look_speed * delta)
	_camera_pitch = clampf(_camera_pitch + look.y * controller_look_speed * delta, -0.75, 0.25)
	_camera_pivot.rotation.x = _camera_pitch

extends SceneTree

const MAIN_SCENE: PackedScene = preload("res://scenes/main.tscn")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var scene := MAIN_SCENE.instantiate()
	root.add_child(scene)
	await process_frame
	await physics_frame

	var player := scene.get_node_or_null("Player") as CharacterBody3D
	if player == null:
		_fail("Main scene did not create the on-foot player.")
		return

	var vehicles := get_nodes_in_group("drivable_vehicle")
	if vehicles.size() != 3:
		_fail("Expected three drivable vehicles; found %d." % vehicles.size())
		return

	var reachable: Node3D
	for candidate in vehicles:
		if candidate is Node3D and player.global_position.distance_to(candidate.global_position) <= 4.5:
			reachable = candidate
			break
	if reachable == null:
		_fail("No vehicle is reachable from the player spawn.")
		return

	reachable.call("enter_vehicle", player)
	await process_frame
	if reachable.get("driver") != player or player.visible:
		_fail("Entering a vehicle did not assign the driver and hide the on-foot avatar.")
		return

	Input.action_press("vehicle_accelerate")
	for frame in range(4):
		await physics_frame
	Input.action_release("vehicle_accelerate")
	if float(reachable.get("speed")) <= 0.0:
		_fail("Vehicle did not accelerate when the accelerate action was pressed.")
		return

	reachable.call("exit_vehicle")
	await process_frame
	var player_camera := player.get_node_or_null("CameraPivot/SpringArm3D/Camera3D") as Camera3D
	if reachable.get("driver") != null or not player.visible:
		_fail("Exiting a vehicle did not restore the on-foot avatar.")
		return
	if player_camera == null or not player_camera.current:
		_fail("Exiting a vehicle did not restore the player camera.")
		return

	print("PASS: vehicle spawn, nearby interaction, enter, acceleration, exit and camera restoration.")
	quit(0)

func _fail(message: String) -> void:
	push_error("VEHICLE INTEGRATION TEST FAILED: " + message)
	quit(1)

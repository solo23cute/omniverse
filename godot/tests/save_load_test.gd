extends SceneTree

var _save_manager: Node

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	_save_manager = get_root().get_node_or_null("SaveManager")
	if _save_manager == null:
		var save_script := load("res://scripts/save_manager.gd") as Script
		if save_script == null:
			_fail("Could not load the save manager script.")
			return
		_save_manager = save_script.new() as Node
		_save_manager.name = "SaveManager"
		get_root().add_child(_save_manager)

	var player := CharacterBody3D.new()
	player.name = "SaveTestPlayer"
	get_root().add_child(player)
	var camera_pivot := Node3D.new()
	camera_pivot.name = "CameraPivot"
	player.add_child(camera_pivot)
	var spring_arm := SpringArm3D.new()
	spring_arm.name = "SpringArm3D"
	camera_pivot.add_child(spring_arm)

	player.global_position = Vector3(12.5, 1.0, -8.25)
	player.global_rotation.y = 0.65
	camera_pivot.rotation.y = -0.4
	spring_arm.rotation.x = -0.35
	_save_manager.call("set_cash", 9750)
	_save_manager.call("add_item", "san_aurelio_map", 1)
	_save_manager.call("set_mission_flag", "opening_activity_complete", true)

	var save_error: int = int(_save_manager.call("save_player", player))
	if save_error != OK:
		_fail("SaveManager.save_player returned error %d." % save_error)
		return
	if not bool(_save_manager.call("has_save")):
		_fail("Save file was not created.")
		return

	player.global_position = Vector3.ZERO
	player.global_rotation.y = 0.0
	camera_pivot.rotation.y = 0.0
	spring_arm.rotation.x = 0.0
	_save_manager.call("set_cash", 0)
	_save_manager.call("add_item", "temporary_test_item", 1)
	_save_manager.call("set_mission_flag", "opening_activity_complete", false)

	if not bool(_save_manager.call("load_player", player)):
		_fail("SaveManager.load_player could not read the saved data.")
		return
	if not player.global_position.is_equal_approx(Vector3(12.5, 1.0, -8.25)):
		_fail("Player position did not round-trip through the save.")
		return
	if not is_equal_approx(player.global_rotation.y, 0.65):
		_fail("Player orientation did not round-trip through the save.")
		return
	if not is_equal_approx(camera_pivot.rotation.y, -0.4) or not is_equal_approx(spring_arm.rotation.x, -0.35):
		_fail("Camera orientation did not round-trip through the save.")
		return
	if int(_save_manager.call("get_cash")) != 9750:
		_fail("Cash did not round-trip through the save.")
		return
	var inventory: Dictionary = _save_manager.call("get_inventory")
	if int(inventory.get("san_aurelio_map", 0)) != 1:
		_fail("Inventory did not round-trip through the save.")
		return
	if not bool(_save_manager.call("is_mission_complete", "opening_activity_complete")):
		_fail("Mission flags did not round-trip through the save.")
		return

	var clear_error: int = int(_save_manager.call("clear_save"))
	if clear_error != OK:
		_fail("Test save could not be cleaned up (error %d)." % clear_error)
		return
	player.queue_free()
	print("PASS: player/camera transform, cash, inventory and mission flags save and load.")
	quit(0)

func _fail(message: String) -> void:
	push_error("SAVE/LOAD TEST FAILED: " + message)
	if is_instance_valid(_save_manager):
		_save_manager.call("clear_save")
	quit(1)

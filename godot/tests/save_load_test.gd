extends SceneTree

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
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
	SaveManager.set_cash(9750)
	SaveManager.add_item("san_aurelio_map", 1)
	SaveManager.set_mission_flag("opening_activity_complete", true)

	var save_error: Error = SaveManager.save_player(player)
	if save_error != OK:
		_fail("SaveManager.save_player returned error %d." % save_error)
		return
	if not SaveManager.has_save():
		_fail("Save file was not created.")
		return

	player.global_position = Vector3.ZERO
	player.global_rotation.y = 0.0
	camera_pivot.rotation.y = 0.0
	spring_arm.rotation.x = 0.0
	SaveManager.set_cash(0)
	SaveManager.add_item("temporary_test_item", 1)
	SaveManager.set_mission_flag("opening_activity_complete", false)

	if not SaveManager.load_player(player):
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
	if SaveManager.get_cash() != 9750:
		_fail("Cash did not round-trip through the save.")
		return
	if int(SaveManager.get_inventory().get("san_aurelio_map", 0)) != 1:
		_fail("Inventory did not round-trip through the save.")
		return
	if not SaveManager.is_mission_complete("opening_activity_complete"):
		_fail("Mission flags did not round-trip through the save.")
		return

	var clear_error: Error = SaveManager.clear_save()
	if clear_error != OK:
		_fail("Test save could not be cleaned up (error %d)." % clear_error)
		return
	player.queue_free()
	print("PASS: player/camera transform, cash, inventory and mission flags save and load.")
	quit(0)

func _fail(message: String) -> void:
	push_error("SAVE/LOAD TEST FAILED: " + message)
	SaveManager.clear_save()
	quit(1)

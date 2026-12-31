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
		_fail("Main scene did not create the player.")
		return
	var entrances := get_nodes_in_group("building_entrance")
	if entrances.size() != 16:
		_fail("Expected 16 generated building entrances; found %d." % entrances.size())
		return
	var manager := scene.get_node_or_null("InteriorManager")
	if manager == null:
		_fail("Main scene did not create the interior manager.")
		return

	var entrance := entrances[0] as Node3D
	var exterior_position := entrance.global_position + Vector3(0.0, 0.0, 1.0)
	player.global_position = exterior_position
	await physics_frame
	entrance.call("enter_building", player)
	await process_frame
	if not bool(manager.call("is_player_inside")):
		_fail("Entering a building did not activate the interior manager.")
		return
	if player.global_position.y > -100.0:
		_fail("Player was not moved into the separate interior space.")
		return

	manager.call("exit_building", player)
	await process_frame
	if bool(manager.call("is_player_inside")):
		_fail("Exiting a building did not clear the active interior.")
		return
	if player.global_position.distance_to(exterior_position) > 0.2:
		_fail("Exiting a building did not return the player to the entrance.")
		return

	print("PASS: 16 building entrances generated; enter interior, exit and exterior position restoration.")
	quit(0)

func _fail(message: String) -> void:
	push_error("BUILDING INTERIOR TEST FAILED: " + message)
	quit(1)

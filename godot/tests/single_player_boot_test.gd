extends SceneTree

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	if get_root().get_node_or_null("NetworkSession") != null:
		_fail("NetworkSession autoload is still active in the single-player build.")
		return

	var packed := load("res://scenes/main.tscn") as PackedScene
	if packed == null:
		_fail("Could not load the main game scene.")
		return

	var game := packed.instantiate()
	get_root().add_child(game)
	await process_frame

	for required_node in ["Player", "VehicleWorld", "InteriorManager"]:
		if game.get_node_or_null(required_node) == null:
			_fail("Main scene is missing required single-player node: %s" % required_node)
			return

	for forbidden_node in ["NetworkWorld", "MultiplayerLobby"]:
		if game.get_node_or_null(forbidden_node) != null:
			_fail("Multiplayer node must not be loaded in the single-player game: %s" % forbidden_node)
			return

	for action in ["move_forward", "move_back", "move_left", "move_right", "jump", "sprint", "interact", "exit_interior", "vehicle_accelerate", "vehicle_reverse", "vehicle_brake", "vehicle_exit"]:
		if not InputMap.has_action(action):
			_fail("Missing single-player input action: %s" % action)
			return

	print("PASS: single-player starts without network services and retains player, vehicle, interior and core input systems.")
	game.queue_free()
	quit(0)

func _fail(message: String) -> void:
	push_error("SINGLE-PLAYER BOOT TEST FAILED: " + message)
	quit(1)

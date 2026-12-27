extends SceneTree

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var main_scene := load("res://scenes/main.tscn") as PackedScene
	if main_scene == null:
		_fail("Could not load the main scene.")
		return
	var main_instance := main_scene.instantiate()
	root.add_child(main_instance)
	await process_frame
	var visuals := main_instance.get_node_or_null("Player/CharacterVisuals")
	if visuals == null:
		_fail("Main player is missing CharacterVisuals.")
		return
	if visuals.get_node_or_null("RigRoot/HeadPivot") == null:
		_fail("Procedural character rig did not create its head.")
		return
	var head: Node = visuals.get_node("RigRoot/HeadPivot")
	for feature_name in ["EyeWhite_-1.0", "Iris_-1.0", "Eyebrow_-1.0", "Nose", "Mouth", "Ear_1.0"]:
		if head.find_child(feature_name, true, false) == null:
			_fail("Character face is missing expected feature: " + feature_name)
			return
	var left_eye := head.find_child("EyeWhite_-1.0", true, false) as MeshInstance3D
	var eye_open_scale: float = left_eye.scale.y
	visuals.call("_animate_blink", 0.08)
	if left_eye.scale.y >= eye_open_scale:
		_fail("Character eye blink did not close the eye geometry.")
		return
	visuals.call("set_motion_state", 0.0, 0.0, true)
	if visuals.get("animation_state") != &"idle":
		_fail("Idle state was not selected.")
		return
	visuals.call("set_motion_state", 3.0, 0.0, true)
	if visuals.get("animation_state") != &"walk":
		_fail("Walk state was not selected.")
		return
	visuals.call("set_motion_state", 7.0, 0.0, true)
	if visuals.get("animation_state") != &"run":
		_fail("Run state was not selected.")
		return
	visuals.call("set_motion_state", 0.0, 4.0, false)
	if visuals.get("animation_state") != &"jump":
		_fail("Jump state was not selected.")
		return
	visuals.call("play_emote", &"wave")
	if visuals.get("emote_state") != &"wave":
		_fail("Wave emote did not start.")
		return

	var network_scene := load("res://scenes/network_player.tscn") as PackedScene
	if network_scene == null:
		_fail("Could not load the network avatar scene.")
		return
	var network_instance := network_scene.instantiate()
	root.add_child(network_instance)
	await process_frame
	if network_instance.get_node_or_null("CharacterVisuals/RigRoot") == null:
		_fail("Network avatar is missing its procedural character rig.")
		return
	print("PASS: procedural player rig builds and idle, walk, run, jump and wave animation states work for local and network avatars.")
	quit(0)

func _fail(message: String) -> void:
	push_error("CHARACTER ANIMATION TEST FAILED: " + message)
	quit(1)

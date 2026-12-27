extends SceneTree

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	# Keep this test isolated from the full game scene and its autoloads.
	# Armyverse is single-player; this covers the local character rig only.
	var visuals := ArmyverseCharacterVisuals.new()
	root.add_child(visuals)
	await process_frame
	if visuals.get_node_or_null("RigRoot/HeadPivot") == null:
		_fail("Procedural character rig did not create its head.")
		return
	var head: Node = visuals.get_node("RigRoot/HeadPivot")
	for feature_name in ["EyeWhite_Left", "Iris_Left", "Eyebrow_Left", "Nose", "Mouth", "Ear_Right", "HairSide_Left", "HairSide_Right"]:
		if head.find_child(feature_name, true, false) == null:
			_fail("Character face is missing expected feature: " + feature_name)
			return
	var left_eye := head.find_child("EyeWhite_Left", true, false) as MeshInstance3D
	var eye_open_scale: float = left_eye.scale.y
	visuals.set("_face_time", 0.0)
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
	print("PASS: single-player procedural character face, blink, movement states and wave emote work.")
	visuals.queue_free()
	quit(0)

func _fail(message: String) -> void:
	push_error("CHARACTER ANIMATION TEST FAILED: " + message)
	quit(1)

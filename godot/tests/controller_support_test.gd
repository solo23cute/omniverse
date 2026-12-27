extends SceneTree

const REQUIRED_ACTIONS := [
	"move_forward", "move_back", "move_left", "move_right",
	"camera_look_left", "camera_look_right", "camera_look_up", "camera_look_down",
	"jump", "sprint", "interact", "exit_interior",
	"vehicle_accelerate", "vehicle_reverse", "vehicle_steer_left",
	"vehicle_steer_right", "vehicle_brake", "vehicle_exit"
]

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	for action in REQUIRED_ACTIONS:
		if not InputMap.has_action(action):
			_fail("Missing controller gameplay action: %s" % action)
			return
	for action in REQUIRED_ACTIONS:
		var has_joypad_event := false
		for event in InputMap.action_get_events(action):
			if event is InputEventJoypadButton or event is InputEventJoypadMotion:
				has_joypad_event = true
				break
		if not has_joypad_event:
			_fail("Action has no gamepad mapping: %s" % action)
			return

	Input.action_press("move_right", 0.85)
	if not Input.is_action_pressed("move_right"):
		_fail("Movement action did not accept an analog-strength input.")
		return
	Input.action_release("move_right")
	print("PASS: controller mappings exist for movement, camera, jump, sprint, interaction, exits and vehicle controls.")
	quit(0)

func _fail(message: String) -> void:
	push_error("CONTROLLER SUPPORT TEST FAILED: " + message)
	quit(1)

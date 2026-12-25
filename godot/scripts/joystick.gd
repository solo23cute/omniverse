class_name ArmyJoystick
extends Control
## Virtual thumbstick for touch play (the PR #28 mobile layout, rebuilt in
## the engine): drag inside the circle; writes GameState.touch_move, or the
## driving throttle/steer when the player is in a car (same axes).

var knob := Vector2.ZERO
var _touch_id := -1

func _ready() -> void:
	custom_minimum_size = Vector2(150, 150)
	mouse_filter = MOUSE_FILTER_STOP

func _gui_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed and _touch_id == -1:
			_touch_id = event.index
			_update_knob(event.position)
		elif not event.pressed and event.index == _touch_id:
			_touch_id = -1
			knob = Vector2.ZERO
			GameState.touch_move = Vector2.ZERO
			queue_redraw()
	elif event is InputEventScreenDrag and event.index == _touch_id:
		_update_knob(event.position)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		if event.pressed:
			_touch_id = 999
			_update_knob(event.position)
		elif _touch_id == 999:
			_touch_id = -1
			knob = Vector2.ZERO
			GameState.touch_move = Vector2.ZERO
			queue_redraw()
	elif event is InputEventMouseMotion and _touch_id == 999:
		_update_knob(event.position)

func _update_knob(p: Vector2) -> void:
	var c := size * 0.5
	var v := (p - c) / (size.x * 0.42)
	knob = v.limit_length(1.0)
	GameState.touch_move = knob
	queue_redraw()

func _draw() -> void:
	var c := size * 0.5
	draw_circle(c, size.x * 0.48, Color(1, 1, 1, 0.10))
	draw_arc(c, size.x * 0.48, 0, TAU, 48, Color(1, 1, 1, 0.35), 2.0)
	draw_circle(c + knob * size.x * 0.30, size.x * 0.20, Color(1, 1, 1, 0.30))

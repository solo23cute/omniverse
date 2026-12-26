class_name ArmyHUD
extends CanvasLayer
## HUD for the Godot port: district banner, money / combo / wanted /
## fitness readouts, the social-scanner toast feed, interact prompt, job
## tracker, minimap, touch controls (joystick + buttons, PR #28 layout),
## the Creator panel, and the interior action panel. Pure UI — all game
## logic lives in main.gd / interior.gd / game_state.gd.

signal creator_done
signal interior_action(id: String)
signal interior_exit
signal touch_interact
signal touch_jump
signal map_open_changed(open: bool)

var top_label: Label
var stats_label: Label
var district_label: Label
var toast_box: VBoxContainer
var prompt_label: Label
var job_label: Label
var radio_label: Label
var minimap: ArmyMinimap
var full_map: ArmyMapView
var _map_tick := 0.0
var creator_panel: PanelContainer
var name_edit: LineEdit
var model_option: OptionButton
var fitness_slider: HSlider
var interior_panel: PanelContainer
var interior_title: Label
var interior_buttons: VBoxContainer
var touch_root: Control
var _toasts: Array = []
var alert_bar: PanelContainer
var alert_title: Label
var alert_body: Label
var _alert_t := 0.0

func _ready() -> void:
	layer = 10
	_build_top()
	_build_toasts()
	_build_center()
	_build_alert()
	_build_touch()
	_build_creator()
	_build_interior_panel()
	_build_map()
	GameState.toast.connect(_on_toast)
	GameState.stats_changed.connect(_refresh_stats)
	_refresh_stats()

func _mk_label(parent: Node, size: int, color := Color(1, 1, 1)) -> Label:
	var l := Label.new()
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.9))
	l.add_theme_constant_override("shadow_offset_x", 2)
	l.add_theme_constant_override("shadow_offset_y", 2)
	parent.add_child(l)
	return l

func _build_top() -> void:
	var root := VBoxContainer.new()
	root.set_anchors_preset(Control.PRESET_TOP_LEFT)
	root.position = Vector2(14, 10)
	root.add_theme_constant_override("separation", 2)
	add_child(root)
	district_label = _mk_label(root, 26)
	stats_label = _mk_label(root, 19, Color(0.95, 0.95, 0.9))
	top_label = _mk_label(root, 15, Color(0.8, 0.85, 0.95))
	minimap = ArmyMinimap.new()
	minimap.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	minimap.position = Vector2(-182, 12)
	add_child(minimap)
	var qb := Button.new()
	qb.text = "Q: Auto"
	qb.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	qb.position = Vector2(-182, 188)
	qb.custom_minimum_size = Vector2(80, 34)
	qb.pressed.connect(func() -> void:
		var q := GameState.cycle_quality()
		qb.text = "Q: " + q
		GameState.emit_toast("Quality: %s (%s)" % [q, GameState.quality_effective], "info"))
	add_child(qb)

func _build_toasts() -> void:
	toast_box = VBoxContainer.new()
	toast_box.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	toast_box.position = Vector2(14, -170)
	toast_box.add_theme_constant_override("separation", 3)
	add_child(toast_box)

func _build_center() -> void:
	prompt_label = _mk_label(self, 22, Color(1.0, 0.95, 0.75))
	prompt_label.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	prompt_label.position = Vector2(-260, -120)
	prompt_label.size = Vector2(520, 34)
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.text = ""
	job_label = _mk_label(self, 19, Color(1.0, 0.85, 0.35))
	job_label.set_anchors_preset(Control.PRESET_CENTER_TOP)
	job_label.position = Vector2(-300, 12)
	job_label.size = Vector2(600, 30)
	job_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	radio_label = _mk_label(self, 17, Color(0.75, 0.95, 1.0))
	radio_label.set_anchors_preset(Control.PRESET_CENTER_TOP)
	radio_label.position = Vector2(-300, 44)
	radio_label.size = Vector2(600, 26)
	radio_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

func _build_alert() -> void:
	# event alert banner (top centre) — hurricane/tornado warnings land here
	alert_bar = PanelContainer.new()
	alert_bar.set_anchors_preset(Control.PRESET_CENTER_TOP)
	alert_bar.position = Vector2(-360, 64)
	alert_bar.custom_minimum_size = Vector2(720, 86)
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.55, 0.08, 0.08, 0.92)
	style.set_corner_radius_all(10)
	style.set_border_width_all(2)
	style.border_color = Color(1.0, 0.85, 0.3)
	alert_bar.add_theme_stylebox_override("panel", style)
	alert_bar.visible = false
	add_child(alert_bar)
	var av := VBoxContainer.new()
	alert_bar.add_child(av)
	alert_title = _mk_label(av, 24, Color(1.0, 0.95, 0.85))
	alert_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	alert_body = _mk_label(av, 16, Color(1, 1, 1))
	alert_body.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	alert_body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART

func _build_touch() -> void:
	touch_root = Control.new()
	touch_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	touch_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(touch_root)
	var joy := ArmyJoystick.new()
	joy.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	joy.position = Vector2(26, -190)
	touch_root.add_child(joy)
	var defs := [
		["ACT", Vector2(-96, -190), func() -> void: touch_interact.emit()],
		["JUMP", Vector2(-190, -120), func() -> void: touch_jump.emit()],
		["RUN", Vector2(-96, -290), func() -> void: GameState.touch_run = not GameState.touch_run],
	]
	for def in defs:
		var b := Button.new()
		b.text = def[0]
		b.custom_minimum_size = Vector2(72, 72)
		b.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
		b.position = def[1]
		b.modulate = Color(1, 1, 1, 0.75)
		b.pressed.connect(def[2])
		touch_root.add_child(b)
	var show := DisplayServer.is_touchscreen_available() or "--touch" in OS.get_cmdline_user_args()
	touch_root.visible = show

func show_touch(on: bool) -> void:
	touch_root.visible = on

# ------------------------------------------------------------------- panels
func _panel_base(title: String) -> PanelContainer:
	var p := PanelContainer.new()
	p.set_anchors_preset(Control.PRESET_CENTER)
	p.custom_minimum_size = Vector2(430, 0)
	p.position = Vector2(-215, -190)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.05, 0.05, 0.09, 0.94)
	sb.border_color = Color(0.85, 0.15, 0.2)
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(10)
	sb.content_margin_left = 20
	sb.content_margin_right = 20
	sb.content_margin_top = 16
	sb.content_margin_bottom = 16
	p.add_theme_stylebox_override("panel", sb)
	add_child(p)
	return p

func _build_creator() -> void:
	creator_panel = _panel_base("Creator")
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	creator_panel.add_child(v)
	var t := _mk_label(v, 28, Color(1, 0.45, 0.5))
	t.text = "🐻 ARMYVERSE CREATOR"
	var sub := _mk_label(v, 15, Color(0.85, 0.85, 0.9))
	sub.text = "One life, your way. Single-player — San Aurelio is yours."
	_mk_label(v, 16).text = "Name"
	name_edit = LineEdit.new()
	name_edit.text = GameState.player_name
	v.add_child(name_edit)
	_mk_label(v, 16).text = "Who you are"
	model_option = OptionButton.new()
	model_option.add_item("Woman", 0)
	model_option.add_item("Man", 1)
	model_option.selected = 0 if GameState.model_choice == "woman" else 1
	v.add_child(model_option)
	_mk_label(v, 16).text = "Build / fitness (the gym grows this)"
	fitness_slider = HSlider.new()
	fitness_slider.min_value = 0.0
	fitness_slider.max_value = 1.0
	fitness_slider.step = 0.01
	fitness_slider.value = GameState.fitness
	fitness_slider.custom_minimum_size = Vector2(380, 28)
	v.add_child(fitness_slider)
	var go := Button.new()
	go.text = "▶  Start your life in San Aurelio"
	go.custom_minimum_size = Vector2(380, 52)
	go.pressed.connect(func() -> void:
		GameState.player_name = name_edit.text.strip_edges() if name_edit.text.strip_edges() != "" else "Solo"
		GameState.model_choice = "woman" if model_option.selected == 0 else "man"
		GameState.fitness = fitness_slider.value
		creator_panel.hide()
		creator_done.emit())
	v.add_child(go)
	creator_panel.hide()

func show_creator() -> void:
	name_edit.text = GameState.player_name
	model_option.selected = 0 if GameState.model_choice == "woman" else 1
	fitness_slider.value = GameState.fitness
	creator_panel.show()

func _build_interior_panel() -> void:
	interior_panel = _panel_base("Interior")
	interior_panel.position = Vector2(-215, -150)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	interior_panel.add_child(v)
	interior_title = _mk_label(v, 22, Color(1, 0.9, 0.6))
	interior_buttons = VBoxContainer.new()
	interior_buttons.add_theme_constant_override("separation", 6)
	v.add_child(interior_buttons)
	var exit_b := Button.new()
	exit_b.text = "🚪 Leave"
	exit_b.custom_minimum_size = Vector2(380, 44)
	exit_b.pressed.connect(func() -> void: interior_exit.emit())
	v.add_child(exit_b)
	interior_panel.hide()

func show_interior(building_name: String, actions: Array) -> void:
	interior_title.text = "🏠 " + building_name
	for c in interior_buttons.get_children():
		c.queue_free()
	for a in actions:
		var b := Button.new()
		b.text = str(a.get("label", "..."))
		b.custom_minimum_size = Vector2(380, 44)
		var id := str(a.get("id", ""))
		b.pressed.connect(func() -> void: interior_action.emit(id))
		interior_buttons.add_child(b)
	interior_panel.show()

func hide_interior() -> void:
	interior_panel.hide()

# ---------------------------------------------------------------------- map
func _build_map() -> void:
	full_map = ArmyMapView.new()
	full_map.layer = "full"
	full_map.set_anchors_preset(Control.PRESET_FULL_RECT)
	full_map.visible = false
	full_map.close_requested.connect(func() -> void: set_map_open(false))
	add_child(full_map)

func set_map_open(open: bool) -> void:
	if open == full_map.visible:
		return
	full_map.visible = open
	if open:
		full_map.set_area(str(GameState.current_district.get("area", "mainland")))
		_sync_full_map()
	map_open_changed.emit(open)

func _sync_full_map() -> void:
	if minimap.player != null:
		full_map.player_pos = minimap.player.global_position
		var fwd: Vector3 = -minimap.player.global_transform.basis.z
		full_map.player_heading = atan2(fwd.x, -fwd.z)
	full_map.job_target = minimap.job_target
	full_map.queue_redraw()

# -------------------------------------------------------------------- feeds
func _on_toast(text: String, kind: String) -> void:
	var l := _mk_label(toast_box, 16)
	match kind:
		"scanner": l.add_theme_color_override("font_color", Color(0.65, 0.85, 1.0))
		"social": l.add_theme_color_override("font_color", Color(0.95, 0.75, 1.0))
		"money": l.add_theme_color_override("font_color", Color(0.55, 1.0, 0.6))
		"score": l.add_theme_color_override("font_color", Color(1.0, 0.9, 0.45))
		"respect": l.add_theme_color_override("font_color", Color(1.0, 0.6, 0.6))
	l.text = text
	_toasts.append(l)
	while _toasts.size() > 5:
		var old: Label = _toasts.pop_front()
		old.queue_free()
	var tw := get_tree().create_tween()
	tw.tween_interval(7.0)
	tw.tween_property(l, "modulate:a", 0.0, 1.2)
	tw.tween_callback(l.queue_free)
	if _toasts.has(l):
		_toasts.erase(l)

func clear_toasts() -> void:
	# capture mode uses this so teleport district-banners don't stack up
	# in the screenshots; the tweens still retire the labels on schedule
	for l in _toasts:
		if is_instance_valid(l):
			(l as Label).modulate.a = 0.0

func set_prompt(text: String) -> void:
	prompt_label.text = text

func set_job(text: String) -> void:
	job_label.text = text

func set_radio(text: String) -> void:
	radio_label.text = text

func _refresh_stats() -> void:
	var d := GameState.current_district
	if d.is_empty():
		return
	var region: Dictionary = GameState.data.get("regions", {}).get(str(d.get("region", "")), {})
	var stars := ""
	for i in 5:
		stars += "★" if i < GameState.wanted else "☆"
	var gang_line := ""
	var g := str(d.get("gang", ""))
	if g != "":
		gang_line = " · %s turf (respect %d)" % [GameState.gang_name(g), int(GameState.respect.get(g, 0))]
	district_label.text = "%s — %s%s" % [str(d.get("name", "")), str(region.get("name", str(d.get("region", "")))), gang_line]
	var combo := ""
	if GameState.combo_score > 0:
		combo = " · Combo %d x%.1f" % [GameState.combo_score, GameState.combo_mult]
	stats_label.text = "$%d · %s · %s%s" % [GameState.money, GameState.player_name, stars, combo]
	var hh := int(GameState.day_time)
	var mm := int((GameState.day_time - hh) * 60.0)
	top_label.text = "%02d:%02d · Fitness %d%% · Score %d · 🏠 %d · Tokens %d · F9 saves" % [
		hh, mm, int(GameState.fitness * 100.0), GameState.total_score,
		GameState.properties_owned, GameState.bear_tokens]

func _process(_delta: float) -> void:
	_refresh_stats()
	# full-screen map: keep the player arrow fresh while it is open
	if full_map.visible:
		_map_tick -= _delta
		if _map_tick <= 0.0:
			_map_tick = 0.2
			_sync_full_map()
	# event alert banner follows GameState's alert slot
	var ad := GameState.alert_data()
	if ad.is_empty():
		alert_bar.visible = false
	else:
		alert_bar.visible = true
		alert_title.text = str(ad.get("title", ""))
		alert_body.text = str(ad.get("body", ""))
		if bool(ad.get("urgent", true)):
			_alert_t += _delta
			alert_bar.modulate.a = 0.82 + 0.18 * sin(_alert_t * 5.0) # urgent pulse
		else:
			alert_bar.modulate.a = 1.0

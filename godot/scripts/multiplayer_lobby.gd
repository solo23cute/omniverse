extends CanvasLayer
class_name ArmyverseMultiplayerLobby

var _status_label: Label
var _players_label: Label
var _roster_label: Label
var _address_input: LineEdit
var _port_input: LineEdit
var _host_button: Button
var _join_button: Button
var _leave_button: Button

func _ready() -> void:
	_build_interface()
	NetworkSession.status_changed.connect(_on_status_changed)
	NetworkSession.peer_joined.connect(_on_peer_changed)
	NetworkSession.peer_left.connect(_on_peer_changed)
	_refresh_state("Offline. Host locally or join someone on the same network.")

func _build_interface() -> void:
	var panel := PanelContainer.new()
	panel.name = "LobbyPanel"
	panel.position = Vector2(18, 18)
	panel.custom_minimum_size = Vector2(310, 0)
	panel.add_theme_stylebox_override("panel", _make_panel_style())
	add_child(panel)

	var layout := VBoxContainer.new()
	layout.add_theme_constant_override("separation", 8)
	panel.add_child(layout)

	var title := Label.new()
	title.text = "SAN AURELIO  •  LOCAL 2-PLAYER"
	title.add_theme_font_size_override("font_size", 16)
	layout.add_child(title)

	var address_caption := Label.new()
	address_caption.text = "Host address (for joining)"
	layout.add_child(address_caption)

	_address_input = LineEdit.new()
	_address_input.placeholder_text = "e.g. 192.168.1.20"
	_address_input.text = "127.0.0.1"
	_address_input.clear_button_enabled = true
	layout.add_child(_address_input)

	var port_caption := Label.new()
	port_caption.text = "Port"
	layout.add_child(port_caption)

	_port_input = LineEdit.new()
	_port_input.text = str(NetworkSession.DEFAULT_PORT)
	_port_input.placeholder_text = "24560"
	_port_input.max_length = 5
	_port_input.virtual_keyboard_type = LineEdit.KEYBOARD_TYPE_NUMBER
	layout.add_child(_port_input)

	var actions := HBoxContainer.new()
	layout.add_child(actions)

	_host_button = Button.new()
	_host_button.text = "Host"
	_host_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_host_button.custom_minimum_size.y = 42
	_host_button.pressed.connect(_on_host_pressed)
	actions.add_child(_host_button)

	_join_button = Button.new()
	_join_button.text = "Join"
	_join_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_join_button.custom_minimum_size.y = 42
	_join_button.pressed.connect(_on_join_pressed)
	actions.add_child(_join_button)

	_leave_button = Button.new()
	_leave_button.text = "Leave"
	_leave_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_leave_button.custom_minimum_size.y = 42
	_leave_button.pressed.connect(_on_leave_pressed)
	actions.add_child(_leave_button)

	var divider := HSeparator.new()
	layout.add_child(divider)

	var status_title := Label.new()
	status_title.text = "CONNECTION"
	status_title.add_theme_font_size_override("font_size", 12)
	layout.add_child(status_title)

	_status_label = Label.new()
	_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_status_label.text = "Offline"
	layout.add_child(_status_label)

	var players_title := Label.new()
	players_title.text = "PLAYERS IN SESSION"
	players_title.add_theme_font_size_override("font_size", 12)
	layout.add_child(players_title)

	_players_label = Label.new()
	_players_label.text = "No active session"
	_players_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	layout.add_child(_players_label)

	var note := Label.new()
	note.text = "LOCAL NETWORK ONLY • 2 PLAYERS MAX"
	note.add_theme_font_size_override("font_size", 10)
	note.modulate = Color(0.72, 0.78, 0.86, 1.0)
	layout.add_child(note)
	_build_roster_panel()

func _build_roster_panel() -> void:
	var panel := PanelContainer.new()
	panel.name = "OnlinePlayerRoster"
	panel.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	panel.position = Vector2(-330, 18)
	panel.custom_minimum_size = Vector2(310, 170)
	panel.add_theme_stylebox_override("panel", _make_panel_style())
	add_child(panel)

	var layout := VBoxContainer.new()
	layout.add_theme_constant_override("separation", 10)
	panel.add_child(layout)

	var heading := Label.new()
	heading.text = "SAN AURELIO ONLINE"
	heading.add_theme_font_size_override("font_size", 16)
	layout.add_child(heading)

	var subheading := Label.new()
	subheading.text = "SESSION PLAYER ROSTER"
	subheading.add_theme_font_size_override("font_size", 11)
	layout.add_child(subheading)

	var separator := HSeparator.new()
	layout.add_child(separator)

	_roster_label = Label.new()
	_roster_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_roster_label.text = "PLAYER 1  •  HOST\nWAITING FOR PLAYER 2"
	layout.add_child(_roster_label)

func _make_panel_style() -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.035, 0.055, 0.085, 0.94)
	style.border_color = Color(0.20, 0.42, 0.58, 0.95)
	style.set_border_width_all(1)
	style.set_corner_radius_all(10)
	style.content_margin_left = 14
	style.content_margin_right = 14
	style.content_margin_top = 12
	style.content_margin_bottom = 12
	return style

func _read_port() -> int:
	var value := _port_input.text.strip_edges()
	if not value.is_valid_int():
		_set_status("Enter a valid port number between 1 and 65535.")
		return -1
	var port := int(value)
	if port < 1 or port > 65535:
		_set_status("Port must be between 1 and 65535.")
		return -1
	return port

func _on_host_pressed() -> void:
	var port := _read_port()
	if port < 0:
		return
	var result: Error = NetworkSession.host_session(port)
	if result != OK:
		_set_status("Could not host (error %d)." % result)

func _on_join_pressed() -> void:
	var port := _read_port()
	if port < 0:
		return
	var address := _address_input.text.strip_edges()
	if address.is_empty():
		_set_status("Enter the host's IP address.")
		return
	var result: Error = NetworkSession.join_session(address, port)
	if result != OK:
		_set_status("Could not join (error %d)." % result)

func _on_leave_pressed() -> void:
	NetworkSession.leave_session()

func _on_status_changed(status: String, detail: String) -> void:
	_set_status("%s — %s" % [status.capitalize(), detail])
	_refresh_players()

func _on_peer_changed(_peer_id: int) -> void:
	_refresh_players()

func _set_status(message: String) -> void:
	if is_instance_valid(_status_label):
		_status_label.text = message

func _refresh_state(message: String) -> void:
	_set_status(message)
	_refresh_players()

func _refresh_players() -> void:
	if not is_instance_valid(_players_label):
		return
	if NetworkSession.get_status() not in ["hosting", "connected"]:
		_players_label.text = "No active session"
		_refresh_roster()
		return

	var ids: Array[int] = [multiplayer.get_unique_id()]
	for peer_id in multiplayer.get_peers():
		if not ids.has(peer_id):
			ids.append(peer_id)
	ids.sort()
	var lines: PackedStringArray = []
	for peer_id in ids:
		var suffix := " (you)" if peer_id == multiplayer.get_unique_id() else ""
		lines.append("Player %d%s" % [peer_id, suffix])
	_players_label.text = "\n".join(lines) + "\n\n%d / 2 players" % ids.size()
	_refresh_roster(ids)

func _refresh_roster(ids: Array[int] = []) -> void:
	if not is_instance_valid(_roster_label):
		return
	if NetworkSession.get_status() not in ["hosting", "connected"]:
		_roster_label.text = "PLAYER 1  •  HOST\nWAITING FOR PLAYER 2"
		return
	var roster_lines: PackedStringArray = []
	for slot in range(2):
		var peer_id := slot + 1
		if ids.has(peer_id):
			var role := "HOST" if peer_id == 1 else "GUEST"
			var local_tag := "  •  YOU" if peer_id == multiplayer.get_unique_id() else ""
			roster_lines.append("PLAYER %d  •  %s%s\nCONNECTED" % [peer_id, role, local_tag])
		else:
			roster_lines.append("PLAYER %d  •  OPEN SLOT\nWAITING TO JOIN" % peer_id)
	_roster_label.text = "\n\n".join(roster_lines)

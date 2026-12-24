extends Node
class_name ArmyverseSaveManager

const SAVE_PATH: String = "user://armyverse_save.json"
const SAVE_SCHEMA_VERSION: int = 1
const DEFAULT_CASH: int = 500

var _cash: int = DEFAULT_CASH
var _inventory: Dictionary = {}
var _mission_flags: Dictionary = {}

func has_save() -> bool:
	return FileAccess.file_exists(SAVE_PATH)

func get_cash() -> int:
	return _cash

func set_cash(amount: int) -> void:
	_cash = maxi(0, amount)

func add_cash(amount: int) -> void:
	_cash = maxi(0, _cash + amount)

func get_inventory() -> Dictionary:
	return _inventory.duplicate(true)

func add_item(item_id: String, quantity: int = 1) -> bool:
	var normalized_id := item_id.strip_edges()
	if normalized_id.is_empty() or quantity <= 0:
		return false
	_inventory[normalized_id] = int(_inventory.get(normalized_id, 0)) + quantity
	return true

func set_mission_flag(flag_id: String, completed: bool = true) -> void:
	var normalized_id := flag_id.strip_edges()
	if normalized_id.is_empty():
		return
	_mission_flags[normalized_id] = completed

func is_mission_complete(flag_id: String) -> bool:
	return bool(_mission_flags.get(flag_id, false))

func save_player(player: Node3D) -> Error:
	if player == null or not is_instance_valid(player):
		return ERR_INVALID_PARAMETER

	var camera_yaw: float = 0.0
	var camera_pitch: float = -0.22
	var camera_pivot := player.get_node_or_null("CameraPivot") as Node3D
	if camera_pivot != null:
		camera_yaw = camera_pivot.rotation.y
		var spring_arm := camera_pivot.get_node_or_null("SpringArm3D") as Node3D
		if spring_arm != null:
			camera_pitch = spring_arm.rotation.x

	var position := player.global_position
	var data := {
		"schema_version": SAVE_SCHEMA_VERSION,
		"player": {
			"position": [position.x, position.y, position.z],
			"rotation_y": player.global_rotation.y,
			"camera_yaw": camera_yaw,
			"camera_pitch": camera_pitch
		},
		"profile": {
			"cash": _cash,
			"inventory": _inventory,
			"mission_flags": _mission_flags
		}
	}

	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		return FileAccess.get_open_error()
	file.store_string(JSON.stringify(data, "\t"))
	file.close()
	return OK

func load_player(player: Node3D) -> bool:
	if player == null or not is_instance_valid(player) or not has_save():
		return false

	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file == null:
		push_warning("Could not open Armyverse save file.")
		return false
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	file.close()
	if not parsed is Dictionary:
		push_warning("Armyverse save file is not valid JSON data.")
		return false
	var data: Dictionary = parsed
	if int(data.get("schema_version", 0)) != SAVE_SCHEMA_VERSION:
		push_warning("Armyverse save version is not supported by this build.")
		return false

	var player_data: Variant = data.get("player", {})
	if not player_data is Dictionary:
		return false
	var saved_position: Variant = player_data.get("position", [])
	if not saved_position is Array or saved_position.size() != 3:
		return false

	player.global_position = Vector3(
		float(saved_position[0]),
		float(saved_position[1]),
		float(saved_position[2])
	)
	player.global_rotation.y = float(player_data.get("rotation_y", 0.0))
	if player is CharacterBody3D:
		player.velocity = Vector3.ZERO

	var camera_pivot := player.get_node_or_null("CameraPivot") as Node3D
	if camera_pivot != null:
		camera_pivot.rotation.y = float(player_data.get("camera_yaw", 0.0))
		var spring_arm := camera_pivot.get_node_or_null("SpringArm3D") as Node3D
		if spring_arm != null:
			spring_arm.rotation.x = clampf(float(player_data.get("camera_pitch", -0.22)), -0.95, 0.12)

	var profile: Variant = data.get("profile", {})
	if profile is Dictionary:
		_cash = maxi(0, int(profile.get("cash", DEFAULT_CASH)))
		var saved_inventory: Variant = profile.get("inventory", {})
		_inventory = saved_inventory.duplicate(true) if saved_inventory is Dictionary else {}
		var saved_flags: Variant = profile.get("mission_flags", {})
		_mission_flags = saved_flags.duplicate(true) if saved_flags is Dictionary else {}
	return true

func clear_save() -> Error:
	if not has_save():
		_reset_profile()
		return OK
	var absolute_path := ProjectSettings.globalize_path(SAVE_PATH)
	var error := DirAccess.remove_absolute(absolute_path)
	if error == OK:
		_reset_profile()
	return error

func _reset_profile() -> void:
	_cash = DEFAULT_CASH
	_inventory.clear()
	_mission_flags.clear()

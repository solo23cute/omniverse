extends Node
class_name ArmyverseNetworkWorld

const NETWORK_PLAYER_SCENE: PackedScene = preload("res://scenes/network_player.tscn")

var _spawner: MultiplayerSpawner
var _online: bool = false
var _spawned_peer_ids: Dictionary = {}

func _ready() -> void:
	_spawner = MultiplayerSpawner.new()
	_spawner.name = "PlayerSpawner"
	_spawner.spawn_path = NodePath("..")
	_spawner.spawn_function = _spawn_player
	_spawner.add_spawnable_scene("res://scenes/network_player.tscn")
	add_child(_spawner)

	NetworkSession.peer_joined.connect(_on_peer_joined)
	NetworkSession.peer_left.connect(_on_peer_left)
	NetworkSession.status_changed.connect(_on_session_status_changed)

func _on_session_status_changed(status: String, _detail: String) -> void:
	var now_online: bool = status in ["hosting", "connected"]
	if now_online and not _online:
		_online = true
		var offline_player := get_node_or_null("../Player")
		if offline_player != null:
			offline_player.visible = false
			offline_player.set_physics_process(false)
			var offline_camera := offline_player.get_node_or_null("CameraPivot/SpringArm3D/Camera3D")
			if offline_camera is Camera3D:
				offline_camera.current = false
		if multiplayer.is_server():
			_spawn_peer(multiplayer.get_unique_id())
			for peer_id in multiplayer.get_peers():
				_spawn_peer(peer_id)
	elif not now_online and _online:
		_online = false
		for child in get_parent().get_children():
			if child is ArmyverseNetworkPlayer:
				child.queue_free()
	_spawned_peer_ids.clear()
		var offline_player := get_node_or_null("../Player")
		if offline_player != null:
			offline_player.visible = true
			offline_player.set_physics_process(true)
			var offline_camera := offline_player.get_node_or_null("CameraPivot/SpringArm3D/Camera3D")
			if offline_camera is Camera3D:
				offline_camera.current = true

func _on_peer_joined(peer_id: int) -> void:
	if multiplayer.is_server() and _online:
		_spawn_peer(peer_id)

func _spawn_peer(peer_id: int) -> void:
	if not multiplayer.is_server() or _spawned_peer_ids.has(peer_id):
		return
	_spawned_peer_ids[peer_id] = true
	_spawner.spawn({"peer_id": peer_id})

func _on_peer_left(peer_id: int) -> void:
	if not multiplayer.is_server():
		return
	_spawned_peer_ids.erase(peer_id)
	for child in get_parent().get_children():
		if child is ArmyverseNetworkPlayer and child.get_multiplayer_authority() == peer_id:
			child.queue_free()

func _spawn_player(data: Variant) -> Node:
	var peer_id: int = int(data.get("peer_id", 1))
	var player := NETWORK_PLAYER_SCENE.instantiate() as CharacterBody3D
	player.name = "NetworkPlayer_%d" % peer_id
	player.set_multiplayer_authority(peer_id, true)
	player.position = Vector3(float((peer_id % 4) * 3), 1.05, 18.0 + float((peer_id % 3) * 3))
	return player

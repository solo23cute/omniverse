extends Node
class_name ArmyverseNetworkSession

## Local-network ENet session. Gameplay remains usable offline.
signal status_changed(status: String, detail: String)
signal peer_joined(peer_id: int)
signal peer_left(peer_id: int)

const DEFAULT_PORT: int = 24560
const MAX_REMOTE_PLAYERS: int = 1
const MAX_TOTAL_PLAYERS: int = 2

var _peer: ENetMultiplayerPeer
var _status: String = "offline"

func _ready() -> void:
	multiplayer.peer_connected.connect(_on_peer_connected)
	multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	multiplayer.connected_to_server.connect(_on_connected_to_server)
	multiplayer.connection_failed.connect(_on_connection_failed)
	multiplayer.server_disconnected.connect(_on_server_disconnected)

func get_status() -> String:
	return _status

func is_host() -> bool:
	return multiplayer.is_server() and _peer != null

func get_local_peer_id() -> int:
	return multiplayer.get_unique_id()

func get_connected_peer_ids() -> PackedInt32Array:
	return multiplayer.get_peers()

func host_session(port: int = DEFAULT_PORT) -> Error:
	if _peer != null:
		return ERR_ALREADY_IN_USE
	if port < 1 or port > 65535:
		return ERR_INVALID_PARAMETER

	var candidate := ENetMultiplayerPeer.new()
	# One remote guest plus the host = two players total.
	var result: Error = candidate.create_server(port, MAX_REMOTE_PLAYERS)
	if result != OK:
		_emit_status("error", "Could not start local host (error %d)." % result)
		return result

	_peer = candidate
	multiplayer.multiplayer_peer = _peer
	_emit_status("hosting", "Local host on port %d. Maximum 2 players total." % port)
	return OK

func join_session(address: String, port: int = DEFAULT_PORT) -> Error:
	if _peer != null:
		return ERR_ALREADY_IN_USE
	var clean_address: String = address.strip_edges()
	if not _is_local_ipv4_address(clean_address) or port < 1 or port > 65535:
		_emit_status("error", "Local play only: enter a private LAN or localhost IPv4 address and a valid port.")
		return ERR_INVALID_PARAMETER

	var candidate := ENetMultiplayerPeer.new()
	var result: Error = candidate.create_client(clean_address, port)
	if result != OK:
		_emit_status("error", "Could not start local connection (error %d)." % result)
		return result

	_peer = candidate
	multiplayer.multiplayer_peer = _peer
	_emit_status("connecting", "Connecting locally to %s:%d." % [clean_address, port])
	return OK

func _is_local_ipv4_address(address: String) -> bool:
	if not address.is_valid_ip_address() or address.contains(":"):
		return false
	var parts := address.split(".")
	if parts.size() != 4:
		return false
	var first := int(parts[0])
	var second := int(parts[1])
	return first == 10 or first == 127 or (first == 172 and second >= 16 and second <= 31) or (first == 192 and second == 168) or (first == 169 and second == 254)

func leave_session(notify: bool = true) -> void:
	if _peer == null:
		return
	multiplayer.multiplayer_peer = null
	_peer.close()
	_peer = null
	if notify:
		_emit_status("offline", "Left local session.")

func _on_peer_connected(peer_id: int) -> void:
	peer_joined.emit(peer_id)
	status_changed.emit(_status, "Player %d connected." % peer_id)

func _on_peer_disconnected(peer_id: int) -> void:
	peer_left.emit(peer_id)
	status_changed.emit(_status, "Player %d disconnected." % peer_id)

func _on_connected_to_server() -> void:
	_emit_status("connected", "Connected to local host. Player ID: %d." % multiplayer.get_unique_id())

func _on_connection_failed() -> void:
	_reset_peer()
	_emit_status("error", "Local connection failed. Check the LAN address, port and host firewall.")

func _on_server_disconnected() -> void:
	_reset_peer()
	_emit_status("offline", "Local host disconnected.")

func _reset_peer() -> void:
	if _peer != null:
		_peer.close()
		_peer = null
	multiplayer.multiplayer_peer = null

func _emit_status(next_status: String, detail: String) -> void:
	_status = next_status
	status_changed.emit(_status, detail)

func _exit_tree() -> void:
	leave_session(false)

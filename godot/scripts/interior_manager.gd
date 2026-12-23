extends Node3D
class_name ArmyverseInteriorManager

const INTERIOR_ORIGIN := Vector3(0.0, -120.0, 0.0)
const ROOM_SIZE := Vector3(14.0, 5.0, 12.0)

var _active_player: CharacterBody3D
var _return_transform: Transform3D
var _active_building: String = ""

func _ready() -> void:
	add_to_group("interior_manager")
	_build_demo_interior()

func is_player_inside() -> bool:
	return _active_player != null

func enter_building(player: CharacterBody3D, entrance: Node) -> void:
	if _active_player != null:
		return
	_active_player = player
	_return_transform = player.global_transform
	_active_building = str(entrance.get("building_name"))
	player.velocity = Vector3.ZERO
	player.global_position = INTERIOR_ORIGIN + Vector3(0.0, 1.05, 0.0)
	var camera_pivot := player.get_node_or_null("CameraPivot") as Node3D
	if camera_pivot != null:
		camera_pivot.rotation.y = 0.0
	player.visible = true
	player.set_physics_process(true)
	player.set_process_unhandled_input(true)
	print("Entered interior: ", _active_building)

func exit_building(player: CharacterBody3D) -> void:
	if _active_player != player:
		return
	player.velocity = Vector3.ZERO
	player.global_transform = _return_transform
	_active_player = null
	print("Exited interior: ", _active_building)
	_active_building = ""

func _build_demo_interior() -> void:
	_add_box("InteriorFloor", INTERIOR_ORIGIN + Vector3(0, -0.15, 0), Vector3(ROOM_SIZE.x, 0.3, ROOM_SIZE.z), Color("766b5b"), true)
	_add_box("BackWall", INTERIOR_ORIGIN + Vector3(0, 2.5, -ROOM_SIZE.z * 0.5), Vector3(ROOM_SIZE.x, ROOM_SIZE.y, 0.25), Color("d7c7ad"), true)
	_add_box("LeftWall", INTERIOR_ORIGIN + Vector3(-ROOM_SIZE.x * 0.5, 2.5, 0), Vector3(0.25, ROOM_SIZE.y, ROOM_SIZE.z), Color("c8b99f"), true)
	_add_box("RightWall", INTERIOR_ORIGIN + Vector3(ROOM_SIZE.x * 0.5, 2.5, 0), Vector3(0.25, ROOM_SIZE.y, ROOM_SIZE.z), Color("c8b99f"), true)
	_add_box("FrontWallLeft", INTERIOR_ORIGIN + Vector3(-4.4, 2.5, ROOM_SIZE.z * 0.5), Vector3(5.2, ROOM_SIZE.y, 0.25), Color("d7c7ad"), true)
	_add_box("FrontWallRight", INTERIOR_ORIGIN + Vector3(4.4, 2.5, ROOM_SIZE.z * 0.5), Vector3(5.2, ROOM_SIZE.y, 0.25), Color("d7c7ad"), true)
	_add_box("InteriorDoorFrame", INTERIOR_ORIGIN + Vector3(0, 1.5, ROOM_SIZE.z * 0.5), Vector3(3.4, 3.0, 0.18), Color("594536"))
	_add_box("InteriorRug", INTERIOR_ORIGIN + Vector3(0, 0.035, -0.4), Vector3(5.0, 0.06, 3.5), Color("8e5143"))
	_add_box("InteriorSofa", INTERIOR_ORIGIN + Vector3(0, 0.75, -3.4), Vector3(4.2, 1.2, 1.2), Color("536b70"))
	_add_box("InteriorTable", INTERIOR_ORIGIN + Vector3(0, 0.55, -0.2), Vector3(2.4, 0.15, 1.4), Color("684b35"))
	_add_box("InteriorCounter", INTERIOR_ORIGIN + Vector3(-4.7, 0.9, -3.5), Vector3(1.2, 1.8, 3.0), Color("a17a50"))

func _add_box(node_name: String, position: Vector3, size: Vector3, color: Color, collision: bool = false) -> void:
	var parent: Node3D = self
	var holder: Node3D
	if collision:
		var body := StaticBody3D.new()
		body.name = node_name
		body.position = position
		parent.add_child(body)
		holder = body
		var shape_node := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = size
		shape_node.shape = shape
		body.add_child(shape_node)
	else:
		holder = MeshInstance3D.new()
		holder.name = node_name
		holder.position = position
		parent.add_child(holder)
	var mesh_instance: MeshInstance3D
	if holder is MeshInstance3D:
		mesh_instance = holder
	else:
		mesh_instance = MeshInstance3D.new()
		holder.add_child(mesh_instance)
	var mesh := BoxMesh.new()
	mesh.size = size
	mesh_instance.mesh = mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.9
	mesh_instance.material_override = material

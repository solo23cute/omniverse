extends Node3D
class_name OmniverseCityBuilder

const CITY_HALF_SIZE: float = 132.0
const ROAD_WIDTH: float = 15.0
const BLOCK_CENTERS: Array[float] = [-90.0, -30.0, 30.0, 90.0]
const BUILDING_ENTRANCE_SCRIPT = preload("res://scripts/building_entrance.gd")

var _rng := RandomNumberGenerator.new()
var _materials: Dictionary = {}

func _ready() -> void:
	_rng.seed = 23062026
	_build_environment()
	_build_ground_and_roads()
	_build_city_blocks()
	_build_street_furniture()
	_build_neighborhood_park()

func _material(color: Color, roughness: float = 0.82, metallic: float = 0.0) -> StandardMaterial3D:
	var key: String = "%s|%.2f|%.2f" % [color.to_html(true), roughness, metallic]
	if _materials.has(key):
		return _materials[key]
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = metallic
	_materials[key] = mat
	return mat

func _build_environment() -> void:
	var world_environment := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_material := ProceduralSkyMaterial.new()
	sky_material.sky_top_color = Color(0.12, 0.27, 0.43)
	sky_material.sky_horizon_color = Color(0.78, 0.66, 0.51)
	sky_material.ground_bottom_color = Color(0.12, 0.14, 0.16)
	sky_material.ground_horizon_color = Color(0.42, 0.38, 0.32)
	sky.sky_material = sky_material
	environment.sky = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color(0.56, 0.62, 0.72)
	environment.ambient_light_energy = 0.72
	environment.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	world_environment.environment = environment
	add_child(world_environment)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48.0, -32.0, 0.0)
	sun.light_color = Color(1.0, 0.84, 0.68)
	sun.light_energy = 1.25
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 115.0
	add_child(sun)

func _box(name: String, position: Vector3, size: Vector3, color: Color, collision: bool = false, parent: Node = null) -> Node3D:
	var target_parent: Node = self if parent == null else parent
	var holder: Node3D
	if collision:
		var body := StaticBody3D.new()
		body.name = name
		body.position = position
		target_parent.add_child(body)
		holder = body
		var shape_node := CollisionShape3D.new()
		var box_shape := BoxShape3D.new()
		box_shape.size = size
		shape_node.shape = box_shape
		body.add_child(shape_node)
	else:
		var mesh_holder := Node3D.new()
		mesh_holder.name = name
		mesh_holder.position = position
		target_parent.add_child(mesh_holder)
		holder = mesh_holder

	var mesh_instance := MeshInstance3D.new()
	var box_mesh := BoxMesh.new()
	box_mesh.size = size
	mesh_instance.mesh = box_mesh
	mesh_instance.material_override = _material(color)
	holder.add_child(mesh_instance)
	return holder

func _build_ground_and_roads() -> void:
	_box("CityGround", Vector3(0, -0.55, 0), Vector3(CITY_HALF_SIZE * 2.0, 1.0, CITY_HALF_SIZE * 2.0), Color("65745e"), true)
	for lane in BLOCK_CENTERS:
		var road_center: float = lane + 30.0
		_box("EastWestRoad", Vector3(0, -0.035, road_center), Vector3(CITY_HALF_SIZE * 2.0, 0.08, ROAD_WIDTH), Color("252a31"))
		_box("NorthSouthRoad", Vector3(road_center, -0.03, 0), Vector3(ROAD_WIDTH, 0.08, CITY_HALF_SIZE * 2.0), Color("252a31"))
		_box("EastWestWalk", Vector3(0, 0.02, road_center + ROAD_WIDTH * 0.5 + 2.0), Vector3(CITY_HALF_SIZE * 2.0, 0.16, 4.0), Color("b8b5aa"))
		_box("EastWestWalk", Vector3(0, 0.02, road_center - ROAD_WIDTH * 0.5 - 2.0), Vector3(CITY_HALF_SIZE * 2.0, 0.16, 4.0), Color("b8b5aa"))
		_box("NorthSouthWalk", Vector3(road_center + ROAD_WIDTH * 0.5 + 2.0, 0.02, 0), Vector3(4.0, 0.16, CITY_HALF_SIZE * 2.0), Color("b8b5aa"))
		_box("NorthSouthWalk", Vector3(road_center - ROAD_WIDTH * 0.5 - 2.0, 0.02, 0), Vector3(4.0, 0.16, CITY_HALF_SIZE * 2.0), Color("b8b5aa"))
		for dash in range(-5, 6):
			_box("RoadMarking", Vector3(float(dash) * 22.0, 0.018, road_center), Vector3(8.0, 0.025, 0.22), Color("e8dba6"))

func _build_city_blocks() -> void:
	var building_index: int = 0
	for x in BLOCK_CENTERS:
		for z in BLOCK_CENTERS:
			building_index += 1
			_add_building(Vector3(x, 0, z), building_index)

func _add_building(center: Vector3, index: int) -> void:
	var width: float = _rng.randf_range(17.0, 23.0)
	var depth: float = _rng.randf_range(17.0, 23.0)
	var floors: int = _rng.randi_range(3, 9)
	var height: float = float(floors) * _rng.randf_range(3.0, 3.45)
	var palette: Array[Color] = [Color("c9b69a"), Color("b7c2c4"), Color("d2c7b2"), Color("9eaaa8"), Color("d0a88a"), Color("aeb8c8")]
	var facade: Color = palette[_rng.randi_range(0, palette.size() - 1)]
	_box("Building_%02d" % index, Vector3(center.x, height * 0.5, center.z), Vector3(width, height, depth), facade, true)
	_box("RoofRim_%02d" % index, Vector3(center.x, height + 0.18, center.z), Vector3(width + 0.5, 0.36, depth + 0.5), facade.lightened(0.12))

	var window_color: Color = Color("8fc4d5") if index % 3 != 0 else Color("e6c68c")
	var rows: int = maxi(1, floors - 1)
	for floor_index in range(rows):
		var window_y: float = 2.2 + float(floor_index) * 3.15
		for column in range(3):
			var window_x: float = center.x + (float(column) - 1.0) * (width * 0.29)
			_add_glass_window(Vector3(window_x, window_y, center.z + depth * 0.5 + 0.035), Vector3(2.0, 1.45, 0.08))
			_add_glass_window(Vector3(window_x, window_y, center.z - depth * 0.5 - 0.035), Vector3(2.0, 1.45, 0.08))
		for side in [-1.0, 1.0]:
			_add_glass_window(Vector3(center.x + side * (width * 0.5 + 0.035), window_y, center.z), Vector3(0.08, 1.45, 2.0))

	# Visible entrance markers are placeholders until the venue/interior system is ported.
	_box("EntryDoor", Vector3(center.x, 1.05, center.z + depth * 0.5 + 0.06), Vector3(1.7, 2.1, 0.12), Color("394b59"))
	_box("EntryCanopy", Vector3(center.x, 2.25, center.z + depth * 0.5 + 0.45), Vector3(3.0, 0.22, 1.0), Color("b77b4a"))

	var entrance := Area3D.new()
	entrance.name = "BuildingEntrance_%02d" % index
	entrance.position = Vector3(center.x, 1.1, center.z + depth * 0.5 + 1.25)
	entrance.set_script(BUILDING_ENTRANCE_SCRIPT)
	entrance.set("building_name", "San Aurelio Building %02d" % index)
	add_child(entrance)
	var entrance_shape := CollisionShape3D.new()
	var entrance_box := BoxShape3D.new()
	entrance_box.size = Vector3(3.2, 2.6, 2.8)
	entrance_shape.shape = entrance_box
	entrance.add_child(entrance_shape)

func _build_street_furniture() -> void:
	for x in [-108.0, -48.0, 12.0, 72.0]:
		for z in [-108.0, -48.0, 12.0, 72.0]:
			_add_tree(Vector3(x, 0, z))
	for x in [-120.0, -60.0, 60.0, 120.0]:
		_add_lamp(Vector3(x, 0, -7.0))
		_add_lamp(Vector3(x, 0, 7.0))

func _add_tree(position: Vector3) -> void:
	_box("TreeTrunk", position + Vector3(0, 1.5, 0), Vector3(0.65, 3.0, 0.65), Color("6c4a34"))
	var crown := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 2.0
	sphere.height = 4.0
	crown.mesh = sphere
	crown.position = position + Vector3(0, 4.0, 0)
	crown.material_override = _material(Color("477451"))
	add_child(crown)

func _add_glass_window(position: Vector3, size: Vector3) -> void:
	var pane := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	pane.mesh = mesh
	var glass := StandardMaterial3D.new()
	glass.albedo_color = Color(0.35, 0.72, 0.83, 0.38)
	glass.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	glass.roughness = 0.12
	glass.metallic = 0.12
	glass.cull_mode = BaseMaterial3D.CULL_DISABLED
	pane.material_override = glass
	pane.position = position
	pane.name = "TransparentGlassWindow"
	add_child(pane)

func _build_neighborhood_park() -> void:
	# A small green pocket at the quiet edge of the starter district.
	_box("NeighborhoodParkGround", Vector3(-114.0, 0.025, -114.0), Vector3(28.0, 0.12, 28.0), Color("78956b"))
	_box("PondShore", Vector3(-116.0, 0.105, -115.0), Vector3(13.0, 0.12, 8.5), Color("a5a17c"))
	var water := MeshInstance3D.new()
	var water_mesh := BoxMesh.new()
	water_mesh.size = Vector3(11.8, 0.08, 7.3)
	water.mesh = water_mesh
	water.position = Vector3(-116.0, 0.19, -115.0)
	var water_material := StandardMaterial3D.new()
	water_material.albedo_color = Color(0.12, 0.48, 0.62, 0.82)
	water_material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	water_material.roughness = 0.16
	water_material.metallic = 0.18
	water.material_override = water_material
	water.name = "NeighborhoodPondWater"
	add_child(water)

	for tree_position in [
		Vector3(-124.0, 0.0, -124.0),
		Vector3(-105.0, 0.0, -124.0),
		Vector3(-126.0, 0.0, -105.0),
		Vector3(-105.0, 0.0, -105.0),
		Vector3(-119.0, 0.0, -99.0)
	]:
		_add_tree(tree_position)

	for shrub_position in [
		Vector3(-126.0, 0.0, -115.0),
		Vector3(-106.0, 0.0, -117.0),
		Vector3(-112.0, 0.0, -126.0)
	]:
		var shrub := MeshInstance3D.new()
		var shrub_mesh := SphereMesh.new()
		shrub_mesh.radius = 0.85
		shrub_mesh.height = 1.3
		shrub.mesh = shrub_mesh
		shrub.position = shrub_position + Vector3(0.0, 0.7, 0.0)
		shrub.material_override = _material(Color("527d4b"))
		add_child(shrub)

func _add_lamp(position: Vector3) -> void:
	_box("LampPost", position + Vector3(0, 3.1, 0), Vector3(0.18, 6.2, 0.18), Color("333b42"))
	_box("LampHead", position + Vector3(0, 6.25, 0), Vector3(1.0, 0.28, 0.48), Color("f0d69b"))

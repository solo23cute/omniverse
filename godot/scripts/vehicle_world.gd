extends Node3D
class_name ArmyverseVehicleWorld

const VEHICLE_SCENE: PackedScene = preload("res://scenes/drivable_vehicle.tscn")

func _ready() -> void:
	_spawn_vehicle(Vector3(3, 0.1, 24), 0.0)
	_spawn_vehicle(Vector3(-8, 0.1, 28), PI)
	_spawn_vehicle(Vector3(36, 0.1, -8), PI * 0.5)

func _spawn_vehicle(at: Vector3, facing: float) -> void:
	var vehicle := VEHICLE_SCENE.instantiate()
	vehicle.position = at
	vehicle.rotation.y = facing
	add_child(vehicle)

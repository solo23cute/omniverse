extends Area3D
class_name ArmyverseBuildingEntrance

@export var building_name: String = "San Aurelio Residence"

func _ready() -> void:
	add_to_group("building_entrance")

func enter_building(player: CharacterBody3D) -> void:
	var managers := get_tree().get_nodes_in_group("interior_manager")
	if managers.is_empty():
		push_warning("No interior manager is available for this entrance.")
		return
	managers[0].call("enter_building", player, self)

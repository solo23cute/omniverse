extends Node3D
class_name ArmyverseCharacterVisuals
## Procedural placeholder character rig with reusable, non-graphic movement and emote animation.
## Replace the generated geometry with authored meshes later without changing the animation API.

@export var skin_color: Color = Color(0.78, 0.55, 0.39, 1.0)
@export var clothing_color: Color = Color(0.10, 0.30, 0.48, 1.0)

var animation_state: StringName = &"idle"
var emote_state: StringName = &""
var _phase := 0.0
var _emote_time := 0.0
var _face_time := 0.0
var _blink_parts: Array[MeshInstance3D] = []
var _blink_base_scales: Array[Vector3] = []
var _body: Node3D
var _head: Node3D
var _left_arm: Node3D
var _right_arm: Node3D
var _left_leg: Node3D
var _right_leg: Node3D
var _torso: MeshInstance3D
var _base_body_position := Vector3(0.0, 0.0, 0.0)
var _skin: StandardMaterial3D
var _clothes: StandardMaterial3D
var _dark: StandardMaterial3D

func _ready() -> void:
	var old_mesh := get_parent().get_node_or_null("BodyMesh")
	if old_mesh is VisualInstance3D:
		old_mesh.visible = false
	_build_rig()

func _process(delta: float) -> void:
	_phase += delta * (10.0 if animation_state == &"run" else 7.0)
	if emote_state != &"":
		_emote_time += delta
		if _emote_time > 2.2:
			emote_state = &""
			_emote_time = 0.0
	_animate_blink(delta)
	_animate_pose()

func set_motion_state(horizontal_speed: float, vertical_speed: float, grounded: bool) -> void:
	if not grounded:
		animation_state = &"jump" if vertical_speed > 0.0 else &"fall"
	elif horizontal_speed > 6.0:
		animation_state = &"run"
	elif horizontal_speed > 0.35:
		animation_state = &"walk"
	else:
		animation_state = &"idle"

func play_emote(emote: StringName) -> void:
	if emote in [&"wave", &"dance", &"celebrate", &"greet"]:
		emote_state = emote
		_emote_time = 0.0

func _build_rig() -> void:
	_skin = _material(skin_color)
	_clothes = _material(clothing_color)
	_dark = _material(Color(0.055, 0.075, 0.10, 1.0))
	_body = Node3D.new()
	_body.name = "RigRoot"
	add_child(_body)
	_torso = _part(_body, "Torso", _capsule(0.27, 0.72), _clothes, Vector3(0, 1.05, 0))
	_part(_body, "Belt", _box(Vector3(0.48, 0.10, 0.30)), _dark, Vector3(0, 0.72, 0))
	_head = Node3D.new()
	_head.name = "HeadPivot"
	_head.position = Vector3(0, 1.62, 0)
	_body.add_child(_head)
	_part(_head, "Head", _sphere(0.22), _skin, Vector3.ZERO)
	_part(_head, "Hair", _sphere(0.225), _dark, Vector3(0, 0.075, -0.035)).scale = Vector3(1.0, 0.58, 1.0)
	_build_face_detail()
	_left_arm = _limb_pivot("LeftArm", Vector3(-0.34, 1.34, 0), 0.13, 0.62, _skin)
	_right_arm = _limb_pivot("RightArm", Vector3(0.34, 1.34, 0), 0.13, 0.62, _skin)
	_left_leg = _limb_pivot("LeftLeg", Vector3(-0.14, 0.68, 0), 0.15, 0.68, _clothes)
	_right_leg = _limb_pivot("RightLeg", Vector3(0.14, 0.68, 0), 0.15, 0.68, _clothes)
	_part(_left_leg, "LeftShoe", _box(Vector3(0.22, 0.12, 0.34)), _dark, Vector3(0, -0.31, 0.07))
	_part(_right_leg, "RightShoe", _box(Vector3(0.22, 0.12, 0.34)), _dark, Vector3(0, -0.31, 0.07))

## Adds readable placeholder facial features without changing the rig or animation API.
## These details improve the blockout; production faces still require authored meshes.
func _build_face_detail() -> void:
	var eye_white := _material(Color(0.96, 0.94, 0.88, 1.0))
	var iris := _material(Color(0.22, 0.39, 0.48, 1.0))
	var pupil := _material(Color(0.025, 0.035, 0.045, 1.0))
	var brow := _material(Color(0.12, 0.085, 0.065, 1.0))
	var mouth := _material(Color(0.22, 0.075, 0.075, 1.0))
	var lip := _material(Color(0.48, 0.22, 0.20, 1.0))
	for side in [-1.0, 1.0]:
		var side_label: String = "Left" if side < 0.0 else "Right"
		var eye_x: float = side * 0.075
		var white := _part(_head, "EyeWhite_%s" % side_label, _sphere(0.034), eye_white, Vector3(eye_x, 0.015, 0.196))
		white.scale = Vector3(1.0, 0.92, 0.55)
		_blink_parts.append(white)
		_blink_base_scales.append(white.scale)
		var iris_part := _part(_head, "Iris_%s" % side_label, _sphere(0.019), iris, Vector3(eye_x, 0.014, 0.222))
		iris_part.scale = Vector3(1.0, 1.0, 0.48)
		_blink_parts.append(iris_part)
		_blink_base_scales.append(iris_part.scale)
		var pupil_part := _part(_head, "Pupil_%s" % side_label, _sphere(0.009), pupil, Vector3(eye_x, 0.014, 0.232))
		pupil_part.scale = Vector3(1.0, 1.0, 0.5)
		_blink_parts.append(pupil_part)
		_blink_base_scales.append(pupil_part.scale)
		var brow_part := _part(_head, "Eyebrow_%s" % side_label, _box(Vector3(0.078, 0.018, 0.025)), brow, Vector3(eye_x, 0.073, 0.188))
		brow_part.rotation.z = -side * 0.08
		var ear := _part(_head, "Ear_%s" % side_label, _sphere(0.055), _skin, Vector3(side * 0.205, -0.005, 0.0))
		ear.scale = Vector3(0.42, 0.72, 0.48)
	var nose := _part(_head, "Nose", _sphere(0.034), _skin, Vector3(0.0, -0.035, 0.211))
	nose.scale = Vector3(0.58, 0.82, 0.62)
	var mouth_line := _part(_head, "Mouth", _sphere(0.022), mouth, Vector3(0.0, -0.112, 0.198))
	mouth_line.scale = Vector3(1.55, 0.34, 0.42)
	var lower_lip := _part(_head, "LowerLip", _sphere(0.018), lip, Vector3(0.0, -0.13, 0.195))
	lower_lip.scale = Vector3(1.05, 0.22, 0.35)
	for side in [-1.0, 1.0]:
		var side_label: String = "Left" if side < 0.0 else "Right"
		var side_hair := _part(_head, "HairSide_%s" % side_label, _sphere(0.12), _dark, Vector3(side * 0.17, 0.005, -0.005))
		side_hair.scale = Vector3(0.42, 0.82, 0.62)

## Subtle periodic blink gives the placeholder face a little life.
## Eye geometry and baseline scales remain reusable for a future authored face rig.
func _animate_blink(delta: float) -> void:
	_face_time += delta
	var blink_phase: float = fposmod(_face_time, 4.0)
	var blink_amount: float = 0.0
	if blink_phase < 0.16:
		blink_amount = sin(PI * blink_phase / 0.16)
	for index in range(_blink_parts.size()):
		var eye_part: MeshInstance3D = _blink_parts[index]
		var base_scale: Vector3 = _blink_base_scales[index]
		eye_part.scale.y = base_scale.y * lerpf(1.0, 0.12, blink_amount)

func _limb_pivot(label: String, pivot_position: Vector3, radius: float, length: float, material: Material) -> Node3D:
	var pivot := Node3D.new()
	pivot.name = label
	pivot.position = pivot_position
	_body.add_child(pivot)
	_part(pivot, label + "Mesh", _capsule(radius, length), material, Vector3(0, -length * 0.38, 0))
	return pivot

func _animate_pose() -> void:
	var swing := 0.0
	var bob := 0.0
	if animation_state == &"walk":
		swing = sin(_phase) * 0.48
		bob = absf(cos(_phase * 2.0)) * 0.045
	elif animation_state == &"run":
		swing = sin(_phase) * 0.82
		bob = absf(cos(_phase * 2.0)) * 0.085
	elif animation_state == &"jump":
		_left_arm.rotation.x = -0.9
		_right_arm.rotation.x = -0.9
		_left_leg.rotation.x = 0.35
		_right_leg.rotation.x = -0.35
		_body.position.y = 0.025
		return
	elif animation_state == &"fall":
		_left_arm.rotation.z = -0.45
		_right_arm.rotation.z = 0.45
		_body.position.y = 0.0
		return
	_left_leg.rotation.x = swing
	_right_leg.rotation.x = -swing
	_left_arm.rotation.x = -swing * 0.78
	_right_arm.rotation.x = swing * 0.78
	_body.position.y = bob
	_left_arm.rotation.z = 0.0
	_right_arm.rotation.z = 0.0
	if emote_state == &"wave":
		_right_arm.rotation.x = -1.9 + sin(_emote_time * 13.0) * 0.18
		_right_arm.rotation.z = -0.45
	elif emote_state == &"dance":
		_body.rotation.y = sin(_emote_time * 7.0) * 0.35
		_left_arm.rotation.z = sin(_emote_time * 9.0) * 0.8
		_right_arm.rotation.z = -sin(_emote_time * 9.0) * 0.8
		_left_leg.rotation.x = sin(_emote_time * 7.0) * 0.45
		_right_leg.rotation.x = -sin(_emote_time * 7.0) * 0.45
	elif emote_state == &"celebrate":
		_left_arm.rotation.x = -2.4
		_right_arm.rotation.x = -2.4
		_body.position.y = 0.06 + absf(sin(_emote_time * 10.0)) * 0.12
	elif emote_state == &"greet":
		_right_arm.rotation.x = -1.1
		_head.rotation.x = sin(_emote_time * 5.0) * 0.08

func _material(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.82
	return material

func _part(parent: Node3D, label: String, mesh: Mesh, material: Material, part_position: Vector3) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.name = label
	instance.mesh = mesh
	instance.material_override = material
	instance.position = part_position
	parent.add_child(instance)
	return instance

func _capsule(radius: float, height: float) -> CapsuleMesh:
	var mesh := CapsuleMesh.new()
	mesh.radius = radius
	mesh.height = height
	return mesh

func _sphere(radius: float) -> SphereMesh:
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2.0
	return mesh

func _box(size: Vector3) -> BoxMesh:
	var mesh := BoxMesh.new()
	mesh.size = size
	return mesh

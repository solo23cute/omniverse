class_name ArmyCar
extends CharacterBody3D
## Arcade car for the Armyverse Godot port. One class, three lives:
## parked (enterable), traffic (drives a waypoint loop on the district road
## grid), and player-driven (entered with the interact key).
## Built from bevelled primitives with PBR clearcoat paint — the repo has no
## license-safe detailed car model yet; the detailed-model pass is next
## (see docs/GODOT-MIGRATION.md). Kinds: sedan, cab, lowrider, sports,
## classic, truck — mixed-era traffic, per the world design.

var kind := "sedan"
var paint_color := Color(0.4, 0.4, 0.45)
var mode := "parked"               # parked | traffic | player
var max_speed := 26.0
var accel := 14.0
var speed := 0.0
var route: Array = []              # Array of Vector3 waypoints (traffic)
var route_i := 0
var cruise_speed := 9.0
var district_id := ""
var _wheels: Array = []
var _front_wheels: Array = []
var _steer_vis := 0.0
var _beam: OmniLight3D

const ERA_KINDS := ["sedan", "lowrider", "classic", "sports", "truck"]

static func build_car(parent: Node, pos: Vector3, rot_y: float, p_kind: String, p_color: Color, p_district := "") -> ArmyCar:
	var car := ArmyCar.new()
	car.kind = p_kind
	car.paint_color = p_color
	car.district_id = p_district
	car.position = pos
	car.rotation.y = rot_y
	parent.add_child(car)
	return car

func _ready() -> void:
	collision_layer = 2
	collision_mask = 1 | 4
	var cs := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(1.9, 1.3, 4.4) if kind != "truck" else Vector3(2.1, 1.8, 5.6)
	cs.shape = shape
	# the box bottom sits exactly on the wheel-contact plane (the car
	# origin, where the tyre bottoms are). The old shape's bottom floated
	# at +0.20, so every car — parked, traffic, driven — came to rest
	# sunk 20 cm into the ground under it (Solo's "cars seeping into the
	# grass" report). The box top stays where it was (1.30 / 1.80).
	cs.position.y = 0.65 if kind != "truck" else 0.9
	add_child(cs)
	_build_visuals()
	add_to_group("interactable")
	set_meta("interact_kind", "car")

func interact_label() -> String:
	return "Get in — %s" % kind.capitalize()

func _build_visuals() -> void:
	var paint := StandardMaterial3D.new()
	paint.albedo_color = paint_color
	paint.metallic = 0.75
	paint.roughness = 0.28
	paint.clearcoat_enabled = true
	paint.clearcoat = 0.8
	paint.clearcoat_roughness = 0.22
	var glass := Army.glass()
	var chrome := Army.plain(Color(0.75, 0.78, 0.82), 0.18, 1.0)
	var rubber := Army.plain(Color(0.02, 0.02, 0.02), 0.92)
	var root := Node3D.new()
	root.rotation.y = PI # visuals are modelled front-at-+Z; Godot forward is -Z
	add_child(root)
	match kind:
		"truck":
			Army.box(root, Vector3(2.0, 1.15, 1.9), Vector3(0, 0.95, 1.55), paint)
			Army.box(root, Vector3(1.9, 0.55, 1.6), Vector3(0, 1.75, 1.5), glass)
			Army.box(root, Vector3(2.1, 1.9, 3.4), Vector3(0, 1.35, -1.15), Army.plain(Color(0.82, 0.82, 0.85), 0.5, 0.3))
			Army.box(root, Vector3(2.14, 0.18, 0.4), Vector3(0, 0.35, 2.55), chrome)
		"lowrider":
			Army.box(root, Vector3(1.88, 0.46, 4.9), Vector3(0, 0.48, 0), paint)
			Army.box(root, Vector3(1.74, 0.26, 4.6), Vector3(0, 0.80, 0), paint)
			Army.box(root, Vector3(1.60, 0.46, 2.3), Vector3(0, 1.12, -0.3), glass)
			Army.box(root, Vector3(1.64, 0.09, 1.9), Vector3(0, 1.38, -0.32), paint)
			Army.box(root, Vector3(1.92, 0.14, 0.45), Vector3(0, 0.28, 2.42), chrome)
			Army.box(root, Vector3(1.92, 0.14, 0.45), Vector3(0, 0.28, -2.42), chrome)
		"sports":
			Army.box(root, Vector3(1.92, 0.40, 4.35), Vector3(0, 0.42, 0), paint)
			Army.box(root, Vector3(1.80, 0.22, 3.9), Vector3(0, 0.70, 0.1), paint)
			Army.box(root, Vector3(1.58, 0.40, 1.85), Vector3(0, 0.98, -0.35), glass)
			Army.box(root, Vector3(1.62, 0.08, 1.5), Vector3(0, 1.20, -0.38), paint)
			Army.box(root, Vector3(1.7, 0.07, 0.3), Vector3(0, 1.02, -2.1), paint) # spoiler
		"classic":
			Army.box(root, Vector3(1.86, 0.55, 4.6), Vector3(0, 0.55, 0), paint)
			Army.box(root, Vector3(1.70, 0.30, 4.3), Vector3(0, 0.92, 0), paint)
			Army.box(root, Vector3(1.60, 0.55, 2.2), Vector3(0, 1.28, -0.25), glass)
			Army.box(root, Vector3(1.66, 0.10, 1.9), Vector3(0, 1.58, -0.28), Army.plain(Color(0.92, 0.90, 0.86), 0.4, 0.2))
			Army.box(root, Vector3(1.94, 0.20, 0.5), Vector3(0, 0.34, 2.28), chrome)
			Army.box(root, Vector3(1.94, 0.20, 0.5), Vector3(0, 0.34, -2.28), chrome)
		_: # sedan + cab share the body
			Army.box(root, Vector3(1.82, 0.52, 4.3), Vector3(0, 0.52, 0), paint)
			Army.box(root, Vector3(1.70, 0.30, 4.05), Vector3(0, 0.86, 0), paint)
			Army.box(root, Vector3(1.62, 0.16, 2.2), Vector3(0, 1.02, 0.55), paint)
			Army.box(root, Vector3(1.56, 0.52, 2.05), Vector3(0, 1.22, -0.28), glass)
			Army.box(root, Vector3(1.60, 0.10, 1.7), Vector3(0, 1.50, -0.30), paint)
			Army.box(root, Vector3(1.86, 0.16, 0.5), Vector3(0, 0.30, 2.12), chrome)
			Army.box(root, Vector3(1.86, 0.16, 0.5), Vector3(0, 0.30, -2.12), chrome)
			if kind == "cab":
				Army.box(root, Vector3(0.9, 0.16, 0.4), Vector3(0, 1.62, -0.3),
					Army.emissive(Color(1.0, 0.8, 0.2), 1.6))
				Army.label3d(root, "TAXI", Vector3(0, 1.95, -0.3), 72, Color(1, 0.85, 0.3), 0.006)
	# light bar / lights
	Army.box(root, Vector3(1.5, 0.10, 0.12), Vector3(0, 0.62, 2.16 if kind != "truck" else 2.52), Army.emissive(Color(0.9, 0.95, 1.0), 2.0))
	for sx in [-0.62, 0.62]:
		var hl := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.09
		sm.height = 0.18
		hl.mesh = sm
		hl.position = Vector3(sx, 0.68, 2.14 if kind != "truck" else 2.5)
		hl.material_override = Army.emissive(Color(1.0, 0.95, 0.85), 3.5)
		root.add_child(hl)
	Army.box(root, Vector3(1.45, 0.09, 0.08), Vector3(0, 0.72, -2.16 if kind != "truck" else -2.9), Army.emissive(Color(1.0, 0.08, 0.12), 3.0))
	# wheels
	var wz := [-1.42, 1.42] if kind != "truck" else [-1.9, 1.75]
	for wx in [-0.86, 0.86]:
		for wzz in wz:
			var wheel := Node3D.new()
			wheel.position = Vector3(wx, 0.36, wzz)
			wheel.rotation.z = PI * 0.5
			root.add_child(wheel)
			var tyre := MeshInstance3D.new()
			var tm := CylinderMesh.new()
			tm.top_radius = 0.36
			tm.bottom_radius = 0.36
			tm.height = 0.24
			tyre.mesh = tm
			tyre.material_override = rubber
			wheel.add_child(tyre)
			var rim := MeshInstance3D.new()
			var rm := CylinderMesh.new()
			rm.top_radius = 0.20
			rm.bottom_radius = 0.20
			rm.height = 0.26
			rim.mesh = rm
			rim.material_override = chrome
			wheel.add_child(rim)
			_wheels.append(wheel)
			if wzz > 0.0:
				_front_wheels.append(wheel)
	_beam = OmniLight3D.new()
	_beam.position = Vector3(0, 0.7, 2.6)
	_beam.light_color = Color(1.0, 0.9, 0.75)
	_beam.light_energy = 0.0
	_beam.omni_range = 7.0
	root.add_child(_beam)

func set_beam(on: bool) -> void:
	if _beam:
		_beam.light_energy = 1.3 if on else 0.0

func start_traffic(p_route: Array, p_speed: float) -> void:
	mode = "traffic"
	route = p_route
	cruise_speed = p_speed
	route_i = 0
	# start by aiming at the nearest waypoint
	var best := 1e18
	for i in route.size():
		var d := global_position.distance_squared_to(route[i])
		if d < best:
			best = d
			route_i = i

func start_player_drive() -> void:
	mode = "player"
	speed = 0.0
	set_beam(true)

func stop_player_drive() -> void:
	mode = "parked"
	speed = 0.0
	set_beam(false)

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= 22.0 * delta
	else:
		velocity.y = -1.0
	match mode:
		"traffic":
			# traffic will not drive into a flooded street (event water only)
			if GameState.flood_height_at(global_position) > 0.55:
				speed = move_toward(speed, 0.0, 20.0 * delta)
				velocity.x = 0.0
				velocity.z = 0.0
				move_and_slide()
			else:
				_drive_traffic(delta)
		"player":
			_drive_player(delta)
		_:
			speed = move_toward(speed, 0.0, 20.0 * delta)
			velocity.x = 0.0
			velocity.z = 0.0
			move_and_slide()

func _apply_drive(delta: float, steer: float) -> void:
	_steer_vis = lerpf(_steer_vis, steer, 8.0 * delta)
	rotation.y -= _steer_vis * delta * (1.6 if speed >= 0.0 else -1.6) * clampf(absf(speed) / 6.0, 0.0, 1.0)
	var fwd := -global_transform.basis.z
	velocity.x = fwd.x * speed
	velocity.z = fwd.z * speed
	move_and_slide()
	if get_slide_collision_count() > 0 and absf(speed) > 6.0:
		speed *= 0.55 # crash thud: shed speed
	for w in _wheels:
		w.rotation.x += speed * delta / 0.36
	for w in _front_wheels:
		w.rotation.y = -_steer_vis * 0.42

func _drive_traffic(delta: float) -> void:
	if route.is_empty():
		return
	var target: Vector3 = route[route_i]
	var to := target - global_position
	to.y = 0.0
	if to.length() < 4.0:
		route_i = (route_i + 1) % route.size()
		return
	var want_yaw := atan2(-to.x, -to.z) # forward is -Z
	var dyaw := wrapf(want_yaw - rotation.y, -PI, PI)
	var steer := clampf(dyaw * 1.4, -0.85, 0.85)
	var target_speed := cruise_speed * (1.0 - clampf(absf(dyaw), 0.0, 1.2) * 0.45)
	speed = move_toward(speed, target_speed, accel * 0.6 * delta)
	_apply_drive(delta, steer)

func _drive_player(delta: float) -> void:
	# flood water: a driven car bogs down in deep event water and stalls
	# past wading depth (hurricane events only — roads are dry otherwise)
	var flood := GameState.flood_height_at(global_position)
	var cap := max_speed
	if flood > 0.05:
		cap = max_speed * clampf(1.0 - flood * 0.55, 0.0, 1.0)
		if flood > 1.15:
			cap = 0.0
			if absf(speed) > 0.5 and Engine.get_physics_frames() % 240 == 0:
				GameState.emit_toast("🚗 The engine flooded out! Wait for the water to drop.", "bad")
	var throttle := 0.0
	var steer := 0.0
	if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP):
		throttle += 1.0
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN):
		throttle -= 1.0
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT):
		steer -= 1.0
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT):
		steer += 1.0
	throttle += -GameState.touch_move.y
	steer += GameState.touch_move.x
	var braking := Input.is_action_pressed("jump")
	if braking:
		speed = move_toward(speed, 0.0, 34.0 * delta)
	elif throttle > 0.05:
		speed = move_toward(speed, cap * throttle, accel * delta)
	elif throttle < -0.05:
		speed = move_toward(speed, -8.0, accel * 0.7 * delta)
	else:
		speed = move_toward(speed, 0.0, 4.5 * delta) # engine drag
	_apply_drive(delta, clampf(steer, -1.0, 1.0))

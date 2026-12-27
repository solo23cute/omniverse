extends Node3D
## Armyverse: No Limits — Godot full port, world orchestration.
## Builds all 49 districts from res://data/districts.json (one continuous
## mainland + time-era and planet clusters reached by portal), then runs
## the living systems: day cycle + per-district atmosphere, traffic with
## mixed-era cars, pedestrians, wildlife + your pet dog, enterable
## buildings, jobs, police, the score-combo loop, property income and the
## social/scanner feed. Single-player only; original implementation.
##
## Controls: WASD/arrows move · Shift run · Space jump/brake · E interact
## (enter buildings & cars, talk, portals, work out) · R radio (in a car) ·
## T top-down camera · C creator · Q quality · F9 save · click captures
## the mouse, Esc releases. Touch: joystick + ACT/JUMP/RUN buttons.
##
## Capture mode:  godot --path . -- --capture --out=/abs/dir
## Smoke mode:    godot --path . -- --smoke

const Player := preload("res://scripts/player.gd")
const HUD := preload("res://scripts/hud.gd")
const Interior := preload("res://scripts/interior.gd")

var player: ArmyPlayer
var hud: ArmyHUD
var interior: InteriorRoom
var sun: DirectionalLight3D
var sky_mat: ProceduralSkyMaterial
var env: Environment
var rain: GPUParticles3D
var probe: ReflectionProbe
var drive_cam: Camera3D
var capture_cam: Camera3D

var ctx: DistrictBuilder.Ctx
var parked_by_district: Dictionary = {}
var loops_by_district: Dictionary = {}
var npcs_by_district: Dictionary = {}
var animals_by_district: Dictionary = {}
var active_districts: Dictionary = {}   # id -> Array of spawned Nodes
var token_nodes: Dictionary = {}        # district id -> Array of MeshInstance3D
var collected_tokens: Dictionary = {}
var driven_car: ArmyCar
var cops: Array = []
var _cop_pressure := 0.0
var active_job: Dictionary = {}
var _tick := 0.0
var _social_tick := 0.0
var _income_tick := 0.0
var _mood := "clear"
var _road_mats: Array = []
var capture_mode := false

const CAR_COLORS := [Color(0.45, 0.02, 0.08), Color(0.02, 0.25, 0.35), Color(0.75, 0.55, 0.1),
	Color(0.15, 0.15, 0.18), Color(0.65, 0.65, 0.68), Color(0.10, 0.35, 0.15),
	Color(0.55, 0.25, 0.05), Color(0.25, 0.10, 0.45), Color(0.85, 0.80, 0.75)]

func _ready() -> void:
	capture_mode = "--capture" in OS.get_cmdline_user_args()
	_build_environment()
	_build_water()
	_build_world()
	_spawn_player()
	_build_interior_and_hud()
	_update_proximity(true)
	if capture_mode:
		player.set_capture_mode(true)
		_run_capture()
	elif "--smoke" in OS.get_cmdline_user_args():
		_run_smoke()
	else:
		if not GameState.loaded_save:
			hud.show_creator()
			player.controls_locked = true
		GameState.emit_toast("🌴 Welcome to San Aurelio, %s. E talks, enters, drives." % GameState.player_name, "info")

# ---------------------------------------------------------------- environment
func _build_environment() -> void:
	var we := WorldEnvironment.new()
	env = Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	sky_mat = ProceduralSkyMaterial.new()
	sky.sky_material = sky_mat
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.8
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.15
	env.tonemap_white = 6.0
	env.glow_enabled = true
	env.glow_intensity = 0.6
	env.glow_strength = 1.1
	env.glow_bloom = 0.1
	env.fog_enabled = true
	env.fog_light_color = Color(0.55, 0.62, 0.75)
	env.fog_density = 0.0016
	env.fog_height = 30.0
	env.fog_height_density = 0.0025
	we.environment = env
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 170.0
	sun.shadow_opacity = 0.75
	add_child(sun)
	var fill := DirectionalLight3D.new()
	fill.rotation_degrees = Vector3(-40, 140, 0)
	fill.light_color = Color(0.30, 0.42, 0.75)
	fill.light_energy = 0.3
	add_child(fill)
	probe = ReflectionProbe.new()
	probe.size = Vector3(90, 30, 90)
	probe.box_projection = true
	probe.update_mode = ReflectionProbe.UPDATE_ONCE
	add_child(probe)
	# rain (storm districts)
	rain = GPUParticles3D.new()
	rain.amount = 700
	rain.lifetime = 0.9
	rain.emitting = false
	var pm := ParticleProcessMaterial.new()
	pm.direction = Vector3(0.15, -1, 0.05)
	pm.spread = 6.0
	pm.initial_velocity_min = 22.0
	pm.initial_velocity_max = 30.0
	pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	pm.emission_box_extents = Vector3(30, 4, 30)
	var drop := SphereMesh.new()
	drop.radius = 0.02
	drop.height = 0.3
	var drop_mat := StandardMaterial3D.new()
	drop_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	drop_mat.albedo_color = Color(0.65, 0.78, 1.0, 0.55)
	drop.material = drop_mat
	rain.draw_pass_1 = drop
	rain.process_material = pm
	add_child(rain)

func _build_water() -> void:
	var water := StandardMaterial3D.new()
	water.albedo_color = Color(0.05, 0.27, 0.42)
	water.metallic = 0.25
	water.roughness = 0.14
	Army.box(self, Vector3(5200, 0.3, 5200), Vector3(0, -0.62, 0), water)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	Army.collide(body, Vector3(5200, 1.1, 5200), Vector3(0, -1.0, 0)) # surface at y=-0.45

# --------------------------------------------------------------------- world

# --------------------------------------------------------------- world travel
## Mainland districts form one continuous driveable map. Time-era and alien
## clusters are separate destinations, connected through visible portals.
func _build_world_portals(world: Node3D) -> void:
	var centro: Dictionary = GameState.district_by_id.get("centro", {})
	var time_by_id: Dictionary = {}
	var time_worlds: Array = []
	var planet_worlds: Array = []
	for d in GameState.districts:
		match str(d.get("area", "")):
			"time": time_by_id[str(d.get("id", ""))] = d
			"planet": planet_worlds.append(d)
	# Keep the portal chain in a deliberate historical order rather than raw
	# JSON order, which starts with 1925 before prehistoric destinations.
	var era_order := [
		"continuum_age", "dinosaur_age", "stone_age", "bronze_age", "sun_kingdom",
		"myth_age", "iron_age", "gods_war", "goddess_war", "marble_coast",
		"eagle_empire", "medieval", "renaissance", "wild_west", "victorian",
		"san_aurelio_1925", "san_aurelio_1955", "san_aurelio_1985",
		"san_aurelio_2050", "san_aurelio_2099", "san_aurelio_2200", "san_aurelio_2500"
	]
	for era_id in era_order:
		if time_by_id.has(era_id):
			time_worlds.append(time_by_id[era_id])
	for d in GameState.districts:
		var did := str(d.get("id", ""))
		if str(d.get("area", "")) == "time" and not era_order.has(did):
			time_worlds.append(d)
	if not centro.is_empty():
		if not planet_worlds.is_empty():
			_add_world_portal(world, centro, planet_worlds[0], "ALIEN WORLD — %s" % str(planet_worlds[0]["name"]), Vector3(-8, 0, -16))
		if not time_worlds.is_empty():
			_add_world_portal(world, centro, time_worlds[0], "TIME TRAVEL — %s" % str(time_worlds[0]["name"]), Vector3(8, 0, -16))
	for i in time_worlds.size():
		var target: Dictionary = time_worlds[i + 1] if i + 1 < time_worlds.size() else centro
		var source: Dictionary = time_worlds[i]
		_add_world_portal(world, source, target, "NEXT ERA — %s" % str(target.get("name", "San Aurelio")), Vector3(0, 0, -16))
	for i in planet_worlds.size():
		var target: Dictionary = planet_worlds[i + 1] if i + 1 < planet_worlds.size() else centro
		var source: Dictionary = planet_worlds[i]
		_add_world_portal(world, source, target, "NEXT WORLD — %s" % str(target.get("name", "San Aurelio")), Vector3(0, 0, -16))

func _add_world_portal(parent: Node3D, source: Dictionary, target: Dictionary, label: String, offset: Vector3) -> void:
	var source_center := Vector3(float(source.get("x", 0)), 0, float(source.get("z", 0)))
	var target_center := Vector3(float(target.get("x", 0)), 0, float(target.get("z", 0)))
	var portal_pos := source_center + offset
	ctx.portals.append({
		"pos": portal_pos,
		"target_pos": target_center,
		"label": label,
		"district_id": str(source.get("id", ""))
	})
	var root := Node3D.new()
	root.name = "Portal_%s_to_%s" % [str(source.get("id", "world")), str(target.get("id", "world"))]
	root.position = portal_pos
	parent.add_child(root)
	var ring := MeshInstance3D.new()
	var torus := TorusMesh.new()
	torus.inner_radius = 2.25
	torus.outer_radius = 2.6
	ring.mesh = torus
	ring.rotation.x = PI * 0.5
	ring.position.y = 2.8
	ring.material_override = Army.emissive(Color(1.0, 0.20, 0.72), 2.0)
	root.add_child(ring)
	var label_3d := Label3D.new()
	label_3d.text = label
	label_3d.font_size = 72
	label_3d.pixel_size = 0.008
	label_3d.modulate = Color(1.0, 0.72, 0.94)
	label_3d.outline_size = 10
	label_3d.outline_modulate = Color(0.04, 0.02, 0.08, 0.95)
	label_3d.position = Vector3(0, 6.0, 0)
	label_3d.double_sided = true
	root.add_child(label_3d)

func _build_world() -> void:
	ctx = DistrictBuilder.Ctx.new()
	var world := Node3D.new()
	world.name = "SanAurelio"
	add_child(world)
	for d in GameState.districts:
		DistrictBuilder.build(world, d, ctx, GameState.building_types)
	_build_multimeshes(world)
	_build_world_portals(world)
	for p in ctx.parked:
		parked_by_district.get_or_add(str(p["district_id"]), []).append(p)
	for l in ctx.traffic_loops:
		loops_by_district[str(l["district_id"])] = l
	for l in ctx.npc_loops:
		npcs_by_district.get_or_add(str(l["district_id"]), []).append(l)
	for a in ctx.animals:
		animals_by_district.get_or_add(str(a["district_id"]), []).append(a)
	# stunt ramp props (visual + a Bear Token above each)
	for rp in ctx.stunt_ramps:
		var ramp := Army.box(world, Vector3(6.5, 0.35, 6), rp + Vector3(0, 0.8, 0), Army.plain(Color(0.5, 0.35, 0.15), 0.7))
		ramp.rotation.x = -0.38
	# shared road materials (for the wet-mirror storm look)
	_road_mats = [Army.pbr("asphalt", Color(0.55, 0.55, 0.60), Vector3(2.2, 22, 2.2)),
		Army.pbr("asphalt", Color(0.55, 0.55, 0.60), Vector3(22, 2.2, 2.2))]

func _build_multimeshes(parent: Node) -> void:
	var win_mesh := BoxMesh.new()
	win_mesh.size = Vector3(0.95, 1.25, 0.07)
	_make_mm(parent, win_mesh, Army.glass(), ctx.win_dark)
	_make_mm(parent, win_mesh, Army.lit_window(), ctx.win_lit)
	var trunk_mesh := CylinderMesh.new()
	trunk_mesh.top_radius = 0.14
	trunk_mesh.bottom_radius = 0.2
	trunk_mesh.height = 2.2
	_make_mm(parent, trunk_mesh, Army.plain(Color(0.35, 0.26, 0.18), 0.95), ctx.trunk_xf)
	var can_mesh := SphereMesh.new()
	can_mesh.radius = 1.9
	can_mesh.height = 3.4
	_make_mm(parent, can_mesh, Army.plain(Color(0.20, 0.42, 0.18), 0.9), ctx.canopy_xf[0])
	_make_mm(parent, can_mesh, Army.plain(Color(0.13, 0.30, 0.16), 0.9), ctx.canopy_xf[1])
	var flat := SphereMesh.new()
	flat.radius = 2.3
	flat.height = 1.6
	_make_mm(parent, flat, Army.plain(Color(0.25, 0.48, 0.22), 0.9), ctx.canopy_xf[2])
	var pole_mesh := CylinderMesh.new()
	pole_mesh.top_radius = 0.05
	pole_mesh.bottom_radius = 0.07
	pole_mesh.height = 4.8
	_make_mm(parent, pole_mesh, Army.plain(Color(0.08, 0.08, 0.10), 0.5, 0.6), ctx.lamp_xf)
	var bulb_mesh := SphereMesh.new()
	bulb_mesh.radius = 0.14
	bulb_mesh.height = 0.28
	_make_mm(parent, bulb_mesh, Army.emissive(Color(1.0, 0.75, 0.45), 3.0), ctx.bulb_xf)
	var cry_mesh := PrismMesh.new()
	cry_mesh.size = Vector3(0.9, 2.2, 0.9)
	_make_mm(parent, cry_mesh, Army.emissive(Color(0.55, 0.85, 1.0), 1.6), ctx.crystal_xf)

func _make_mm(parent: Node, mesh: Mesh, mat: Material, xforms: Array) -> void:
	if xforms.is_empty():
		return
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = xforms.size()
	for i in xforms.size():
		mm.set_instance_transform(i, xforms[i])
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = mat
	parent.add_child(mmi)

# -------------------------------------------------------------------- player
func _spawn_player() -> void:
	player = Player.new()
	var solara: Dictionary = GameState.district_by_id.get("solara", {})
	player.position = Vector3(float(solara.get("x", 0)) + 3.0, 0.2, float(solara.get("z", 150)) + 12.0)
	add_child(player)
	ArmyAnimal.spawn_pet(self, player.position + Vector3(1.6, 0.1, 1.2), player)
	drive_cam = Camera3D.new()
	drive_cam.fov = 64.0
	add_child(drive_cam)

func _build_interior_and_hud() -> void:
	interior = Interior.new()
	add_child(interior)
	interior.request_job.connect(_start_job)
	interior.request_respray.connect(_do_respray)
	hud = HUD.new()
	add_child(hud)
	hud.minimap.player = player
	hud.creator_done.connect(func() -> void:
		player.controls_locked = false
		player._build_model()
		GameState.save_game()
		GameState.emit_toast("🌴 Welcome to San Aurelio, %s." % GameState.player_name, "info"))
	hud.interior_action.connect(func(id: String) -> void:
		if interior.do_action(id, player):
			_exit_interior())
	hud.interior_exit.connect(_exit_interior)
	hud.touch_interact.connect(func() -> void: _try_interact())
	hud.touch_jump.connect(func() -> void:
		if GameState.driving:
			pass # touch driving exit uses ACT; keyboard brake is hold-JUMP
		else:
			Input.action_press("jump")
			await get_tree().create_timer(0.12).timeout
			Input.action_release("jump"))

# ----------------------------------------------------------------- proximity
func _district_active_range(d: Dictionary) -> bool:
	var c := Vector3(float(d["x"]), 0, float(d["z"]))
	return player.global_position.distance_to(c) < 235.0

func _update_proximity(_force := false) -> void:
	var want: Dictionary = {}
	for d in GameState.districts:
		if _district_active_range(d):
			want[str(d["id"])] = d
	for id in active_districts.keys():
		if not want.has(id):
			for n in active_districts[id]:
				if is_instance_valid(n) and n != driven_car:
					n.queue_free()
			active_districts.erase(id)
			if token_nodes.has(id):
				for t in token_nodes[id]:
					if is_instance_valid(t):
						t.queue_free()
				token_nodes.erase(id)
	for id in want.keys():
		if not active_districts.has(id):
			active_districts[id] = _spawn_district_life(want[id])
			_spawn_tokens(want[id])

func _spawn_district_life(d: Dictionary) -> Array:
	var spawned: Array = []
	var did := str(d["id"])
	var rng := Army.seeded_rng("life:" + did + str(Time.get_ticks_msec() % 97))
	# parked cars
	for p in parked_by_district.get(did, []):
		var kind := str(p.get("kind", ""))
		if kind == "":
			kind = _era_car_kind(d, rng)
		var color: Color = p.get("color", CAR_COLORS[rng.randi() % CAR_COLORS.size()])
		var car := ArmyCar.build_car(self, p["pos"] + Vector3(0, 0.15, 0), float(p["rot_y"]), kind, color, did)
		car.set_meta("home_district", did)
		spawned.append(car)
	# traffic on the ring loop
	if loops_by_district.has(did):
		var loop: Dictionary = loops_by_district[did]
		var pts: Array = loop["points"]
		for i in 2:
			var kind := _era_car_kind(d, rng)
			if did == "liberty" and i == 0:
				kind = "cab"
			var car := ArmyCar.build_car(self, pts[i * 2] + Vector3(0, 0.15, 0), 0.0, kind,
				CAR_COLORS[rng.randi() % CAR_COLORS.size()], did)
			car.set_meta("home_district", did)
			car.start_traffic(pts, 4.2 if loop.get("gridlock", false) else 9.0)
			spawned.append(car)
	# pedestrians
	var loops: Array = npcs_by_district.get(did, [])
	for i in mini(3, 6):
		if loops.is_empty():
			break
		var loop: Dictionary = loops[i % loops.size()]
		var pts2: Array = loop["points"]
		var start: Vector3 = pts2[(i * 3) % pts2.size()]
		var npc := ArmyNPC.spawn(self, start + Vector3(0, 0.15, 0), d, pts2, "npc:%s:%d" % [did, i])
		npc.set_meta("home_district", did)
		spawned.append(npc)
	# wildlife
	for a in animals_by_district.get(did, []):
		var an := ArmyAnimal.spawn(self, a["pos"] + Vector3(0, 0.15, 0), str(a["species"]), a["home"], 13.0)
		an.set_meta("home_district", did)
		spawned.append(an)
	return spawned

func _era_car_kind(d: Dictionary, rng: RandomNumberGenerator) -> String:
	var era := str(d.get("era", ""))
	if era in ["past", "fifties", "wild_west"]:
		return "classic"
	if era in ["future", "future2050", "future2200", "future2500"]:
		return "sports"
	if era == "eighties":
		return ["classic", "sports", "sedan"][rng.randi() % 3]
	var kinds := ["sedan", "sedan", "lowrider", "classic", "sports", "truck"]
	return kinds[rng.randi() % kinds.size()]

func _spawn_tokens(d: Dictionary) -> void:
	var did := str(d["id"])
	var center := Vector3(float(d["x"]), 0, float(d["z"]))
	var list: Array = []
	for t in ctx.tokens:
		if t.distance_to(center) < 76.0:
			var key := "%v" % t
			if collected_tokens.has(key):
				continue
			var mi := MeshInstance3D.new()
			var sm := SphereMesh.new()
			sm.radius = 0.32
			sm.height = 0.64
			mi.mesh = sm
			mi.material_override = Army.emissive(Color(1.0, 0.75, 0.2), 2.2)
			mi.position = t
			mi.set_meta("base_y", t.y)
			add_child(mi)
			list.append(mi)
	if not list.is_empty():
		token_nodes[did] = list

# --------------------------------------------------------------- interaction
func _nearest_interactable() -> Dictionary:
	if GameState.in_interior or GameState.driving:
		return {}
	var best: Dictionary = {}
	var best_d := 3.4
	var pp := player.global_position
	for door in ctx.doors:
		var dist := pp.distance_to(door["pos"])
		if dist < best_d:
			best_d = dist
			best = {"kind": "door", "data": door, "label": "Enter — %s (%s)" % [door["bname"], door["kind"]]}
	for portal in ctx.portals:
		var dist := pp.distance_to(portal["pos"])
		if dist < best_d:
			best_d = dist
			best = {"kind": "portal", "data": portal, "label": portal["label"]}
	for spot in ctx.workout_spots:
		var dist := pp.distance_to(spot)
		if dist < best_d:
			best_d = dist
			best = {"kind": "workout", "data": spot, "label": "Work out (Bear Den Gym style)"}
	for n in get_tree().get_nodes_in_group("interactable"):
		if not is_instance_valid(n) or not (n is Node3D):
			continue
		var dist := pp.distance_to((n as Node3D).global_position)
		if dist < best_d and n.has_method("interact_label"):
			best_d = dist
			best = {"kind": str(n.get_meta("interact_kind", "")), "node": n, "label": n.interact_label()}
	return best

func _try_interact() -> void:
	if player.controls_locked:
		return
	if GameState.driving:
		_exit_car()
		return
	if GameState.in_interior:
		return
	var hit := _nearest_interactable()
	if hit.is_empty():
		return
	match str(hit.get("kind", "")):
		"door":
			var door: Dictionary = hit["data"]
			var d: Dictionary = GameState.district_by_id.get(str(door["district_id"]), {})
			interior.enter(door, d, door["pos"], player)
			hud.show_interior(str(door["bname"]), interior.actions)
		"portal":
			var portal: Dictionary = hit["data"]
			player.global_position = portal["target_pos"] + Vector3(4, 0.2, 4)
			GameState.emit_toast("🌀 %s" % portal["label"], "social")
			_update_proximity()
		"workout":
			player.start_workout(5.0)
			GameState.emit_toast("💪 Training at the outdoor rig…", "info")
		"car":
			_enter_car(hit["node"])
		"npc":
			(hit["node"] as ArmyNPC).talk()
		"pet":
			(hit["node"] as ArmyAnimal).pet()

func _exit_interior() -> void:
	interior.exit(player)
	hud.hide_interior()

func _enter_car(car: ArmyCar) -> void:
	driven_car = car
	var was_traffic := car.mode == "traffic"
	car.start_player_drive()
	GameState.driving = true
	player.visible = false
	player.set_physics_process(false)
	player.set_process(false)
	if was_traffic:
		GameState.add_wanted(1, "vehicle taken in %s" % GameState.gang_name(GameState.current_district.get("gang", "")))
		GameState.add_combo(50, "borrowed a ride")
	var st: Dictionary = GameState.radio_stations[GameState.radio_index]
	hud.set_radio("📻 %s %s — %s (%s)" % [st.get("dial", ""), st.get("name", ""), st.get("blurb", ""), st.get("era", "")])
	GameState.emit_toast("🚗 Driving the %s. R changes the station, E gets out." % car.kind, "info")

func _exit_car() -> void:
	if driven_car == null:
		return
	var side := driven_car.global_transform.basis.x
	player.global_position = driven_car.global_position + side * 2.4 + Vector3(0, 0.3, 0)
	driven_car.stop_player_drive()
	driven_car = null
	GameState.driving = false
	player.visible = true
	player.set_physics_process(true)
	player.set_process(true)
	hud.set_radio("")

func _do_respray() -> void:
	if driven_car:
		driven_car.paint_color = CAR_COLORS[randi() % CAR_COLORS.size()]
	GameState.set_wanted(0)
	GameState.emit_toast("🎨 Fresh paint, clean record. Wanted cleared.", "info")

# ---------------------------------------------------------------------- jobs
func _start_job(from_district_id: String) -> void:
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var options: Array = []
	for d in GameState.districts:
		if str(d.get("area", "")) == "mainland" and str(d["id"]) != from_district_id:
			options.append(d)
	var target: Dictionary = options[rng.randi() % options.size()]
	var target_pos := Vector3(float(target["x"]), 0, float(target["z"]))
	var dist := player.global_position.distance_to(target_pos)
	active_job = {"target_pos": target_pos, "target_name": str(target["name"]),
		"pay": int(clampf(dist * 0.55, 90.0, 420.0)), "gang": str(target.get("gang", ""))}
	hud.minimap.job_target = target_pos
	GameState.emit_toast("📦 Job: deliver to %s — $%d. Follow the gold marker." % [active_job["target_name"], active_job["pay"]], "money")

func _check_job_arrival() -> void:
	if active_job.is_empty():
		hud.set_job("")
		return
	var tp: Vector3 = active_job["target_pos"]
	var dist := player.global_position.distance_to(tp)
	hud.set_job("📦 Deliver to %s · %d m · $%d" % [active_job["target_name"], int(dist), active_job["pay"]])
	if dist < 14.0:
		GameState.add_money(int(active_job["pay"]))
		GameState.add_combo(120, "delivery done")
		GameState.jobs_done += 1
		if str(active_job["gang"]) != "":
			GameState.add_respect(str(active_job["gang"]), 4, "delivery in %s" % active_job["target_name"])
		GameState.emit_toast("✅ Delivered! Jobs done: %d" % GameState.jobs_done, "money")
		active_job = {}
		hud.minimap.job_target = Vector3.INF

# -------------------------------------------------------------------- police
func _update_police(delta: float) -> void:
	var want_cops := GameState.wanted if not GameState.in_interior else 0
	while cops.size() < want_cops:
		var spawn_pos := player.global_position + Vector3(randf_range(-38, 38), 0.5, randf_range(-38, 38))
		var cop := ArmyCar.build_car(self, spawn_pos, 0.0, "sedan", Color(0.07, 0.07, 0.09), "")
		var bar := Army.box(cop, Vector3(1.1, 0.14, 0.5), Vector3(0, 1.62, -0.3), Army.emissive(Color(0.3, 0.5, 1.0), 3.0))
		bar.rotation.y = PI
		cop.start_traffic([player.global_position], 13.5)
		cop.set_beam(true)
		cops.append(cop)
	while cops.size() > want_cops:
		var c = cops.pop_back()
		if is_instance_valid(c):
			c.queue_free()
	var nearest := 1e9
	for c in cops:
		if not is_instance_valid(c):
			continue
		c.route = [player.global_position]
		c.route_i = 0
		nearest = minf(nearest, c.global_position.distance_to(player.global_position))
	if GameState.wanted > 0 and nearest < 3.0 and not GameState.driving:
		_cop_pressure += delta
		if _cop_pressure > 3.0:
			_cop_pressure = 0.0
			GameState.set_wanted(0)
			GameState.add_money(-150)
			var d := GameState.current_district
			player.global_position = Vector3(float(d.get("x", 0)), 0.3, float(d.get("z", 0)))
			GameState.emit_toast("🚔 Busted! $150 fine. The scanner goes quiet…", "scanner")
	else:
		_cop_pressure = maxf(0.0, _cop_pressure - delta)

# ------------------------------------------------------------------ ambience
const SOCIAL_LINES := [
	"📱 @AurelioWatch: golden hour over the bay again. This city, man.",
	"📱 LIVE: traffic crawling on the causeway, boats don't care.",
	"🎟 City notice: Bear Den Gym reports record sign-ups this week.",
	"📱 @CubCam: somebody's Shiba is living its best life downtown.",
	"📻 Scanner: all quiet. For now.",
	"📱 @NeonNights: the strip is lit and the clubs are already arguing.",
]
const STORM_LINES := [
	"📱 @AurelioWatch: streets are mirrors right now. Drive careful.",
	"📻 Scanner: storm cells over the wetlands — airboats heading in.",
	"📱 LIVE: rain hammering the Strip, neon doubling in the puddles.",
]

func _update_social(delta: float) -> void:
	_social_tick += delta
	var interval := 26.0 if GameState.wanted == 0 else 11.0
	if _social_tick < interval:
		return
	_social_tick = 0.0
	var lines := STORM_LINES if _mood == "storm" else SOCIAL_LINES
	GameState.emit_toast(lines[randi() % lines.size()], "social")

func _update_income(delta: float) -> void:
	_income_tick += delta
	if _income_tick < 120.0:
		return
	_income_tick = 0.0
	if GameState.properties_owned > 0:
		var pay := GameState.properties_owned * 18
		GameState.add_money(pay, "property income")

# ------------------------------------------------------------- day & weather
func _mood_for(d: Dictionary) -> String:
	var atmo = d.get("look", {}).get("atmo")
	if atmo != null and str(atmo) != "":
		return str(atmo)
	var h := absi(hash(str(d.get("id", "")))) % 3
	return ["clear", "golden", "clear"][h]

func _focus_pos() -> Vector3:
	if GameState.driving and driven_car:
		return driven_car.global_position
	return player.global_position

func _update_environment(delta: float) -> void:
	var d := GameState.district_at(_focus_pos())
	if not d.is_empty() and str(d.get("id", "")) != str(GameState.current_district.get("id", "")):
		GameState.current_district = d
		GameState.district_changed.emit(d)
		_mood = _mood_for(d)
		GameState.emit_toast("📍 %s — %s" % [str(d.get("name", "")), str(d.get("vibe", ""))], "info")
		probe.position = _focus_pos() + Vector3(0, 6, 0)
		probe.update_mode = ReflectionProbe.UPDATE_ONCE
	# sun + sky from the clock
	var t := GameState.day_time
	var day_f := clampf(sin((t - 6.0) / 12.0 * PI), 0.0, 1.0) # 0 night, 1 midday
	var sun_ang := (t - 6.0) / 24.0 * TAU
	sun.rotation = Vector3(-sin(sun_ang) * 1.15 - 0.12, -0.7, 0.0)
	var warm := Color(1.0, 0.55, 0.30)
	var noon := Color(1.0, 0.97, 0.92)
	sun.light_color = warm.lerp(noon, day_f)
	sun.light_energy = lerpf(0.35, 2.4, day_f)
	var top_night := Color(0.015, 0.02, 0.07)
	var top_day := Color(0.25, 0.5, 0.95)
	var hor_night := Color(0.10, 0.07, 0.16)
	var hor_day := Color(0.75, 0.82, 0.95)
	var hor_dusk := Color(1.0, 0.45, 0.20)
	var dusk_f := clampf(1.0 - absf(t - 18.3) / 1.6, 0.0, 1.0) + clampf(1.0 - absf(t - 6.4) / 1.2, 0.0, 1.0)
	sky_mat.sky_top_color = top_night.lerp(top_day, day_f)
	sky_mat.sky_horizon_color = hor_night.lerp(hor_day, day_f).lerp(hor_dusk, clampf(dusk_f, 0.0, 0.85))
	sky_mat.ground_horizon_color = sky_mat.sky_horizon_color.darkened(0.4)
	sky_mat.sun_angle_max = 25.0
	# district mood on top
	var storm := _mood == "storm"
	rain.emitting = storm
	if storm:
		rain.global_position = _focus_pos() + Vector3(0, 16, 0)
	env.fog_density = 0.009 if storm else (0.003 if _mood == "golden" else 0.0016)
	sun.light_energy *= 0.45 if storm else (0.9 if _mood == "golden" else 1.0)
	if _mood == "golden":
		sun.light_color = sun.light_color.lerp(Color(1.0, 0.6, 0.32), 0.45)
	for m in _road_mats:
		(m as StandardMaterial3D).roughness = 0.18 if storm else 1.0
		(m as StandardMaterial3D).metallic = 0.35 if storm else 0.0
	# car headlights at night
	var night := day_f < 0.25
	for id in active_districts.keys():
		for n in active_districts[id]:
			if n is ArmyCar:
				(n as ArmyCar).set_beam(night and n.global_position.distance_to(player.global_position) < 45.0)

# ------------------------------------------------------------------ main loop
func _process(delta: float) -> void:
	if capture_mode:
		return
	_update_environment(delta)
	_update_social(delta)
	_update_income(delta)
	_check_job_arrival()
	_tick += delta
	if _tick > 0.4:
		_tick = 0.0
		_update_proximity()
	# minimap tracks the car while driving
	hud.minimap.player = driven_car if (GameState.driving and driven_car != null) else player
	# tokens spin + pickup
	var focus := _focus_pos()
	for id in token_nodes.keys():
		for t in token_nodes[id]:
			if not is_instance_valid(t):
				continue
			t.rotation.y += delta * 2.4
			t.position.y = float(t.get_meta("base_y")) + sin(Time.get_ticks_msec() * 0.004 + t.position.x) * 0.18
			if focus.distance_to(t.position) < 1.7:
				collected_tokens["%v" % Vector3(t.position.x, 0, t.position.z)] = true
				GameState.bear_tokens += 1
				GameState.add_combo(75, "Bear Token %d!" % GameState.bear_tokens)
				if GameState.bear_tokens % 10 == 0:
					GameState.fitness = clampf(GameState.fitness + 0.03, 0.0, 1.0)
					player.apply_fitness()
					GameState.emit_toast("🐻 10-token bonus: permanent fitness upgrade!", "money")
				t.queue_free()
	# drive camera
	if GameState.driving and driven_car:
		var back := driven_car.global_transform.basis.z * 8.6 + Vector3(0, 3.4, 0)
		var want := driven_car.global_position + back
		drive_cam.global_position = drive_cam.global_position.lerp(want, 6.0 * delta)
		drive_cam.look_at(driven_car.global_position + Vector3(0, 1.4, 0), Vector3.UP)
	# interact prompt
	if GameState.in_interior:
		hud.set_prompt("")
	elif GameState.driving:
		hud.set_prompt("E — get out · R — radio")
	else:
		var hit := _nearest_interactable()
		hud.set_prompt(("E — " + str(hit["label"])) if not hit.is_empty() else "")
	# fall safety (not in the interior, which lives at y=-300)
	if not GameState.in_interior and player.global_position.y < -25.0:
		var d := GameState.current_district
		player.global_position = Vector3(float(d.get("x", 0)), 0.5, float(d.get("z", 0)))

func _physics_process(delta: float) -> void:
	if capture_mode:
		return
	_update_police(delta)

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("interact"):
		_try_interact()
	elif event.is_action_pressed("topdown_toggle") and not GameState.driving:
		player.set_topdown(not player.topdown)
		GameState.emit_toast("🎥 Top-down homage camera %s." % ("ON — like the classics" if player.topdown else "off"), "info")
	elif event.is_action_pressed("creator_toggle"):
		player.controls_locked = true
		hud.show_creator()
	elif event.is_action_pressed("save_game"):
		GameState.save_game()
	elif event.is_action_pressed("quality_cycle"):
		GameState.cycle_quality()
		GameState.emit_toast("Quality: %s (%s)" % [GameState.quality, GameState.quality_effective], "info")
	elif event.is_action_pressed("radio_next") and GameState.driving:
		GameState.radio_index = (GameState.radio_index + 1) % GameState.radio_stations.size()
		var st: Dictionary = GameState.radio_stations[GameState.radio_index]
		hud.set_radio("📻 %s %s — %s (%s)" % [st.get("dial", ""), st.get("name", ""), st.get("blurb", ""), st.get("era", "")])

# -------------------------------------------------------------------- capture
func _run_smoke() -> void:
	await get_tree().create_timer(2.5).timeout
	_update_proximity(true)
	print("SMOKE districts=", GameState.districts.size(),
		" doors=", ctx.doors.size(), " parked=", ctx.parked.size(),
		" loops=", ctx.traffic_loops.size(), " animals=", ctx.animals.size(),
		" portals=", ctx.portals.size(), " tokens=", ctx.tokens.size(),
		" workout=", ctx.workout_spots.size(),
		" active=", active_districts.keys(), " player_pos=", player.global_position)
	get_tree().quit()

func _run_capture() -> void:
	var out_dir := "/tmp"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out_dir = a.trim_prefix("--out=")
	get_window().size = Vector2i(844, 390)
	capture_cam = Camera3D.new()
	capture_cam.fov = 58.0
	add_child(capture_cam)
	capture_cam.current = true
	await get_tree().create_timer(1.5).timeout
	# 1 — Neon Reach street at golden hour
	GameState.day_time = 17.2
	_mood = "golden"
	await _shot_at("neon", Vector3(3.0, 0.2, 8.0), Vector3(5.6, 1.6, 13.8), Vector3(1.2, 1.2, 1.0), out_dir, "neon-street")
	# 2 — Liberty Coast under the elevated train
	GameState.day_time = 11.0
	await _shot_at("liberty", Vector3(-4.0, 0.2, -14.0), Vector3(-10.5, 2.6, -2.0), Vector3(8.0, 2.5, -26.0), out_dir, "liberty-street")
	# 3 — Mangrove Flats storm at the airboat dock
	GameState.day_time = 13.0
	_mood = "storm"
	await _shot_at("mangrove", Vector3(24.0, 0.2, 6.0), Vector3(14.0, 2.2, 14.0), Vector3(28.0, 0.8, 2.0), out_dir, "mangrove-dock")
	# 4 — Westside Basin, Lowrider Row
	GameState.day_time = 16.5
	_mood = "golden"
	await _shot_at("westside", Vector3(30.0, 0.2, 36.0), Vector3(33.0, 2.0, 44.0), Vector3(33.0, 1.2, 29.0), out_dir, "westside-lowriders")
	# 5 — driving the Causeway deck
	GameState.day_time = 12.0
	_mood = "clear"
	var cw: Dictionary = GameState.district_by_id["causeway"]
	var deck_start := Vector3(float(cw["x"]), 1.0, float(cw["z"])) + Vector3(82.0, 0, 0)
	var car := ArmyCar.build_car(self, deck_start, -PI * 0.5, "sports", Color(0.45, 0.02, 0.08), "causeway")
	car.rotation.y = -PI * 0.5
	player.global_position = deck_start + Vector3(6, 1.0, 3)
	player.visible = false
	GameState.current_district = cw
	_update_proximity(true)
	await _take(capture_cam, deck_start + Vector3(-9.5, 3.2, 5.5), deck_start + Vector3(14, 1.0, 0), out_dir + "/causeway-driving.png")
	print("CAPTURE_DONE")
	get_tree().quit()

func _shot_at(district_id: String, player_off: Vector3, cam_pos: Vector3, look: Vector3, out_dir: String, name: String) -> void:
	var d: Dictionary = GameState.district_by_id[district_id]
	var c := Vector3(float(d["x"]), 0, float(d["z"]))
	player.global_position = c + player_off
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, c + cam_pos, c + look, "%s/%s-844x390.png" % [out_dir, name])

func _take(cam: Camera3D, pos: Vector3, look: Vector3, path: String) -> void:
	cam.global_position = pos
	cam.look_at(look, Vector3.UP)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	var err := img.save_png(path)
	print("SHOT ", path, " err=", err, " size=", img.get_size())

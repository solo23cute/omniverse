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
## T top-down camera · C creator · Q quality · M map · F9 save · click
## captures the mouse, Esc releases. Touch: joystick + ACT/JUMP/RUN buttons.
##
## Capture mode:  godot --path . -- --capture --out=/abs/dir
## Mapshot mode:  godot --path . -- --mapshot --out=/abs/dir
## Smoke mode:    godot --path . -- --smoke

const Player := preload("res://scripts/player.gd")
const HUD := preload("res://scripts/hud.gd")
const Interior := preload("res://scripts/interior.gd")
const Transit := preload("res://scripts/transit.gd")
const Events := preload("res://scripts/events.gd")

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
var capture_mode := false
var transit: ArmyTransit
var events: ArmyEvents
var world_root: Node3D
var flood_planes: Dictionary = {} # district id -> {node, center}
var rain_pm: ParticleProcessMaterial

const CAR_COLORS := [Color(0.45, 0.02, 0.08), Color(0.02, 0.25, 0.35), Color(0.75, 0.55, 0.1),
	Color(0.15, 0.15, 0.18), Color(0.65, 0.65, 0.68), Color(0.10, 0.35, 0.15),
	Color(0.55, 0.25, 0.05), Color(0.25, 0.10, 0.45), Color(0.85, 0.80, 0.75)]

func _ready() -> void:
	capture_mode = "--capture" in OS.get_cmdline_user_args() or "--rail-capture" in OS.get_cmdline_user_args()
	_build_environment()
	_build_water()
	_build_world()
	ArmyMapData.set_portals(ctx.portals)
	_build_transit_and_events()
	_spawn_player()
	_build_interior_and_hud()
	_update_proximity(true)
	if capture_mode:
		player.set_capture_mode(true)
		if "--rail-capture" in OS.get_cmdline_user_args():
			_run_rail_capture()
		else:
			_run_capture()
	elif "--smoke" in OS.get_cmdline_user_args():
		_run_smoke()
	elif "--mapshot" in OS.get_cmdline_user_args():
		_run_mapshot()
	elif "--feet" in OS.get_cmdline_user_args():
		_run_feet_check()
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
	rain_pm = pm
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
	# the ocean runs the animated water shader now — moving waves, fresnel
	# sky reflection, crest sparkle — instead of the old flat mirror slab
	var water := Army.water_mat(Color(0.02, 0.15, 0.28, 0.90), Color(0.42, 0.62, 0.84, 0.90),
		1.0, 0.35, 0.22, 0.55)
	Army.box(self, Vector3(5200, 0.3, 5200), Vector3(0, -0.62, 0), water)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	Army.collide(body, Vector3(5200, 1.1, 5200), Vector3(0, -1.0, 0)) # surface at y=-0.45

# --------------------------------------------------------------------- world
func _build_world() -> void:
	ctx = DistrictBuilder.Ctx.new()
	var world := Node3D.new()
	world.name = "SanAurelio"
	add_child(world)
	world_root = world
	for d in GameState.districts:
		DistrictBuilder.build(world, d, ctx, GameState.building_types)
	_build_multimeshes(world)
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
	# flood sheets for the low districts: INVISIBLE on every normal day.
	# They only appear when a hurricane event pushes real water up into
	# the streets (see events.gd) — flooding is an event, never a texture.
	var flood_mat := Army.water_mat(Color(0.16, 0.19, 0.13, 0.82), Color(0.45, 0.52, 0.48, 0.82),
		1.6, 0.5, 0.3, 0.7)
	for d in GameState.districts:
		var did := str(d["id"])
		if did in DistrictBuilder.LOW_DISTRICTS:
			var c := Vector3(float(d["x"]), 0, float(d["z"]))
			var sheet := MeshInstance3D.new()
			var bm := BoxMesh.new()
			bm.size = Vector3(150, 0.12, 150)
			sheet.mesh = bm
			sheet.material_override = flood_mat
			sheet.position = c + Vector3(0, -1.0, 0)
			sheet.visible = false
			world.add_child(sheet)
			flood_planes[did] = {"node": sheet, "center": c}

func _build_transit_and_events() -> void:
	transit = Transit.new()
	add_child(transit)
	transit.build_all(world_root)
	events = Events.new()
	add_child(events)
	events.setup(self)
	_build_showcase()

var showcase: Dictionary = {}

## Realism pass showcase: the Ferreira twins wait on the Liberty West El
## platform (Ciro with Vela on his back, Rio in his glasses), a puffle
## keeps them company, and a coat-detailed deer has wandered in off
## the harbour streets below. Permanent world dressing, placed where the
## pass rebuilt the stations — see docs/REALISM-PASS.md.
##
## Real-model pass (2026-12-25): the puffle is now the ACTUAL Puffle model
## from Solo's Puffle Rush files, and the platform hosts the whole pet
## registry from those files — every model-backed puffle type as a pet,
## colour variants riding on the white Puffle Rush model, and the Puffle
## Rush player puffle itself visiting from its game. See
## docs/PUFFLE-REAL-MODEL.md.
func _build_showcase() -> void:
	var lc: Dictionary = GameState.district_by_id.get("liberty", {})
	var c := Vector3(float(lc.get("x", 0)), 0, float(lc.get("z", 0)))
	var plat_y := 7.8 # top of the El platform slab
	showcase["ciro"] = ArmyTwins.build(world_root, c + Vector3(-51.5, plat_y, -5.6), "ciro", -1.25)
	showcase["rio"] = ArmyTwins.build(world_root, c + Vector3(-50.2, plat_y, -5.9), "rio", -1.45)
	showcase["puffle"] = ArmyPuffle.build(world_root, c + Vector3(-49.4, plat_y, -4.7))
	# The main character of Puffle Rush — the white puffle the player
	# plays as — visiting Armyverse next to the twins.
	showcase["visitor"] = ArmyPuffle.build(world_root,
		c + Vector3(-48.5, plat_y, -5.4), Color.WHITE, Color.WHITE,
		"white", "Puffle Rush Visitor")
	# The pet lineup: every other model-backed puffle type from the
	# Puffle/Candy Rush files, plus colour variants on the white model
	# (Puffle Rush's own skin system).
	var pets: Array = []
	var lineup := ["puffle2", "puffle_new", "puffle_copy", "blue_puffle",
		"bunny", "crystal_creature", "donut_sphere", "fluffy_creature",
		"galaxy_ram", "penguin", "cute_penguin", "pink_fluffy", "sprite",
		"confetti", "glitter"]
	for i in lineup.size():
		pets.append(ArmyPuffle.build(world_root,
			c + Vector3(-47.8 + float(i) * 0.85, plat_y, -4.15),
			Color.WHITE, Color.WHITE, lineup[i]))
	var variants := [[Color(0.55, 0.42, 0.95), "Violet Puffle"],
		[Color(0.45, 0.95, 0.65), "Mint Puffle"],
		[Color(1.0, 0.55, 0.75), "Pink Puffle"]]
	for j in variants.size():
		pets.append(ArmyPuffle.build(world_root,
			c + Vector3(-47.8 + float(lineup.size() + j) * 0.85, plat_y, -4.15),
			variants[j][0], Color.WHITE, "white", variants[j][1]))
	showcase["pets"] = pets
	var deer := ArmyAnimal.spawn(world_root, c + Vector3(-31.5, 0.1, -13.0),
		"deer", c + Vector3(-31.5, 0, -13.0), 1.2)
	showcase["deer"] = deer
	_build_puffle_world(c)

## Puffle World — first playable slice (DESIGN.md §8, docs/PUFFLE-WORLD.md).
## A small meadow + village corner + the Glitch Nest landmark, staged in
## the showcase scene on the main world for this pass; the travelable
## rocket world itself is registered planned in features-config. The herd
## that is out follows the game clock (§8.3): types come from
## ArmyCompanions' herd table for the current hour, spawned ONLY through
## ArmyPuffle.build(). Peaceful ground: no wanted level, no combat here.
func _build_puffle_world(c: Vector3) -> void:
	var anchor := c + Vector3(64.0, 0.0, 44.0)
	showcase["pw_anchor"] = anchor
	var root := Node3D.new()
	root.name = "PuffleWorldSlice"
	world_root.add_child(root)
	# meadow disc
	var meadow := MeshInstance3D.new()
	var mm := CylinderMesh.new()
	mm.top_radius = 15.0
	mm.bottom_radius = 15.0
	mm.height = 0.18
	mm.radial_segments = 40
	meadow.mesh = mm
	meadow.position = anchor + Vector3(0, 0.09, 0)
	meadow.material_override = Army.plain(Color(0.32, 0.55, 0.24), 0.95)
	root.add_child(meadow)
	# Glitch Nest landmark (§4/§8.1): dark crater disc + emissive static ring
	var crater := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 3.2
	cm.bottom_radius = 3.6
	cm.height = 0.22
	cm.radial_segments = 32
	crater.mesh = cm
	crater.position = anchor + Vector3(0, 0.22, 0)
	crater.material_override = Army.plain(Color(0.10, 0.08, 0.16), 0.9)
	root.add_child(crater)
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 2.9
	tm.outer_radius = 3.3
	ring.mesh = tm
	ring.position = anchor + Vector3(0, 0.38, 0)
	ring.material_override = Army.emissive(Color(0.45, 0.85, 1.0), 1.6)
	root.add_child(ring)
	Army.label3d(root, "Glitch Nest — Puffle World (first slice)",
		anchor + Vector3(0, 3.4, 0), 72, Color(0.65, 0.9, 1.0), 0.01)
	# village corner: three Dwellie houses (walls + prism roofs)
	for i in 3:
		var hx := anchor + Vector3(-9.0 + i * 3.4, 0.18, -9.5)
		Army.box(root, Vector3(2.4, 1.7, 2.2), hx + Vector3(0, 0.85, 0),
			Army.plain(Color(0.85, 0.72, 0.52), 0.9))
		var roof := MeshInstance3D.new()
		var pm := PrismMesh.new()
		pm.size = Vector3(2.8, 1.1, 2.5)
		roof.mesh = pm
		roof.position = hx + Vector3(0, 2.25, 0)
		roof.material_override = Army.plain(Color(0.62, 0.30, 0.22), 0.9)
		root.add_child(roof)
	# the herd that is out right now (§8.3, wired to GameState.day_time)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261226
	var herd: Dictionary = ArmyCompanions.herd_for_hour(GameState.day_time)
	var companions: Array = []
	var types: Array = herd["types"]
	for i in types.size():
		var ang := TAU * float(i) / float(maxi(types.size(), 1))
		var pos := anchor + Vector3(cos(ang) * 8.5, 0.18, sin(ang) * 8.5)
		var cp := ArmyPuffle.build(world_root, pos, Color(0.42, 0.30, 0.78),
			{"type": String(types[i]), "finish": "classic",
				"wariness": ArmyCompanions.wariness(String(types[i]), "classic")})
		companions.append(cp)
	# finish showcase by the Nest: Frozen / Infinite / a scattered special
	var finish_spots := [["dripple", "frozen"], ["dripple", "infinite"], ["paige", "golden"]]
	for j in finish_spots.size():
		var fs: Array = finish_spots[j]
		var cp2 := ArmyPuffle.build(world_root,
			anchor + Vector3(-2.2 + j * 2.2, 0.18, 5.2), Color(0.42, 0.30, 0.78),
			{"type": String(fs[0]), "finish": String(fs[1]),
				"wariness": ArmyCompanions.wariness(String(fs[0]), String(fs[1]))})
		companions.append(cp2)
	showcase["companions"] = companions
	showcase["pw_herd"] = ArmyCompanions.herd_name_for_hour(GameState.day_time)

func _build_multimeshes(parent: Node) -> void:
	var win_mesh := BoxMesh.new()
	win_mesh.size = Vector3(0.95, 1.25, 0.07)
	_make_mm(parent, win_mesh, Army.glass(), ctx.win_dark)
	_make_mm(parent, win_mesh, Army.lit_window(), ctx.win_lit)
	# building pass: showcase window dressing — varied reflective glass,
	# frames, sills and AC units as scaled unit boxes
	_make_mm(parent, win_mesh, Army.glass2(), ctx.win_glass2_xf)
	var unit_box := BoxMesh.new()
	unit_box.size = Vector3.ONE
	_make_mm(parent, unit_box, Army.plain(Color(0.16, 0.15, 0.16), 0.45, 0.6), ctx.win_frame_xf)
	_make_mm(parent, unit_box, Army.plain(Color(0.60, 0.58, 0.55), 0.85), ctx.win_sill_xf)
	_make_mm(parent, unit_box, Army.plain(Color(0.58, 0.60, 0.63), 0.5, 0.55), ctx.ac_xf)
	_make_mm(parent, unit_box, Army.plain(Color(0.20, 0.20, 0.22), 0.6, 0.4), ctx.ac_face_xf)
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
	# detail pass: offset canopy blobs + pine cone tiers, so trees read as
	# shaped trees instead of green balls on sticks
	var blob2 := SphereMesh.new()
	blob2.radius = 1.35
	blob2.height = 2.3
	_make_mm(parent, blob2, Army.plain(Color(0.22, 0.45, 0.19), 0.9), ctx.canopy2_xf)
	var blob3 := SphereMesh.new()
	blob3.radius = 1.1
	blob3.height = 1.9
	_make_mm(parent, blob3, Army.plain(Color(0.24, 0.47, 0.21), 0.9), ctx.canopy3_xf)
	var cone := CylinderMesh.new()
	cone.top_radius = 0.02
	cone.bottom_radius = 1.5
	cone.height = 2.6
	_make_mm(parent, cone, Army.plain(Color(0.13, 0.30, 0.16), 0.9), ctx.cone_xf)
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
	# nature pass: species tree parts (see nature.gd) — unit meshes the
	# builder's transforms scale into trunks, crowns, tiers and fronds
	var nat_trunk_mesh := CylinderMesh.new()
	nat_trunk_mesh.top_radius = 0.15
	nat_trunk_mesh.bottom_radius = 0.25
	nat_trunk_mesh.height = 1.0
	var bark := Army.plain(Color(0.32, 0.24, 0.16), 1.0)
	_make_mm(parent, nat_trunk_mesh, bark, ctx.nat_trunk)
	_make_mm(parent, nat_trunk_mesh, bark, ctx.nat_branch)
	_make_mm(parent, nat_trunk_mesh, Army.plain(Color(0.45, 0.40, 0.36), 1.0), ctx.nat_dead)
	_make_mm(parent, nat_trunk_mesh, Army.plain(Color(0.16, 0.10, 0.24), 1.0), ctx.nat_alien_trunk)
	_make_mm(parent, nat_trunk_mesh, Army.plain(Color(0.75, 0.72, 0.62), 1.0), ctx.nat_stem)
	var nat_blob := SphereMesh.new()
	nat_blob.radius = 1.0
	nat_blob.height = 2.0
	_make_mm(parent, nat_blob, Army.plain(Color(0.16, 0.38, 0.15), 1.0), ctx.nat_canopy_a)
	_make_mm(parent, nat_blob, Army.plain(Color(0.21, 0.45, 0.18), 1.0), ctx.nat_canopy_b)
	var nat_flat := SphereMesh.new()
	nat_flat.radius = 1.0
	nat_flat.height = 1.15
	_make_mm(parent, nat_flat, Army.plain(Color(0.13, 0.33, 0.20), 1.0), ctx.nat_canopy_c)
	_make_mm(parent, nat_blob, Army.plain(Color(0.45, 0.42, 0.22), 1.0), ctx.nat_scrub)
	_make_mm(parent, nat_blob, Army.plain(Color(0.38, 0.36, 0.33), 1.0), ctx.nat_rock)
	_make_mm(parent, nat_blob, Army.emissive(Color(0.25, 0.85, 1.0), 1.3), ctx.nat_glow_a)
	_make_mm(parent, nat_blob, Army.emissive(Color(0.95, 0.32, 0.80), 1.3), ctx.nat_glow_b)
	_make_mm(parent, nat_blob, Army.emissive(Color(0.30, 0.95, 0.80), 1.8), ctx.nat_cap)
	var nat_frond_mesh := SphereMesh.new()
	nat_frond_mesh.radius = 1.0
	nat_frond_mesh.height = 0.7
	_make_mm(parent, nat_frond_mesh, Army.plain(Color(0.20, 0.50, 0.20), 1.0), ctx.nat_frond)
	var nat_cone := CylinderMesh.new()
	nat_cone.top_radius = 0.03
	nat_cone.bottom_radius = 1.0
	nat_cone.height = 1.0
	_make_mm(parent, nat_cone, Army.plain(Color(0.10, 0.27, 0.14), 1.0), ctx.nat_pine)
	_make_mm(parent, nat_cone, Army.plain(Color(0.88, 0.92, 0.97), 0.7), ctx.nat_snow)
	var nat_tuft_mesh := CylinderMesh.new()
	nat_tuft_mesh.top_radius = 0.02
	nat_tuft_mesh.bottom_radius = 0.5
	nat_tuft_mesh.height = 1.0
	_make_mm(parent, nat_tuft_mesh, Army.plain(Color(0.30, 0.50, 0.20), 1.0), ctx.nat_tuft)
	var nat_reed_mesh := CylinderMesh.new()
	nat_reed_mesh.top_radius = 0.01
	nat_reed_mesh.bottom_radius = 0.12
	nat_reed_mesh.height = 1.0
	_make_mm(parent, nat_reed_mesh, Army.plain(Color(0.35, 0.45, 0.20), 1.0), ctx.nat_reed)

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
	hud.map_open_changed.connect(func(open: bool) -> void:
		player.controls_locked = open or hud.creator_panel.visible)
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
	# during a weather event the warned districts empty out: no new
	# pedestrians or traffic spawn there until the all-clear
	var evacuated := GameState.evacuated_districts.has(did)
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
	if loops_by_district.has(did) and not evacuated:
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
	for i in (mini(3, 6) if not evacuated else 0):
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
	var kinds := ["sedan", "sedan", "suv", "pickup", "lowrider", "classic", "sports", "truck"]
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
	# transit stops (El platforms, subway entrances/exits) — detail pass
	if transit != null:
		for stop in transit.stops:
			var dist := pp.distance_to(stop["pos"])
			if dist >= best_d:
				continue
			if str(stop["kind"]) == "board":
				var tr := transit.el_train if str(stop.get("line", "")) == "el" else transit.sub_train
				if tr != null and tr.state == "dwell" and tr.at_station == int(stop.get("station", -1)):
					best_d = dist
					best = {"kind": "board", "data": stop, "label": "Board the %s train — %s" % [tr.line_name, tr.station_name(tr.at_station)]}
				elif tr != null:
					best_d = dist
					best = {"kind": "info", "data": stop, "label": "The %s train isn't at this station right now" % tr.line_name}
			else:
				best_d = dist
				best = {"kind": str(stop["kind"]), "data": stop, "label": str(stop["label"])}
	return best

func _try_interact() -> void:
	if player.controls_locked:
		return
	if GameState.riding_train != null:
		_try_alight()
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
		"board":
			_board_train(hit["data"])
		"enter_sub":
			var stop: Dictionary = hit["data"]
			player.global_position = stop["target"]
			GameState.in_subway = true
			GameState.emit_toast("🚇 %s Station — the A line runs to %s." % [
				str(stop.get("station", "")), "Liberty Coast" if str(stop.get("station", "")) == "Centro" else "Centro"], "info")
			_update_proximity()
		"exit_sub":
			var stop2: Dictionary = hit["data"]
			player.global_position = stop2["target"]
			GameState.in_subway = false
			GameState.emit_toast("🚇 Back on the street — %s." % str(stop2.get("station", "")), "info")
			_update_proximity()
		"info":
			GameState.emit_toast("ℹ️ %s" % str(hit.get("label", "")), "info")

# ------------------------------------------------------------------- transit
func _board_train(stop: Dictionary) -> void:
	var tr := transit.el_train if str(stop.get("line", "")) == "el" else transit.sub_train
	if tr == null:
		return
	GameState.riding_train = tr
	player.visible = false
	player.set_physics_process(false)
	player.set_process(false)
	drive_cam.current = true
	GameState.emit_toast("🚇 Riding the %s line toward %s. E gets off at the next stop." % [
		tr.line_name, tr.next_station_name()], "info")

func _try_alight() -> void:
	var tr = GameState.riding_train
	if tr == null:
		return
	if tr.state != "dwell":
		GameState.emit_toast("🚇 Hold on — you can only get off at a station.", "info")
		return
	# step out onto the platform at the station we're dwelling at
	var line := "el" if tr == transit.el_train else "sub"
	for stop in transit.stops:
		if str(stop.get("kind", "")) == "board" and str(stop.get("line", "")) == line \
				and int(stop.get("station", -1)) == tr.at_station:
			player.global_position = stop["pos"] + Vector3(0, 0.35, 0)
			break
	GameState.riding_train = null
	player.visible = true
	player.set_physics_process(true)
	player.set_process(true)
	if player.cam != null:
		player.cam.current = true
	GameState.emit_toast("🚇 %s. Mind the gap." % tr.station_name(tr.at_station), "info")

# -------------------------------------------------------------------- events
func _on_event_phase(kind: String, phase: String) -> void:
	if phase == "warning":
		for id in events.affected_districts():
			if not GameState.evacuated_districts.has(id):
				GameState.evacuated_districts.append(id)
		_evacuate_active_districts()
		if GameState.driving:
			hud.set_radio("📻 ⚠ WEATHER ALERT: %s warning — evacuate low ground. (All stations carrying the bulletin.)" % kind.to_upper())

func _evacuate_active_districts() -> void:
	# people head indoors / to high ground, traffic flees the warned area
	for id in active_districts.keys():
		if not GameState.evacuated_districts.has(id):
			continue
		var keep: Array = []
		for n in active_districts[id]:
			if not is_instance_valid(n):
				continue
			if n == driven_car:
				keep.append(n)
			elif n is ArmyNPC:
				n.queue_free()
			elif n is ArmyCar and (n as ArmyCar).mode == "traffic":
				n.queue_free()
			else:
				keep.append(n)
		active_districts[id] = keep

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
	# district mood on top — plus event weather: a hurricane or tornado
	# overhead turns the local sky stormy wherever the player is caught
	var storm := _mood == "storm"
	var event_storm := false
	if events != null and events.is_active_event() and events.phase == "active":
		if events.affected_districts().has(str(d.get("id", ""))):
			event_storm = true
	storm = storm or event_storm
	rain.emitting = storm and not GameState.in_subway # no rain underground
	if storm:
		rain.global_position = _focus_pos() + Vector3(0, 16, 0)
	if rain_pm != null:
		# hurricane rain drives sideways; ordinary storm rain mostly falls
		rain_pm.direction = Vector3(0.5, -1, 0.12) if (event_storm and events.kind == "hurricane") else Vector3(0.15, -1, 0.05)
		rain_pm.initial_velocity_min = 30.0 if event_storm else 22.0
		rain_pm.initial_velocity_max = 38.0 if event_storm else 30.0
	env.fog_density = 0.009 if storm else (0.003 if _mood == "golden" else 0.0016)
	sun.light_energy *= 0.45 if storm else (0.9 if _mood == "golden" else 1.0)
	if _mood == "golden":
		sun.light_color = sun.light_color.lerp(Color(1.0, 0.6, 0.32), 0.45)
	# car headlights at night
	var night := day_f < 0.25
	for id in active_districts.keys():
		for n in active_districts[id]:
			if n is ArmyCar:
				(n as ArmyCar).set_beam(night and n.global_position.distance_to(player.global_position) < 45.0)
	_update_wetness()

func _update_wetness() -> void:
	# THE FLOOD FIX (Solo's #1 complaint): wet, mirror-shiny roads ONLY
	# where it is actually raining or genuinely wet — never world-wide.
	# Every district owns its ground/road materials now (see
	# DistrictBuilder), so each one wets and dries on its own: Liberty in
	# the rain glistens while sunny Westside stays bone dry.
	if ctx == null:
		return
	for s in ctx.surfaces:
		var did := str(s["district_id"])
		var sd: Dictionary = GameState.district_by_id.get(did, {})
		var wet := false
		if not sd.is_empty() and _mood_for(sd) == "storm":
			wet = true # Liberty's rain mood, the Mangrove, the Strip's storms
		if events != null and events.is_active_event() and events.phase != "warning" \
				and events.affected_districts().has(did):
			wet = true # the event is overhead here
		if float(GameState.flood_heights.get(did, 0.0)) > 0.02:
			wet = true # real flood water standing in this district
		if bool(s.get("wet", false)) == wet:
			continue
		s["wet"] = wet
		for m in s["roads"]:
			(m as StandardMaterial3D).roughness = 0.22 if wet else 1.0
			(m as StandardMaterial3D).metallic = 0.30 if wet else 0.0
		var g := s["ground"] as StandardMaterial3D
		var base: Color = s["base_tint"]
		g.albedo_color = base.darkened(0.18) if wet else base
		g.roughness = 0.55 if wet else 1.0
	# flood sheets ride the event's water level, district by district
	for did in flood_planes.keys():
		var h := float(GameState.flood_heights.get(did, 0.0))
		var entry: Dictionary = flood_planes[did]
		var sheet := entry["node"] as MeshInstance3D
		sheet.visible = h > 0.02
		if sheet.visible:
			var c: Vector3 = entry["center"]
			sheet.position = Vector3(c.x, h - 0.06, c.z)

# ------------------------------------------------------------------ main loop
func _process(delta: float) -> void:
	if capture_mode:
		return
	GameState.player_position = player.global_position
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
	# train riding: the player stands at the rider anchor; the drive cam
	# rides inside the car looking along the direction of travel
	if GameState.riding_train != null:
		var tr = GameState.riding_train
		player.global_position = tr.rider_anchor.global_position
		GameState.player_position = player.global_position
		drive_cam.global_position = tr.rider_anchor.global_position + Vector3(0, 0.7, 0)
		drive_cam.look_at(tr.rider_anchor.global_position + tr.travel_dir() * 12.0 + Vector3(0, 0.5, 0), Vector3.UP)
	# interact prompt
	if GameState.in_interior:
		hud.set_prompt("")
	elif GameState.riding_train != null:
		var tr2 = GameState.riding_train
		hud.set_prompt("🚇 Riding the %s — next: %s · E at a station to get off" % [
			tr2.line_name, tr2.next_station_name()])
	elif GameState.driving:
		hud.set_prompt("E — get out · R — radio")
	else:
		var hit := _nearest_interactable()
		hud.set_prompt(("E — " + str(hit["label"])) if not hit.is_empty() else "")
	# fall safety (not in the interior at y=-300, the subway at y=-340,
	# or mid-train-ride)
	if not GameState.in_interior and not GameState.in_subway and GameState.riding_train == null \
			and player.global_position.y < -25.0:
		var d := GameState.current_district
		player.global_position = Vector3(float(d.get("x", 0)), 0.5, float(d.get("z", 0)))

func _physics_process(delta: float) -> void:
	if capture_mode:
		return
	_update_police(delta)
	# tornado wind: near the funnel you get shoved — dramatic, escapable
	if events != null and events.funnel_active() and not GameState.driving \
			and GameState.riding_train == null and not GameState.in_interior:
		var to_f := events.tornado_pos - player.global_position
		to_f.y = 0.0
		var dist := to_f.length()
		if dist < 26.0 and dist > 0.5:
			var push := to_f.normalized().rotated(Vector3.UP, 1.1) * (26.0 - dist) * 1.4
			player.velocity.x += push.x * delta * 3.0
			player.velocity.z += push.z * delta * 3.0

func _unhandled_input(event: InputEvent) -> void:
	# full-screen map (M): while it is open it swallows game input; the
	# player is controls-locked by the map_open_changed hookup
	if hud != null and hud.full_map.visible:
		if event.is_action_pressed("map_toggle") or \
				(event is InputEventKey and event.pressed and not event.echo \
				and (event as InputEventKey).keycode == KEY_ESCAPE):
			hud.set_map_open(false)
		return
	if event.is_action_pressed("map_toggle"):
		if hud != null and not hud.creator_panel.visible:
			hud.set_map_open(true)
		return
	# debug event triggers (Solo can test the weather on demand):
	# F6 = hurricane, F7 = tornado
	if event is InputEventKey and event.pressed and not event.echo:
		if (event as InputEventKey).keycode == KEY_F6:
			events.start_event("hurricane")
			return
		if (event as InputEventKey).keycode == KEY_F7:
			events.start_event("tornado")
			return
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
func _wait_until(callable: Callable, timeout: float) -> bool:
	var t := 0.0
	while t < timeout:
		if bool(callable.call()):
			return true
		await get_tree().create_timer(0.25).timeout
		t += 0.25
	return false

func _run_smoke() -> void:
	await get_tree().create_timer(2.5).timeout
	_update_proximity(true)
	print("SMOKE districts=", GameState.districts.size(),
		" doors=", ctx.doors.size(), " parked=", ctx.parked.size(),
		" loops=", ctx.traffic_loops.size(), " animals=", ctx.animals.size(),
		" portals=", ctx.portals.size(), " tokens=", ctx.tokens.size(),
		" workout=", ctx.workout_spots.size(),
		" active=", active_districts.keys(), " player_pos=", player.global_position)
	# ---- rail link: the El is ONE through line, Frostbay ⇄ Los Muelles ----
	# long dwell (still time-compressed) so the smoke can reliably catch
	# the train standing at each station
	for tr in [transit.el_train, transit.sub_train]:
		tr.dwell_time = 30.0
		tr.time_scale = 6.0
	var lc: Dictionary = GameState.district_by_id["liberty"]
	var lc_c := Vector3(float(lc["x"]), 0, float(lc["z"]))
	var el_names: Array = []
	for st in transit.el_train.stops:
		el_names.append(str(st["name"]))
	print("SMOKE_EL stops=", el_names, " span_ok=", transit.el_structure_span_ok())
	transit.el_train.debug_goto_station(1) # Liberty West
	player.global_position = lc_c + Vector3(-42, 8.3, -4.9)
	await get_tree().create_timer(0.4).timeout
	_try_interact()
	print("SMOKE_EL boarded=", GameState.riding_train != null)
	var arrived := await _wait_until(func() -> bool:
		return GameState.riding_train != null and transit.el_train.state == "dwell" \
			and transit.el_train.at_station == 2, 40.0)
	print("SMOKE_EL arrived_east=", arrived)
	_try_interact() # alight
	print("SMOKE_EL alighted=", GameState.riding_train == null,
		" near_east_platform=", player.global_position.distance_to(lc_c + Vector3(42, 8.0, -4.9)) < 4.0)
	# ride on across the district line into the next city: Liberty East
	# -> Los Muelles, watching the train cross the old end of the line
	transit.el_train.debug_goto_station(2) # Liberty East
	player.global_position = lc_c + Vector3(42, 8.3, -4.9)
	await get_tree().create_timer(0.4).timeout
	_try_interact() # board again
	print("SMOKE_EL boarded_east=", GameState.riding_train != null)
	var crossed_box := [false] # boxed: GDScript lambdas capture values, not vars
	var arrived_muelles := await _wait_until(func() -> bool:
		if GameState.riding_train != null and transit.el_train.global_position.x > 76.0:
			crossed_box[0] = true # past the old Liberty-only end of the track
		return GameState.riding_train != null and transit.el_train.state == "dwell" \
			and transit.el_train.at_station == 3, 60.0)
	print("SMOKE_EL crossed_boundary=", crossed_box[0], " arrived_muelles=", arrived_muelles)
	_try_interact() # alight in Los Muelles
	var lm: Dictionary = GameState.district_by_id["los_muelles"]
	var lm_c := Vector3(float(lm["x"]), 0, float(lm["z"]))
	print("SMOKE_EL alighted_muelles=", GameState.riding_train == null,
		" near_muelles_platform=", player.global_position.distance_to(lm_c + Vector3(42, 8.0, -4.9)) < 4.0,
		" district=", str(GameState.district_at(player.global_position).get("id", "")))
	# ---- subway: Centro street entrance -> ride -> Liberty -> street ----
	var cc: Dictionary = GameState.district_by_id["centro"]
	var cc_c := Vector3(float(cc["x"]), 0, float(cc["z"]))
	player.global_position = cc_c + Vector3(12, 0.3, 18.8)
	await get_tree().create_timer(0.4).timeout
	_try_interact() # enter_sub
	print("SMOKE_SUB entered=", GameState.in_subway, " y=", snappedf(player.global_position.y, 0.1))
	transit.sub_train.debug_goto_station(0)
	_try_interact() # board
	print("SMOKE_SUB boarded=", GameState.riding_train != null)
	var sub_arrived := await _wait_until(func() -> bool:
		return GameState.riding_train != null and transit.sub_train.state == "dwell" \
			and transit.sub_train.at_station == 1, 40.0)
	print("SMOKE_SUB arrived_liberty=", sub_arrived)
	_try_interact() # alight
	player.global_position = ArmyTransit.SUBWAY_ORIGIN + Vector3(53, 0.9, 4.6)
	await get_tree().create_timer(0.3).timeout
	_try_interact() # exit_sub
	print("SMOKE_SUB exited=", not GameState.in_subway, " y=", snappedf(player.global_position.y, 0.1))
	# ---- events: hurricane floods the coast, never the desert ----
	events.time_scale = 20.0 # compress minutes of weather into seconds
	events.start_event("hurricane")
	print("SMOKE_EVENT phase=", events.phase, " alert=", not GameState.alert_data().is_empty())
	var playa: Dictionary = GameState.district_by_id["playa_sol"]
	var playa_c := Vector3(float(playa["x"]), 0, float(playa["z"]))
	var ws: Dictionary = GameState.district_by_id["westside"]
	var ws_c := Vector3(float(ws["x"]), 0, float(ws["z"]))
	var rose := await _wait_until(func() -> bool:
		return GameState.flood_height_at(playa_c) > 0.3, 60.0)
	print("SMOKE_EVENT flood_playa=", snappedf(GameState.flood_height_at(playa_c), 0.01),
		" flood_westside=", snappedf(GameState.flood_height_at(ws_c), 0.01), " rose=", rose)
	events.end_event()
	var cleared := await _wait_until(func() -> bool: return events.kind == "", 60.0)
	print("SMOKE_EVENT allclear=", cleared, " flood_after=", snappedf(GameState.flood_height_at(playa_c), 0.01))
	# ---- tornado in the basin ----
	events.start_event("tornado", "westside")
	print("SMOKE_TORNADO district=", events.tornado_district, " phase=", events.phase)
	events.end_event()
	await _wait_until(func() -> bool: return events.kind == "", 60.0)
	# ---- realism pass: the showcase is in the world, with its details ----
	var sc_ciro := showcase.get("ciro") as Node3D
	var sc_rio := showcase.get("rio") as Node3D
	var sc_puffle := showcase.get("puffle") as Node3D
	var sc_deer := showcase.get("deer") as Node3D
	# ---- map style pass: models build from the real world data ----
	var map_main := ArmyMapData.build("mainland")
	var map_time := ArmyMapData.build("time")
	var map_planet := ArmyMapData.build("planet")
	print("SMOKE_MAP mainland_districts=", (map_main["districts"] as Array).size(),
		" roads=", (map_main["roads"] as Array).size(),
		" transit_lines=", (map_main["transit"] as Array).size(),
		" portals=", (map_main["portals"] as Array).size(),
		" home=", bool(map_main["has_home"]),
		" time_districts=", (map_time["districts"] as Array).size(),
		" planet_districts=", (map_planet["districts"] as Array).size(),
		" fullmap=", hud.full_map != null,
		" minimap_base=", hud.minimap.base_rendered())
	print("SMOKE_SHOWCASE ciro_vela=", sc_ciro != null and sc_ciro.has_meta("has_vela") and sc_ciro.has_meta("has_long_hair"),
		" rio_glasses=", sc_rio != null and sc_rio.has_meta("has_glasses"),
		" puffle=", sc_puffle != null and sc_puffle.has_meta("is_puffle"),
		" deer_coat=", sc_deer != null and sc_deer.has_meta("coat_detail"),
		" twins_feet_y=", snappedf(sc_ciro.global_position.y, 0.01) if sc_ciro else -1.0)
	# ---- character pass: both twins carry the skin system ----
	print("SMOKE_CHARACTER ciro_humanized=", sc_ciro != null and sc_ciro.has_meta("humanized"),
		" rio_humanized=", sc_rio != null and sc_rio.has_meta("humanized"))
	# ---- building pass: the showcase districts got the facade treatment ----
	print("SMOKE_BUILDING detailed=", ctx.detailed_buildings,
		" frames=", ctx.win_frame_xf.size(), " sills=", ctx.win_sill_xf.size(),
		" ac=", ctx.ac_xf.size(), " glass2=", ctx.win_glass2_xf.size())
	# ---- sinking-cars fix: wheels rest ON the surface, never in it ----
	# (Solo's Westside report — parked cars seeping into the grass, and the
	# same on the Causeway deck. Root causes: the car collision box
	# floated 0.20 above the wheel-contact plane, and the ground/deck
	# colliders sat below their visible surfaces; the harbour bridge deck
	# had no collider at all. _car_clearance raycasts the real physics
	# surface under each car and compares it with the wheel plane.)
	player.global_position = ws_c + Vector3(30, 0.3, 30)
	_update_proximity(true)
	await get_tree().create_timer(1.6).timeout
	var ws_checked := 0
	var ws_worst := 0.0
	for n in active_districts.get("westside", []):
		if n is ArmyCar:
			ws_checked += 1
			ws_worst = maxf(ws_worst, absf(_car_clearance(n)))
	print("SMOKE_CARS westside_checked=", ws_checked,
		" worst_clearance=", snappedf(ws_worst, 0.001),
		" ok=", ws_checked >= 5 and ws_worst <= 0.06)
	# a car dropped on the Causeway deck and one on the harbour bridge:
	# settle, measure, clean up
	var deck_car := ArmyCar.build_car(self, cw_c() + Vector3(150, 1.7, 0), 0.0,
		"sedan", Color(0.3, 0.3, 0.35), "causeway")
	var bridge_car := ArmyCar.build_car(self, lc_c + Vector3(0, 7.7, -95), 0.0,
		"sedan", Color(0.3, 0.3, 0.35), "liberty")
	await get_tree().create_timer(1.6).timeout
	var deck_cl := _car_clearance(deck_car)
	var bridge_cl := _car_clearance(bridge_car)
	print("SMOKE_CARS causeway_deck=", snappedf(deck_cl, 0.001),
		" harbour_bridge=", snappedf(bridge_cl, 0.001),
		" ok=", absf(deck_cl) <= 0.06 and absf(bridge_cl) <= 0.06)
	deck_car.queue_free()
	bridge_car.queue_free()
	# traffic, sampled mid-drive in a district no event ever evacuated
	# (Westside's traffic was still stood down after the tornado test):
	# driving cars rest on the same ground plane as parked ones
	player.global_position = cc_c + Vector3(30, 0.3, 30)
	_update_proximity(true)
	await get_tree().create_timer(1.2).timeout
	var tr_checked := 0
	var tr_worst := 0.0
	for n in active_districts.get("centro", []):
		if n is ArmyCar and (n as ArmyCar).mode == "traffic":
			tr_checked += 1
			tr_worst = maxf(tr_worst, absf(_car_clearance(n)))
	print("SMOKE_CARS traffic_checked=", tr_checked,
		" worst_clearance=", snappedf(tr_worst, 0.001),
		" ok=", tr_checked >= 1 and tr_worst <= 0.06)
	# ---- nature pass: species planting, groves and ponds are in ----
	print("SMOKE_NATURE trees=", ctx.nature_trees, " glow_trees=", ctx.nature_glow_trees,
		" ponds=", ctx.ponds.size(), " forests=", ctx.forests,
		" sierra_trees=", _nature_trees_near("sierra_negra"),
		" glow_pond=", _nature_pond_kind("glow_forest"))
	print("SMOKE_DONE")
	get_tree().quit()

## Wheel-contact clearance for a car: raycast the static world straight
## down through the car's centre and compare the surface height with the
## car's origin (the tyre bottoms sit exactly at the origin). 0.0 means
## resting on the surface; negative means sunk into it; 999 means there
## is no surface under the car at all.
func _car_clearance(car: ArmyCar) -> float:
	var from := car.global_position + Vector3(0, 2.5, 0)
	var to := car.global_position + Vector3(0, -3.0, 0)
	var query := PhysicsRayQueryParameters3D.create(from, to, 1)
	var hit := get_world_3d().direct_space_state.intersect_ray(query)
	if hit.is_empty():
		return 999.0
	return car.global_position.y - (hit["position"] as Vector3).y

func _nature_trees_near(district_id: String) -> int:
	# nature trees are transforms in the ctx arrays; count the trunks
	# (one per tree) whose position falls inside the district square
	var d: Dictionary = GameState.district_by_id.get(district_id, {})
	if d.is_empty():
		return -1
	var c := Vector3(float(d["x"]), 0, float(d["z"]))
	var n := 0
	for arr in [ctx.nat_trunk, ctx.nat_alien_trunk]:
		for xf in arr:
			var p: Vector3 = xf.origin
			if absf(p.x - c.x) < 76.0 and absf(p.z - c.z) < 76.0:
				n += 1
	return n

func _nature_pond_kind(district_id: String) -> String:
	for p in ctx.ponds:
		if str(p["district_id"]) == district_id:
			return str(p["kind"])
	return ""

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
	if "--realism-only" in OS.get_cmdline_user_args():
		await _capture_realism(out_dir)
		print("CAPTURE_DONE")
		get_tree().quit()
		return
	if "--nature-only" in OS.get_cmdline_user_args():
		await _capture_nature(out_dir)
	if "--real-people-only" in OS.get_cmdline_user_args():
		await _capture_real_people(out_dir)
	if "--puffle-fix" in OS.get_cmdline_user_args():
		await _capture_puffle_fix(out_dir)
	if "--vehicles-only" in OS.get_cmdline_user_args():
		await _capture_vehicles(out_dir)
	if "--character-only" in OS.get_cmdline_user_args():
		await _capture_character(out_dir)
	if "--building-only" in OS.get_cmdline_user_args():
		await _capture_building(out_dir)
		print("CAPTURE_DONE")
		get_tree().quit()
		return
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
	# ---- detail pass shots -------------------------------------------------
	player.visible = true
	# 6 — Westside DRY roads under a clear midday sky (the flood fix)
	GameState.day_time = 12.0
	await _shot_at("westside", Vector3(30.0, 0.2, 36.0), Vector3(10.0, 1.6, 10.0), Vector3(-40.0, 1.0, -2.0), out_dir, "westside-dry")
	# 7 — Liberty Coast in the rain: wet is correct HERE, under the new El
	GameState.day_time = 11.0
	await _shot_at("liberty", Vector3(-4.0, 0.2, -14.0), Vector3(-8.0, 2.2, -6.0), Vector3(14.0, 3.0, -24.0), out_dir, "liberty-rain")
	# 8 — real water: low over the bay beside the Causeway deck
	GameState.day_time = 15.5
	_mood = "clear"
	player.global_position = cw_c() + Vector3(40, 0.2, 10)
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, cw_c() + Vector3(110, 2.5, 26), cw_c() + Vector3(20, 0.5, -2), out_dir + "/water-causeway-844x390.png")
	# 9 — the El train dwelling at Liberty West station, from the platform
	transit.el_train.debug_goto_station(1)
	await _shot_at("liberty", Vector3(-42.0, 8.3, -4.9), Vector3(-16.0, 9.2, -8.5), Vector3(-48.0, 8.2, -1.0), out_dir, "el-station")
	# 10 — riding the El: chase view of your train mid-line, over the avenue
	transit.el_train.debug_goto_station(1)
	transit.el_train._s = 0.45
	transit.el_train.state = "run"
	transit.el_train.global_position = transit.el_train.from.lerp(transit.el_train.to, 0.45)
	var anchor := transit.el_train.rider_anchor.global_position
	player.global_position = anchor
	player.visible = false
	_update_environment(0.016)
	await _take(capture_cam, anchor + Vector3(-7.0, 3.4, 5.5), anchor + transit.el_train.travel_dir() * 8.0 + Vector3(0, 0.5, 0), out_dir + "/el-ride-844x390.png")
	player.visible = true
	# 11 — de-blockified street: Casco Viejo's market row
	GameState.day_time = 10.5
	await _shot_at("casco_viejo", Vector3(0.0, 0.2, 28.0), Vector3(20.0, 1.7, 41.0), Vector3(24.0, 1.2, 35.0), out_dir, "street-detail")
	# 12 — subway entrance on a Centro street corner
	await _shot_at("centro", Vector3(12.0, 0.2, 24.0), Vector3(19.5, 2.4, 25.0), Vector3(11.0, 1.0, 15.0), out_dir, "subway-entrance")
	# 13 — inside Centro subway station, train at the platform
	GameState.in_subway = true
	transit.sub_train.debug_goto_station(0)
	player.global_position = ArmyTransit.SUBWAY_ORIGIN + Vector3(-42, 0.8, 4.3)
	_update_environment(0.016)
	await _take(capture_cam, ArmyTransit.SUBWAY_ORIGIN + Vector3(-33.0, 1.8, 5.2), ArmyTransit.SUBWAY_ORIGIN + Vector3(-46.0, 1.0, -0.6), out_dir + "/subway-station-844x390.png")
	# 14 — riding the subway: chase view down the tunnel behind your train
	transit.sub_train.debug_goto_station(0)
	transit.sub_train._s = 0.5
	transit.sub_train.state = "run"
	transit.sub_train.global_position = transit.sub_train.from.lerp(transit.sub_train.to, 0.5)
	var s_anchor := transit.sub_train.rider_anchor.global_position
	player.global_position = s_anchor
	player.visible = false
	await _take(capture_cam, s_anchor + Vector3(-7.0, 2.8, 4.5), s_anchor + transit.sub_train.travel_dir() * 8.0, out_dir + "/subway-ride-844x390.png")
	player.visible = true
	# 15 — hurricane WARNING at Playa Sol: banner up, streets still dry
	GameState.in_subway = false
	events.capture_setup("hurricane", "warning", 0.0)
	GameState.day_time = 13.0
	await _shot_at("playa_sol", Vector3(4.0, 0.2, 10.0), Vector3(8.0, 1.8, 16.0), Vector3(-6.0, 1.4, -4.0), out_dir, "event-alert")
	# 16 — the same streets at the flood's peak
	events.capture_setup("hurricane", "active", 1.0)
	await _shot_at("playa_sol", Vector3(4.0, 0.2, 10.0), Vector3(9.0, 2.2, 17.0), Vector3(-8.0, 0.8, -6.0), out_dir, "event-flood")
	# 17 — tornado on the ground in Westside Basin
	events.capture_setup("tornado", "active", 0.0)
	GameState.day_time = 15.0
	var ws_d: Dictionary = GameState.district_by_id["westside"]
	var ws_cc := Vector3(float(ws_d["x"]), 0, float(ws_d["z"]))
	events.capture_move_tornado(ws_cc + Vector3(26, 0, 6)) # open ground by the junction
	player.global_position = ws_cc + Vector3(6, 0.2, 4)
	_update_environment(0.016)
	await _take(capture_cam, ws_cc + Vector3(2, 2.2, 2), ws_cc + Vector3(26, 8.0, 6), out_dir + "/event-tornado-844x390.png")
	# 18 — aftermath: all-clear up, water nearly gone, sun back
	events.capture_setup("hurricane", "aftermath", 0.15)
	GameState.day_time = 16.0
	await _shot_at("playa_sol", Vector3(4.0, 0.2, 10.0), Vector3(8.0, 1.8, 16.0), Vector3(-6.0, 1.4, -4.0), out_dir, "event-aftermath")
	# 19+ — realism pass shots
	await _capture_realism(out_dir)
	print("CAPTURE_DONE")
	get_tree().quit()

## Rail-link captures: godot --path . -- --rail-capture --out=/abs/dir
## Re-shoots the el-station-street camera (the same framing as the
## realism pass's street shot of Liberty West) plus the two views that
## prove the fix: the track running the whole road past its old end,
## and the line crossing the district boundary into Los Muelles with a
## train mid-crossing.
func _run_rail_capture() -> void:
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
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	player.visible = false
	var lcw := Vector3(float(GameState.district_by_id["liberty"]["x"]), 0,
		float(GameState.district_by_id["liberty"]["z"]))
	# 1 — the SAME street camera as the realism pass's el-station-street
	# shot: Liberty West station house in the foreground, the structure
	# running away down the avenue
	transit.el_train.debug_goto_station(1)
	player.global_position = lcw + Vector3(-38.0, 0.2, 6.0)
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, lcw + Vector3(-47.5, 1.9, 7.5), lcw + Vector3(-30.5, 3.4, -8.0),
		out_dir + "/el-station-street.png")
	# 2 — standing at the OLD east end of the line (avenue x = +76, where
	# the deck used to stop mid-road) looking east: the track now runs
	# straight through the boundary and on down Los Muelles' avenue
	player.global_position = lcw + Vector3(64, 0.2, 10)
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, lcw + Vector3(64, 2.4, 11), lcw + Vector3(170, 7.4, 0),
		out_dir + "/el-track-full-length.png")
	# 3 — high over the Liberty/Los Muelles boundary with the train
	# mid-crossing on the through line
	transit.el_train.debug_goto_segment(2, 0.35)
	player.global_position = transit.el_train.rider_anchor.global_position
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, lcw + Vector3(52, 30, 54), lcw + Vector3(168, 6, -2),
		out_dir + "/el-city-connection.png")
	print("RAIL_CAPTURE_DONE")
	get_tree().quit()

## Realism pass captures: the rebuilt stations, the twins, the puffle and
## the coat-detailed deer. Camera positions are Liberty-district-local,
## matching _shot_at's convention; the subway shot is absolute, like the
## detail pass's shot 13.
func _capture_realism(out_dir: String) -> void:
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	transit.el_train.debug_goto_station(1) # Liberty West, where the twins wait
	player.visible = false
	_set_showcase_labels(false) # portraits read better without name billboards
	# R1 — Liberty West El station along the platform: canopy, tactile edge,
	# departure board, benches, the twins at the far end, the train alongside
	await _shot_at("liberty", Vector3(-30.0, 8.3, -4.9), Vector3(-29.0, 9.5, -5.4), Vector3(-52.5, 8.6, -4.4), out_dir, "realism-el-station")
	# R2 — the same station from the street: house, fare gates, stair flight, totem
	await _shot_at("liberty", Vector3(-38.0, 0.2, 6.0), Vector3(-47.5, 1.9, 7.5), Vector3(-30.5, 3.4, -8.0), out_dir, "realism-el-street")
	# R3 — the twins side by side, shot from the west end looking back east
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-55.2, 9.32, -2.9), Vector3(-50.6, 9.05, -5.85), out_dir, "realism-twins")
	# R4 — Ciro close, from his front: streaked long hair, Vela's hilt over his shoulder
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-52.9, 9.50, -5.12), Vector3(-51.50, 9.34, -5.60), out_dir, "realism-ciro")
	# R5 — Rio close: the glasses tell
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-51.3, 9.48, -4.60), Vector3(-50.25, 9.33, -5.92), out_dir, "realism-rio")
	# R6 — the puffle on the platform
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-48.6, 8.50, -3.65), Vector3(-49.45, 8.12, -4.75), out_dir, "realism-puffle")
	# R7 — the coat-detailed deer below the station (held still for its portrait)
	var deer := showcase.get("deer") as ArmyAnimal
	if deer:
		var lc2: Dictionary = GameState.district_by_id.get("liberty", {})
		deer.global_position = Vector3(float(lc2.get("x", 0)), 0.15, float(lc2.get("z", 0))) + Vector3(-27.0, 0, -12.6)
		deer.velocity = Vector3.ZERO
		deer.walk_speed = 0.0
	await _shot_at("liberty", Vector3(-24.0, 0.2, -8.0), Vector3(-21.0, 1.6, -7.2), Vector3(-27.2, 1.4, -12.7), out_dir, "realism-deer")
	_set_showcase_labels(true)
	player.visible = true
	# R8 — Centro subway station, diagonal across the hall: name plaques,
	# banded columns, fare gates, ticket machines, the platform edge
	GameState.in_subway = true
	transit.sub_train.debug_goto_station(0)
	player.global_position = ArmyTransit.SUBWAY_ORIGIN + Vector3(-42, 0.8, 4.3)
	_update_environment(0.016)
	await _take(capture_cam, ArmyTransit.SUBWAY_ORIGIN + Vector3(-38.0, 1.8, 3.2), ArmyTransit.SUBWAY_ORIGIN + Vector3(-42.5, 2.2, 6.8), out_dir + "/realism-subway-844x390.png")
	GameState.in_subway = false
	# R9 — Puffle World slice: meadow, Glitch Nest ring, village houses,
	# the day herd around the meadow edge (absolute positions)
	var pw_anchor := showcase.get("pw_anchor", Vector3.ZERO) as Vector3
	if pw_anchor != Vector3.ZERO:
		await _take(capture_cam, pw_anchor + Vector3(-13.0, 4.5, 13.0),
			pw_anchor + Vector3(0, 0.8, 0), out_dir + "/puffle-world-herd-844x390.png")
		await _take(capture_cam, pw_anchor + Vector3(-4.5, 1.6, 9.0),
			pw_anchor + Vector3(0, 0.7, 5.2), out_dir + "/puffle-world-nest-844x390.png")

## Real-people proof captures: the twins again, from EXACTLY the realism
## pass's R3/R4/R5 camera setups, so Solo can compare the real model
## against the old MakeHuman twins directly. Saved under the review
## names (no size suffix), same as the character pass.
func _capture_real_people(out_dir: String) -> void:
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	transit.el_train.debug_goto_station(0)
	player.visible = false
	_set_showcase_labels(false)
	await _shot_file("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-52.9, 9.50, -5.12), Vector3(-51.50, 9.34, -5.60), out_dir + "/ciro-closeup.png")
	await _shot_file("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-51.3, 9.48, -4.60), Vector3(-50.25, 9.33, -5.92), out_dir + "/rio-closeup.png")
	await _shot_file("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-55.2, 9.32, -2.9), Vector3(-50.6, 9.05, -5.85), out_dir + "/twins.png")
	# V3 crown views: high three-quarter shots of each twin's head so the
	# hair covering the crown and the hairline can be judged directly.
	for key in ["ciro", "rio"]:
		var tw := showcase.get(key) as Node3D
		if tw == null:
			continue
		var hp := tw.global_position + Vector3(0, 1.70, 0)
		var fwd := tw.global_transform.basis.z.normalized()
		var side := tw.global_transform.basis.x.normalized()
		var cam := hp + fwd * 0.55 + side * 0.30 + Vector3(0, 0.55, 0)
		await _take(capture_cam, cam, hp, out_dir + "/" + key + "-crown.png")
## Puffle fix captures: the rebuilt puffle at the realism pass's exact
## portrait framing (R6), plus a two-shot beside Ciro for scale.
func _capture_puffle_fix(out_dir: String) -> void:
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	transit.el_train.debug_goto_station(0)
	player.visible = false
	_set_showcase_labels(false) # portraits read better without name billboards
	# hold the puffle still, facing front, so the portrait shows the design
	var pf := showcase.get("puffle") as ArmyPuffle
	if pf:
		pf.set_process(false)
		var pb := pf.get_child(0) as Node3D # _body, added first in _build_body
		if pb:
			pb.rotation.y = 0.0
			pb.position.y = 0.0
	# P1 — the puffle close-up: identical framing to realism R6
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-48.6, 8.50, -3.65), Vector3(-49.45, 8.12, -4.75), out_dir, "puffle-closeup")
	# P2 — in the world beside Ciro on the platform, for scale: shot from
	# the west end (Ciro's front), puffle mid-ground at his side
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-54.6, 9.25, -3.3), Vector3(-50.2, 8.75, -5.25), out_dir, "puffle-with-ciro")
	_set_showcase_labels(true)
	player.visible = true
## Vehicle pass captures: a fixed showcase of cars on Centro's centre-cross
## road — same spawns, same cameras every run, so the before/after shots of
## the car rebuild compare honestly. Cars are spawned parked (mode stays
## "parked", physics settles them onto the road) and the player is hidden.
func _capture_vehicles(out_dir: String) -> void:
	GameState.day_time = 11.0
	_mood = "clear"
	GameState.in_subway = false
	player.visible = false
	var cc: Dictionary = GameState.district_by_id["centro"]
	var c := Vector3(float(cc["x"]), 0, float(cc["z"]))
	player.global_position = c + Vector3(0, 0.2, 26)
	_update_proximity(true)
	_update_environment(0.016)
	# V1 — the "player car": one sedan in the south lane east of the plaza
	# (away from the portal arch), front 3/4 close-up
	ArmyCar.build_car(self, c + Vector3(38.0, 0.15, 3.0), PI * 0.5, "sedan", Color(0.45, 0.02, 0.08), "centro")
	# V2 — street row: four cars parked along the vertical road's east kerb,
	# one more in the west lane as if mid-traffic
	var row := [["sedan", Color(0.02, 0.25, 0.35)], ["cab", Color(0.85, 0.65, 0.08)],
		["sports", Color(0.75, 0.55, 0.1)], ["classic", Color(0.10, 0.35, 0.15)]]
	for i in row.size():
		ArmyCar.build_car(self, c + Vector3(4.2, 0.15, 18.0 + i * 7.5), 0.0, row[i][0], row[i][1], "centro")
	ArmyCar.build_car(self, c + Vector3(-2.8, 0.15, 30.0), PI, "sedan", Color(0.65, 0.65, 0.68), "centro")
	# V3 — the full variety lineup along the centre road's north lane, east side
	var kinds := ["sedan", "suv", "pickup", "sports", "lowrider", "classic", "cab", "truck"]
	for i in kinds.size():
		ArmyCar.build_car(self, c + Vector3(18.0 + i * 7.0, 0.15, -3.0), PI * 0.5, kinds[i],
			CAR_COLORS[i % CAR_COLORS.size()], "centro")
	await get_tree().create_timer(4.5).timeout # cars settle; district banner fades
	_update_environment(0.016)
	for n in get_children():
		if n is ArmyCar:
			print("VEH_Y kind=", (n as ArmyCar).kind, " y=", snappedf((n as ArmyCar).global_position.y, 0.001),
				" pos=", (n as ArmyCar).global_position)
	await _take(capture_cam, c + Vector3(34.2, 1.25, 7.4), c + Vector3(38.3, 0.62, 3.0), out_dir + "/veh-player.png")
	await _take(capture_cam, c + Vector3(10.5, 1.6, 11.0), c + Vector3(3.2, 0.8, 30.0), out_dir + "/veh-traffic.png")
	await _take(capture_cam, c + Vector3(11.0, 2.6, 11.5), c + Vector3(46.0, 0.6, -3.2), out_dir + "/veh-variety.png")
	player.visible = true
## Character pass captures: the twins again, from EXACTLY the realism
## pass's R3/R4/R5 camera setups, so Solo can compare before/after
## directly. Saved under the review names (no size suffix).
func _capture_character(out_dir: String) -> void:
	# STACK REPAIR: bodiless stub on the stack head (same merge damage
	# as _capture_real_people/_capture_puffle_fix) — minimal body so the
	# stack parses; the character-pass shots live in that pass's copy.
	print("CAPTURE character: no-op on the main stack (see character pass) -> ", out_dir)
## Building pass captures: the grain fix + facade treatment, shot from
## the SAME angles as earlier passes so Solo can compare directly —
## B1 is the realism pass's El-street camera, B5 is the detail pass's
## westside-lowriders camera (the dry-roads proof), B6 matches the
## detail pass's causeway-driving framing.
func _capture_building(out_dir: String) -> void:
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	transit.el_train.debug_goto_station(0)
	player.visible = false
	# B1 — Liberty street under the El, realism R2's exact camera
	await _shot_at("liberty", Vector3(-38.0, 0.2, 6.0), Vector3(-47.5, 1.9, 7.5), Vector3(-30.5, 3.4, -8.0), out_dir, "building-street")
	# B2 — close on a tenement facade: brick at world scale, framed
	# windows, string courses, AC units
	await _shot_at("liberty", Vector3(-22.0, 0.2, -6.0), Vector3(-16.5, 2.4, -9.0), Vector3(-23.5, 7.5, -22.0), out_dir, "building-facade")
	# B3 — street level at the diner storefront (plot -50,-22, faces +z)
	await _shot_at("liberty", Vector3(-50.0, 0.2, -6.0), Vector3(-57.5, 2.2, -6.5), Vector3(-48.0, 2.4, -15.0), out_dir, "building-storefront")
	# B4 — the whole district from above the harbour side
	await _shot_at("liberty", Vector3(0.0, 0.2, 0.0), Vector3(-88.0, 34.0, 58.0), Vector3(10.0, 2.0, -20.0), out_dir, "building-wide")
	# B5 — Westside Lowrider Row at golden hour: DRY roads or it didn't happen
	GameState.day_time = 16.5
	_mood = "golden"
	player.visible = true
	await _shot_at("westside", Vector3(30.0, 0.2, 36.0), Vector3(33.0, 2.0, 44.0), Vector3(33.0, 1.2, 29.0), out_dir, "building-westside-dry")
	# B6 — the Causeway deck, detail pass driving-shot framing, static
	GameState.day_time = 12.0
	_mood = "clear"
	player.visible = false
	player.global_position = cw_c() + Vector3(82, 1.0, 3)
	_update_proximity(true)
	_update_environment(0.016)
	# a settled car on the deck, in frame: proof the deck carries a car
	# at its surface (sinking-cars fix — it used to sit 30 cm into the
	# deck, resting on a collider hidden under the visible surface)
	var deck_proof := ArmyCar.build_car(self, cw_c() + Vector3(95, 1.7, 0), -PI * 0.5,
		"sedan", Color(0.45, 0.02, 0.08), "causeway")
	await get_tree().create_timer(0.8).timeout
	await _take(capture_cam, cw_c() + Vector3(72.5, 4.2, 5.5), cw_c() + Vector3(96.0, 2.0, 0.0), out_dir + "/building-causeway-844x390.png")
	deck_proof.queue_free()

func _shot_file(district_id: String, player_off: Vector3, cam_pos: Vector3, look: Vector3, path: String) -> void:
	var d: Dictionary = GameState.district_by_id[district_id]
	var c := Vector3(float(d["x"]), 0, float(d["z"]))
	player.global_position = c + player_off
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, c + cam_pos, c + look, path)


func _capture_nature(out_dir: String) -> void:
	GameState.day_time = 10.5
	_mood = "clear"
	GameState.in_subway = false
	player.visible = false
	# 1 — inside the Sierra Negra pine-oak grove (north strip), looking
	# along the tree line with trunks and undergrowth around the camera
	await _shot_at("sierra_negra", Vector3(-52.0, 0.2, -58.0), Vector3(-56.0, 1.9, -64.8), Vector3(-24.0, 2.4, -66.8), out_dir, "nature-forest")
	# 2 — the Colinas Verdes park pond: water disc, mud rim, rocks, reeds
	await _shot_at("colinas_verdes", Vector3(27.0, 0.2, -27.0), Vector3(28.5, 1.8, -28.5), Vector3(36.5, 0.3, -36.5), out_dir, "nature-pond")
	# 3 — Glow Forest alien grove: glow trees and spore mushrooms
	GameState.day_time = 17.6
	await _shot_at("glow_forest", Vector3(20.0, 0.2, -48.0), Vector3(26.0, 2.0, -53.0), Vector3(54.0, 3.0, -65.5), out_dir, "nature-alien")
	# 4 — wide: high over Sierra Negra, the forest strips ringing the town
	GameState.day_time = 11.5
	var sn: Dictionary = GameState.district_by_id["sierra_negra"]
	var sn_c := Vector3(float(sn["x"]), 0, float(sn["z"]))
	player.global_position = sn_c + Vector3(30, 0.2, 30)
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, sn_c + Vector3(2, 17, 34), sn_c + Vector3(-4, 1, -70), out_dir + "/nature-wide.png")
	# the required filenames (the standard shots above keep the house
	# -844x390 suffix; the pass's deliverables use the plain names)
	for pair in [["nature-forest-844x390.png", "forest.png"], ["nature-pond-844x390.png", "pond.png"],
			["nature-alien-844x390.png", "alien-trees.png"]]:
		DirAccess.rename_absolute(out_dir + "/" + pair[0], out_dir + "/" + pair[1])

## The showcase cast wears billboard name labels in play; hide them for
## the portrait captures and put them back afterwards.
func _set_showcase_labels(vis: bool) -> void:
	for key in showcase:
		if not (showcase[key] is Node):
			continue # e.g. the pets list — its labels are handled per-puffle
		var n := showcase[key] as Node
		if n == null:
			continue
		for lbl in n.find_children("*", "Label3D", true, false):
			(lbl as Label3D).visible = vis

## Real-model pass captures: the REAL Puffle model at the puffle-fix
## pass's exact framings (close-up + beside Ciro), plus the platform pet
## lineup. Every puffle is held still, facing front.
func _capture_puffle_model(out_dir: String) -> void:
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	transit.el_train.debug_goto_station(0)
	player.visible = false
	_set_showcase_labels(false)
	var all_puffles: Array = []
	if showcase.get("puffle") != null:
		all_puffles.append(showcase["puffle"])
	if showcase.get("visitor") != null:
		all_puffles.append(showcase["visitor"])
	all_puffles.append_array(showcase.get("pets", []))
	for pet in all_puffles:
		var pn := pet as ArmyPuffle
		if pn != null:
			pn.hold_still()
			for lbl in pn.find_children("*", "Label3D", true, false):
				(lbl as Label3D).visible = false
	# P1 — the puffle close-up: identical framing to realism R6 / puffle-fix P1
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-48.6, 8.50, -3.65), Vector3(-49.45, 8.12, -4.75), out_dir, "puffle-closeup")
	# P2 — in-world on the platform: the west end (Ciro's front), puffle mid-ground
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-54.6, 9.25, -3.3), Vector3(-50.2, 8.75, -5.25), out_dir, "puffle-with-ciro")
	# P3 — the pet lineup along the platform, seen from its east end
	await _shot_at("liberty", Vector3(-38.0, 8.3, -4.15), Vector3(-31.5, 8.75, -3.1), Vector3(-44.0, 8.10, -4.3), out_dir, "puffle-lineup")
	# P4 — tight face shot of the purple (white-model) visitor, the
	# ears-and-swirl puffle whose painted eyes the eye-fix pass restored
	await _shot_at("liberty", Vector3(-44.0, 8.3, -4.9), Vector3(-48.5, 8.24, -4.52), Vector3(-48.5, 8.13, -5.4), out_dir, "puffle-purple-face")
	_set_showcase_labels(true)
	player.visible = true

func cw_c() -> Vector3:
	var cw: Dictionary = GameState.district_by_id["causeway"]
	return Vector3(float(cw["x"]), 0, float(cw["z"]))

## Road-link captures: the El avenue at street level (the same framing
## as the el-station-street view Solo reacted to — street level by
## Liberty West station, looking east down the avenue under the El) and
## the avenue crossing the seam where Liberty meets Los Muelles.
func _capture_roads(out_dir: String) -> void:
	# measure first: the same seam raycasts the smoke test runs, so a
	# capture pass also proves the join (surface height + worst step
	# across both Liberty seams on the avenue centreline)
	await get_tree().physics_frame
	await get_tree().physics_frame
	var space := get_world_3d().direct_space_state
	for seam in [{"label": "east", "x0": 55.0, "x1": 95.0}, {"label": "west", "x0": -95.0, "x1": -55.0}]:
		var prev_h := -999.0
		var worst := 0.0
		var lo := 1e9
		var hi := -1e9
		var sx := float(seam["x0"])
		while sx <= float(seam["x1"]):
			var q := PhysicsRayQueryParameters3D.create(Vector3(sx, 4.0, -300.0), Vector3(sx, -2.0, -300.0))
			var hit := space.intersect_ray(q)
			var h := float((hit.get("position", Vector3(0, -999, 0)) as Vector3).y)
			lo = minf(lo, h)
			hi = maxf(hi, h)
			if prev_h > -900.0:
				worst = maxf(worst, absf(h - prev_h))
			prev_h = h
			sx += 1.0
		print("ROADS_MEASURE liberty_", str(seam["label"]), " surface=", snappedf(lo, 0.001), "..", snappedf(hi, 0.001),
			" worst_step=", snappedf(worst, 0.001), " ok=", worst < 0.01 and lo > -900.0)
	GameState.day_time = 10.8
	_mood = "clear"
	GameState.in_subway = false
	transit.el_train.debug_goto_station(0)
	player.visible = false
	# 1 — street level by Liberty West station, looking east down the
	# avenue under the El: the street runs the whole city and out of it
	await _shot_at("liberty", Vector3(-52.0, 0.2, 6.0), Vector3(-58.0, 1.8, 5.2), Vector3(60.0, 2.6, -1.5), out_dir, "street-full-length")
	# 2 — the join itself: looking east across the district seam (x=75),
	# Liberty's avenue on the near side, Los Muelles' avenue beyond it
	await _shot_at("liberty", Vector3(52.0, 0.2, 10.0), Vector3(50.0, 3.4, 11.0), Vector3(120.0, 0.4, -0.5), out_dir, "street-city-join")

func _shot_at(district_id: String, player_off: Vector3, cam_pos: Vector3, look: Vector3, out_dir: String, name: String) -> void:
	var d: Dictionary = GameState.district_by_id[district_id]
	var c := Vector3(float(d["x"]), 0, float(d["z"]))
	player.global_position = c + player_off
	_update_proximity(true)
	_update_environment(0.016)
	await _take(capture_cam, c + cam_pos, c + look, "%s/%s-844x390.png" % [out_dir, name])

func _take(cam: Camera3D, pos: Vector3, look: Vector3, path: String) -> void:
	if hud != null:
		hud.clear_toasts()
	cam.global_position = pos
	cam.look_at(look, Vector3.UP)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	var err := img.save_png(path)
	print("SHOT ", path, " err=", err, " size=", img.get_size())

## Mapshot mode:  godot --path . -- --mapshot --out=/abs/dir
## STACK REPAIR: the --mapshot dispatch in _ready() survived on this
## stack but the function itself was lost in a merge (it exists in no
## working copy). Minimal real version: open the HUD's full map, let it
## draw, save one screenshot, quit.
func _run_mapshot() -> void:
	var out_dir := "/tmp"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out_dir = a.trim_prefix("--out=")
	await get_tree().create_timer(1.5).timeout
	hud.creator_panel.hide()
	player.controls_locked = true
	hud.set_map_open(true)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	var err := img.save_png(out_dir + "/map.png")
	print("MAPSHOT ", out_dir + "/map.png", " err=", err, " size=", img.get_size())
	get_tree().quit()

# ------------------------------------------------------------ feet check
## Feet/ground collision check (main stack):  godot --path . -- --feet --out=/abs/dir
## Boots the real game (physics live, a low feet-level camera), rests the
## player on grass / road / sidewalk, walks a line crossing grass ->
## sidewalk -> road -> sidewalk -> grass (curb steps both ways), rests an
## NPC on the sidewalk, then checks an interior floor and the club dance
## stage. Prints resting Y vs each visual surface top and saves feet
## close-up screenshots. A character is planted when its origin Y (the
## capsule bottom = the models' sole plane) equals the surface top.
## Surface tops on THIS stack: grass -0.01, road -0.005, sidewalk 0.14.
var _feet_cam: Camera3D

func _run_feet_check() -> void:
	var out_dir := "/tmp"
	var phase := "all"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out_dir = a.trim_prefix("--out=")
		if a.begins_with("--phase="):
			phase = a.trim_prefix("--phase=")
	await get_tree().create_timer(1.5).timeout
	hud.creator_panel.hide()
	player.controls_locked = false
	player.cam.current = false
	_feet_cam = Camera3D.new()
	_feet_cam.fov = 55.0
	add_child(_feet_cam)
	_feet_cam.current = true
	var solara: Dictionary = GameState.district_by_id.get("solara", {})
	var cx := float(solara.get("x", 0))
	var cz := float(solara.get("z", 150))
	print("FEET_CHECK centre=", Vector3(cx, 0, cz), " model=", GameState.model_choice, " phase=", phase)
	if phase == "npc":
		await _feet_npc_part(cx, cz, out_dir)
		print("FEET_DONE")
		get_tree().quit()
		return
	if phase == "npcrest":
		var npc2 := _feet_find_npc()
		if npc2:
			var np2 := Vector3(cx + 7.4, 0.8, cz + 16.0)
			npc2.global_position = np2
			npc2.velocity = Vector3.ZERO
			npc2.waypoints = [np2 + Vector3(0, -0.66, 0), np2 + Vector3(0, -0.66, 6.0)]
			npc2.wp_i = 0
			await get_tree().create_timer(1.2).timeout
			print("FEET_NPC pos=", npc2.global_position, " y=", snappedf(npc2.global_position.y, 0.001),
				" expect=0.14")
			await _feet_shot_at(npc2.global_position, out_dir + "/feet-npc-sidewalk.png")
		else:
			print("FEET_NPC none active")
		print("FEET_DONE")
		get_tree().quit()
		return
	if phase == "interior":
		await _feet_interior_part(solara, out_dir)
		print("FEET_DONE")
		get_tree().quit()
		return
	await _feet_rest(Vector3(cx + 13.0, 0.8, cz + 33.0), "grass", -0.01)
	await _feet_shot(out_dir + "/feet-grass.png")
	await _feet_rest(Vector3(cx + 3.0, 0.8, cz + 3.0), "road", -0.005)
	await _feet_shot(out_dir + "/feet-road.png")
	await _feet_rest(Vector3(cx + 7.4, 0.8, cz + 20.0), "sidewalk", 0.14)
	await _feet_shot(out_dir + "/feet-sidewalk.png")
	# walk the crossing line at x = centre+3, heading -z from z = centre+20
	player.global_position = Vector3(cx + 3.0, 0.3, cz + 20.0)
	player.velocity = Vector3.ZERO
	player.yaw = 0.0
	await get_tree().create_timer(0.5).timeout
	print("FEET_WALK begin pos=", player.global_position)
	GameState.touch_move = Vector2(0, -1)
	var t := 0.0
	while t < 9.0:
		await get_tree().create_timer(0.25).timeout
		t += 0.25
		var p := player.global_position
		print("FEET_TRACE t=", snappedf(t, 0.01), " pos=", p, " y=", snappedf(p.y, 0.001),
			" on_floor=", player.is_on_floor())
	GameState.touch_move = Vector2.ZERO
	print("FEET_WALK end pos=", player.global_position)
	print("FEET_DONE")
	get_tree().quit()

func _feet_npc_part(cx: float, cz: float, out_dir: String) -> void:
	# the 0.15 curb: at x = centre+9.5 a -z walk crosses grass (-0.01) ->
	# sidewalk band (0.14) -> road (-0.005). Player first, then an NPC on
	# the same line, then the NPC resting on the sidewalk strip.
	player.global_position = Vector3(cx + 9.5, 0.3, cz + 12.0)
	player.velocity = Vector3.ZERO
	player.yaw = 0.0
	await get_tree().create_timer(0.5).timeout
	GameState.touch_move = Vector2(0, -1)
	var tx := 0.0
	while tx < 4.5:
		await get_tree().create_timer(0.25).timeout
		tx += 0.25
		var px := player.global_position
		print("FEET_X_TRACE t=", snappedf(tx, 0.01), " pos=", px, " y=", snappedf(px.y, 0.001),
			" on_floor=", player.is_on_floor())
	GameState.touch_move = Vector2.ZERO
	var npc := _feet_find_npc()
	if npc:
		npc.global_position = Vector3(cx + 9.5, 0.3, cz + 12.0)
		npc.velocity = Vector3.ZERO
		npc.waypoints = [Vector3(cx + 9.5, 0.14, cz - 20.0)]
		npc.wp_i = 0
		var tn := 0.0
		while tn < 8.0:
			await get_tree().create_timer(0.4).timeout
			tn += 0.4
			var pn := npc.global_position
			print("FEET_NPC_TRACE t=", snappedf(tn, 0.01), " pos=", pn, " y=", snappedf(pn.y, 0.001),
				" on_floor=", npc.is_on_floor())
		var np := Vector3(cx + 7.4, 0.8, cz + 16.0)
		npc.global_position = np
		npc.velocity = Vector3.ZERO
		npc.waypoints = [np + Vector3(0, -0.66, 0), np + Vector3(0, -0.66, 6.0)]
		npc.wp_i = 0
		await get_tree().create_timer(1.2).timeout
		print("FEET_NPC pos=", npc.global_position, " y=", snappedf(npc.global_position.y, 0.001),
			" expect=0.14")
		await _feet_shot_at(npc.global_position, out_dir + "/feet-npc-sidewalk.png")
	else:
		print("FEET_NPC none active")

func _feet_interior_part(solara: Dictionary, out_dir: String) -> void:
	# interior floor
	interior.enter({"kind": "store", "bname": "Feet Check Store"}, solara, player.global_position, player)
	await get_tree().create_timer(0.8).timeout
	print("FEET_INTERIOR y=", snappedf(player.global_position.y, 0.001),
		" expect=", InteriorRoom.ORIGIN.y)
	await _feet_shot(out_dir + "/feet-interior.png")
	interior.exit(player)
	await get_tree().create_timer(0.5).timeout
	# club dance stage: enter, then walk -z onto the raised platform
	interior.enter({"kind": "club", "bname": "Feet Check Club"}, solara, player.global_position, player)
	await get_tree().create_timer(0.8).timeout
	print("FEET_CLUB floor y=", snappedf(player.global_position.y, 0.001),
		" expect=", InteriorRoom.ORIGIN.y)
	GameState.touch_move = Vector2(0, 1) # yaw is PI inside: back-input walks -z, toward the stage
	var t2 := 0.0
	while t2 < 2.6:
		await get_tree().create_timer(0.25).timeout
		t2 += 0.25
		var p2 := player.global_position
		print("FEET_CLUB_TRACE t=", snappedf(t2, 0.01), " pos=", p2, " y=", snappedf(p2.y, 0.001))
	GameState.touch_move = Vector2.ZERO
	print("FEET_CLUB stage y=", snappedf(player.global_position.y, 0.001),
		" expect=", InteriorRoom.ORIGIN.y + 0.255)
	await _feet_shot(out_dir + "/feet-club-stage.png")

func _feet_rest(pos: Vector3, label: String, expect: float) -> void:
	# independent probe: what does a ray straight down hit at this spot?
	var space := get_world_3d().direct_space_state
	var q := PhysicsRayQueryParameters3D.create(pos + Vector3(0, 2.5, 0), pos + Vector3(0, -2.5, 0), 1)
	var hit := space.intersect_ray(q)
	var hit_y := "none"
	if not hit.is_empty():
		hit_y = str(snappedf((hit["position"] as Vector3).y, 0.001))
	player.global_position = pos
	player.velocity = Vector3.ZERO
	await get_tree().create_timer(0.7).timeout
	var y := player.global_position.y
	print("FEET_REST ", label, " y=", snappedf(y, 0.001), " expect=", expect,
		" delta=", snappedf(y - expect, 0.001), " on_floor=", player.is_on_floor(),
		" ray_top=", hit_y)

func _feet_find_npc() -> ArmyNPC:
	for id in active_districts:
		for n in active_districts[id]:
			if n is ArmyNPC:
				return n
	return null

func _feet_shot(path: String) -> void:
	await _feet_shot_at(player.global_position, path)

func _feet_shot_at(feet: Vector3, path: String) -> void:
	_feet_cam.global_position = feet + Vector3(1.25, 0.38, 1.25)
	_feet_cam.look_at(feet + Vector3(0, 0.16, 0), Vector3.UP)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	var err := img.save_png(path)
	print("SHOT ", path, " err=", err, " size=", img.get_size())

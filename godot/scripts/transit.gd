class_name ArmyTransit
extends Node3D
## Transit for the detail pass: Liberty Coast's elevated El line (structure,
## two real stations, a rideable train) and San Aurelio's first subway line
## (Centro ⇄ Liberty Coast, underground halls under the city, same
## board/ride/alight flow). Solo asked for trains you can actually ride and
## stations that are places — entrances, platforms, signage, benches,
## ticket machines and gates.
##
## The subway halls live far below the world (y = -340, beside the interior
## room's trick) and are reached from street entrances, exactly like
## entering a building; the train ride itself is fully physical inside the
## underground complex. One solid line done well — expansion is planned
## (see docs/FEATURES-BY-GAME.md).

const SUBWAY_ORIGIN := Vector3(0, -340, -225) # between Centro and Liberty, underground
const EL_Z := 0.0        # the El runs over Liberty's central avenue
const EL_Y := 8.0        # train floor height on the elevated deck
const EL_STATIONS := [-42.0, 42.0]           # local x of the two El stations
const SUB_STATIONS := [-42.0, 42.0]          # local x of the subway halls

var el_train: ArmyTrain
var sub_train: ArmyTrain
var stops: Array = []    # interact points main.gd consults (see _register_stop)
var test_fast := false   # smoke tests compress dwell/run times
var subway_street: Dictionary = {} # station name -> street-level exit position

class ArmyTrain extends Node3D:
	var line_name := ""
	var a_name := ""
	var b_name := ""
	var from := Vector3.ZERO   # floor-centre of the train at station A
	var to := Vector3.ZERO     # ... and at station B
	var max_speed := 11.0
	var dwell_time := 6.0
	var state := "dwell"       # dwell | run
	var at_station := 0        # 0 = A, 1 = B (valid while dwelling)
	var _s := 0.0              # 0..1 along A->B
	var _dir := 1.0
	var _speed := 0.0
	var _dwell := 3.0
	var _doors: Array = []     # door panels that slide while dwelling
	var _door_base: Array = [] # their closed x positions
	var _door_lights: Array = []
	var rider_anchor: Node3D
	var time_scale := 1.0

	func station_name(i: int) -> String:
		return a_name if i == 0 else b_name

	func travel_dir() -> Vector3:
		return (to - from).normalized() * _dir

	func station_pos(i: int) -> Vector3:
		return from if i == 0 else to

	func _process(delta: float) -> void:
		var dt := delta * time_scale
		if state == "dwell":
			_dwell -= dt
			_set_doors(true)
			if _dwell <= 0.0:
				state = "run"
				_set_doors(false)
		else:
			var target := 1.0 if _dir > 0.0 else 0.0
			var dist := absf(target - _s)
			var want := max_speed * clampf(dist * 1.4, 0.12, 1.0)
			_speed = move_toward(_speed, want, 3.2 * dt)
			var step := _speed * dt / from.distance_to(to)
			_s = move_toward(_s, target, step)
			global_position = from.lerp(to, _smooth(_s))
			if _s == target:
				state = "dwell"
				_dwell = dwell_time
				at_station = 1 if _dir > 0.0 else 0
				_dir = -_dir
				_speed = 0.0
				if global_position.distance_to(GameState.player_position) < 220.0:
					GameState.emit_toast("🚇 Now arriving: %s. Watch your step." % station_name(at_station), "info")

	func _smooth(t: float) -> float:
		return t # linear is fine — accel/decel shaping lives in _speed

	func _set_doors(open: bool) -> void:
		for i in _doors.size():
			var dp: Node3D = _doors[i]
			var side := 1.0 if i % 2 == 0 else -1.0
			dp.position.x = float(_door_base[i]) + side * (0.55 if open else 0.0)
		for l in _door_lights:
			(l as MeshInstance3D).visible = open

	func debug_goto_station(i: int) -> void:
		_s = float(i)
		_dir = 1.0 if i == 0 else -1.0
		at_station = i
		state = "dwell"
		_dwell = dwell_time
		_speed = 0.0
		global_position = station_pos(i)
		_set_doors(true)

# ---------------------------------------------------------------- building
func build_all(world: Node3D) -> void:
	var liberty: Dictionary = GameState.district_by_id.get("liberty", {})
	var lc := Vector3(float(liberty.get("x", 0)), 0, float(liberty.get("z", 0)))
	_build_el_structure(world, lc)
	_build_el_station(world, lc, EL_STATIONS[0], "Liberty West")
	_build_el_station(world, lc, EL_STATIONS[1], "Liberty East")
	el_train = _make_train("EL", "Liberty West", "Liberty East",
		lc + Vector3(EL_STATIONS[0], EL_Y, EL_Z), lc + Vector3(EL_STATIONS[1], EL_Y, EL_Z),
		Color(0.55, 0.13, 0.16), 11.0)
	world.add_child(el_train)
	el_train.debug_goto_station(0)
	var centro: Dictionary = GameState.district_by_id.get("centro", {})
	var cc := Vector3(float(centro.get("x", 0)), 0, float(centro.get("z", 0)))
	_build_subway_entrance(world, cc + Vector3(12, 0, 16), "Centro", SUBWAY_ORIGIN + Vector3(SUB_STATIONS[0], 0.62, 4.3))
	_build_subway_entrance(world, lc + Vector3(-12, 0, -16), "Liberty Coast", SUBWAY_ORIGIN + Vector3(SUB_STATIONS[1], 0.62, 4.3))
	_build_subway(world)
	sub_train = _make_train("A", "Centro", "Liberty Coast",
		SUBWAY_ORIGIN + Vector3(SUB_STATIONS[0], 0.12, -0.6), SUBWAY_ORIGIN + Vector3(SUB_STATIONS[1], 0.12, -0.6),
		Color(0.10, 0.35, 0.55), 13.0)
	add_child(sub_train)
	sub_train.debug_goto_station(0)

func _register_stop(pos: Vector3, kind: String, label: String, data: Dictionary = {}) -> void:
	var s := {"pos": pos, "kind": kind, "label": label}
	for k in data.keys():
		s[k] = data[k]
	stops.append(s)

# ------------------------------------------------------------- elevated line
func _build_el_structure(parent: Node, c: Vector3) -> void:
	var steel := Army.plain(Color(0.30, 0.33, 0.38), 0.45, 0.7)
	var dark := Army.plain(Color(0.20, 0.21, 0.25), 0.6, 0.5)
	var g := Node3D.new()
	g.position = c
	parent.add_child(g)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	g.add_child(body)
	# paired columns with cross-bracing and a capital beam, every 16 m —
	# a real elevated structure, not the old single slab
	var x := -72.0
	while x <= 72.0:
		for s in [-1.0, 1.0]:
			Army.box(g, Vector3(0.55, 7.3, 0.55), Vector3(x, 3.65, s * 2.1), steel)
			Army.collide(body, Vector3(0.55, 7.3, 0.55), Vector3(x, 3.65, s * 2.1))
		Army.box(g, Vector3(0.35, 3.4, 0.35), Vector3(x, 3.6, 0), steel).rotation.x = 0.62
		Army.box(g, Vector3(0.35, 3.4, 0.35), Vector3(x, 3.6, 0), steel).rotation.x = -0.62
		Army.box(g, Vector3(1.1, 0.7, 5.6), Vector3(x, 7.15, 0), steel)
		x += 16.0
	# track bed + ties + twin rails the whole length of the district
	Army.box(g, Vector3(152, 0.5, 5.4), Vector3(0, 7.55, 0), dark)
	Army.collide(body, Vector3(152, 0.5, 5.4), Vector3(0, 7.55, 0))
	var tie_mat := Army.plain(Color(0.30, 0.24, 0.18), 0.95)
	var tx := -74.0
	while tx <= 74.0:
		Army.box(g, Vector3(0.5, 0.09, 3.6), Vector3(tx, 7.85, 0), tie_mat)
		tx += 2.2
	var rail_mat := Army.plain(Color(0.62, 0.65, 0.70), 0.25, 0.95)
	for s in [-0.8, 0.8]:
		Army.box(g, Vector3(152, 0.14, 0.12), Vector3(0, 7.97, s), rail_mat)
	# safety railing along both edges
	for s in [-1.0, 1.0]:
		Army.box(g, Vector3(152, 0.08, 0.08), Vector3(0, 8.75, s * 2.6), steel)
		var px := -72.0
		while px <= 72.0:
			Army.box(g, Vector3(0.09, 0.8, 0.09), Vector3(px, 8.35, s * 2.6), steel)
			px += 8.0

func _tilted_collider(body: StaticBody3D, size: Vector3, pos: Vector3, rot_z: float) -> void:
	var cs := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	cs.shape = shape
	cs.position = pos
	cs.rotation.z = rot_z
	body.add_child(cs)

func _build_el_station(parent: Node, c: Vector3, sx: float, name: String) -> void:
	var steel := Army.plain(Color(0.30, 0.33, 0.38), 0.45, 0.7)
	var conc := Army.pbr("concrete", Color(0.72, 0.70, 0.68), Vector3(4, 2, 4))
	var accent := Army.plain(Color(0.55, 0.13, 0.16), 0.5, 0.3)
	var g := Node3D.new()
	g.position = c + Vector3(sx, 0, 0)
	parent.add_child(g)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	g.add_child(body)
	# platform on the north side of the track, at deck height
	Army.box(g, Vector3(30, 0.4, 4.4), Vector3(0, 7.6, -4.9), conc)
	Army.collide(body, Vector3(30, 0.4, 4.4), Vector3(0, 7.6, -4.9))
	# --- realism pass: the platform EDGE, dressed like a real station ---
	# white safety line + a truncated-dome tactile warning strip along the
	# whole platform edge, set back from the drop the way real ones are
	Army.box(g, Vector3(29.6, 0.014, 0.10), Vector3(0, 7.807, -2.84), Army.plain(Color(0.92, 0.92, 0.90), 0.6))
	Army.tactile_strip(g, Vector3(-14.5, 7.802, -3.14), 29.0, Army.plain(Color(0.80, 0.62, 0.13), 0.75))
	# low railing along the platform's back edge
	Army.box(g, Vector3(30, 0.07, 0.07), Vector3(0, 8.85, -7.02), steel)
	Army.box(g, Vector3(30, 0.05, 0.05), Vector3(0, 8.35, -7.02), steel)
	var fx := -14.0
	while fx <= 14.0:
		Army.box(g, Vector3(0.08, 1.05, 0.08), Vector3(fx, 8.32, -7.02), steel)
		fx += 4.0
	# --- canopy: a real pitched roof on five columns, not a floating slab ---
	for px in [-13.0, -6.5, 0.0, 6.5, 13.0]:
		Army.box(g, Vector3(0.20, 2.7, 0.20), Vector3(px, 9.15, -6.7), steel)
		Army.box(g, Vector3(0.20, 2.7, 0.20), Vector3(px, 9.15, -3.4), steel)
	for s in [-1.0, 1.0]: # sloped roof planes meeting at a ridge
		var plane := Army.box(g, Vector3(29.6, 0.14, 2.45), Vector3(0, 10.95, -5.05 + s * 1.08), accent)
		plane.rotation.x = -s * 0.30
	Army.box(g, Vector3(29.6, 0.34, 0.10), Vector3(0, 10.62, -2.95), accent) # fascia
	Army.box(g, Vector3(29.6, 0.10, 0.30), Vector3(0, 11.28, -5.05), steel)  # ridge cap
	# hanging station sign under the canopy + a blade sign facing the street
	var sign := Label3D.new()
	sign.text = "🚇 %s — EL LINE" % name.to_upper()
	sign.font_size = 96
	sign.pixel_size = 0.009
	sign.modulate = Color(1, 0.9, 0.6)
	sign.outline_size = 10
	sign.outline_modulate = Color(0, 0, 0, 0.9)
	sign.position = Vector3(0, 9.7, -4.35)
	sign.double_sided = true
	g.add_child(sign)
	Army.box(g, Vector3(0.08, 0.5, 0.08), Vector3(7.5, 10.15, -3.1), steel)
	var blade := Label3D.new()
	blade.text = "%s STATION" % name.to_upper()
	blade.font_size = 88
	blade.pixel_size = 0.008
	blade.modulate = Color(1, 0.92, 0.65)
	blade.outline_size = 10
	blade.outline_modulate = Color(0, 0, 0, 0.9)
	blade.position = Vector3(7.5, 9.55, -3.1)
	blade.rotation.y = PI * 0.5
	blade.double_sided = true
	g.add_child(blade)
	# canopy light fixtures + two soft platform lights for the evening
	for lx in [-9.0, 0.0, 9.0]:
		Army.box(g, Vector3(1.6, 0.07, 0.28), Vector3(lx, 10.28, -5.05), Army.emissive(Color(1.0, 0.95, 0.82), 1.5))
	for lx in [-8.0, 8.0]:
		var omni := OmniLight3D.new()
		omni.position = Vector3(lx, 9.9, -5.0)
		omni.light_color = Color(1.0, 0.93, 0.80)
		omni.light_energy = 0.55
		omni.omni_range = 12.0
		g.add_child(omni)
	# benches, bins, a clock on the centre post, an ad panel, a departure board
	for bx in [-8.0, 6.0]:
		Army.box(g, Vector3(3.2, 0.12, 0.6), Vector3(bx, 8.15, -6.7), Army.plain(Color(0.45, 0.34, 0.22), 0.9))
		Army.box(g, Vector3(3.2, 0.5, 0.12), Vector3(bx, 7.95, -6.7), steel)
	for bx in [-3.5, 12.0]:
		Army.cyl(g, 0.26, 0.23, 0.62, Vector3(bx, 8.11, -6.75), Army.plain(Color(0.16, 0.28, 0.20), 0.6, 0.3))
	var clock_face := Army.cyl(g, 0.27, 0.27, 0.06, Vector3(0, 9.85, -6.55), Army.plain(Color(0.94, 0.93, 0.90), 0.4))
	clock_face.rotation.x = PI * 0.5
	Army.box(g, Vector3(0.035, 0.17, 0.02), Vector3(0, 9.90, -6.51), Army.plain(Color(0.05, 0.05, 0.06), 0.4))
	Army.box(g, Vector3(0.13, 0.035, 0.02), Vector3(0.05, 9.83, -6.51), Army.plain(Color(0.05, 0.05, 0.06), 0.4))
	Army.box(g, Vector3(2.6, 1.7, 0.14), Vector3(11.5, 8.9, -7.0), Army.plain(Color(0.08, 0.10, 0.14), 0.4))
	Army.label3d(g, "EL: WEST ⇄ EAST", Vector3(11.5, 9.1, -7.15), 56, Color(0.8, 0.95, 1.0), 0.005)
	Army.box(g, Vector3(3.4, 1.9, 0.14), Vector3(-11.5, 8.95, -7.0), Army.plain(Color(0.06, 0.07, 0.10), 0.4))
	Army.label3d(g, "DEPARTURES", Vector3(-11.5, 9.55, -7.15), 52, Color(1.0, 0.85, 0.4), 0.005)
	Army.label3d(g, "→ LIBERTY EAST   2 MIN", Vector3(-11.5, 9.05, -7.15), 40, Color(0.75, 0.95, 0.8), 0.0042)
	Army.label3d(g, "→ LIBERTY WEST   5 MIN", Vector3(-11.5, 8.60, -7.15), 40, Color(0.75, 0.95, 0.8), 0.0042)
	Army.box(g, Vector3(2.2, 1.5, 0.10), Vector3(-6.0, 8.85, -7.02), Army.emissive(Color(0.90, 0.45, 0.30), 0.55))
	Army.label3d(g, "🐻 BEAR DEN", Vector3(-6.0, 8.95, -7.12), 44, Color(0.12, 0.05, 0.05), 0.0045)
	# --- access: the switchback ramp (kept) PLUS a real staircase ---
	# switchback access ramp at the platform's outer end: down one flight,
	# land, come back under — a slope the player can actually walk, landing
	# on the sidewalk by the station house
	var out_dir := -1.0 if sx < 0.0 else 1.0
	var flight_a := Army.box(g, Vector3(9.8, 0.35, 3.2), Vector3(out_dir * 19.5, 5.85, -6.2), conc)
	flight_a.rotation.z = -out_dir * 0.41
	_tilted_collider(body, Vector3(9.8, 0.35, 3.2), Vector3(out_dir * 19.5, 5.85, -6.2), -out_dir * 0.41)
	Army.box(g, Vector3(3.6, 0.35, 4.2), Vector3(out_dir * 25.4, 3.72, -6.2), conc)
	Army.collide(body, Vector3(3.6, 0.35, 4.2), Vector3(out_dir * 25.4, 3.72, -6.2))
	var flight_b := Army.box(g, Vector3(9.8, 0.35, 3.2), Vector3(out_dir * 19.5, 1.95, -6.2), conc)
	flight_b.rotation.z = out_dir * 0.41
	_tilted_collider(body, Vector3(9.8, 0.35, 3.2), Vector3(out_dir * 19.5, 1.95, -6.2), out_dir * 0.41)
	for px in [15.2, 24.6]: # ramp support posts
		Army.box(g, Vector3(0.3, 3.6, 0.3), Vector3(out_dir * px, 1.8, -6.2), steel)
	# a straight flight of real steps down the inner end to the street,
	# stringers + handrails both sides, sloped collider so it walks true
	var step_mat := conc
	var n_steps := 41
	for i in n_steps:
		var sy := 7.8 - (float(i) + 0.5) * (7.8 / float(n_steps))
		var sxp := -out_dir * (15.4 + (float(i) + 0.5) * 0.28)
		Army.box(g, Vector3(0.30, 0.10, 2.3), Vector3(sxp, sy, -4.9), step_mat)
	_tilted_collider(body, Vector3(13.9, 0.3, 2.3), Vector3(-out_dir * 21.1, 3.85, -4.9), out_dir * 0.595)
	for s in [-1.0, 1.0]:
		var stringer := Army.box(g, Vector3(13.9, 0.28, 0.08), Vector3(-out_dir * 21.1, 3.62, -4.9 + s * 1.18), steel)
		stringer.rotation.z = out_dir * 0.595
		var rail := Army.box(g, Vector3(13.9, 0.07, 0.07), Vector3(-out_dir * 21.1, 4.75, -4.9 + s * 1.18), steel)
		rail.rotation.z = out_dir * 0.595
	# street-level station house under the platform's inner end: open-front
	# shelter with ticket machines, gates and the station name — a place
	# you walk into, not a marker
	var house := Node3D.new()
	house.position = Vector3(-out_dir * 6.0, 0, -10.8)
	g.add_child(house)
	Army.box(house, Vector3(11, 0.25, 5.6), Vector3(0, 0.12, 0), conc)
	Army.box(house, Vector3(11, 3.6, 0.35), Vector3(0, 1.8, -2.65), conc)
	Army.collide(body, Vector3(11, 3.6, 0.35), Vector3(-out_dir * 6.0, 1.8, -13.45))
	for px in [-5.2, 5.2]:
		Army.box(house, Vector3(0.35, 3.6, 0.35), Vector3(px, 1.8, 2.5), steel)
	Army.box(house, Vector3(11.8, 0.3, 6.4), Vector3(0, 3.75, 0), accent)
	Army.label3d(house, "🚇 %s STATION" % name.to_upper(), Vector3(0, 4.6, 0), 72, Color(1, 0.9, 0.6), 0.007)
	Army.box(house, Vector3(9.5, 0.09, 0.22), Vector3(0, 3.35, 0.8), Army.emissive(Color(1.0, 0.96, 0.86), 1.6)) # light strip
	Army.label3d(house, "FARE GATES — TAP YOUR CARD", Vector3(2.0, 2.6, 0.9), 44, Color(0.85, 0.95, 1.0), 0.0045)
	for i in 2: # ticket machines with glowing screens
		Army.box(house, Vector3(1.0, 1.7, 0.5), Vector3(-3.4 + i * 1.5, 0.85, -2.2), Army.plain(Color(0.25, 0.27, 0.32), 0.4, 0.6))
		Army.box(house, Vector3(0.8, 0.6, 0.06), Vector3(-3.4 + i * 1.5, 1.25, -1.93), Army.emissive(Color(0.4, 0.85, 1.0), 1.4))
	for i in 3: # fare gates, now with paddle arms
		Army.box(house, Vector3(0.9, 1.0, 0.35), Vector3(1.2 + i * 1.6, 0.5, 0.6), Army.plain(Color(0.35, 0.37, 0.42), 0.35, 0.7))
		Army.box(house, Vector3(0.7, 0.08, 0.3), Vector3(1.2 + i * 1.6, 1.05, 0.6), Army.emissive(Color(0.3, 0.95, 0.5), 1.2))
		Army.box(house, Vector3(0.05, 0.52, 0.30), Vector3(1.2 + i * 1.6, 0.62, 0.88), accent)
	Army.box(house, Vector3(3.4, 0.12, 0.6), Vector3(-3.6, 0.62, 1.4), Army.plain(Color(0.45, 0.34, 0.22), 0.9))
	# street totem by the stair foot: the marker you spot from down the block
	var totem := Node3D.new()
	totem.position = Vector3(-out_dir * 28.6, 0, -6.0)
	g.add_child(totem)
	Army.box(totem, Vector3(0.5, 4.6, 0.5), Vector3(0, 2.3, 0), Army.plain(Color(0.13, 0.14, 0.17), 0.45, 0.6))
	Army.collide(body, Vector3(0.5, 4.6, 0.5), totem.position + Vector3(0, 2.3, 0))
	var disc := Army.cyl(totem, 0.46, 0.46, 0.12, Vector3(0, 4.15, 0), Army.emissive(Color(0.80, 0.14, 0.18), 1.5))
	disc.rotation.x = PI * 0.5
	Army.label3d(totem, "EL", Vector3(0, 4.15, 0.10), 92, Color(1, 1, 1), 0.0075)
	var tsign := Label3D.new()
	tsign.text = "%s" % name.to_upper()
	tsign.font_size = 84
	tsign.pixel_size = 0.008
	tsign.modulate = Color(1, 0.92, 0.65)
	tsign.outline_size = 10
	tsign.outline_modulate = Color(0, 0, 0, 0.9)
	tsign.position = Vector3(0, 3.35, 0.28)
	tsign.double_sided = true
	totem.add_child(tsign)
	Army.label3d(totem, "TICKETS · TRAINS ↑", Vector3(0, 2.55, 0.30), 46, Color(0.8, 0.95, 1.0), 0.0045)
	# boarding point on the platform + a street point by the station house
	_register_stop(c + Vector3(sx, 8.0, -4.9), "board", "El train — %s" % name,
		{"line": "el", "station": 0 if sx < 0.0 else 1})
	_register_stop(c + Vector3(sx - out_dir * 6.0, 0, -8.0), "info", "%s Station — the El platform is up the ramp" % name)

# ------------------------------------------------------------------- subway
func _build_subway_entrance(parent: Node, pos: Vector3, name: String, hall_pos: Vector3) -> void:
	var g := Node3D.new()
	g.position = pos
	parent.add_child(g)
	var steel := Army.plain(Color(0.15, 0.35, 0.25), 0.4, 0.6)
	# fenced stairwell sinking into the pavement + the classic globe lamp
	Army.box(g, Vector3(4.6, 0.25, 3.4), Vector3(0, 0.05, 0), Army.plain(Color(0.08, 0.08, 0.10), 0.7))
	for i in 5:
		Army.box(g, Vector3(4.2, 0.18, 0.55), Vector3(0, -0.15 - i * 0.28, -1.1 + i * 0.5), Army.plain(Color(0.35, 0.35, 0.38), 0.6))
	for s in [-1.0, 1.0]:
		Army.box(g, Vector3(0.12, 1.0, 3.4), Vector3(s * 2.25, 0.6, 0), steel)
		Army.box(g, Vector3(4.6, 1.0, 0.12), Vector3(0, 0.6, -1.7), steel)
	Army.cyl(g, 0.07, 0.09, 3.4, Vector3(3.1, 1.7, 1.2), steel)
	var globe := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.34
	sm.height = 0.68
	globe.mesh = sm
	globe.position = Vector3(3.1, 3.6, 1.2)
	globe.material_override = Army.emissive(Color(0.85, 0.15, 0.2), 2.0) # bear red
	g.add_child(globe)
	Army.label3d(g, "🚇 SUBWAY — %s" % name.to_upper(), Vector3(0, 3.1, 0), 72, Color(0.6, 1.0, 0.8), 0.007)
	subway_street[name] = pos + Vector3(0, 0.2, 2.8)
	_register_stop(pos + Vector3(0, 0, 2.8), "enter_sub", "Enter the subway — %s Station" % name,
		{"target": hall_pos, "ret": pos + Vector3(0, 0.2, 2.8), "station": name})

func _build_subway(parent: Node) -> void:
	var o := SUBWAY_ORIGIN
	var g := Node3D.new()
	g.position = o
	parent.add_child(g)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	g.add_child(body)
	var tile := Army.pbr("brick", Color(0.82, 0.86, 0.80), Vector3(6, 2, 6))
	var tile2 := Army.pbr("brick", Color(0.55, 0.65, 0.72), Vector3(6, 2, 6))
	var floor_mat := Army.pbr("concrete", Color(0.42, 0.42, 0.45), Vector3(10, 6, 10))
	# one long hall at track level: floor slab, tiled walls, ceiling
	Army.box(g, Vector3(120, 0.3, 15), Vector3(0, -0.15, 0), floor_mat)
	Army.collide(body, Vector3(120, 1, 15), Vector3(0, -0.6, 0))
	Army.box(g, Vector3(120, 5.6, 0.4), Vector3(0, 2.8, 7.5), tile)
	Army.collide(body, Vector3(120, 5.6, 0.4), Vector3(0, 2.8, 7.5))
	Army.box(g, Vector3(120, 5.6, 0.4), Vector3(0, 2.8, -7.5), tile2)
	Army.collide(body, Vector3(120, 5.6, 0.4), Vector3(0, 2.8, -7.5))
	Army.box(g, Vector3(120, 0.4, 15.4), Vector3(0, 5.6, 0), Army.plain(Color(0.16, 0.16, 0.19), 0.8))
	for s in [-1.0, 1.0]:
		Army.box(g, Vector3(0.4, 5.6, 15), Vector3(s * 60, 2.8, 0), tile)
		Army.collide(body, Vector3(0.4, 5.6, 15), Vector3(s * 60, 2.8, 0))
	# track bed + rails run the spine of the hall at z = -0.6
	Army.box(g, Vector3(120, 0.06, 4.6), Vector3(0, 0.03, -0.6), Army.plain(Color(0.13, 0.12, 0.12), 0.95))
	var rail_mat := Army.plain(Color(0.62, 0.65, 0.70), 0.25, 0.95)
	for s in [-0.8, 0.8]:
		Army.box(g, Vector3(120, 0.1, 0.1), Vector3(0, 0.08, -0.6 + s), rail_mat)
	# raised platforms at both ends (top y = 0.62, level with the car floor)
	var names := ["Centro", "Liberty Coast"]
	for si in SUB_STATIONS.size():
		var sx: float = SUB_STATIONS[si]
		var st_name: String = names[si]
		Army.box(g, Vector3(30, 0.62, 6.0), Vector3(sx, 0.31, 4.3), floor_mat)
		Army.collide(body, Vector3(30, 0.62, 6.0), Vector3(sx, 0.31, 4.3))
		# realism pass: a real platform edge — white line, yellow warning
		# band and a truncated-dome tactile strip along the drop
		Army.box(g, Vector3(30, 0.02, 0.55), Vector3(sx, 0.632, 1.62), Army.plain(Color(0.80, 0.62, 0.13), 0.75))
		Army.box(g, Vector3(30, 0.014, 0.09), Vector3(sx, 0.635, 1.40), Army.plain(Color(0.92, 0.92, 0.90), 0.6))
		Army.tactile_strip(g, Vector3(sx - 14.5, 0.642, 1.66), 29.0, Army.plain(Color(0.72, 0.55, 0.11), 0.8))
		for bx in [-8.0, 6.0]:
			Army.box(g, Vector3(3.2, 0.12, 0.6), Vector3(sx + bx, 1.15, 5.6), Army.plain(Color(0.45, 0.34, 0.22), 0.9))
			Army.box(g, Vector3(3.2, 0.45, 0.12), Vector3(sx + bx, 0.85, 5.6), Army.plain(Color(0.3, 0.3, 0.34), 0.5, 0.6))
		for cx in [-13.0, -6.5, 6.5, 13.0]: # a proper column row, banded in line blue
			Army.box(g, Vector3(0.7, 4.8, 0.7), Vector3(sx + cx, 3.0, 6.8), tile2)
			Army.box(g, Vector3(0.76, 0.55, 0.76), Vector3(sx + cx, 2.3, 6.8), Army.plain(Color(0.12, 0.30, 0.55), 0.5))
		Army.label3d(g, "🚇 %s" % st_name.to_upper(), Vector3(sx, 3.9, 7.2), 84, Color(0.85, 0.95, 1.0), 0.008)
		# mosaic name plaques along the back wall — the detail that makes a
		# subway station read as a station from any seat on the train
		for px in [-9.5, 0.0, 9.5]:
			Army.box(g, Vector3(5.4, 1.15, 0.10), Vector3(sx + px, 3.05, 7.24), Army.plain(Color(0.10, 0.22, 0.42), 0.35))
			var plaque := Label3D.new()
			plaque.text = st_name.to_upper()
			plaque.font_size = 92
			plaque.pixel_size = 0.0075
			plaque.modulate = Color(0.92, 0.95, 1.0)
			plaque.outline_size = 8
			plaque.outline_modulate = Color(0.02, 0.05, 0.12, 0.9)
			plaque.position = Vector3(sx + px, 3.05, 7.17)
			plaque.rotation.y = PI
			g.add_child(plaque)
		Army.box(g, Vector3(4.6, 1.8, 0.12), Vector3(sx - 4.0, 2.2, 7.25), Army.emissive(Color(0.95, 0.55, 0.25), 0.7))
		Army.label3d(g, "BEAR DEN GYM 💪", Vector3(sx - 4.0, 2.3, 7.1), 48, Color(0.1, 0.05, 0.05), 0.005)
		Army.box(g, Vector3(4.6, 1.8, 0.12), Vector3(sx + 5.0, 2.2, 7.25), Army.emissive(Color(0.35, 0.75, 0.95), 0.7))
		Army.label3d(g, "VISIT FORT AURELIO 🏰", Vector3(sx + 5.0, 2.3, 7.1), 44, Color(0.05, 0.08, 0.12), 0.005)
		# realism pass: fare gates + ticket machines between the platform
		# and the exit stairs, a system map, a bin, hanging wayfinding
		for gi in 3:
			Army.box(g, Vector3(1.1, 1.0, 0.28), Vector3(sx + 8.6, 1.12, 4.35 + gi * 1.05), Army.plain(Color(0.35, 0.37, 0.42), 0.35, 0.7))
			Army.box(g, Vector3(0.5, 0.07, 0.2), Vector3(sx + 8.6, 1.66, 4.35 + gi * 1.05), Army.emissive(Color(0.3, 0.95, 0.5), 1.3))
		for mi2 in 2:
			Army.box(g, Vector3(1.0, 1.7, 0.45), Vector3(sx + 5.2 + mi2 * 1.4, 1.47, 6.95), Army.plain(Color(0.25, 0.27, 0.32), 0.4, 0.6))
			Army.box(g, Vector3(0.8, 0.6, 0.06), Vector3(sx + 5.2 + mi2 * 1.4, 1.85, 6.71), Army.emissive(Color(0.4, 0.85, 1.0), 1.4))
		Army.box(g, Vector3(2.6, 1.7, 0.12), Vector3(sx - 11.5, 2.1, 7.24), Army.plain(Color(0.07, 0.09, 0.13), 0.4))
		Army.label3d(g, "SYSTEM MAP", Vector3(sx - 11.5, 2.75, 7.16), 48, Color(0.9, 0.95, 1.0), 0.0045)
		Army.box(g, Vector3(2.1, 0.07, 0.03), Vector3(sx - 11.5, 2.25, 7.17), Army.emissive(Color(0.85, 0.20, 0.22), 1.1))
		Army.box(g, Vector3(2.1, 0.07, 0.03), Vector3(sx - 11.5, 1.95, 7.17), Army.emissive(Color(0.25, 0.55, 0.95), 1.1))
		Army.cyl(g, 0.26, 0.23, 0.62, Vector3(sx - 3.0, 0.93, 6.55), Army.plain(Color(0.16, 0.28, 0.20), 0.6, 0.3))
		for hx in [11.0, 0.0]: # hanging signs: EXIT over the stairs, line board mid-platform
			Army.box(g, Vector3(0.05, 0.7, 0.05), Vector3(sx + hx - 0.8, 5.2, 4.6 if hx > 0.0 else 3.4), Army.plain(Color(0.3, 0.3, 0.34), 0.5, 0.6))
			Army.box(g, Vector3(0.05, 0.7, 0.05), Vector3(sx + hx + 0.8, 5.2, 4.6 if hx > 0.0 else 3.4), Army.plain(Color(0.3, 0.3, 0.34), 0.5, 0.6))
		Army.box(g, Vector3(2.3, 0.55, 0.09), Vector3(sx + 11.0, 4.75, 4.6), Army.plain(Color(0.08, 0.10, 0.13), 0.4))
		var exit_sign := Label3D.new()
		exit_sign.text = "EXIT — STREET ↑"
		exit_sign.font_size = 72
		exit_sign.pixel_size = 0.0068
		exit_sign.modulate = Color(0.55, 1.0, 0.65)
		exit_sign.outline_size = 8
		exit_sign.outline_modulate = Color(0, 0, 0, 0.9)
		exit_sign.position = Vector3(sx + 11.0, 4.75, 4.53)
		exit_sign.double_sided = true
		g.add_child(exit_sign)
		Army.box(g, Vector3(3.2, 0.55, 0.09), Vector3(sx, 4.75, 3.4), Army.plain(Color(0.08, 0.10, 0.13), 0.4))
		var line_sign := Label3D.new()
		line_sign.text = "A LINE"
		line_sign.font_size = 80
		line_sign.pixel_size = 0.0072
		line_sign.modulate = Color(0.75, 0.90, 1.0)
		line_sign.outline_size = 8
		line_sign.outline_modulate = Color(0, 0, 0, 0.9)
		line_sign.position = Vector3(sx, 4.75, 3.33)
		line_sign.double_sided = true
		g.add_child(line_sign)
		# exit stairs visual climbing the back wall + the way out
		for i in 5:
			Army.box(g, Vector3(3.4, 0.18, 0.55), Vector3(sx + 11.0, 0.75 + i * 0.3, 6.6 - i * 0.12), floor_mat)
		_register_stop(o + Vector3(sx + 11.0, 0.8, 4.6), "exit_sub", "Exit to the street — %s" % st_name,
			{"station": st_name, "target": subway_street.get(st_name, o + Vector3(sx, 0.8, 4.6))})
		_register_stop(o + Vector3(sx, 0.8, 3.2), "board", "A train — %s" % st_name,
			{"line": "sub", "station": si})
	# fluorescent tubes + cool point lights down the hall
	var tube := Army.emissive(Color(0.9, 0.97, 1.0), 2.2)
	var tx := -52.0
	while tx <= 52.0:
		Army.box(g, Vector3(3.4, 0.1, 0.3), Vector3(tx, 5.35, 3.6), tube)
		tx += 13.0
	for lx in [-42.0, 0.0, 42.0]:
		var omni := OmniLight3D.new()
		omni.position = Vector3(lx, 4.6, 2.0)
		omni.light_color = Color(0.85, 0.92, 1.0)
		omni.light_energy = 1.5
		omni.omni_range = 26.0
		g.add_child(omni)
	Army.label3d(g, "A LINE — CENTRO ⇄ LIBERTY COAST", Vector3(0, 4.4, 7.2), 64, Color(0.7, 0.9, 1.0), 0.007)

# ------------------------------------------------------------------- trains
func _make_train(line: String, a_name: String, b_name: String, a_pos: Vector3, b_pos: Vector3,
		livery: Color, speed: float) -> ArmyTrain:
	var t := ArmyTrain.new()
	t.line_name = line
	t.a_name = a_name
	t.b_name = b_name
	t.from = a_pos
	t.to = b_pos
	t.max_speed = speed
	t.position = a_pos # not in the tree yet — global would error (parents sit at origin)
	var paint := Army.plain(livery, 0.35, 0.5)
	var body_mat := Army.plain(Color(0.78, 0.80, 0.84), 0.3, 0.6)
	var dark := Army.plain(Color(0.10, 0.11, 0.14), 0.5, 0.4)
	for i in 3:
		var car := Node3D.new()
		car.position = Vector3(-(i) * 15.2 + 15.2, 0, 0) # car 0 leads toward B
		t.add_child(car)
		Army.box(car, Vector3(14.2, 0.5, 3.1), Vector3(0, 0.25, 0), dark)          # underframe
		Army.box(car, Vector3(14.2, 2.2, 3.2), Vector3(0, 1.6, 0), body_mat)       # body
		Army.box(car, Vector3(14.2, 0.55, 3.2), Vector3(0, 2.95, 0), paint)         # livery roof band
		Army.box(car, Vector3(14.25, 0.85, 3.25), Vector3(0, 2.05, 0),
			Army.emissive(Color(1.0, 0.85, 0.55), 0.85))                          # lit windows
		for d in [-4.4, 0.0, 4.4]:                                                # sliding doors
			for s in [-1.0, 1.0]:
				var dp := Army.box(car, Vector3(1.15, 1.9, 0.08), Vector3(d, 1.35, s * 1.63), paint)
				t._doors.append(dp)
				t._door_base.append(d)
				var dl := Army.box(car, Vector3(1.2, 0.14, 0.1), Vector3(d, 2.42, s * 1.63),
					Army.emissive(Color(0.3, 0.95, 0.5), 1.6))
				dl.visible = false
				t._door_lights.append(dl)
		if i == 0: # cab front toward B
			Army.box(car, Vector3(0.25, 1.1, 2.6), Vector3(7.2, 1.9, 0), Army.glass())
			Army.box(car, Vector3(0.2, 0.3, 1.8), Vector3(7.22, 0.95, 0), Army.emissive(Color(1.0, 0.95, 0.8), 3.0))
			Army.label3d(car, "%s — %s" % [line, b_name.to_upper()], Vector3(7.3, 2.9, 0), 52, Color(1, 0.85, 0.4), 0.005)
	t.rider_anchor = Node3D.new()
	t.rider_anchor.position = Vector3(10.5, 0.55, 0) # standing on the car floor
	t.add_child(t.rider_anchor)
	return t

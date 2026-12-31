class_name ArmyEvents
extends Node
## Real-world events for Armyverse (Solo, 2026-12-25): "I want real world
## experiences as you play the game." Warnings come first — the car radio
## interrupts, a HUD banner goes up, the scanner and social feed react —
## then the weather arrives, then the all-clear. Flooding is an EVENT:
## everyday roads stay dry, but during a hurricane the water genuinely
## rises in the low districts and the Causeway goes under at peak.
##
## This pass: the foundation (scheduler, alert pipeline, flood system,
## NPC/traffic reaction hooks) + hurricane and tornado done properly.
## The wider catalog (heat wave, blizzard, wildfire smoke, earthquake,
## blackout, parade) is written down as planned in docs/FEATURES-BY-GAME.md.
##
## Debug triggers (Solo can test on demand): F6 = hurricane, F7 = tornado.
## Events also occur naturally on a long timer in normal play.

signal phase_changed(kind: String, phase: String)

const HURRICANE_DISTRICTS := ["solara", "neon", "playa_sol", "causeway", "fort",
	"liberty", "los_muelles", "mangrove", "marisma", "los_cayos", "isla_cepo", "plataforma_9"]
const HURRICANE_PEAK := {"causeway": 1.35, "mangrove": 1.10, "marisma": 1.00, "los_cayos": 0.90,
	"playa_sol": 0.85, "solara": 0.80, "los_muelles": 0.75, "liberty": 0.70, "neon": 0.65,
	"isla_cepo": 0.60, "fort": 0.55, "plataforma_9": 0.50}
const TORNADO_DISTRICTS := ["westside", "dust", "ceniza", "cantera", "colinas_verdes"]

var kind := ""            # "" | "hurricane" | "tornado"
var phase := "idle"       # idle | warning | active | aftermath
var phase_t := 0.0
var time_scale := 1.0     # smoke tests compress real time
var frozen := false       # capture mode holds a phase steady
var flood01 := 0.0        # 0..1 flood level for the current hurricane
var tornado_pos := Vector3.ZERO
var tornado_district := ""
var _funnel: Node3D
var _debris: Array = []
var _natural_t := 0.0
var _main: Node           # main.gd, for world reactions

const WARN_T := 40.0
const ACTIVE_T := 150.0
const AFTER_T := 45.0
const TORNADO_ACTIVE_T := 80.0

func setup(main_node: Node) -> void:
	_main = main_node

func is_active_event() -> bool:
	return kind != "" and phase != "idle"

func affected_districts() -> Array:
	if kind == "hurricane":
		return HURRICANE_DISTRICTS
	if kind == "tornado":
		return [tornado_district]
	return []

func start_event(k: String, district: String = "") -> void:
	if is_active_event():
		return
	kind = k
	flood01 = 0.0
	if k == "tornado":
		tornado_district = district if district != "" else TORNADO_DISTRICTS[randi() % TORNADO_DISTRICTS.size()]
		var d: Dictionary = GameState.district_by_id.get(tornado_district, {})
		tornado_pos = Vector3(float(d.get("x", 0)) + randf_range(-25, 25), 0,
			float(d.get("z", 0)) + randf_range(-25, 25))
	_set_phase("warning")
	_announce_warning()

func end_event() -> void:
	if kind == "":
		return
	_set_phase("aftermath")
	_announce_all_clear()

func _set_phase(p: String) -> void:
	phase = p
	phase_t = 0.0
	phase_changed.emit(kind, p)
	if _main != null and _main.has_method("_on_event_phase"):
		_main.call("_on_event_phase", kind, p)

func _process(delta: float) -> void:
	if frozen:
		return
	var dt := delta * time_scale
	if kind == "":
		_natural_t += delta
		if _natural_t > 240.0: # a chance at an event every few minutes of play
			_natural_t = 0.0
			if not OS.has_feature("headless") and randf() < 0.18:
				start_event("hurricane" if randf() < 0.6 else "tornado")
		return
	phase_t += dt
	match phase:
		"warning":
			if phase_t >= WARN_T:
				_set_phase("active")
				_announce_active()
		"active":
			var dur := TORNADO_ACTIVE_T if kind == "tornado" else ACTIVE_T
			if kind == "hurricane":
				flood01 = clampf(phase_t / 60.0, 0.0, 1.0) # water rises over ~a minute
				_apply_flood()
			if phase_t >= dur:
				end_event()
		"aftermath":
			if kind == "hurricane":
				flood01 = clampf(1.0 - phase_t / AFTER_T, 0.0, 1.0)
				_apply_flood()
			if phase_t >= AFTER_T:
				_finish()
	if kind == "tornado" and (phase == "warning" or phase == "active"):
		_update_funnel(delta)

func _apply_flood() -> void:
	for id in HURRICANE_DISTRICTS:
		GameState.flood_heights[id] = float(HURRICANE_PEAK.get(id, 0.0)) * flood01

func _finish() -> void:
	for id in HURRICANE_DISTRICTS:
		GameState.flood_heights[id] = 0.0
	GameState.evacuated_districts.clear()
	_clear_funnel()
	kind = ""
	flood01 = 0.0
	_set_phase("idle")
	GameState.clear_alert()

# ------------------------------------------------------------- funnel visual
func _update_funnel(delta: float) -> void:
	if _funnel == null:
		_funnel = Node3D.new()
		_funnel.position = tornado_pos + Vector3(0, 0, 0)
		add_child(_funnel)
		var mat := StandardMaterial3D.new()
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.albedo_color = Color(0.30, 0.33, 0.42, 0.82) # dark storm grey — must read against a pale sky
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		for i in 6: # stacked, widening rings read as a funnel from any angle
			var cyl := MeshInstance3D.new()
			var cm := CylinderMesh.new()
			var r := 1.6 + i * 1.5
			cm.top_radius = r + 1.4
			cm.bottom_radius = r
			cm.height = 4.5
			cyl.mesh = cm
			cyl.position = Vector3(0, 2.0 + i * 4.2, 0)
			cyl.material_override = mat
			_funnel.add_child(cyl)
		var rng := RandomNumberGenerator.new()
		rng.seed = 777
		for i in 10: # wind-blown debris orbiting the base
			var d := MeshInstance3D.new()
			var bm := BoxMesh.new()
			bm.size = Vector3(rng.randf_range(0.4, 1.1), rng.randf_range(0.2, 0.5), rng.randf_range(0.4, 1.1))
			d.mesh = bm
			d.material_override = Army.plain(Color(0.4, 0.33, 0.25), 0.9)
			d.set_meta("ang", rng.randf() * TAU)
			d.set_meta("rad", rng.randf_range(4.0, 10.0))
			d.set_meta("h", rng.randf_range(0.5, 7.0))
			_funnel.add_child(d)
			_debris.append(d)
	_funnel.rotation.y += delta * (2.2 if phase == "active" else 0.7)
	# the funnel touches down as the event goes active; before that it is a
	# lowering cloud the warnings are about
	var target_y := 0.0 if phase == "active" else 14.0
	_funnel.position.y = move_toward(_funnel.position.y, target_y, delta * 3.0)
	_funnel.visible = true
	for d in _debris:
		var ang := float(d.get_meta("ang")) + delta * 2.6
		d.set_meta("ang", ang)
		var rad := float(d.get_meta("rad"))
		d.position = Vector3(cos(ang) * rad, float(d.get_meta("h")) + sin(ang * 2.0) * 0.6, sin(ang) * rad)
		d.rotation.y += delta * 3.0

func _clear_funnel() -> void:
	if _funnel != null:
		_funnel.queue_free()
		_funnel = null
	_debris.clear()

func funnel_active() -> bool:
	return kind == "tornado" and phase == "active" and _funnel != null

# ------------------------------------------------------------ announcements
func _names(ids: Array) -> String:
	var out: Array = []
	for id in ids.slice(0, 4):
		var d: Dictionary = GameState.district_by_id.get(id, {})
		out.append(str(d.get("name", id)))
	return ", ".join(out)

func _announce_warning() -> void:
	if kind == "hurricane":
		GameState.show_alert("🌀 HURRICANE WARNING",
			"A hurricane is heading for the coast: %s. Evacuate low ground — head inland and uphill. The Causeway will flood." % _names(HURRICANE_DISTRICTS))
		GameState.emit_toast("📻 RADIO ALERT: Hurricane warning for the coast. Evacuate low-lying districts NOW.", "bad")
		GameState.emit_toast("📡 Scanner: storm surge expected. Units moving to high ground.", "info")
		GameState.emit_toast("📱 @CoastWatch: y'all SEE this storm coming?? get off the causeway 😱", "info")
	else:
		var d: Dictionary = GameState.district_by_id.get(tornado_district, {})
		GameState.show_alert("🌪️ TORNADO WARNING",
			"A tornado is forming near %s. Get indoors, away from windows. Do NOT stay in a car." % str(d.get("name", tornado_district)))
		GameState.emit_toast("📻 RADIO ALERT: Tornado warning — %s. Take shelter indoors." % str(d.get("name", tornado_district)), "bad")
		GameState.emit_toast("📡 Scanner: funnel cloud reported. Sirens sounding.", "info")

func _announce_active() -> void:
	if kind == "hurricane":
		GameState.show_alert("🌀 HURRICANE MAKING LANDFALL",
			"Flooding is rising in the low districts. Do not drive through deep water. Stay on high ground until the all-clear.")
		GameState.emit_toast("📻 RADIO: The hurricane is here. Water is rising on the coast — stay put if you're safe.", "bad")
	else:
		GameState.show_alert("🌪️ TORNADO ON THE GROUND",
			"The tornado has touched down. Stay sheltered until the all-clear.")
		GameState.emit_toast("📻 RADIO: Tornado ON THE GROUND. Stay inside!", "bad")

func _announce_all_clear() -> void:
	GameState.show_alert("✅ ALL CLEAR",
		"The %s has passed. Water is receding — it's safe to head back." % kind, false)
	GameState.emit_toast("📻 RADIO: All clear. The %s is over — water receding, roads reopening." % kind, "good")
	GameState.emit_toast("📱 @SoloFan: we made it through!! 🙏", "info")

# ------------------------------------------------------------ capture hooks
func capture_move_tornado(pos: Vector3) -> void:
	# screenshot mode: plant the funnel on known-open ground for framing
	tornado_pos = pos
	if _funnel != null:
		_funnel.position = pos

func capture_setup(k: String, ph: String, f01: float) -> void:
	# screenshot mode: jump straight to a phase and hold it there
	frozen = true
	_finish() # clear any previous capture event back to a clean slate
	if k != "":
		start_event(k, "westside" if k == "tornado" else "")
	kind = k
	flood01 = f01
	if k == "hurricane":
		_apply_flood()
	_set_phase(ph)
	if ph == "warning":
		_announce_warning()
	elif ph == "active":
		_announce_active()
	elif ph == "aftermath":
		_announce_all_clear()
	if k == "tornado":
		_update_funnel(0.016)
		if _funnel != null:
			_funnel.position.y = 0.0 if ph == "active" else 14.0

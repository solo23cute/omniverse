extends Node
## GameState — autoload singleton for the Armyverse Godot port.
## Holds the world data (res://data/districts.json, converted from the web
## build's js/districts.js + js/gangs.js), the player's stats, the GTA 1/2
## score-combo core loop, per-gang respect, wanted level, the day clock,
## quality tier and save/load. Single-player only — everything is local.

signal stats_changed
signal toast(text: String, kind: String)
signal wanted_changed(level: int)
signal district_changed(district: Dictionary)

const SAVE_PATH := "user://armyverse_save.json"
const DATA_PATH := "res://data/districts.json"

var data: Dictionary = {}
var districts: Array = []            # Array of Dictionary
var district_by_id: Dictionary = {}  # id -> Dictionary
var building_types: Dictionary = {}
var gangs: Array = []
var radio_stations: Array = []

# --- player stats (saved) ---
var player_name := "Solo"
var model_choice := "woman"          # "woman" | "man"
var money := 500
var fitness := 0.35                  # 0..1, grows at the gym, drives body scale
var respect: Dictionary = {}         # gang/faction id -> -100..100
var properties_owned := 0
var businesses_owned := 0
var jobs_done := 0
var bear_tokens := 0
var total_score := 0

# --- run-time state (not all saved) ---
var wanted := 0                      # 0..5 stars
var combo_score := 0                 # current combo chain points
var combo_mult := 1.0                # multiplier, grows while busy
var combo_timer := 0.0               # seconds left before the combo banks/decays
var day_time := 10.0                 # hour of day 0..24
var day_length := 600.0              # seconds per full day
var radio_index := 6                 # Bear Den Radio by default
var quality := "Auto"                # Auto | HD | Mobile
var quality_effective := "HD"
var current_district: Dictionary = {}
var touch_move := Vector2.ZERO       # virtual joystick output (HUD writes)
var touch_run := false
var in_interior := false
var driving := false

# --- detail pass: transit + real-world events (runtime, not saved) ---
var player_position := Vector3.ZERO # main.gd refreshes this every frame
var riding_train = null            # ArmyTransit.ArmyTrain while riding, else null
var in_subway := false             # player is in the underground halls
var flood_heights: Dictionary = {} # district id -> current flood depth (m)
var evacuated_districts: Array = [] # districts NPCs/traffic have cleared out of
var _alert: Dictionary = {}        # {title, body, urgent} — HUD polls this

func flood_height_at(pos: Vector3) -> float:
	var d := district_at(pos)
	if d.is_empty():
		return 0.0
	return float(flood_heights.get(str(d.get("id", "")), 0.0))

func show_alert(title: String, body: String, urgent: bool = true) -> void:
	_alert = {"title": title, "body": body, "urgent": urgent}

func clear_alert() -> void:
	_alert = {}

func alert_data() -> Dictionary:
	return _alert

var loaded_save := false
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	rng.seed = 20261225
	_load_data()
	_load_save()
	_resolve_quality()

func _load_data() -> void:
	var f := FileAccess.open(DATA_PATH, FileAccess.READ)
	if f == null:
		push_error("GameState: cannot open " + DATA_PATH)
		return
	data = JSON.parse_string(f.get_as_text())
	districts = data.get("districts", [])
	building_types = data.get("building_types", {})
	gangs = data.get("gangs", [])
	radio_stations = data.get("radio", [])
	for d in districts:
		district_by_id[d["id"]] = d
	for g in gangs:
		if not respect.has(g["id"]):
			respect[g["id"]] = 10 if g.get("home", false) else 0

func district_at(pos: Vector3) -> Dictionary:
	# Districts are pitch-sized squares centred on (x, z) in the data file.
	var pitch: float = data.get("pitch", 150)
	var best: Dictionary = {}
	var best_d := 1e18
	for d in districts:
		var dx: float = absf(pos.x - float(d["x"]))
		var dz: float = absf(pos.z - float(d["z"]))
		if dx <= pitch * 0.5 and dz <= pitch * 0.5:
			return d
		var dd := dx * dx + dz * dz
		if dd < best_d:
			best_d = dd
			best = d
	return best

func gang_name(gang_id) -> String:
	if gang_id == null or str(gang_id) == "":
		return "Contested"
	for g in gangs:
		if g["id"] == gang_id:
			return g["name"]
	return "Contested"

func gang_colors(gang_id) -> Array:
	for g in gangs:
		if g["id"] == gang_id:
			return g.get("colors", ["#ffffff", "#222222"])
	return ["#888888", "#222222"]

# ---------------------------------------------------------------- core loop
## Every money-earning or chaotic act feeds the combo: points land in the
## chain, the multiplier grows, and when the timer runs out the chain banks
## into money + total score (GTA 1/2 spine, per FEATURES-BY-GAME.md).
func add_combo(points: int, why: String) -> void:
	combo_score += int(points * combo_mult)
	combo_mult = minf(combo_mult + 0.25, 8.0)
	combo_timer = 20.0
	if why != "":
		emit_toast("+%d  %s  (x%.1f)" % [points, why, combo_mult], "score")
	stats_changed.emit()

func bank_combo() -> void:
	if combo_score <= 0:
		return
	money += combo_score
	total_score += combo_score
	emit_toast("Combo banked: $%d" % combo_score, "money")
	combo_score = 0
	combo_mult = 1.0
	stats_changed.emit()

func add_money(amount: int, why: String = "") -> void:
	money += amount
	if why != "":
		emit_toast(("%+$%d  %s" if amount >= 0 else "-$%d  %s") % [absi(amount), why], "money")
	stats_changed.emit()

func add_respect(who: String, amount: int, why: String = "") -> void:
	if who == "":
		return
	respect[who] = clampi(int(respect.get(who, 0)) + amount, -100, 100)
	if why != "":
		emit_toast("Respect %+d — %s" % [amount, why], "respect")
	stats_changed.emit()

func set_wanted(level: int, why: String = "") -> void:
	var nl := clampi(level, 0, 5)
	if nl == wanted:
		return
	wanted = nl
	wanted_changed.emit(wanted)
	if wanted > 0:
		emit_toast("📻 Scanner: suspect reported — %s" % (why if why != "" else "trouble in the streets"), "scanner")
	stats_changed.emit()

func add_wanted(amount: int, why: String = "") -> void:
	set_wanted(wanted + amount, why)

var _wanted_decay := 0.0

func _process(delta: float) -> void:
	day_time = fmod(day_time + delta * 24.0 / day_length, 24.0)
	if combo_timer > 0.0:
		combo_timer -= delta
		if combo_timer <= 0.0:
			bank_combo()
	if wanted > 0:
		_wanted_decay += delta
		if _wanted_decay > 45.0:
			_wanted_decay = 0.0
			set_wanted(wanted - 1)
			if wanted == 0:
				emit_toast("📻 Scanner: suspect lost. Streets are quiet.", "scanner")

func emit_toast(text: String, kind: String = "info") -> void:
	toast.emit(text, kind)

# ------------------------------------------------------------------ quality
func _resolve_quality() -> void:
	if quality == "HD":
		quality_effective = "HD"
	elif quality == "Mobile":
		quality_effective = "Mobile"
	else: # Auto: HD on capable screens, Mobile on small/low-density ones
		var screen := DisplayServer.screen_get_size()
		quality_effective = "HD" if screen.x >= 1200 else "Mobile"

func cycle_quality() -> String:
	quality = {"Auto": "HD", "HD": "Mobile", "Mobile": "Auto"}[quality]
	_resolve_quality()
	_apply_render_scale()
	return quality

func _apply_render_scale() -> void:
	get_viewport().scaling_3d_scale = 1.0 if quality_effective == "HD" else 0.8

# --------------------------------------------------------------------- save
func save_game() -> void:
	var s := {
		"player_name": player_name, "model_choice": model_choice,
		"money": money, "fitness": fitness, "respect": respect,
		"properties_owned": properties_owned, "businesses_owned": businesses_owned,
		"jobs_done": jobs_done, "bear_tokens": bear_tokens,
		"total_score": total_score, "day_time": day_time, "quality": quality,
	}
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(s))
	emit_toast("Game saved.", "info")

func _load_save() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if f == null:
		return
	var s = JSON.parse_string(f.get_as_text())
	if typeof(s) != TYPE_DICTIONARY:
		return
	loaded_save = true
	player_name = s.get("player_name", player_name)
	model_choice = s.get("model_choice", model_choice)
	money = int(s.get("money", money))
	fitness = float(s.get("fitness", fitness))
	respect = s.get("respect", respect)
	properties_owned = int(s.get("properties_owned", 0))
	businesses_owned = int(s.get("businesses_owned", 0))
	jobs_done = int(s.get("jobs_done", 0))
	bear_tokens = int(s.get("bear_tokens", 0))
	total_score = int(s.get("total_score", 0))
	day_time = float(s.get("day_time", day_time))
	quality = s.get("quality", quality)

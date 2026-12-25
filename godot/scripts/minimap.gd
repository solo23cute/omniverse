class_name ArmyMinimap
extends Control
## Minimap for the Godot port: the current area's districts as
## accent-coloured blocks (mainland grid / time cluster / planet row),
## roads in dark grey, the player as a white dot with a facing tick, and
## the active job target as a gold diamond. Redraws a few times a second.

var player: Node3D
var job_target := Vector3.INF

func _ready() -> void:
	custom_minimum_size = Vector2(168, 168)
	mouse_filter = MOUSE_FILTER_IGNORE

func _process(_delta: float) -> void:
	queue_redraw()

func _draw() -> void:
	if player == null or GameState.districts.is_empty():
		return
	var area := str(GameState.current_district.get("area", "mainland"))
	var rects: Array = []
	var minx := 1e9
	var minz := 1e9
	var maxx := -1e9
	var maxz := -1e9
	for d in GameState.districts:
		if str(d.get("area", "")) != area:
			continue
		rects.append(d)
		minx = minf(minx, float(d["x"]) - 75)
		maxx = maxf(maxx, float(d["x"]) + 75)
		minz = minf(minz, float(d["z"]) - 75)
		maxz = maxf(maxz, float(d["z"]) + 75)
	if rects.is_empty():
		return
	var span := maxf(maxx - minx, maxz - minz)
	var to_map := func(p: Vector3) -> Vector2:
		return Vector2((p.x - minx) / span, (p.z - minz) / span) * size
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.02, 0.03, 0.06, 0.82), true)
	for d in rects:
		var c: Color = Army.col(d.get("look", {}).get("accent"), Color(0.35, 0.4, 0.5))
		var tl: Vector2 = to_map.call(Vector3(float(d["x"]) - 75, 0, float(d["z"]) - 75))
		var br: Vector2 = to_map.call(Vector3(float(d["x"]) + 75, 0, float(d["z"]) + 75))
		draw_rect(Rect2(tl, br - tl), c.darkened(0.45), true)
		draw_rect(Rect2(tl, br - tl), c, false, 1.0)
		# cross roads
		var mid: Vector2 = to_map.call(Vector3(float(d["x"]), 0, float(d["z"])))
		draw_line(Vector2(tl.x, mid.y), Vector2(br.x, mid.y), Color(0.1, 0.1, 0.12), 2.0)
		draw_line(Vector2(mid.x, tl.y), Vector2(mid.x, br.y), Color(0.1, 0.1, 0.12), 2.0)
	var pp: Vector2 = to_map.call(player.global_position)
	draw_circle(pp, 4.0, Color(1, 1, 1))
	var fwd: Vector3 = -player.global_transform.basis.z
	draw_line(pp, pp + Vector2(fwd.x, fwd.z) * 9.0, Color(1, 1, 1), 2.0)
	if job_target != Vector3.INF:
		var jp: Vector2 = to_map.call(job_target)
		draw_circle(jp, 4.5, Color(1.0, 0.8, 0.2))
		draw_circle(jp, 2.0, Color(0.2, 0.15, 0.0))
	draw_string(get_theme_default_font(), Vector2(6, 14), "N ↑  " + area.to_upper(),
		HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1, 1, 1, 0.85))

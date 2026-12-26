class_name ArmyMapView
extends Control
## Draws Armyverse's map (model from ArmyMapData) as flat, clean
## cartography: deep-blue water, tinted district land with pale edges,
## cased road lines, the Causeway/harbour bridges, the El and subway
## lines, and original primitive glyphs for stations, home and portals.
## All drawing code and glyphs are original to this project.
##
## One class, three layers:
## - "base":    static layers only — the minimap renders this into a
##              SubViewport ONCE per area/position change (never per
##              frame) and shows it as a texture.
## - "dynamic": player arrow + job target only — cheap, redrawn a few
##              times a second over the minimap texture.
## - "full":    the full-screen map (M key): base + dynamic + labels +
##              legend, drawn directly and redrawn ONLY on open, area
##              switch, resize, pan or zoom — no per-frame cost.
##
## Transforms: "fit" (whole area fitted, used by full) or "local"
## (player-centred at fixed_scale px per metre, used by the minimap).

signal close_requested

var layer := "full"
var model: Dictionary = {}
var area := ""
# local transform state (minimap)
var center_world := Vector2.ZERO
var fixed_scale := 0.0
# dynamic layer state
var player_pos := Vector3.INF
var player_heading := 0.0   # radians, screen-space (atan2 of facing x/z)
var job_target := Vector3.INF
var show_labels := false
# full-map view state
var zoom := 1.0
var pan := Vector2.ZERO
var _dragging := false
var _font: Font

func _ready() -> void:
	_font = get_theme_default_font()
	if layer == "full":
		mouse_filter = MOUSE_FILTER_STOP
		_build_chrome()
	else:
		mouse_filter = MOUSE_FILTER_IGNORE

# ------------------------------------------------------------ full chrome
func _build_chrome() -> void:
	var tabs := HBoxContainer.new()
	tabs.set_anchors_preset(Control.PRESET_CENTER_TOP)
	tabs.position = Vector2(-190, 14)
	tabs.add_theme_constant_override("separation", 8)
	add_child(tabs)
	for a in ["mainland", "time", "planet"]:
		var b := Button.new()
		b.text = ArmyMapData.area_name(a)
		b.custom_minimum_size = Vector2(124, 36)
		var captured: String = a
		b.pressed.connect(func() -> void: set_area(captured))
		tabs.add_child(b)
	var close_b := Button.new()
	close_b.text = "✕ Close (M)"
	close_b.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	close_b.position = Vector2(-128, 14)
	close_b.custom_minimum_size = Vector2(114, 36)
	close_b.pressed.connect(func() -> void: close_requested.emit())
	add_child(close_b)

func set_area(a: String) -> void:
	area = a
	model = ArmyMapData.build(a)
	zoom = 1.0
	pan = Vector2.ZERO
	queue_redraw()

# -------------------------------------------------------------- transform
## Returns {origin, scale}: view_px = origin + (world_xz - bounds.min) * scale
func _xform() -> Dictionary:
	var b: Rect2 = model.get("bounds", Rect2())
	if layer == "full":
		var fit := minf(size.x / maxf(b.size.x, 1.0), size.y / maxf(b.size.y, 1.0)) * 0.94
		var sc := fit * zoom
		var origin := (size - b.size * sc) * 0.5 + pan
		return {"origin": origin, "scale": sc}
	# local (minimap base/dynamic): player at the centre
	var sc := fixed_scale
	var c: Vector2 = center_world - b.position
	return {"origin": size * 0.5 - c * sc, "scale": sc}

func w2m(xf: Dictionary, w: Vector2) -> Vector2:
	var b: Rect2 = model.get("bounds", Rect2())
	return xf["origin"] + (w - b.position) * float(xf["scale"])

# ---------------------------------------------------------------- drawing
func _draw() -> void:
	if model.is_empty() or (model["districts"] as Array).is_empty():
		return
	var xf := _xform()
	if layer != "dynamic":
		_draw_base(xf)
	if layer != "base":
		_draw_dynamic(xf)
	if layer == "full":
		_draw_legend()

func _draw_base(xf: Dictionary) -> void:
	var sc := float(xf["scale"])
	# water everywhere first — land is only where districts are
	draw_rect(Rect2(Vector2.ZERO, size), ArmyMapData.WATER, true)
	for d in model["districts"]:
		var r: Rect2 = d["rect"]
		var tl := w2m(xf, r.position)
		var br := w2m(xf, r.position + r.size)
		var pr := Rect2(tl, br - tl)
		# shallow-water shelf hugging the land
		draw_rect(pr.grow(9.0 * sc), ArmyMapData.SHALLOW, true)
	for d in model["districts"]:
		var r: Rect2 = d["rect"]
		var tl := w2m(xf, r.position)
		var br := w2m(xf, r.position + r.size)
		var pr := Rect2(tl, br - tl)
		draw_rect(pr, d["tint"], true)
		if bool(d["coast"]):
			draw_rect(pr.grow(-2.0), ArmyMapData.COAST_SAND, false, 1.5)
		draw_rect(pr, ArmyMapData.LAND_EDGE, false, 1.0)
	# roads (casing pass, then surface pass, so joins stay clean)
	for pass_i in 2:
		for r in model["roads"]:
			var w := _road_width(r, sc)
			var col := ArmyMapData.ROAD_CASING
			if pass_i == 1:
				col = ArmyMapData.ROAD_BRIDGE if bool(r["bridge"]) else \
					(ArmyMapData.ROAD_MAJOR if bool(r["major"]) else ArmyMapData.ROAD_MINOR)
			else:
				w += 1.6
			draw_line(w2m(xf, r["a"]), w2m(xf, r["b"]), col, w)
	# transit lines
	for t in model["transit"]:
		var pts: PackedVector2Array = t["points"]
		var col: Color = ArmyMapData.EL_COLOR if t["kind"] == "el" else ArmyMapData.SUBWAY_COLOR
		for i in pts.size() - 1:
			var a := w2m(xf, pts[i])
			var b := w2m(xf, pts[i + 1])
			if t["kind"] == "subway":
				_draw_dashed(a, b, ArmyMapData.ROAD_CASING, 4.4, 7.0, 5.0)
				_draw_dashed(a, b, col, 2.6, 7.0, 5.0)
			else:
				draw_line(a, b, ArmyMapData.ROAD_CASING, 4.4)
				draw_line(a, b, col, 2.6)
	# markers + labels
	_draw_markers(xf)
	if show_labels or layer == "full":
		_draw_labels(xf)

func _road_width(r: Dictionary, sc: float) -> float:
	# cartographic widths: real road width (12 m major / 8 m minor)
	# thinned so the fitted full map stays readable
	var world_w := 12.0 if bool(r["major"]) else 8.0
	return clampf(world_w * sc * 0.55, 1.1, 7.0)

func _draw_dashed(a: Vector2, b: Vector2, col: Color, width: float, dash: float, gap: float) -> void:
	var total := a.distance_to(b)
	if total < 0.01:
		return
	var dir := (b - a) / total
	var t := 0.0
	while t < total:
		var t2 := minf(t + dash, total)
		draw_line(a + dir * t, a + dir * t2, col, width)
		t = t2 + gap

func _draw_markers(xf: Dictionary) -> void:
	for t in model["transit"]:
		var col: Color = ArmyMapData.EL_COLOR if t["kind"] == "el" else ArmyMapData.SUBWAY_COLOR
		for s in t["stations"]:
			_station_glyph(w2m(xf, s["pos"]), col)
	for p in model["portals"]:
		_portal_glyph(w2m(xf, p["pos"]))
	if bool(model.get("has_home", false)):
		_home_glyph(w2m(xf, model["home_pos"]))

## Station: white ring, dark core, line-coloured centre dot.
func _station_glyph(p: Vector2, col: Color) -> void:
	draw_circle(p, 6.5, ArmyMapData.ROAD_CASING)
	draw_circle(p, 5.2, Color(0.95, 0.96, 0.98))
	draw_circle(p, 2.6, col)

## Home: little house silhouette (square body + triangle roof) in gold.
func _home_glyph(p: Vector2) -> void:
	var body := PackedVector2Array([p + Vector2(-5, 1), p + Vector2(5, 1), p + Vector2(5, 7), p + Vector2(-5, 7)])
	var roof := PackedVector2Array([p + Vector2(-6.5, 1.5), p + Vector2(6.5, 1.5), p + Vector2(0, -6)])
	draw_colored_polygon(body, ArmyMapData.ROAD_CASING)
	draw_colored_polygon(roof, ArmyMapData.ROAD_CASING)
	var inner_body := PackedVector2Array([p + Vector2(-3.4, 2.2), p + Vector2(3.4, 2.2), p + Vector2(3.4, 5.8), p + Vector2(-3.4, 5.8)])
	var inner_roof := PackedVector2Array([p + Vector2(-4.8, 1.2), p + Vector2(4.8, 1.2), p + Vector2(0, -4.2)])
	draw_colored_polygon(inner_body, ArmyMapData.HOME_COLOR)
	draw_colored_polygon(inner_roof, ArmyMapData.HOME_COLOR)

## Portal: violet ring with a bright core.
func _portal_glyph(p: Vector2) -> void:
	draw_arc(p, 6.0, 0.0, TAU, 24, ArmyMapData.PORTAL_COLOR, 2.2)
	draw_circle(p, 2.0, ArmyMapData.PORTAL_COLOR)

func _draw_labels(xf: Dictionary) -> void:
	if _font == null:
		_font = get_theme_default_font()
	for d in model["districts"]:
		var r: Rect2 = d["rect"]
		var tl := w2m(xf, r.position)
		var br := w2m(xf, r.position + r.size)
		var w := br.x - tl.x
		if w < 64.0:
			continue
		var fs := int(clampf(w * 0.105, 9.0, 21.0))
		var text := str(d["name"]).to_upper()
		var tw := _font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var pos := Vector2((tl.x + br.x) * 0.5 - tw * 0.5, (tl.y + br.y) * 0.5 + fs * 0.35)
		draw_string(_font, pos + Vector2(1, 1), text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(0, 0, 0, 0.55))
		draw_string(_font, pos, text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(1, 1, 1, 0.88))

func _draw_dynamic(xf: Dictionary) -> void:
	# job target: gold diamond, clamped to the view edge when off-screen
	if job_target != Vector3.INF:
		var jp := w2m(xf, Vector2(job_target.x, job_target.z))
		var clamped := Vector2(clampf(jp.x, 12.0, size.x - 12.0), clampf(jp.y, 12.0, size.y - 12.0))
		_diamond(clamped, 6.0, Color(1.0, 0.8, 0.2))
	# player arrow: white wedge with dark outline, rotated to facing
	if player_pos != Vector3.INF:
		var pp := w2m(xf, Vector2(player_pos.x, player_pos.z))
		var pts := PackedVector2Array()
		for v in [Vector2(0, -9), Vector2(6, 7), Vector2(0, 3.5), Vector2(-6, 7)]:
			pts.append(pp + v.rotated(player_heading))
		var outline := PackedVector2Array(pts)
		outline.append(pts[0])
		draw_colored_polygon(pts, Color(1, 1, 1))
		draw_polyline(outline, ArmyMapData.ROAD_CASING, 1.6)

func _diamond(p: Vector2, r: float, col: Color) -> void:
	var pts := PackedVector2Array([p + Vector2(0, -r), p + Vector2(r, 0), p + Vector2(0, r), p + Vector2(-r, 0)])
	draw_colored_polygon(pts, col)
	var ring := PackedVector2Array(pts)
	ring.append(pts[0])
	draw_polyline(ring, ArmyMapData.ROAD_CASING, 1.4)

func _draw_legend() -> void:
	if _font == null:
		_font = get_theme_default_font()
	var x := 16.0
	var y := size.y - 118.0
	draw_rect(Rect2(x - 8, y - 20, 196, 128), Color(0.02, 0.03, 0.05, 0.78), true)
	draw_rect(Rect2(x - 8, y - 20, 196, 128), ArmyMapData.LAND_EDGE, false, 1.0)
	var title := ArmyMapData.area_name(area).to_upper() + "  ·  " + str((model["districts"] as Array).size()) + " DISTRICTS"
	draw_string(_font, Vector2(x, y), title, HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(1, 1, 1, 0.95))
	var rows := [
		[ArmyMapData.ROAD_MAJOR, "Roads"],
		[ArmyMapData.EL_COLOR, "El line — Liberty Coast"],
		[ArmyMapData.SUBWAY_COLOR, "Subway Line A"],
		[ArmyMapData.HOME_COLOR, "Home — Port Solara"],
		[ArmyMapData.PORTAL_COLOR, "Portal"],
	]
	var ry := y + 22.0
	for row in rows:
		draw_line(Vector2(x, ry - 4), Vector2(x + 22, ry - 4), row[0], 3.0)
		draw_string(_font, Vector2(x + 30, ry), row[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(1, 1, 1, 0.85))
		ry += 19.0
	draw_string(_font, Vector2(x, ry + 2), "Drag to pan · wheel to zoom · M closes",
		HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1, 1, 1, 0.55))

# ------------------------------------------------------------------ input
func _gui_input(event: InputEvent) -> void:
	if layer != "full":
		return
	if event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_WHEEL_UP and mb.pressed:
			zoom = clampf(zoom * 1.12, 1.0, 8.0)
			queue_redraw()
		elif mb.button_index == MOUSE_BUTTON_WHEEL_DOWN and mb.pressed:
			zoom = clampf(zoom / 1.12, 1.0, 8.0)
			queue_redraw()
		elif mb.button_index == MOUSE_BUTTON_LEFT and mb.double_click:
			zoom = 1.0
			pan = Vector2.ZERO
			queue_redraw()
		elif mb.button_index == MOUSE_BUTTON_LEFT:
			_dragging = mb.pressed
	elif event is InputEventMouseMotion and _dragging:
		pan += (event as InputEventMouseMotion).relative
		queue_redraw()

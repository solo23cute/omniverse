class_name ArmyMinimap
extends Control
## Minimap for the Godot port — same cartography as the full-screen map
## (map_view.gd / map_data.gd): real roads, water, district tints,
## bridges and transit lines drawn from the world data, centred on the
## player, north-up, with a facing arrow and the job target as a gold
## diamond (clamped to the edge when it is off-view).
##
## Performance: the static base (land/water/roads/transit/markers) is
## rendered ONCE into a SubViewport texture per area or >30 m of player
## movement — never per frame. Only the tiny dynamic overlay (arrow +
## target) redraws, throttled to ~10 times a second.

const VIEW_RADIUS := 260.0     # metres from the player to the map edge
const RENDER_SIZE := 336       # base texture px (2x display, downscaled)
const RERENDER_DIST := 30.0

var player: Node3D
var job_target := Vector3.INF

var _vp: SubViewport
var _base: ArmyMapView
var _tex: TextureRect
var _overlay: ArmyMapView
var _area := ""
var _center := Vector2(1e18, 1e18)
var _overlay_t := 0.0

func _ready() -> void:
	custom_minimum_size = Vector2(168, 168)
	mouse_filter = MOUSE_FILTER_IGNORE
	clip_contents = true
	_vp = SubViewport.new()
	_vp.size = Vector2i(RENDER_SIZE, RENDER_SIZE)
	_vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	add_child(_vp)
	_base = ArmyMapView.new()
	_base.layer = "base"
	_base.set_anchors_preset(Control.PRESET_FULL_RECT)
	_vp.add_child(_base)
	_tex = TextureRect.new()
	_tex.texture = _vp.get_texture()
	_tex.set_anchors_preset(Control.PRESET_FULL_RECT)
	_tex.stretch_mode = TextureRect.STRETCH_SCALE
	# without this the 336px texture's own size becomes the rect's minimum
	# size and the minimap shows only the texture's top-left quarter
	_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_tex.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(_tex)
	_overlay = ArmyMapView.new()
	_overlay.layer = "dynamic"
	_overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_overlay)

func current_area() -> String:
	return _area

func base_rendered() -> bool:
	return _area != "" and not _base.model.is_empty()

func _process(delta: float) -> void:
	if player == null or GameState.districts.is_empty():
		return
	var area := str(GameState.current_district.get("area", "mainland"))
	var c := Vector2(player.global_position.x, player.global_position.z)
	if area != _area or c.distance_to(_center) > RERENDER_DIST:
		_area = area
		_center = c
		_base.model = ArmyMapData.build(area)
		_base.area = area
		_base.center_world = c
		_base.fixed_scale = float(RENDER_SIZE) / (VIEW_RADIUS * 2.0)
		_base.queue_redraw()
		_vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	_overlay_t -= delta
	if _overlay_t <= 0.0:
		_overlay_t = 0.1
		_overlay.model = _base.model
		_overlay.area = area
		_overlay.center_world = c
		_overlay.fixed_scale = size.x / (VIEW_RADIUS * 2.0)
		_overlay.player_pos = player.global_position
		var fwd: Vector3 = -player.global_transform.basis.z
		# map x = world x, map y = world z; facing -z (north) = screen up
		_overlay.player_heading = atan2(fwd.x, -fwd.z)
		_overlay.job_target = job_target
		_overlay.queue_redraw()

func _draw() -> void:
	# frame + north tag over the map texture
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.85, 0.9, 0.95, 0.5), false, 1.5)
	draw_string(get_theme_default_font(), Vector2(6, 14), "N ↑",
		HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1, 1, 1, 0.9))

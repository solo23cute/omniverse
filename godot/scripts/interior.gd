class_name InteriorRoom
extends Node3D
## Enterable building interiors for the Godot port. ONE shared room lives
## far under the world (y = -300) and is re-dressed per building kind —
## counter, themed props, a clerk, and the action the web build's
## BUILDING_TYPES table promises (shop / eat / bank / heal / train / job /
## repair / sell...). Interiors are deliberately simple in this pass:
## one room, honest props, full systems wired. Multi-room interiors are a
## later pass (see docs/GODOT-MIGRATION.md).

signal request_job(from_district_id: String)
signal request_respray

const ORIGIN := Vector3(0, -300, 0)
var props_root: Node3D
var clerk: Node3D
var shell_body: StaticBody3D # kept so per-kind props (club stage) can add colliders
var current: Dictionary = {}        # the building we're inside
var current_district: Dictionary = {}
var return_pos := Vector3.ZERO
var actions: Array = []             # [{id, label}]

func _ready() -> void:
	position = ORIGIN
	_build_shell()
	props_root = Node3D.new()
	add_child(props_root)

func _build_shell() -> void:
	var floor_mat := Army.pbr("concrete", Color(0.72, 0.68, 0.62), Vector3(8, 6, 8))
	Army.box(self, Vector3(26, 0.2, 19), Vector3(0, -0.1, 0), floor_mat)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	shell_body = body
	# GROUND-COLLISION FIX (Solo, 2026-12-30): the floor collider
	# topped out 0.05 UNDER the visible floor (centre -0.55); centre
	# -0.50 puts its top exactly at the floor surface (0.0).
	Army.collide(body, Vector3(26, 1, 19), Vector3(0, -0.50, 0))
	var wall := Army.plain(Color(0.78, 0.74, 0.70), 0.9)
	Army.box(self, Vector3(26, 4.4, 0.4), Vector3(0, 2.2, -9.5), wall)
	Army.collide(body, Vector3(26, 4.4, 0.4), Vector3(0, 2.2, -9.5))
	Army.box(self, Vector3(26, 4.4, 0.4), Vector3(0, 2.2, 9.5), wall)
	Army.collide(body, Vector3(26, 4.4, 0.4), Vector3(0, 2.2, 9.5))
	Army.box(self, Vector3(0.4, 4.4, 19), Vector3(-13, 2.2, 0), wall)
	Army.collide(body, Vector3(0.4, 4.4, 19), Vector3(-13, 2.2, 0))
	Army.box(self, Vector3(0.4, 4.4, 19), Vector3(13, 2.2, 0), wall)
	Army.collide(body, Vector3(0.4, 4.4, 19), Vector3(13, 2.2, 0))
	# warm ceiling light
	var omni := OmniLight3D.new()
	omni.position = Vector3(0, 3.8, 0)
	omni.light_color = Color(1.0, 0.9, 0.78)
	omni.light_energy = 1.6
	omni.omni_range = 16.0
	add_child(omni)
	# exit door glow on the south wall
	Army.box(self, Vector3(1.6, 2.6, 0.15), Vector3(0, 1.3, 9.25), Army.emissive(Color(0.3, 0.9, 0.6), 0.8))

func enter(building: Dictionary, district: Dictionary, p_return: Vector3, player: Node3D) -> void:
	current = building
	current_district = district
	return_pos = p_return
	for c in props_root.get_children():
		c.queue_free()
	if clerk:
		clerk.queue_free()
		clerk = null
	var kind := str(building.get("kind", "home"))
	_dress(kind, district)
	# clerk behind the counter (a real human model, standing)
	var packed: PackedScene = load("res://assets/models/human-man.glb" if hash(kind) % 2 == 0 else "res://assets/models/human-woman.glb")
	if packed:
		clerk = packed.instantiate()
		clerk.position = Vector3(0, 0, -6.4)
		clerk.rotation.y = PI
		props_root.add_child(clerk)
		var ap := _find_anim(clerk)
		if ap:
			ap.play("Idle")
		# Character pass: clerks get the skin system like everyone else.
		var mi := _find_mesh(clerk)
		if mi:
			Army.humanize(mi)
	Army.label3d(props_root, str(building.get("bname", "Somewhere")), Vector3(0, 3.6, -9.2), 84,
		Army.col(district.get("look", {}).get("accent"), Color(1, 0.9, 0.6)), 0.008)
	player.global_position = ORIGIN + Vector3(0, 0.1, 6.5)
	if player is ArmyPlayer:
		(player as ArmyPlayer).yaw = PI # face the counter
	GameState.in_interior = true
	actions = _actions_for(kind)
	GameState.emit_toast("🚪 %s — %s" % [str(building.get("bname", "")), str(district.get("name", ""))], "info")

func exit(player: Node3D) -> void:
	player.global_position = return_pos + Vector3(0, 0.1, 0)
	GameState.in_interior = false
	current = {}

func _find_anim(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var f := _find_anim(c)
		if f:
			return f
	return null

func _find_mesh(n: Node) -> MeshInstance3D:
	if n is MeshInstance3D and n.mesh != null and n.mesh.get_surface_count() > 1:
		return n
	for c in n.get_children():
		var f := _find_mesh(c)
		if f:
			return f
	return null

func _dress(kind: String, _district: Dictionary) -> void:
	var counter_mat := Army.plain(Color(0.45, 0.32, 0.20), 0.7)
	Army.box(props_root, Vector3(7, 1.05, 1.1), Vector3(0, 0.52, -5.4), counter_mat)
	match kind:
		"store", "pawn", "laundromat":
			for i in 4:
				Army.box(props_root, Vector3(3.6, 2.2, 0.7), Vector3(-9.5 + i * 6.2, 1.1, -8.6),
					Army.plain(Color(0.6, 0.62, 0.66), 0.5, 0.4))
				for s in 3:
					Army.box(props_root, Vector3(3.2, 0.16, 0.6), Vector3(-9.5 + i * 6.2, 0.7 + s * 0.65, -8.5),
						Army.plain(Color(0.85, 0.5 + 0.1 * s, 0.3), 0.6))
		"diner", "bar":
			for i in 4:
				Army.cyl(props_root, 1.0, 1.0, 0.12, Vector3(-8 + i * 5.2, 0.78, -2.5), Army.plain(Color(0.9, 0.88, 0.85), 0.4))
				Army.cyl(props_root, 0.12, 0.12, 0.78, Vector3(-8 + i * 5.2, 0.39, -2.5), Army.plain(Color(0.3, 0.3, 0.32), 0.5, 0.6))
		"bank", "lender":
			var vault := MeshInstance3D.new()
			var cm := CylinderMesh.new()
			cm.top_radius = 1.7
			cm.bottom_radius = 1.7
			cm.height = 0.5
			vault.mesh = cm
			vault.rotation.x = PI * 0.5
			vault.position = Vector3(-9.5, 2.0, -9.1)
			vault.material_override = Army.plain(Color(0.55, 0.58, 0.62), 0.3, 0.85)
			props_root.add_child(vault)
			for i in 3:
				Army.box(props_root, Vector3(1.1, 0.55, 0.7), Vector3(6.5 + i * 1.5, 0.28, -8.4),
					Army.plain(Color(0.25, 0.55, 0.30), 0.6)) # cash stacks
		"gym":
			for i in 4:
				Army.box(props_root, Vector3(3.4, 0.35, 1.1), Vector3(-8.5 + i * 5.6, 0.5, -3.0),
					Army.plain(Color(0.16, 0.16, 0.20), 0.6)) # benches
				Army.box(props_root, Vector3(0.5, 0.5, 1.7), Vector3(-10.1 + i * 5.6, 0.95, -3.0),
					Army.plain(Color(0.35, 0.35, 0.38), 0.4, 0.7)) # racked weights
			Army.label3d(props_root, "BEAR DEN TRAINING FLOOR", Vector3(0, 3.4, -9.2), 64, Color(1, 0.4, 0.4), 0.007)
		"clinic":
			for i in 3:
				Army.box(props_root, Vector3(3.2, 0.7, 1.4), Vector3(-8 + i * 7.5, 0.35, -3.2),
					Army.plain(Color(0.92, 0.93, 0.95), 0.5)) # beds
			Army.box(props_root, Vector3(0.9, 2.4, 0.15), Vector3(9.5, 2.2, -9.2), Army.emissive(Color(0.9, 0.15, 0.2), 1.2))
			Army.box(props_root, Vector3(2.4, 0.9, 0.15), Vector3(9.5, 2.2, -9.2), Army.emissive(Color(0.9, 0.15, 0.2), 1.2))
		"garage":
			Army.box(props_root, Vector3(4.6, 1.3, 2.0), Vector3(-6.5, 0.65, -3.0), Army.plain(Color(0.55, 0.12, 0.14), 0.4, 0.4))
			for i in 3:
				Army.cyl(props_root, 0.42, 0.42, 0.3, Vector3(6.5 + i * 1.1, 0.15 + (i % 2) * 0.32, -3.4),
					Army.plain(Color(0.05, 0.05, 0.05), 0.9))
		"club":
			Army.box(props_root, Vector3(9, 0.25, 7), Vector3(0, 0.13, -2.0), Army.emissive(Color(0.8, 0.2, 0.9), 0.7))
			# GROUND-COLLISION FIX: the dance stage was visual-only —
			# dancers sank through it to the room floor. Collider
			# matches the visual box exactly (top 0.255).
			if shell_body:
				Army.collide(shell_body, Vector3(9, 0.25, 7), Vector3(0, 0.13, -2.0))
			for i in 3:
				var ball := MeshInstance3D.new()
				var sm := SphereMesh.new()
				sm.radius = 0.4
				sm.height = 0.8
				ball.mesh = sm
				ball.position = Vector3(-4 + i * 4.0, 3.6, -3.5)
				ball.material_override = Army.emissive(Color(0.4 + 0.2 * i, 0.3, 0.95), 2.2)
				props_root.add_child(ball)
		"museum":
			for i in 3:
				Army.box(props_root, Vector3(1.2, 2.6, 1.2), Vector3(-7 + i * 7.0, 1.3, -8.2),
					Army.plain(Color(0.75, 0.72, 0.68), 0.6))
				Army.box(props_root, Vector3(1.5, 0.25, 1.5), Vector3(-7 + i * 7.0, 2.75, -8.2),
					Army.plain(Color(0.8, 0.65, 0.3), 0.35, 0.8))
		_:
			# homes/apartments/offices: sofa + table + plant
			Army.box(props_root, Vector3(3.4, 0.8, 1.2), Vector3(-6.5, 0.4, -4.5), Army.plain(Color(0.55, 0.3, 0.3), 0.8))
			Army.box(props_root, Vector3(1.8, 0.45, 1.0), Vector3(-6.5, 0.22, -2.6), Army.plain(Color(0.4, 0.3, 0.2), 0.7))
			Army.cyl(props_root, 0.35, 0.28, 0.6, Vector3(8.5, 0.3, -4.0), Army.plain(Color(0.6, 0.35, 0.2), 0.8))
			Army.cyl(props_root, 0.65, 0.2, 1.1, Vector3(8.5, 1.1, -4.0), Army.plain(Color(0.25, 0.5, 0.25), 0.8))

func _actions_for(kind: String) -> Array:
	var a: Array = []
	match kind:
		"store":
			a = [{"id": "buy", "label": "Buy supplies — $25"}, {"id": "sell_goods", "label": "Sell goods — +$40"}]
		"diner":
			a = [{"id": "eat", "label": "Eat a full meal — $15"}]
		"bar":
			a = [{"id": "eat", "label": "Food & juice — $10"}, {"id": "chat", "label": "Chat with the regulars"}]
		"pawn":
			a = [{"id": "sell_goods", "label": "Pawn an item — +$60"}]
		"bank", "lender":
			a = [{"id": "deposit", "label": "Deposit (saves the game)"}, {"id": "rob", "label": "⚠ Rob it — big money, big heat"}]
		"office", "warehouse", "marina":
			a = [{"id": "job", "label": "Take a delivery job"}, {"id": "chat", "label": "Ask about work"}]
		"clinic":
			a = [{"id": "heal", "label": "Get patched up — $20 (heat fades faster)"}]
		"gym":
			a = [{"id": "train", "label": "Work out (fitness up, body grows)"}]
		"garage":
			a = [{"id": "respray", "label": "Respray — $100 (clears wanted)"}, {"id": "job", "label": "Take a delivery job"}]
		"club":
			a = [{"id": "dance", "label": "Dance — feed the combo"}]
		"hotel", "museum", "park", "plaza":
			a = [{"id": "chat", "label": "Look around & chat"}]
		_:
			a = [{"id": "chat", "label": "Talk"}]
	# any building can be bought (property ladder, FEATURES-BY-GAME P1)
	var price := 1500 + (absi(hash(str(current.get("bname", "")))) % 6000)
	a.append({"id": "buy_place", "label": "Buy this place — $%d (daily income)" % price, "price": price})
	return a

## Returns true if the action closed the interior.
func do_action(id: String, player: Node3D) -> bool:
	var kind := str(current.get("kind", ""))
	match id:
		"buy":
			if GameState.money >= 25:
				GameState.add_money(-25)
				GameState.add_combo(30, "supplied up")
			else:
				GameState.emit_toast("Not enough cash.", "info")
		"sell_goods":
			var gain := 60 if kind == "pawn" else 40
			GameState.add_money(gain)
			GameState.add_combo(35, "sold goods")
		"eat":
			var cost := 10 if kind == "bar" else 15
			if GameState.money >= cost:
				GameState.add_money(-cost)
				GameState.add_combo(25, "good food")
				GameState.fitness = clampf(GameState.fitness + 0.01, 0.0, 1.0)
			else:
				GameState.emit_toast("Not enough cash.", "info")
		"deposit":
			GameState.save_game()
		"rob":
			var take := 500 + (absi(hash(str(current.get("bname", "")))) % 700)
			GameState.add_money(take)
			GameState.add_combo(220, "bank job!")
			GameState.add_wanted(3, "robbery at %s" % str(current.get("bname", "the bank")))
			var g := str(current_district.get("gang", ""))
			if g != "":
				GameState.add_respect(g, -8, "you hit a bank on their turf")
			return true # you run
		"job":
			request_job.emit(str(current.get("district_id", "")))
			return true
		"heal":
			if GameState.money >= 20:
				GameState.add_money(-20)
				GameState.emit_toast("🩺 Patched up. The heat feels further away.", "info")
				if GameState.wanted > 0:
					GameState.set_wanted(GameState.wanted - 1)
			else:
				GameState.emit_toast("Not enough cash.", "info")
		"train":
			if player is ArmyPlayer:
				(player as ArmyPlayer).start_workout(4.0)
			GameState.emit_toast("💪 Training… feel the burn.", "info")
		"respray":
			if GameState.money >= 100:
				GameState.add_money(-100)
				request_respray.emit()
			else:
				GameState.emit_toast("Not enough cash.", "info")
		"dance":
			GameState.add_combo(60, "the club loves it")
			GameState.emit_toast("📱 LIVE @AurelioWatch: somebody is tearing up the dance floor…", "social")
		"buy_place":
			for act in actions:
				if act.get("id") == "buy_place":
					var price := int(act.get("price", 3000))
					if GameState.money >= price:
						GameState.add_money(-price)
						GameState.properties_owned += 1
						GameState.businesses_owned += 1
						GameState.emit_toast("🏠 You now own %s. It pays rent daily." % str(current.get("bname", "")), "money")
						var g2 := str(current_district.get("gang", ""))
						if g2 != "":
							GameState.add_respect(g2, 6, "property owner in %s" % str(current_district.get("name", "")))
					else:
						GameState.emit_toast("Not enough cash — $%d needed." % price, "info")
		"chat":
			var lines := [
				str(current_district.get("life", "Nice day in San Aurelio.")),
				str(current_district.get("vibe", "This place has a vibe.")),
				"Folks here talk about: %s." % str(current_district.get("crime", "nothing much")),
			]
			GameState.emit_toast("💬 %s" % lines[absi(hash(str(current.get("bname", "")))) % lines.size()], "social")
	return false

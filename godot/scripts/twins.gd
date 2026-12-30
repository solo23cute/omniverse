class_name ArmyTwins
## The Ferreira twins — Armyverse's main characters (docs/MAIN-CHARACTER.md).
##
## REAL-PEOPLE PROOF (docs/REAL-PEOPLE-PROOF.md): the code-built MakeHuman
## twins are replaced by a real, artist-made 3D human model — Grab3D's
## "Man in T-Shirt and Jeans", CC0 1.0, downloaded free with no account
## (see ASSETS-LICENSE.md). Both brothers are the SAME model, identical
## face and build, exactly as the design demands. They differ only by the
## tells Solo specified:
##   CIRO — longer hair with BLUE STREAKS (his demon side, worn openly):
##          a hair shell derived from the model's own hair geometry,
##          stretched down at the back and sides, with the streaks baked
##          into its texture (assets/models/ciro-hair.glb, CC0 derivative);
##          and Vela, the Candle Sword, carried sealed on his back.
##   RIO  — GLASSES, the model's own short hair, no streaks. (His demon
##          nature is sealed away — even from him.)
## The model's only clips are walk and run, so the showcase holds the
## most natural standing frame of the walk cycle (t = 0.25 s, picked by
## scanning the skeleton for the passing pose with feet closest and arms
## most relaxed). The glasses, hair shell and Vela are parented under
## small "gear" nodes whose transforms are the head / spine pose deltas
## at that exact frame (computed from the model's own animation data),
## so every accessory sits exactly where the posed body puts it.
##
## V2 (Solo, 2026-12-25): the twins load derived bodies
## (assets/models/twins-ciro.glb / twins-rio.glb, built by
## make_twins_body.py from the same CC0 model) with a stronger athletic
## build (broader shoulders, bigger arms, fuller lifted chest), an
## upright no-slouch stance baked into the clips, and dark undertaker
## suits re-painted on the model's own atlas — told apart by tie colour
## (Ciro royal blue, Rio ice-silver) on top of the usual tells. The gear
## deltas below are recomputed for the corrected clips.
##
## V3 (Solo, 2026-12-25, make_twins_v3.py): the V2 shots read BALD ON
## TOP — the source model's hair is a sparse shell (135 of 169 crown
## ray-test points hit bare scalp first). The derived bodies now carry
## a HAIR CAP inside the same skinned mesh: the head's hair-region
## triangles duplicated ~5 mm off the scalp, hair-textured from the
## model's own atlas, so both twins have real hair covering the crown
## with a proper hairline; Ciro's blue streaks are re-painted onto the
## cap. The outfit also changed per Solo: GANGSTER, not tux — open-
## collar dark shirts (Ciro royal blue + gold chain, Rio charcoal +
## silver chain), no ties, heavier near-black jackets, all painted on
## the model's own atlas as in V2.

const CIRO_PATH := "res://assets/models/twins-ciro.glb"
const RIO_PATH := "res://assets/models/twins-rio.glb"
const HAIR_PATH := "res://assets/models/ciro-hair.glb"
const STAND_T := 0.25 # seconds into "walk" — the natural standing frame

static func build(parent: Node, pos: Vector3, kind: String, facing: float) -> Node3D:
	var root := Node3D.new()
	root.name = "CiroFerreira" if kind == "ciro" else "RioFerreira"
	root.position = pos
	root.rotation.y = facing
	parent.add_child(root)
	var packed: PackedScene = load(CIRO_PATH if kind == "ciro" else RIO_PATH)
	if packed == null:
		return root
	var model := packed.instantiate()
	root.add_child(model)
	var anim := _find_anim(model)
	if anim:
		anim.playback_default_blend_time = 0.0
		anim.play("walk")
		anim.seek(STAND_T, true)
		anim.speed_scale = 0.0 # hold the standing frame
	if kind == "ciro":
		var hair := (load(HAIR_PATH) as PackedScene).instantiate()
		_headgear(root).add_child(hair)
		_vela(root)
		root.set_meta("has_vela", true)
		root.set_meta("has_long_hair", true)
	else:
		_glasses(root)
		root.set_meta("has_glasses", true)
		anim.playback_default_blend_time = 0.25
		anim.play("Idle")
	var mi := _find_mesh(model)
	var skel := _find_skeleton(model)
	if mi != null:
		if kind == "ciro":
			_tint_outfit(mi, Color(0.30, 0.30, 0.34)) # undertaker black
			_streak_hair(mi)
		else:
			_tint_outfit(mi, Color(0.42, 0.48, 0.62)) # slate blue-grey
		# Character pass: the skin system (wrap-light skin shader +
		# generated skin/eye/hair/fabric maps) over the styling above —
		# humanize reads the tint/streak overrides as its sources, so the
		# twins keep their tells and gain the skin treatment.
		if Army.humanize(mi):
			root.set_meta("humanized", true)
	if skel != null:
		if kind == "ciro":
			_long_hair(skel)
			_vela(skel)
			root.set_meta("has_vela", true)
			root.set_meta("has_long_hair", true)
		else:
			_glasses_skel(skel)
			root.set_meta("has_glasses", true)
	Army.label3d(root, "Ciro Ferreira" if kind == "ciro" else "Rio Ferreira",
		Vector3(0, 2.02, 0), 64, Color(0.85, 0.92, 1.0), 0.0055)
	return root

# ------------------------------------------------------------ model plumbing
static func _find_anim(n: Node) -> AnimationPlayer:
	if n is AnimationPlayer:
		return n
	for c in n.get_children():
		var f := _find_anim(c)
		if f:
			return f
	return null

## Pose deltas of the held walk frame, in model space (metres), computed
## from the model's own animation channels: delta = pose * rest^-1 for
## the Head and Spine02 bones at STAND_T. Accessory groups parented under
## a node with this transform track the posed body exactly.
static func _head_delta() -> Transform3D:
	return Transform3D(
		Basis(Vector3(0.99664, -0.06336, -0.05180),
			Vector3(0.04768, 0.96394, -0.26181),
			Vector3(0.06653, 0.25847, 0.96373)),
		Vector3(-0.0365, 0.0503, 0.4572))

static func _spine_delta() -> Transform3D:
	return Transform3D(
		Basis(Vector3(0.99979, -0.00270, -0.02011),
			Vector3(0.00344, 0.99930, 0.03725),
			Vector3(0.02000, -0.03731, 0.99910)),
		Vector3(0.0227, -0.0241, 0.0419))

static func _headgear(root: Node3D) -> Node3D:
	var g := Node3D.new()
	g.name = "Headgear"
	g.transform = _head_delta()
	root.add_child(g)
	return g

# ------------------------------------------------------------------- styling
## Rio's glasses, authored in model space on the measured eye line of the
## real model (eyes at y ~1.645, face plane z ~0.085 at that height, nose
## tip z 0.132 lower down): round dark frames, real transparent lenses,
## a bridge and temple arms running back to the ears.
static func _glasses(root: Node3D) -> void:
	var head := _headgear(root)
static func _tint_outfit(mi: MeshInstance3D, tint: Color) -> void:
	var m := _dup_surface_mat(mi, "Outfit")
	if m:
		m.albedo_color = tint
		m.roughness = 0.82

static func _streak_hair(mi: MeshInstance3D) -> void:
	var m := _dup_surface_mat(mi, "Hair")
	if m:
		var streaked := Army.streaked_hair(m.albedo_texture)
		if streaked:
			m.albedo_texture = streaked
		m.albedo_color = Color(0.55, 0.55, 0.60) # darken toward the panels

static func _hair_mat() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_texture = Army.hair_panel_texture()
	m.albedo_color = Color(0.78, 0.80, 0.94) # mute the panels toward the base hair
	m.metallic = 0.05
	# Character pass: strand normal + varied roughness, so the panels
	# catch light in strands like the base hair instead of flat sheets.
	var maps := Army.hair_panel_maps()
	if not maps.is_empty():
		m.normal_enabled = true
		m.normal_texture = maps["normal"]
		m.normal_scale = 0.8
		m.roughness_texture = maps["rough"]
		m.roughness = 1.0
	else:
		m.roughness = 0.58
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

static func _panel(parent: Node, size: Vector3, pos: Vector3, mat: Material, rot := Vector3.ZERO) -> MeshInstance3D:
	var mi := Army.box(parent, size, pos, mat)
	mi.rotation = rot
	return mi

## Shoulder-length hair as panelled shells on the Head bone: a back fall,
## a crown cap, side falls over the ears and two front locks beside the
## cheeks. Panels use the generated streak texture so they match the
## streaked base hair.
static func _long_hair(skel: Skeleton3D) -> void:
	var head := _attach(skel, "Head", Vector3.ZERO)
	var mat := _hair_mat()
	_panel(head, Vector3(0.150, 0.42, 0.030), Vector3(0, -0.015, -0.088), mat, Vector3(-0.07, 0, 0)) # back fall
	_panel(head, Vector3(0.150, 0.052, 0.180), Vector3(0, 0.148, -0.010), mat, Vector3(0.10, 0, 0))  # crown cap
	for s in [-1.0, 1.0]:
		_panel(head, Vector3(0.026, 0.34, 0.135), Vector3(s * 0.074, -0.025, -0.010), mat)          # side falls
		_panel(head, Vector3(0.030, 0.22, 0.016), Vector3(s * 0.066, -0.045, 0.042), mat, Vector3(0.06, 0, 0)) # front locks, beside the cheeks

## Rio's glasses: round dark frames, real transparent lenses, a bridge and
## temple arms running back to the ears — on the Head bone, centred on the
## eye line measured from the model (eyes at y +0.038, z +0.083).
## STACK REPAIR: renamed from _glasses — this file carries two merged
## generations of the glasses builder (one on the model root, one on the
## Head bone) and GDScript has no overloads, so the duplicate name kept
## the stack from parsing. Both implementations and both call sites are
## preserved; only this one's name changed.
static func _glasses_skel(skel: Skeleton3D) -> void:
	var head := _attach(skel, "Head", Vector3(0, 0.030, 0.090))
	var frame := Army.plain(Color(0.05, 0.05, 0.07), 0.35, 0.6)
	var lens := StandardMaterial3D.new()
	lens.albedo_color = Color(0.72, 0.84, 0.95, 0.22)
	lens.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	lens.metallic = 0.15
	lens.roughness = 0.06
	for s in [-1.0, 1.0]:
		var ring := MeshInstance3D.new()
		var tm := TorusMesh.new()
		tm.inner_radius = 0.0265
		tm.outer_radius = 0.0325
		tm.rings = 20
		tm.ring_segments = 10
		ring.mesh = tm
		ring.rotation.x = PI * 0.5 # torus axis is Y; face it forward
		ring.position = Vector3(s * 0.0335, 1.645, 0.098)
		ring.material_override = frame
		head.add_child(ring)
		var glass := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.0265
		cm.bottom_radius = 0.0265
		cm.height = 0.002
		cm.radial_segments = 20
		glass.mesh = cm
		glass.rotation.x = PI * 0.5
		glass.position = Vector3(s * 0.0335, 1.645, 0.096)
		glass.material_override = lens
		head.add_child(glass)
		Army.box(head, Vector3(0.006, 0.006, 0.140), Vector3(s * 0.0705, 1.655, 0.028), frame) # temple arm
	Army.box(head, Vector3(0.018, 0.007, 0.008), Vector3(0, 1.653, 0.098), frame) # bridge

## Vela, the Candle Sword — carried SEALED: scabbard across Ciro's back,
## hilt rising over his right shoulder, blue gem in the pommel. Drawing it
## is a story beat, not a default pose (docs/MAIN-CHARACTER.md). Authored
## in model space against the real model's back (torso rear at z -0.154),
## parented under the Spine02 pose-delta gear node.
static func _vela(root: Node3D) -> void:
	var gear := Node3D.new()
	gear.name = "Spinegear"
	gear.transform = _spine_delta()
	root.add_child(gear)
	var back := Node3D.new()
	back.position = Vector3(0.035, 1.335, -0.199) # torso is thicker now; same standoff from the back surface as before
	back.rotation = Vector3(-0.06, 0.0, 0.40)
	gear.add_child(back)
	var leather := Army.plain(Color(0.25, 0.18, 0.12), 0.78)
	var steel := Army.plain(Color(0.62, 0.65, 0.70), 0.38, 0.55)
	Army.box(back, Vector3(0.052, 0.72, 0.030), Vector3(0, -0.085, 0), leather)              # scabbard
	Army.box(back, Vector3(0.062, 0.07, 0.034), Vector3(0, -0.415, 0), steel)               # chape
	Army.box(back, Vector3(0.064, 0.05, 0.036), Vector3(0, 0.255, 0), steel)                # locket
	Army.cyl(back, 0.0165, 0.0165, 0.135, Vector3(0, 0.345, 0),
		Army.plain(Color(0.07, 0.08, 0.14), 0.6))                                          # grip
	Army.box(back, Vector3(0.185, 0.026, 0.046), Vector3(0, 0.272, 0), steel)               # crossguard
	var pommel := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.027
	sm.height = 0.054
	sm.radial_segments = 14
	pommel.mesh = sm
	pommel.position = Vector3(0, 0.428, 0)
	pommel.material_override = steel
	back.add_child(pommel)
	var gem := MeshInstance3D.new()
	var gm := SphereMesh.new()
	gm.radius = 0.0135
	gm.height = 0.027
	gm.radial_segments = 10
	gem.mesh = gm
	gem.position = Vector3(0, 0.428, 0.024)
	gem.material_override = Army.emissive(Color(0.25, 0.55, 1.0), 1.8) # the sleeping blue flame
	back.add_child(gem)
	# a faint blue seam down the scabbard — the seal, visible up close
	Army.box(back, Vector3(0.006, 0.66, 0.002), Vector3(0, -0.085, 0.017),
		Army.emissive(Color(0.20, 0.45, 1.0), 0.55))

# ---------------------------------------------------------------------------
# STACK REPAIR: plumbing helpers this file's own body calls (_attach,
# _dup_surface_mat, _find_mesh, _find_skeleton) were lost from this copy
# in a merge; restored verbatim from the glass-interiors copy of this
# same file, where the same generation of the twins builder is complete.
const SURFACE_FALLBACK := {"Skin": 0, "Eyes": 2, "Shoes": 7, "Outfit": 8, "Hair": 9}

static func _surface(mi: MeshInstance3D, mat_name: String) -> int:
	for i in mi.mesh.get_surface_count():
		var m := mi.mesh.surface_get_material(i)
		if m != null and m.resource_name == mat_name:
			return i
	return int(SURFACE_FALLBACK.get(mat_name, -1))

static func _dup_surface_mat(mi: MeshInstance3D, mat_name: String) -> StandardMaterial3D:
	var i := _surface(mi, mat_name)
	if i < 0 or i >= mi.mesh.get_surface_count():
		return null
	var base := mi.mesh.surface_get_material(i) as StandardMaterial3D
	if base == null:
		return null
	var m := base.duplicate() as StandardMaterial3D
	mi.set_surface_override_material(i, m)
	return m

static func _attach(skel: Skeleton3D, bone: String, pos: Vector3) -> BoneAttachment3D:
	var ba := BoneAttachment3D.new()
	ba.bone_name = bone
	skel.add_child(ba)
	ba.position = pos
	return ba

static func _find_mesh(n: Node) -> MeshInstance3D:
	if n is MeshInstance3D and n.mesh != null and n.mesh.get_surface_count() > 1:
		return n
	for c in n.get_children():
		var f := _find_mesh(c)
		if f:
			return f
	return null

static func _find_skeleton(n: Node) -> Skeleton3D:
	if n is Skeleton3D:
		return n
	for c in n.get_children():
		var f := _find_skeleton(c)
		if f:
			return f
	return null

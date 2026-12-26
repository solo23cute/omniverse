#!/usr/bin/env python3
"""Build the V3 twins bodies for Armyverse's real-people proof (PR #43).

Starts from the same untouched CC0 source as V2 (Grab3D "Man in T-Shirt
and Jeans", godot/assets/models/casual-man-rigged.glb) and keeps every V2
change — muscle shaping, baked no-slouch posture — then fixes the two
things Solo called out on the V2 shots:

1. HAIR ON TOP. Diagnosis (diagnose_hair.py): the source model's hair is
   a sparse shell — a downward ray test over the crown hits skin-textured
   scalp first at 135 of 169 grid points, so the top of the head reads
   bald. Fix: a HAIR CAP built from the model's own head — every scalp
   triangle in the hair region (existing hair plus the crown, grown out
   to a natural hairline) is duplicated, lifted ~5 mm off the scalp along
   its normals (tapered at the hairline edge), and appended to the same
   skinned mesh with the source vertices' own joints/weights, so it
   follows the head exactly. Hair triangles keep their own UVs; bare
   scalp triangles are re-mapped into the densest patch of the model's
   own photographic hair texture. Underneath, the scalp texels in the
   hair region are painted to the model's own hair colour so any
   remaining gap reads as hair roots, not skin.

2. GANGSTER, NOT TUX. The atlas re-paint drops the white shirt wedge and
   tie: a dark open-collar shirt in a wide V (throat triangle of skin at
   the top), a heavier near-black jacket, and a chain painted along the
   collar line with a small pendant. Ciro: royal-blue shirt, gold chain.
   Rio: charcoal shirt, silver chain. (Texture only — the mesh is a
   single material; there are no real lapels, collar geometry or chain
   links. See docs/REAL-PEOPLE-PROOF.md V3 limits.)

Usage: python3 make_twins_v3.py
"""
import io
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree

sys.path.insert(0, "/home/hatch/workspace/armyverse-twins-v3")
from glb_io import GLB, quat_axis_angle, quat_mul

ROOT = "/home/hatch/workspace/armyverse-real-people"
SRC = os.path.join(ROOT, "godot", "assets", "models", "casual-man-rigged.glb")
OUT_DIR = os.path.join(ROOT, "godot", "assets", "models")

# joint indices in skin order (verified against the source skin)
J = {"Hips": 0, "LUpLeg": 1, "LLeg": 2, "LFoot": 3, "LToe": 4, "RUpLeg": 5,
     "RLeg": 6, "RFoot": 7, "RToe": 8, "Spine02": 9, "Spine01": 10,
     "Spine": 11, "LShoulder": 12, "LArm": 13, "LForeArm": 14, "LHand": 15,
     "neck": 16, "Head": 17, "head_end": 18, "headfront": 19,
     "RShoulder": 20, "RArm": 21, "RForeArm": 22, "RHand": 23}

POSTURE = {  # bone -> (axis, degrees), local post-multiply q' = q * qcorr
    "Spine": ((1, 0, 0), -3.0), "Spine01": ((1, 0, 0), -4.0),
    "Spine02": ((1, 0, 0), -4.0), "neck": ((1, 0, 0), -1.5),
    "Head": ((1, 0, 0), -1.0), "LeftShoulder": ((0, 1, 0), -7.0),
    "RightShoulder": ((0, 1, 0), -7.0),
}

CAP_LIFT = 0.005  # metres the hair cap floats off the scalp


def bump(s, c, w):
    """Gaussian bump helper used by the shaping profiles."""
    return np.exp(-((s - c) / w) ** 2)


def prof(y, pts):
    """Piecewise-linear profile through (y, value) points."""
    ys = np.array([p[0] for p in pts])
    vs = np.array([p[1] for p in pts])
    return np.interp(y, ys, vs)


def smooth_band(y, lo, hi, feather=0.03):
    """Smooth 0..1 band mask between lo and hi with feathered edges."""
    return (np.clip((y - (lo - feather)) / (2 * feather), 0, 1)
            * np.clip(((hi + feather) - y) / (2 * feather), 0, 1))


def full_weights(joints, weights, nj=24):
    """Expand (N,4) joint/weight influences to a dense (N, nj) matrix."""
    W = np.zeros((len(joints), nj), dtype=np.float64)
    for k in range(joints.shape[1]):
        np.add.at(W, (np.arange(len(joints)), joints[:, k]), weights[:, k])
    return W


# ---------------------------------------------------------------- shaping
def shape_vertices(pos, joints, weights, joint_rest):
    """V2 muscle shaping: broader shoulders, bigger arms, fuller chest."""
    v = pos.copy()
    x, y, z = v[:, 0], v[:, 1], v[:, 2]
    w = full_weights(joints, weights)
    w_t = w[:, J["Spine"]] + w[:, J["Spine01"]] + w[:, J["Spine02"]]
    w_sh_all = w[:, J["LShoulder"]] + w[:, J["RShoulder"]]
    w_armchain = (w[:, J["LArm"]] + w[:, J["LForeArm"]] + w[:, J["LHand"]]
                  + w[:, J["RArm"]] + w[:, J["RForeArm"]] + w[:, J["RHand"]])
    blend = (np.clip((w_t + 0.55 * w_sh_all - w_armchain) * 1.6, 0, 1)
             * smooth_band(y, 0.97, 1.52, 0.05))
    z_axis = prof(y, [(0.95, -0.048), (1.102, -0.054), (1.224, -0.063),
                      (1.349, -0.072), (1.55, -0.080)])
    sx = prof(y, [(0.95, 1.03), (1.00, 1.03), (1.10, 1.08), (1.24, 1.155),
                  (1.40, 1.20), (1.48, 1.09), (1.55, 1.02)])
    sz = prof(y, [(0.95, 1.03), (1.00, 1.03), (1.10, 1.09), (1.24, 1.19),
                  (1.40, 1.24), (1.48, 1.09), (1.55, 1.02)])
    x0 = -0.003
    nx = x0 + (x - x0) * sx
    nz = z_axis + (z - z_axis) * sz
    v[:, 0] += (nx - x) * blend
    v[:, 2] += (nz - z) * blend
    front = np.clip((z - z_axis) / 0.10, 0, 1)
    pec = bump(y, 1.335, 0.055) * np.exp(-(x / 0.115) ** 2)
    v[:, 2] += 0.018 * pec * front * blend
    v[:, 1] += 0.013 * smooth_band(y, 1.14, 1.46) * blend
    w_sh = w_sh_all
    band = smooth_band(y, 1.26, 1.50, 0.05)
    v[:, 0] += np.sign(x - x0) * 0.026 * w_sh * band
    v[:, 1] += 0.004 * w_sh * band
    for side, ja, jf, jh, jsh in (("L", "LArm", "LForeArm", "LHand", "LShoulder"),
                                  ("R", "RArm", "RForeArm", "RHand", "RShoulder")):
        A = joint_rest[J[ja]]; B = joint_rest[J[jf]]; C = joint_rest[J[jh]]
        ab = B - A
        s = np.clip(((v - A) @ ab) / (ab @ ab), 0, 1)
        closest = A + s[:, None] * ab
        radial = v - closest
        f = 1.0 + 0.42 * bump(s, 0.36, 0.34) + 0.10 * bump(s, 0.85, 0.18)
        wgt = np.clip(w[:, J[ja]] + 0.55 * w[:, J[jsh]], 0, 1)
        v += radial * (f - 1.0)[:, None] * wgt[:, None]
        d = v - A
        dist = np.linalg.norm(d, axis=1)
        cap = np.clip(1.0 - dist / 0.17, 0, 1) ** 2
        v += (d / np.maximum(dist, 1e-6)[:, None]) * (0.010 * cap * np.clip(w[:, J[jsh]], 0, 1))[:, None]
        bc = C - B
        s2 = np.clip(((v - B) @ bc) / (bc @ bc), 0, 1)
        closest2 = B + s2[:, None] * bc
        radial2 = v - closest2
        f2 = 1.0 + 0.24 * bump(s2, 0.30, 0.30)
        v += radial2 * (f2 - 1.0)[:, None] * np.clip(w[:, J[jf]], 0, 1)[:, None]
    return v


def recompute_normals(pos, indices):
    """Area-weighted smooth vertex normals for the shaped mesh."""
    tris = pos[indices]
    n = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    acc = np.zeros_like(pos)
    for k in range(3):
        np.add.at(acc, indices[:, k], n)
    ln = np.linalg.norm(acc, axis=1, keepdims=True)
    return (acc / np.maximum(ln, 1e-9)).astype(np.float32)


# ---------------------------------------------------------------- posture
def apply_posture(g):
    """Bake the V2 no-slouch correction into both animation clips."""
    name_of = {i: n.get("name") for i, n in enumerate(g.gltf["nodes"])}
    for anim in g.gltf["animations"]:
        for ch in anim["channels"]:
            if ch["target"]["path"] != "rotation":
                continue
            nm = name_of[ch["target"]["node"]]
            if nm not in POSTURE:
                continue
            axis, deg = POSTURE[nm]
            qc = quat_axis_angle(np.array(axis, dtype=np.float64), deg)
            s = anim["samplers"][ch["sampler"]]
            out = g.read_acc(s["output"]).astype(np.float64)
            for i in range(len(out)):
                out[i] = quat_mul(out[i], qc)
            g.write_acc(s["output"], out)


# ------------------------------------------------------------------- hair
def load_atlas(g):
    """Return the source base-colour atlas as a PIL image (image index 1)."""
    bv = g.gltf["bufferViews"][g.gltf["images"][1]["bufferView"]]
    off = bv.get("byteOffset", 0)
    return Image.open(io.BytesIO(bytes(g.bin[off:off + bv["byteLength"]]))).convert("RGB")


def tri_dominant(dom, indices):
    """Dominant joint per triangle (majority of its three vertices)."""
    out = np.empty(len(indices), dtype=int)
    for i, t in enumerate(indices):
        out[i] = np.bincount(dom[t], minlength=24).argmax()
    return out


def select_hair_region(pos, uv, indices, dom, atlas):
    """Pick the hair-region triangles of the head and related data.

    Returns (region, scalp_tris, hair_tris, centre, patch_uv):
    region — bool per triangle: the full hair cap footprint (existing
    hair + crown, grown to a natural hairline, face/brows/beard kept
    out); scalp_tris — region triangles whose texture is bare skin;
    hair_tris — head triangles whose texture is hair; centre — head
    bounding-box centre; patch_uv — (u, v) centre of the densest patch
    of the model's own hair texture, for re-mapping bare scalp UVs.
    """
    S = atlas.size[0]
    arr = np.asarray(atlas).astype(np.float64)
    cen = pos[indices].mean(axis=1)
    cuv = uv[indices].mean(axis=1)

    def tex(u, v):
        """Sample atlas colour at a glTF uv."""
        return arr[int(np.clip(v, 0, 0.9999) * S), int(np.clip(u, 0, 0.9999) * S)]

    tri_dom = tri_dominant(dom, indices)
    head = tri_dom == J["Head"]
    head_verts = pos[dom == J["Head"]]
    centre = (head_verts.min(axis=0) + head_verts.max(axis=0)) / 2.0
    d = cen - centre
    dn = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
    cols = np.array([tex(cuv[i, 0], cuv[i, 1]) for i in range(len(indices))])
    lum = (0.299 * cols[:, 0] + 0.587 * cols[:, 1] + 0.114 * cols[:, 2]) / 255.0
    hair_tri = head & (lum < 0.16)
    # front-low exclusion: forehead below the hairline, brows, beard zone
    front_low = (dn[:, 2] > 0.55) & (dn[:, 1] < 0.58)
    seed = head & ~front_low & ((hair_tri & (cen[:, 1] > 1.575)
                                 & ((dn[:, 1] > 0.05) | (cen[:, 1] > 1.66)))
                                | (dn[:, 1] > 0.60))
    region = seed.copy()
    hidx = np.where(head)[0]
    tree = cKDTree(cen[hidx])
    _, nn = tree.query(cen[hidx], k=14)
    reg_h = region[hidx]
    for _ in range(4):
        cnt = reg_h[nn].sum(axis=1)
        grow = (~reg_h) & (cnt >= 5) & (dn[hidx, 1] > 0.25) & (cen[hidx, 1] > 1.545)
        if not grow.any():
            break
        reg_h = reg_h | grow
    region[hidx] = reg_h & ~front_low[hidx]
    scalp_tris = np.where(region & ~hair_tri)[0]
    # densest hair-texture patch: peak of hair-tri centroid UV density
    huv = cuv[hair_tri]
    htree = cKDTree(huv)
    counts = np.array([len(ix) for ix in htree.query_ball_point(huv, r=0.05)])
    patch_uv = huv[int(np.argmax(counts))]
    print("hair region tris: %d (scalp %d, hair %d), patch_uv=%s"
          % (int(region.sum()), len(scalp_tris), int(hair_tri.sum()),
             np.round(patch_uv, 3)))
    return region, scalp_tris, np.where(hair_tri)[0], centre, patch_uv


def build_cap(pos, nrm, uv, joints, weights, indices, region, centre, patch_uv, atlas):
    """Build the hair-cap geometry: region triangles lifted off the scalp.

    Returns (cap_pos, cap_nrm, cap_uv, cap_joints, cap_weights, cap_idx)
    with cap_idx indexing into the cap's own vertex arrays.
    """
    S = atlas.size[0]
    arr = np.asarray(atlas).astype(np.float64)
    tris = np.where(region)[0]
    used = np.unique(indices[tris])
    # per-vertex taper: fraction of the vertex's head triangles in region
    inc = np.zeros(len(pos))
    tot = np.zeros(len(pos))
    flat = indices.reshape(-1)
    np.add.at(tot, flat, 1)
    np.add.at(inc, indices[tris].reshape(-1), 1)
    factor = np.clip(1.3 * inc / np.maximum(tot, 1), 0.10, 1.0)
    remap = {int(v): i for i, v in enumerate(used)}
    cpos = pos[used] + nrm[used] * (CAP_LIFT * factor[used])[:, None]
    cnrm = nrm[used].copy()
    cuv = uv[used].copy()
    # bare-scalp verts (skin-coloured at their own UV) get re-mapped into
    # the model's densest hair-texture patch by head direction
    samp = arr[(np.clip(uv[used, 1], 0, 0.9999) * S).astype(int),
               (np.clip(uv[used, 0], 0, 0.9999) * S).astype(int)]
    slum = (0.299 * samp[:, 0] + 0.587 * samp[:, 1] + 0.114 * samp[:, 2]) / 255.0
    d = pos[used] - centre
    d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
    bare = slum >= 0.16
    cuv[bare, 0] = patch_uv[0] + 0.045 * d[bare, 0]
    cuv[bare, 1] = patch_uv[1] - 0.045 * d[bare, 1] + 0.02 * d[bare, 2]
    cidx = np.array([[remap[int(v)] for v in indices[t]] for t in tris],
                    dtype=np.int64)
    return (cpos.astype(np.float32), cnrm.astype(np.float32),
            cuv.astype(np.float32), joints[used], weights[used].astype(np.float32),
            cidx)


def append_accessor(g, arr, acc_type, comp_type, minmax=False):
    """Append a new bufferView + accessor for arr; return accessor index."""
    dt = {5126: "<f4", 5123: "<u2", 5125: "<u4", 5121: "<u1"}[comp_type]
    raw = np.asarray(arr).astype(dt).tobytes()
    off = g.append_bytes(raw)
    g.gltf["bufferViews"].append({"buffer": 0, "byteOffset": off,
                                  "byteLength": len(raw)})
    acc = {"bufferView": len(g.gltf["bufferViews"]) - 1, "byteOffset": 0,
           "componentType": comp_type, "count": int(len(arr)), "type": acc_type}
    if minmax:
        acc["min"] = np.asarray(arr).min(axis=0).tolist()
        acc["max"] = np.asarray(arr).max(axis=0).tolist()
    g.gltf["accessors"].append(acc)
    return len(g.gltf["accessors"]) - 1


# ---------------------------------------------------------------- texture
def paint_texture(g, shirt_rgb, chain_rgb, scalp_tris, streaks=False):
    """Gangster re-paint of the model's own atlas; returns JPEG bytes.

    Zones (from skin weights, as V2): torso+arms = jacket, legs =
    trousers, feet = shoes; head/hands keep the photographic skin.
    Chest: wide open-collar V of shirt, a triangle of throat skin at the
    top, and a chain arc + pendant along the collar line. Scalp texels
    in the hair region are painted to the model's own hair colour so
    gaps under the hair cap read as roots.
    """
    prim = g.gltf["meshes"][0]["primitives"][0]
    pos = g.read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = g.read_acc(prim["attributes"]["NORMAL"]).astype(np.float64)
    uv = g.read_acc(prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    joints = g.read_acc(prim["attributes"]["JOINTS_0"]).astype(int)
    weights = g.read_acc(prim["attributes"]["WEIGHTS_0"]).astype(np.float64)
    indices = g.read_acc(prim["indices"]).astype(np.int64).reshape(-1, 3)
    orig = load_atlas(g)
    S = orig.size[0]
    arr0 = np.asarray(orig).astype(np.float64)
    uvp = np.stack([uv[:, 0] * (S - 1), uv[:, 1] * (S - 1)], axis=1)
    dom = joints[np.arange(len(pos)), np.argmax(weights, axis=1)]
    zone_v = np.zeros(len(pos), dtype=np.uint8)
    zone_v[np.isin(dom, [J["Spine"], J["Spine01"], J["Spine02"], J["LShoulder"],
                         J["RShoulder"], J["LArm"], J["RArm"], J["LForeArm"],
                         J["RForeArm"]])] = 1
    zone_v[np.isin(dom, [J["Hips"], J["LUpLeg"], J["LLeg"], J["RUpLeg"], J["RLeg"]])] = 2
    zone_v[np.isin(dom, [J["LFoot"], J["LToe"], J["RFoot"], J["RToe"]])] = 3
    idimg = Image.new("I", (S, S), -1)
    idd = ImageDraw.Draw(idimg)
    tri_uv = uvp[indices]
    for ti in range(len(indices)):
        idd.polygon([tuple(tri_uv[ti, 0]), tuple(tri_uv[ti, 1]), tuple(tri_uv[ti, 2])],
                    fill=int(ti))
    tid = np.asarray(idimg)
    hit = tid >= 0
    cz = np.zeros(len(indices), dtype=np.uint8)
    for zc in (1, 2, 3):
        cz[(zone_v[indices] == zc).sum(axis=1) >= 2] = zc
    zonemap = np.zeros((S, S), dtype=np.uint8)
    zonemap[hit] = cz[tid[hit]]
    for zc in (1, 2, 3):
        m = Image.fromarray(((zonemap == zc) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        zonemap[(np.asarray(m) > 0) & (zonemap == 0)] = zc
    # hair-region scalp wins over dilation bleed
    sel = np.zeros(len(indices), dtype=bool)
    sel[np.asarray(scalp_tris, dtype=int)] = True
    zonemap[hit & sel[np.clip(tid, 0, len(indices) - 1)]] = 4
    # ---- barycentric position/normal maps at 1024 for the chest rules
    S2 = 1024
    cen = pos[indices].mean(axis=1)
    cand = np.where((cz == 1) & (cen[:, 1] > 1.05) & (cen[:, 1] < 1.60))[0]
    pos2 = np.zeros((S2, S2, 3), dtype=np.float32)
    nrm2 = np.zeros((S2, S2, 3), dtype=np.float32)
    uv2 = uvp * (S2 - 1) / (S - 1)
    for ti in cand:
        tri = uv2[indices[ti]]
        x0, x1 = int(max(tri[:, 0].min(), 0)), int(min(tri[:, 0].max(), S2 - 1))
        y0, y1 = int(max(tri[:, 1].min(), 0)), int(min(tri[:, 1].max(), S2 - 1))
        if x1 < x0 or y1 < y0:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        (ax, ay), (bx, by), (cx2, cy2) = tri
        den = (by - cy2) * (ax - cx2) + (cx2 - bx) * (ay - cy2)
        if abs(den) < 1e-9:
            continue
        w0 = ((by - cy2) * (gx - cx2) + (cx2 - bx) * (gy - cy2)) / den
        w1 = ((cy2 - ay) * (gx - cx2) + (ax - cx2) * (gy - cy2)) / den
        w2 = 1 - w0 - w1
        inside = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
        if not inside.any():
            continue
        P = pos[indices[ti]]; N = nrm[indices[ti]]
        sub_p = w0[:, :, None] * P[0] + w1[:, :, None] * P[1] + w2[:, :, None] * P[2]
        sub_n = w0[:, :, None] * N[0] + w1[:, :, None] * N[1] + w2[:, :, None] * N[2]
        reg_p = pos2[y0:y1 + 1, x0:x1 + 1]
        reg_n = nrm2[y0:y1 + 1, x0:x1 + 1]
        reg_p[inside] = sub_p[inside]
        reg_n[inside] = sub_n[inside]
        pos2[y0:y1 + 1, x0:x1 + 1] = reg_p
        nrm2[y0:y1 + 1, x0:x1 + 1] = reg_n
    arr = arr0.copy()
    lum_raw = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]) / 255.0
    lum_img = Image.fromarray((np.clip(lum_raw, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))
    lum = np.asarray(lum_img).astype(np.float32) / 255.0
    out = arr.copy()

    def shade(target, zone_mask, gain=1.0, expo=0.7, lo=0.62, hi=1.30):
        """Repaint a zone to target colour, keeping blurred fold shading."""
        m = zone_mask
        if not m.any():
            return
        ref = max(float(lum[m].mean()), 0.05)
        f = np.clip((lum / ref) ** expo, lo, hi) * gain
        for c in range(3):
            out[:, :, c] = np.where(m, target[c] * f, out[:, :, c])

    # model's own hair colour (mean of dark texels under hair triangles)
    cuv = uv[indices].mean(axis=1)
    tcol = arr0[(np.clip(cuv[:, 1], 0, 0.9999) * S).astype(int),
                (np.clip(cuv[:, 0], 0, 0.9999) * S).astype(int)]
    tri_dom = tri_dominant(dom, indices)
    tlum = (0.299 * tcol[:, 0] + 0.587 * tcol[:, 1] + 0.114 * tcol[:, 2]) / 255.0
    hair_cols = tcol[(tri_dom == J["Head"]) & (tlum < 0.16)]
    HAIRBASE = tuple(int(v) for v in hair_cols.mean(axis=0)) if len(hair_cols) else (42, 32, 24)
    # model's own neck skin tone for the open-collar throat
    neck_v = np.where((dom == J["neck"]) & (pos[:, 1] > 1.46))[0]
    ncol = arr0[(np.clip(uv[neck_v, 1], 0, 0.9999) * S).astype(int),
                (np.clip(uv[neck_v, 0], 0, 0.9999) * S).astype(int)]
    SKIN = tuple(int(v) for v in ncol.mean(axis=0)) if len(neck_v) else (168, 124, 96)

    JACKET = (15, 15, 19); TROUSER = (24, 24, 29); SHOE = (18, 18, 20)
    shade(JACKET, zonemap == 1)
    shade(TROUSER, zonemap == 2)
    shade(SHOE, zonemap == 3, gain=0.85)
    shade(HAIRBASE, zonemap == 4, expo=0.45, lo=0.70, hi=1.20)

    px2, py2, pz2 = pos2[:, :, 0], pos2[:, :, 1], pos2[:, :, 2]
    nl = np.maximum(np.linalg.norm(nrm2, axis=2, keepdims=True), 1e-9)
    nx2 = (nrm2[:, :, 0] / nl[:, :, 0]); nz2 = (nrm2[:, :, 2] / nl[:, :, 0])
    z_axis2 = prof(py2, [(0.95, -0.048), (1.102, -0.054), (1.224, -0.063),
                         (1.349, -0.072), (1.55, -0.080)])
    front2 = (py2 > 0) & (nz2 > 0.45) & (np.abs(nx2) < 0.5) & (pz2 > z_axis2 + 0.03)
    t_open = np.clip((py2 - 1.205) / (1.470 - 1.205), 0, 1)
    wedge_half = 0.010 + 0.075 * t_open
    in_v = front2 & (np.abs(px2) < wedge_half) & (py2 > 1.205) & (py2 < 1.470)
    shirt2 = in_v.copy()
    throat2 = front2 & (py2 > 1.438) & (py2 < 1.474) \
        & (np.abs(px2) < 0.030 * np.clip((py2 - 1.438) / 0.036, 0, 1))
    shirt2 &= ~throat2
    # chain: arc dipping at centre front + a small pendant disc
    y_arc = 1.4305 + 6.0 * px2 ** 2
    chain2 = in_v & (np.abs(py2 - y_arc) < 0.0038) & (np.abs(px2) < 0.085)
    chain_core = in_v & (np.abs(py2 - y_arc) < 0.0016) & (np.abs(px2) < 0.085)
    pend2 = front2 & (((px2) / 0.0075) ** 2 + ((py2 - 1.4235) / 0.009) ** 2 < 1.0)

    def upscale(m):
        """Upscale a 1024 mask to atlas size with smooth alpha."""
        im = Image.fromarray((m * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC)
        return np.asarray(im).astype(np.float32) / 255.0

    lumf = np.clip(lum / max(float(lum[zonemap == 1].mean()), 0.05), 0.92, 1.04)
    for target, m2, mult in ((shirt_rgb, shirt2, 1.0), (SKIN, throat2, 1.0),
                             (chain_rgb, chain2, 1.0), (chain_rgb, pend2, 0.92)):
        a = upscale(m2)[:, :, None]
        flat_col = np.stack([target[c] * lumf * mult for c in range(3)], axis=2)
        out = out * (1 - a) + flat_col * a
    a = upscale(chain_core)[:, :, None]
    out = out * (1 - a) + np.minimum(out * 1.30, 255) * a
    # soft shadow just outside the open V (jacket edge)
    edge2 = front2 & (np.abs(np.abs(px2) - wedge_half) < 0.006) & (py2 > 1.22) & ~in_v
    ea = upscale(edge2)[:, :, None]
    out = out * (1 - 0.30 * ea)
    if streaks:
        # Ciro's blue streaks, painted at the texels the hair CAP samples
        # (original hair UVs for hair verts, patch-remapped UVs for bare
        # scalp verts — same reconstruction as build_cap), as four bands
        # running front-to-back over the crown in head space.
        region2, _sc, _ht2, centre2, patch2 = select_hair_region(
            pos, uv, indices, dom, orig)
        samp_v = arr0[(np.clip(uv[:, 1], 0, 0.9999) * S).astype(int),
                      (np.clip(uv[:, 0], 0, 0.9999) * S).astype(int)]
        vlum = (0.299 * samp_v[:, 0] + 0.587 * samp_v[:, 1]
                + 0.114 * samp_v[:, 2]) / 255.0
        d_all = pos - centre2
        d_all /= np.maximum(np.linalg.norm(d_all, axis=1, keepdims=True), 1e-9)
        cap_uv = uv.copy()
        bare_v = vlum >= 0.16
        cap_uv[bare_v, 0] = patch2[0] + 0.045 * d_all[bare_v, 0]
        cap_uv[bare_v, 1] = patch2[1] - 0.045 * d_all[bare_v, 1] + 0.02 * d_all[bare_v, 2]
        rtris = np.where(region2)[0]
        posS = np.zeros((S2, S2, 3), dtype=np.float32)
        uvS = cap_uv * (S2 - 1)
        for ti in rtris:
            tri = uvS[indices[ti]]
            x0, x1 = int(max(tri[:, 0].min(), 0)), int(min(tri[:, 0].max(), S2 - 1))
            y0, y1 = int(max(tri[:, 1].min(), 0)), int(min(tri[:, 1].max(), S2 - 1))
            if x1 < x0 or y1 < y0:
                continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
            (ax, ay), (bx, by), (cx2, cy2) = tri
            den = (by - cy2) * (ax - cx2) + (cx2 - bx) * (ay - cy2)
            if abs(den) < 1e-9:
                continue
            w0 = ((by - cy2) * (gx - cx2) + (cx2 - bx) * (gy - cy2)) / den
            w1 = ((cy2 - ay) * (gx - cx2) + (ax - cx2) * (gy - cy2)) / den
            w2 = 1 - w0 - w1
            inside = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
            if not inside.any():
                continue
            P = pos[indices[ti]]
            sub_p = w0[:, :, None] * P[0] + w1[:, :, None] * P[1] + w2[:, :, None] * P[2]
            reg_p = posS[y0:y1 + 1, x0:x1 + 1]
            reg_p[inside] = sub_p[inside]
            posS[y0:y1 + 1, x0:x1 + 1] = reg_p
        sx2, sy2 = posS[:, :, 0], posS[:, :, 1]
        sdir = posS - centre2
        sdir /= np.maximum(np.linalg.norm(sdir, axis=2, keepdims=True), 1e-9)
        band = np.zeros((S2, S2), dtype=bool)
        for cband in (-0.052, -0.018, 0.018, 0.052):
            band |= np.abs(sx2 - cband) < 0.009
        streak2 = (sy2 > 1.58) & (sdir[:, :, 1] > 0.28) & band
        STREAK = (36, 92, 205)
        a = upscale(streak2)[:, :, None]
        flat_col = np.stack([STREAK[c] * lumf for c in range(3)], axis=2)
        out = out * (1 - a) + flat_col * a
        print("streak px:", int((upscale(streak2) > 0.5).sum()))
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    stats = {"shirt_px": int((upscale(shirt2) > 0.5).sum()),
             "throat_px": int((upscale(throat2) > 0.5).sum()),
             "chain_px": int((upscale(chain2) > 0.5).sum()),
             "scalp_px": int((zonemap == 4).sum()),
             "hairbase": HAIRBASE, "skin": SKIN}
    return buf.getvalue(), stats


# ---------------------------------------------------------------- assembly
def build(out_name, shirt_rgb, chain_rgb, streaks=False):
    """Build one twin GLB: shape, posture, hair cap, gangster texture."""
    g = GLB(SRC)
    prim = g.gltf["meshes"][0]["primitives"][0]
    pos = g.read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    nrm0 = g.read_acc(prim["attributes"]["NORMAL"]).astype(np.float64)
    uv = g.read_acc(prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    joints = g.read_acc(prim["attributes"]["JOINTS_0"]).astype(int)
    weights = g.read_acc(prim["attributes"]["WEIGHTS_0"]).astype(np.float64)
    indices = g.read_acc(prim["indices"]).astype(np.int64).reshape(-1, 3)
    dom = joints[np.arange(len(pos)), np.argmax(weights, axis=1)]
    atlas = load_atlas(g)
    region, scalp_tris, _ht, centre, patch_uv = select_hair_region(
        pos, uv, indices, dom, atlas)
    skin = g.gltf["skins"][0]
    # rest joint positions via node globals at rest
    rest = rest_joint_positions(g)
    newpos = shape_vertices(pos, joints, weights, rest)
    newnrm = recompute_normals(newpos, indices)
    cpos, cnrm, cuv2, cj, cw, cidx = build_cap(
        newpos, newnrm, uv, joints, weights, indices, region, centre,
        patch_uv, atlas)
    mpos = np.concatenate([newpos, cpos])
    mnrm = np.concatenate([newnrm, cnrm])
    muv = np.concatenate([uv, cuv2])
    mj = np.concatenate([joints, cj])
    mw = np.concatenate([weights, cw])
    midx = np.concatenate([indices, cidx + len(pos)])
    jtype = g.gltf["accessors"][prim["attributes"]["JOINTS_0"]]["componentType"]
    itype = g.gltf["accessors"][prim["indices"]]["componentType"]
    prim["attributes"]["POSITION"] = append_accessor(g, mpos.astype(np.float32), "VEC3", 5126, minmax=True)
    prim["attributes"]["NORMAL"] = append_accessor(g, mnrm.astype(np.float32), "VEC3", 5126)
    prim["attributes"]["TEXCOORD_0"] = append_accessor(g, muv.astype(np.float32), "VEC2", 5126)
    prim["attributes"]["JOINTS_0"] = append_accessor(g, mj.astype(np.uint16), "VEC4", jtype)
    prim["attributes"]["WEIGHTS_0"] = append_accessor(g, mw.astype(np.float32), "VEC4", 5126)
    prim["indices"] = append_accessor(g, midx.astype(np.uint32).reshape(-1), "SCALAR", itype)
    apply_posture(g)
    jpeg, stats = paint_texture(GLB(SRC), shirt_rgb, chain_rgb, scalp_tris,
                                streaks=streaks)
    binb = bytearray(g.bin)
    while len(binb) % 4:
        binb.append(0)
    new_off = len(binb)
    binb += jpeg
    while len(binb) % 4:
        binb.append(0)
    g.gltf["bufferViews"][1]["byteOffset"] = new_off
    g.gltf["bufferViews"][1]["byteLength"] = len(jpeg)
    g.bin = binb
    out_path = os.path.join(OUT_DIR, out_name)
    g.save(out_path)
    print(out_path, "cap tris:", int(region.sum()), "texture stats:", stats,
          "jpeg bytes:", len(jpeg))
    return out_path


def rest_joint_positions(g):
    """World positions of the skin joints at rest (from node transforms)."""
    nodes = g.gltf["nodes"]
    parent = {}
    for i, n in enumerate(nodes):
        for c in n.get("children", []):
            parent[c] = i

    def local(n):
        """Compose a node's local TRS matrix."""
        m = np.eye(4)
        if "matrix" in n:
            return np.array(n["matrix"]).reshape(4, 4).T
        t = np.array(n.get("translation", [0, 0, 0]), dtype=np.float64)
        q = np.array(n.get("rotation", [0, 0, 0, 1]), dtype=np.float64)
        s = np.array(n.get("scale", [1, 1, 1]), dtype=np.float64)
        x, y, z, w = q
        R = np.array([
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        m[:3, :3] = R * s
        m[:3, 3] = t
        return m

    cache = {}

    def world(i):
        """World matrix of node i (memoised up the parent chain)."""
        if i in cache:
            return cache[i]
        m = local(nodes[i])
        if i in parent:
            m = world(parent[i]) @ m
        cache[i] = m
        return m

    skin = g.gltf["skins"][0]
    return np.stack([world(n)[:3, 3] for n in skin["joints"]])


if __name__ == "__main__":
    build("twins-ciro.glb", (24, 38, 92), (200, 164, 64), streaks=True)   # royal-blue shirt, gold chain, blue streaks
    build("twins-rio.glb", (32, 32, 38), (186, 194, 204))                  # charcoal shirt, silver chain

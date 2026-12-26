#!/usr/bin/env python3
"""Build the refined twins bodies for Armyverse's real-people proof (PR #43).

Derived from Grab3D's CC0 "Man in T-Shirt and Jeans"
(godot/assets/models/casual-man-rigged.glb, kept untouched). Per Solo's
direction (2026-12-25) this script produces twins-ciro.glb / twins-rio.glb:

1. MUSCLE — bind-pose vertex shaping: broader shoulders, bigger arms,
   fuller chest (strong athletic build), chest lifted. Skin weights drive
   every zone so blends stay smooth; UVs untouched (no texture stretch
   beyond the small smooth displacement).
2. POSTURE — constant corrective local rotations baked into BOTH walk and
   run animation channels (spine extension + shoulders back), so the held
   standing frame stands straight: no slouch, chest up and out.
3. SUIT — the stock T-shirt/jeans are re-painted on the model's own atlas:
   geometry-driven UV masks (torso+arms = jacket, legs = trousers,
   feet = shoes; head/hands untouched) with the original baked luminance
   kept as shading. Shirt wedge + tie painted on the chest front.
   Ciro's tie is royal blue, Rio's is pale ice-silver — the only suit
   difference; the brothers are otherwise identical, as designed.

Usage: python3 build_twins.py [--shape-only]   (shape-only: no file output,
writes shaped bind pose to shaped_bind.npy for inspection)
"""
import io, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, "/home/hatch/workspace/armyverse-twins-v2")
from glb_lib import GLB, quat_mul, quat_axis_angle

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "godot", "assets", "models", "casual-man-rigged.glb")
OUT_DIR = os.path.join(ROOT, "godot", "assets", "models")

# joint indices in skin order
J = {"Hips": 0, "LUpLeg": 1, "LLeg": 2, "LFoot": 3, "LToe": 4, "RUpLeg": 5, "RLeg": 6,
     "RFoot": 7, "RToe": 8, "Spine02": 9, "Spine01": 10, "Spine": 11, "LShoulder": 12,
     "LArm": 13, "LForeArm": 14, "LHand": 15, "neck": 16, "Head": 17, "head_end": 18,
     "headfront": 19, "RShoulder": 20, "RArm": 21, "RForeArm": 22, "RHand": 23}

POSTURE = {  # bone -> (axis, degrees), local post-multiply q' = q * qcorr
    "Spine": ((1, 0, 0), -3.0), "Spine01": ((1, 0, 0), -4.0), "Spine02": ((1, 0, 0), -4.0),
    "neck": ((1, 0, 0), -1.5), "Head": ((1, 0, 0), -1.0),
    "LeftShoulder": ((0, 1, 0), -7.0), "RightShoulder": ((0, 1, 0), -7.0),
}

def bump(s, c, w):
    return np.exp(-((s - c) / w) ** 2)

def prof(y, pts):
    """Piecewise-linear profile through (y, value) points."""
    ys = np.array([p[0] for p in pts])
    vs = np.array([p[1] for p in pts])
    return np.interp(y, ys, vs)

def smooth_band(y, lo, hi, feather=0.03):
    return np.clip((y - (lo - feather)) / (2 * feather), 0, 1) * np.clip(((hi + feather) - y) / (2 * feather), 0, 1)

def full_weights(joints, weights, nj=24):
    """Expand (N,4) joint/weight influences to a dense (N, nj) weight matrix."""
    W = np.zeros((len(joints), nj), dtype=np.float64)
    for k in range(joints.shape[1]):
        np.add.at(W, (np.arange(len(joints)), joints[:, k]), weights[:, k])
    return W

# ---------------------------------------------------------------- shaping
def shape_vertices(pos, joints, weights, joint_rest):
    v = pos.copy()
    x, y, z = v[:, 0], v[:, 1], v[:, 2]
    w = full_weights(joints, weights)
    # --- torso ---
    w_t = w[:, J["Spine"]] + w[:, J["Spine01"]] + w[:, J["Spine02"]]
    w_sh_all = w[:, J["LShoulder"]] + w[:, J["RShoulder"]]
    w_armchain = (w[:, J["LArm"]] + w[:, J["LForeArm"]] + w[:, J["LHand"]] +
                  w[:, J["RArm"]] + w[:, J["RForeArm"]] + w[:, J["RHand"]])
    # membership: spine-led, deltoids partly in, arm chain out — smooth in y
    blend = np.clip((w_t + 0.55 * w_sh_all - w_armchain) * 1.6, 0, 1) * smooth_band(y, 0.97, 1.52, 0.05)
    z_axis = prof(y, [(0.95, -0.048), (1.102, -0.054), (1.224, -0.063), (1.349, -0.072), (1.55, -0.080)])
    sx = prof(y, [(0.95, 1.03), (1.00, 1.03), (1.10, 1.08), (1.24, 1.155), (1.40, 1.20), (1.48, 1.09), (1.55, 1.02)])
    sz = prof(y, [(0.95, 1.03), (1.00, 1.03), (1.10, 1.09), (1.24, 1.19), (1.40, 1.24), (1.48, 1.09), (1.55, 1.02)])
    x0 = -0.003
    nx = x0 + (x - x0) * sx
    nz = z_axis + (z - z_axis) * sz
    v[:, 0] += (nx - x) * blend
    v[:, 2] += (nz - z) * blend
    # pec fullness: extra forward push on the chest front
    front = np.clip((z - z_axis) / 0.10, 0, 1)
    pec = bump(y, 1.335, 0.055) * np.exp(-(x / 0.115) ** 2)
    v[:, 2] += 0.018 * pec * front * blend
    # chest lift
    v[:, 1] += 0.013 * smooth_band(y, 1.14, 1.46) * blend
    # --- shoulders: push the girdle out ---
    w_sh = w_sh_all
    band = smooth_band(y, 1.26, 1.50, 0.05)
    v[:, 0] += np.sign(x - x0) * 0.026 * w_sh * band
    v[:, 1] += 0.004 * w_sh * band
    # --- arms: radial growth around each bone segment ---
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
        # deltoid cap: push verts near the shoulder joint outward
        d = v - A
        dist = np.linalg.norm(d, axis=1)
        cap = np.clip(1.0 - dist / 0.17, 0, 1) ** 2
        v += (d / np.maximum(dist, 1e-6)[:, None]) * (0.010 * cap * np.clip(w[:, J[jsh]], 0, 1))[:, None]
        # forearm
        bc = C - B
        s2 = np.clip(((v - B) @ bc) / (bc @ bc), 0, 1)
        closest2 = B + s2[:, None] * bc
        radial2 = v - closest2
        f2 = 1.0 + 0.24 * bump(s2, 0.30, 0.30)
        v += radial2 * (f2 - 1.0)[:, None] * np.clip(w[:, J[jf]], 0, 1)[:, None]
    return v

def recompute_normals(pos, indices):
    tris = pos[indices]
    n = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    acc = np.zeros_like(pos)
    for k in range(3):
        np.add.at(acc, indices[:, k], n)
    ln = np.linalg.norm(acc, axis=1, keepdims=True)
    return (acc / np.maximum(ln, 1e-9)).astype(np.float32)

# ---------------------------------------------------------------- posture
def apply_posture(g):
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

# ---------------------------------------------------------------- texture
def paint_texture(g, tie_rgb):
    """Full texture pipeline: returns new basecolor JPEG bytes."""
    prim = g.gltf["meshes"][0]["primitives"][0]
    pos = g.read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = g.read_acc(prim["attributes"]["NORMAL"]).astype(np.float64)
    uv = g.read_acc(prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    joints = g.read_acc(prim["attributes"]["JOINTS_0"]).astype(int)
    weights = g.read_acc(prim["attributes"]["WEIGHTS_0"]).astype(np.float64)
    indices = g.read_acc(prim["indices"]).astype(np.int64).reshape(-1, 3)
    bv = g.gltf["bufferViews"][g.gltf["images"][1]["bufferView"]]
    off = bv.get("byteOffset", 0)
    orig = Image.open(io.BytesIO(bytes(g.bin[off:off + bv["byteLength"]]))).convert("RGB")
    S = orig.size[0]
    # ---- per-pixel 3D position + normal via barycentric rasterisation (numpy, chunked by triangle batch)
    # glTF texcoord v=0 is the TOP of the image; PIL rows also run top-down,
    # so v maps straight onto the row (no flip).
    uvp = np.stack([uv[:, 0] * (S - 1), uv[:, 1] * (S - 1)], axis=1)
    dom = joints[np.arange(len(pos)), np.argmax(weights, axis=1)]
    zone_v = np.zeros(len(pos), dtype=np.uint8)
    zone_v[np.isin(dom, [J["Spine"], J["Spine01"], J["Spine02"], J["LShoulder"], J["RShoulder"],
                         J["LArm"], J["RArm"], J["LForeArm"], J["RForeArm"]])] = 1
    zone_v[np.isin(dom, [J["Hips"], J["LUpLeg"], J["LLeg"], J["RUpLeg"], J["RLeg"]])] = 2
    zone_v[np.isin(dom, [J["LFoot"], J["LToe"], J["RFoot"], J["RToe"]])] = 3
    zonemap = np.zeros((S, S), dtype=np.uint8)
    # draw triangles into an index map with PIL (id-encoded); the zone map only
    # needs per-triangle flat fills.
    idimg = Image.new("I", (S, S), -1)
    idd = ImageDraw.Draw(idimg)
    tri_uv = uvp[indices]
    for ti in range(len(indices)):
        idd.polygon([tuple(tri_uv[ti, 0]), tuple(tri_uv[ti, 1]), tuple(tri_uv[ti, 2])], fill=int(ti))
    tid = np.asarray(idimg)
    hit = tid >= 0
    cz = np.zeros(len(indices), dtype=np.uint8)
    for zc in (1, 2, 3):
        cz[(zone_v[indices] == zc).sum(axis=1) >= 2] = zc
    zonemap[hit] = cz[tid[hit]]
    # ---- barycentric position/normal maps at 1024 for the chest-front rules
    # (per-pixel interpolation: smooth wedge/tie edges, no triangle zigzag)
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
    # dilate zone map by 2px so borders are covered
    for zc in (1, 2, 3):
        m = Image.fromarray(((zonemap == zc) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        zonemap[(np.asarray(m) > 0) & (zonemap == 0)] = zc
    arr = np.asarray(orig).astype(np.float32)
    lum_raw = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]) / 255.0
    # shading comes from a BLURRED luminance: broad folds survive, the tee's
    # chest graphic print and scan blotches do not transfer onto the suit
    lum_img = Image.fromarray((np.clip(lum_raw, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))
    lum = np.asarray(lum_img).astype(np.float32) / 255.0
    out = arr.copy()

    def shade(target, zone_mask, gain=1.0, expo=0.7, lo=0.62, hi=1.30):
        m = zone_mask
        if not m.any():
            return
        ref = max(float(lum[m].mean()), 0.05)
        f = np.clip((lum / ref) ** expo, lo, hi) * gain
        for c in range(3):
            out[:, :, c] = np.where(m, target[c] * f, out[:, :, c])

    JACKET = (23, 23, 27); TROUSER = (29, 29, 34); SHOE = (18, 18, 20)
    SHIRT = (232, 226, 214)
    shade(JACKET, zonemap == 1)
    shade(TROUSER, zonemap == 2)
    shade(SHOE, zonemap == 3, gain=0.85)
    # shirt wedge + tie on the chest front, from the barycentric 1024 maps:
    # masks are computed per-pixel there, upscaled (smooth alpha), and the
    # colours composited flat so the tee's dark chest print can't darken them.
    px2, py2, pz2 = pos2[:, :, 0], pos2[:, :, 1], pos2[:, :, 2]
    nl = np.maximum(np.linalg.norm(nrm2, axis=2, keepdims=True), 1e-9)
    nx2 = (nrm2[:, :, 0] / nl[:, :, 0]); nz2 = (nrm2[:, :, 2] / nl[:, :, 0])
    z_axis2 = prof(py2, [(0.95, -0.048), (1.102, -0.054), (1.224, -0.063), (1.349, -0.072), (1.55, -0.080)])
    front2 = (py2 > 0) & (nz2 > 0.45) & (np.abs(nx2) < 0.5) & (pz2 > z_axis2 + 0.03)
    wedge_half = 0.008 + 0.048 * np.clip((py2 - 1.22) / (1.465 - 1.22), 0, 1)
    shirt2 = front2 & (np.abs(px2) < wedge_half) & (py2 > 1.22) & (py2 < 1.466)
    tie2 = front2 & (np.abs(px2) < 0.0090) & (py2 > 1.24) & (py2 < 1.458)
    knot2 = front2 & (np.abs(px2) < 0.016) & (py2 >= 1.458) & (py2 < 1.472)
    def upscale(m):
        im = Image.fromarray((m * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC)
        return np.asarray(im).astype(np.float32) / 255.0
    lumf = np.clip(lum / max(float(lum[zonemap == 1].mean()), 0.05), 0.92, 1.04)
    for target, m2 in ((SHIRT, shirt2), (tie_rgb, tie2 | knot2)):
        a = upscale(m2)[:, :, None]
        flat_col = np.stack([target[c] * lumf for c in range(3)], axis=2)
        out = out * (1 - a) + flat_col * a
    shirt_m = upscale(shirt2) > 0.5
    tie_m = upscale(tie2 | knot2) > 0.5
    # soft lapel shadow along the wedge edges
    edge2 = front2 & (np.abs(np.abs(px2) - wedge_half) < 0.006) & (py2 > 1.24)
    ea = upscale(edge2)[:, :, None]
    out = out * (1 - 0.28 * ea)
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"shirt_px": int(shirt_m.sum()), "tie_px": int(tie_m.sum()),
                            "jacket_px": int((zonemap == 1).sum()), "trouser_px": int((zonemap == 2).sum()),
                            "shoe_px": int((zonemap == 3).sum())}

# ---------------------------------------------------------------- assembly
def build(out_name, tie_rgb):
    g = GLB(SRC)
    prim = g.gltf["meshes"][0]["primitives"][0]
    pos = g.read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    joints = g.read_acc(prim["attributes"]["JOINTS_0"]).astype(int)
    weights = g.read_acc(prim["attributes"]["WEIGHTS_0"]).astype(np.float64)
    indices = g.read_acc(prim["indices"]).astype(np.int64).reshape(-1, 3)
    skin = g.gltf["skins"][0]
    rest_glob = g.global_mats(g.rest_locals())
    joint_rest = np.stack([rest_glob[n][:3, 3] for n in skin["joints"]])
    newpos = shape_vertices(pos, joints, weights, joint_rest)
    newnrm = recompute_normals(newpos, indices)
    g.write_acc(prim["attributes"]["POSITION"], newpos.astype(np.float32))
    g.write_acc(prim["attributes"]["NORMAL"], newnrm)
    # update POSITION accessor min/max
    acc = g.gltf["accessors"][prim["attributes"]["POSITION"]]
    acc["min"] = newpos.min(axis=0).tolist()
    acc["max"] = newpos.max(axis=0).tolist()
    apply_posture(g)
    jpeg, stats = paint_texture(GLB(SRC), tie_rgb)
    # append new basecolor at the end of the bin, repoint bufferView 1
    binb = bytearray(g.bin)
    while len(binb) % 4:
        binb.append(0)
    new_off = len(binb)
    binb += jpeg
    while len(binb) % 4:
        binb.append(0)
    g.gltf["bufferViews"][1]["byteOffset"] = new_off
    g.gltf["bufferViews"][1]["byteLength"] = len(jpeg)
    g.gltf["buffers"][0]["byteLength"] = len(binb)
    out_path = f"{OUT_DIR}/{out_name}"
    g.save(out_path, new_bin=binb)
    print(out_path, "texture stats:", stats, "jpeg bytes:", len(jpeg))
    return out_path

if __name__ == "__main__":
    if "--shape-only" in sys.argv:
        g = GLB(SRC)
        prim = g.gltf["meshes"][0]["primitives"][0]
        pos = g.read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
        joints = g.read_acc(prim["attributes"]["JOINTS_0"]).astype(int)
        weights = g.read_acc(prim["attributes"]["WEIGHTS_0"]).astype(np.float64)
        skin = g.gltf["skins"][0]
        rest_glob = g.global_mats(g.rest_locals())
        joint_rest = np.stack([rest_glob[n][:3, 3] for n in skin["joints"]])
        np.save("/home/hatch/workspace/armyverse-twins-v2/shaped_bind.npy",
                shape_vertices(pos, joints, weights, joint_rest))
        print("saved shaped_bind.npy")
    else:
        build("twins-ciro.glb", (22, 52, 150))    # deep royal blue tie
        build("twins-rio.glb", (178, 190, 200))   # pale ice-silver tie

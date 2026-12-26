#!/usr/bin/env python3
"""Build 13 original 'Companion Puffle' preview GLBs — FIX PASS 2 (Solo's verdict, 2026-12-26).

Carried over from fix pass 1 (Solo's first verdict):
ONE-BODY RULE — every model uses the approved Puffle GLB body EXACTLY as it
is. No reshaping, squashing, stretching or tapering. Body vertex positions are
written byte-identical to the source (asserted, and re-verified by parsing
the written GLBs back).

Fix pass 2 rules (Solo's second verdict):
1. NO POKE-OUT PIECES. The droplet-tip cone, flame-tuft cones and wavy hem
   skirt are REMOVED — nothing may poke out of the body. Dripple / Emburr /
   Booberry get NO add-on piece at all; their identity is fur color/texture
   only. Paige's glasses and the Mastered crown stay: they are proper
   accessories sitting ON the body.
2. CLEAN SKIN. No speckles, dots or sparkle baked into any skin texture.
   Frozen = clean pale ice-blue grading only. Infinite = clean smooth
   cosmic gradient only — the gradient is computed from the model's 3D
   surface positions (rasterized through the UV map) so it flows smoothly
   over the body instead of banding per UV island. No stars in the skin.
3. FACE UNTOUCHED. The face/eye region of the texture stays EXACTLY as the
   source model's own texture in every finish. The face region was found
   mechanically: the atlas texels sampled by the 162 face-zone triangles
   form exactly two blocks — the eye-white square (x 384-511, y 384-511,
   pupil included) and the muzzle rectangle (x 416-479, y 128-255) — and
   ZERO non-face triangles sample them. Those texels are restored to the
   source values after grading and re-verified from the written GLBs
   (max abs diff must be 0). No emissive texture/factor either, so nothing
   glows over the face.

Ideas only from the reference concepts; all names/designs original."""
import struct, json, io, math, os
import numpy as np
from PIL import Image, ImageFilter

SRC = '/home/hatch/workspace/puffle-rush-web-publish/assets/characters/puffle.glb'
OUT = '/home/hatch/workspace/armyverse-puffle-world/work/models_staging'
os.makedirs(OUT, exist_ok=True)

# ---------- load base ----------
d = open(SRC, 'rb').read()
clen, _ = struct.unpack('<II', d[12:20])
gltf = json.loads(d[20:20+clen])
off = 20 + clen
blen, _ = struct.unpack('<II', d[off:off+8])
binchunk = d[off+8:off+8+blen]
bv = gltf['bufferViews']

def acc(i):
    a = gltf['accessors'][i]; v = bv[a['bufferView']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = a['count']
    if a['type'] == 'VEC3':
        return np.frombuffer(binchunk, dtype=np.float32, count=n*3, offset=o).reshape(n, 3).copy()
    if a['type'] == 'VEC2':
        return np.frombuffer(binchunk, dtype=np.float32, count=n*2, offset=o).reshape(n, 2).copy()
    return np.frombuffer(binchunk, dtype=np.uint16, count=n, offset=o).copy()

POS0, UV0, IDX0 = acc(0), acc(2), acc(3)
img_bytes = binchunk[bv[4].get('byteOffset', 0): bv[4].get('byteOffset', 0) + bv[4]['byteLength']]
ATLAS8 = np.asarray(Image.open(io.BytesIO(img_bytes)).convert('RGB')).copy()
ATLAS = ATLAS8.astype(np.float32) / 255.0
Hh, Ww = ATLAS.shape[:2]
SRC_BBOX = (POS0.min(0), POS0.max(0))
print('source body bbox min', SRC_BBOX[0], 'max', SRC_BBOX[1])

# ---------- face region (mechanically derived, see docstring) ----------
FACE = np.zeros((Hh, Ww), bool)
FACE[384:512, 384:512] = True   # eye-white square + pupil (rows 384-511, cols 384-511)
FACE[128:256, 416:480] = True   # muzzle / face-patch rectangle

def dilate(m, n=3):
    out = m.copy()
    for _ in range(n):
        g = out.copy()
        g[1:, :] |= out[:-1, :]; g[:-1, :] |= out[1:, :]
        g[:, 1:] |= out[:, :-1]; g[:, :-1] |= out[:, 1:]
        out = g
    return out

FACE_SAFE = dilate(FACE, 3)  # grading keep-out zone (core + bleed guard ring)

def compute_normals(p, idx):
    n = np.zeros_like(p)
    tri = p[idx.reshape(-1, 3)]
    fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    for k in range(3):
        np.add.at(n, idx.reshape(-1, 3)[:, k], fn)
    ln = np.linalg.norm(n, axis=1, keepdims=True); ln[ln == 0] = 1
    return (n / ln).astype(np.float32)

# ---------- 3D surface position per atlas texel (for the smooth Infinite gradient) ----------
def build_pos_map():
    """Rasterize every triangle in UV space, barycentrically interpolating
    the 3D vertex positions. Returns (pos_map HxWx3, covered HxW bool)."""
    pos_map = np.zeros((Hh, Ww, 3), np.float32)
    covered = np.zeros((Hh, Ww), bool)
    tris = IDX0.reshape(-1, 3).astype(int)
    for t in tris:
        uv = UV0[t] * np.array([Ww - 1, Hh - 1], np.float32)  # pixel coords (x=u, y=v)
        p3 = POS0[t]
        x0 = max(int(math.floor(uv[:, 0].min())), 0); x1 = min(int(math.ceil(uv[:, 0].max())), Ww - 1)
        y0 = max(int(math.floor(uv[:, 1].min())), 0); y1 = min(int(math.ceil(uv[:, 1].max())), Hh - 1)
        if x1 < x0 or y1 < y0:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        pts = np.stack([gx.ravel(), gy.ravel()], 1).astype(np.float64)
        (ax, ay), (bx, by), (cx, cy) = uv.astype(np.float64)
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12:
            continue
        w0 = ((by - cy) * (pts[:, 0] - cx) + (cx - bx) * (pts[:, 1] - cy)) / den
        w1 = ((cy - ay) * (pts[:, 0] - cx) + (ax - cx) * (pts[:, 1] - cy)) / den
        w2 = 1.0 - w0 - w1
        ok = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        if not ok.any():
            continue
        interp = (w0[:, None] * p3[0] + w1[:, None] * p3[1] + w2[:, None] * p3[2]).astype(np.float32)
        ys = pts[ok, 1].astype(int); xs = pts[ok, 0].astype(int)
        pos_map[ys, xs] = interp[ok]
        covered[ys, xs] = True
    return pos_map, covered

POS_MAP, COVERED = build_pos_map()
print('pos_map texels covered:', int(COVERED.sum()), 'of', Hh * Ww)

# ---------- texture grading (texture only — body geometry untouched) ----------
def rgb2hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(-1); mn = a.min(-1); df = mx - mn
    h = np.zeros_like(mx)
    m = (mx == r) & (df > 0); h[m] = ((g - b)[m] / df[m]) % 6
    m = (mx == g) & (df > 0); h[m] = (b - r)[m] / df[m] + 2
    m = (mx == b) & (df > 0); h[m] = (r - g)[m] / df[m] + 4
    h /= 6.0
    s = np.where(mx > 0, df / np.maximum(mx, 1e-9), 0)
    return h, s, mx

def hsv2rgb(h, s, v):
    i = (h * 6).astype(int) % 6; f = h * 6 - (h * 6).astype(int)
    p = v * (1 - s); q = v * (1 - s * f); t = v * (1 - s * (1 - f))
    out = np.zeros(h.shape + (3,), np.float32)
    conds = [i == 0, i == 1, i == 2, i == 3, i == 4, i == 5]
    vals = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]
    for c, (rr, gg, bb) in zip(conds, vals):
        out[..., 0] = np.where(c, rr, out[..., 0])
        out[..., 1] = np.where(c, gg, out[..., 1])
        out[..., 2] = np.where(c, bb, out[..., 2])
    return out

BASE_HUE = 0.545
TYPE_HUE = {'dripple': 0.545, 'emburr': 0.055, 'booberry': 0.72, 'paige': 0.80,
 'vesper': 0.76, 'nanapuff': 0.135, 'ninjapaw': 0.0, 'patcha': 0.95,
 'boltie': 0.09, 'swirla': 0.92, 'valor': 0.62, 'ribbita': 0.33,
 'scoutie': 0.28, 'gloam': 0.02, 'twirla': 0.88, 'snowbie': 0.545,
 'shardie': 0.52, 'dwellie': 0.07, 'wickie': 0.11, 'fizzit': 0.48}

def grade(kind, family):
    img = ATLAS.copy()
    h, s, v = rgb2hsv(img)
    # fur = everything outside the face keep-out zone; dark shading detail
    # (pupils are inside FACE already) also stays untouched, as in pass 1.
    fur = ~FACE_SAFE & ~(v < 0.10)
    if family == 'classic':
        dh = TYPE_HUE[kind] - BASE_HUE
        h = np.where(fur, (h + dh) % 1.0, h)
        if kind == 'booberry':
            s = np.where(fur, s * 0.22, s); v = np.where(fur, v * 0.55 + 0.50, v)
        elif kind == 'emburr':
            s = np.where(fur, np.clip(s * 1.15, 0, 1), s)
        elif kind == 'paige':
            s = np.where(fur, s * 0.85, s)
        elif kind == 'snowbie':
            s = np.where(fur, s * 0.12, s); v = np.where(fur, np.clip(v * 0.55 + 0.52, 0, 1), v)
        elif kind == 'ninjapaw':
            s = np.where(fur, s * 0.55, s); v = np.where(fur, v * 0.62, v)
    elif family == 'frozen':
        # clean pale ice-blue grading ONLY — no sparkle, no speckles
        h = np.where(fur, (h + (0.53 - BASE_HUE)) % 1.0, h)
        s = np.where(fur, s * 0.32, s); v = np.where(fur, np.clip(v * 0.60 + 0.45, 0, 1), v)
    elif family == 'infinite':
        # clean smooth cosmic gradient over the 3D surface — no stars, no
        # speckles. Hue flows with the body's own height/width; the source
        # fur's saturation/value detail is kept so the coat still reads.
        yy_n = (POS_MAP[..., 1] - SRC_BBOX[0][1]) / (SRC_BBOX[1][1] - SRC_BBOX[0][1])
        xx_n = (POS_MAP[..., 0] - SRC_BBOX[0][0]) / (SRC_BBOX[1][0] - SRC_BBOX[0][0])
        # Narrow analogous cosmic sweep (deep violet -> magenta -> warm
        # coral) instead of a full rainbow: a wide sweep reads as hard
        # stripes across the spiky facets, a narrow one flows smoothly.
        hue3d = (0.74 + 0.32 * yy_n + 0.05 * xx_n) % 1.0
        # texels no triangle covers (atlas bleed space): fall back to a
        # smooth atlas-space sweep so mip bleed stays in-family.
        ay, ax = np.mgrid[0:Hh, 0:Ww]
        hue_fb = (0.74 + 0.32 * (ay / Hh) + 0.05 * (ax / Ww)) % 1.0
        hue_new = np.where(COVERED, hue3d, hue_fb)
        h = np.where(fur, hue_new, h)
        s = np.where(fur, np.clip(s * 1.10 + 0.05, 0, 1), s)
        v = np.where(fur, v * 0.97, v)
    elif family == 'golden':
        h = np.where(fur, (h + (0.115 - BASE_HUE)) % 1.0, h)
        s = np.where(fur, np.clip(s * 1.10, 0, 1), s); v = np.where(fur, np.clip(v * 0.72 + 0.36, 0, 1), v)
    elif family == 'gummy':
        dh = TYPE_HUE[kind] - BASE_HUE
        h = np.where(fur, (h + dh) % 1.0, h)
        s = np.where(fur, np.clip(s * 1.25 + 0.08, 0, 1), s); v = np.where(fur, np.clip(v * 0.85 + 0.22, 0, 1), v)
    elif family == 'galaxy':
        yy_n = (POS_MAP[..., 1] - SRC_BBOX[0][1]) / (SRC_BBOX[1][1] - SRC_BBOX[0][1])
        xx_n = (POS_MAP[..., 0] - SRC_BBOX[0][0]) / (SRC_BBOX[1][0] - SRC_BBOX[0][0])
        hue3d = (0.66 + 0.14 * yy_n + 0.04 * xx_n) % 1.0
        ay, ax = np.mgrid[0:Hh, 0:Ww]
        hue_fb = (0.66 + 0.14 * (ay / Hh) + 0.04 * (ax / Ww)) % 1.0
        hue_new = np.where(COVERED, hue3d, hue_fb)
        h = np.where(fur, hue_new, h)
        s = np.where(fur, np.clip(s * 1.05 + 0.10, 0, 1), s); v = np.where(fur, v * 0.82, v)
    elif family == 'gem':
        dh = TYPE_HUE[kind] - BASE_HUE
        h = np.where(fur, (h + dh) % 1.0, h)
        s = np.where(fur, np.clip(s * 1.30 + 0.05, 0, 1), s); v = np.where(fur, np.clip(v * 1.02 + 0.06, 0, 1), v)
    elif family == 'holofoil':
        yy_n = (POS_MAP[..., 1] - SRC_BBOX[0][1]) / (SRC_BBOX[1][1] - SRC_BBOX[0][1])
        xx_n = (POS_MAP[..., 0] - SRC_BBOX[0][0]) / (SRC_BBOX[1][0] - SRC_BBOX[0][0])
        hue3d = (TYPE_HUE[kind] + 0.28 * yy_n + 0.06 * xx_n) % 1.0
        ay, ax = np.mgrid[0:Hh, 0:Ww]
        hue_fb = (TYPE_HUE[kind] + 0.28 * (ay / Hh) + 0.06 * (ax / Ww)) % 1.0
        hue_new = np.where(COVERED, hue3d, hue_fb)
        h = np.where(fur, hue_new, h)
        s = np.where(fur, np.clip(s * 0.55, 0, 1), s); v = np.where(fur, np.clip(v * 0.80 + 0.28, 0, 1), v)
    elif family == 'mastered':
        h = np.where(fur, (h + (0.115 - BASE_HUE)) % 1.0, h)
        s = np.where(fur, np.clip(s * 1.05, 0, 1), s); v = np.where(fur, np.clip(v * 0.70 + 0.38, 0, 1), v)
    out = hsv2rgb(h, s, v)
    if family == 'infinite':
        # Gentle blur over the graded fur softens the seams where the
        # low-poly UV islands meet, so the gradient flows instead of
        # banding. The face zone is restored exactly right after, so the
        # blur never touches the face.
        blurred = np.asarray(
            Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
            .filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255.0
        out = np.where(fur[..., None], blurred, out)
    # FACE UNTOUCHED: restore the whole keep-out zone to the source texels,
    # exactly — eye whites, pupils, muzzle, and their bleed-guard ring.
    out[FACE_SAFE] = img[FACE_SAFE]
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))

# ---------- add-on pieces: ONLY true accessories that sit ON the body ----------
def torus(cx, cy, cz, R, r, seg=28, tube=10):
    verts, idx = [], []
    for i in range(seg + 1):
        a = 2 * math.pi * i / seg
        for j in range(tube + 1):
            b = 2 * math.pi * j / tube
            x = cx + (R + r * math.cos(b)) * math.cos(a)
            y = cy + (R + r * math.cos(b)) * math.sin(a)
            z = cz + r * math.sin(b)
            verts.append([x, y, z])
    for i in range(seg):
        for j in range(tube):
            a = i * (tube + 1) + j; b2 = a + tube + 1
            idx += [a, b2, a + 1, b2, b2 + 1, a + 1]
    return np.array(verts, np.float32), np.array(idx, np.uint32)

def beam(p1, p2, t):
    p1 = np.array(p1, float); p2 = np.array(p2, float)
    d = p2 - p1; d /= np.linalg.norm(d)
    up = np.array([0, 0, 1.0]) if abs(d[2]) < 0.9 else np.array([0, 1.0, 0])
    u = np.cross(d, up); u /= np.linalg.norm(u)
    w = np.cross(d, u)
    corners = []
    for s in (p1, p2):
        for a in (-1, 1):
            for b in (-1, 1):
                corners.append(s + u * a * t / 2 + w * b * t / 2)
    corners = np.array(corners, np.float32)
    faces = [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    idx = []
    for a,b,c,dd in faces: idx += [a,b,c, a,c,dd]
    return corners, np.array(idx, np.uint32)

def cone(cx, cy, cz, r, hgt, seg=14):
    """Small cone — used ONLY for the crown's points (part of the crown
    accessory that sits on the head), never as a body poke-out."""
    verts = [[0.0, hgt, 0.0]]
    idx = []
    for i in range(seg + 1):
        a = 2 * math.pi * i / seg
        verts.append([r * math.cos(a), 0.0, r * math.sin(a)])
    for i in range(seg):
        idx += [0, i + 2, i + 1]
    v = np.array(verts, np.float32) + np.array([cx, cy, cz], np.float32)
    return v, np.array(idx, np.uint32)

def band(cx, cy, cz, R, hgt, seg=32):
    verts, idx = [], []
    for yy in (cy, cy + hgt):
        for i in range(seg + 1):
            a = 2 * math.pi * i / seg
            verts.append([cx + R * math.cos(a), yy, cz + R * math.sin(a)])
    for i in range(seg):
        a = i; b = i + seg + 1
        idx += [a, b, a + 1, b, b + 1, a + 1]
    return np.array(verts, np.float32), np.array(idx, np.uint32)

def merge(parts):
    vs, is_ = [], []; offv = 0
    for v, i in parts:
        vs.append(v); is_.append(i + offv); offv += len(v)
    return np.concatenate(vs), np.concatenate(is_)

def radial_at(y0, y1):
    m = (POS0[:, 1] >= y0) & (POS0[:, 1] < y1)
    return float(np.sqrt(POS0[m][:, 0] ** 2 + POS0[m][:, 2] ** 2).max())

def glasses():
    # true body: eye surface z ~= 1.24 at (+-0.32, 1.55); rings stand just proud of it
    parts = []
    for sx in (-1, 1):
        parts.append(torus(sx * 0.32, 1.55, 1.27, 0.28, 0.045))
        parts.append(beam([sx * 0.58, 1.59, 1.22], [sx * 1.06, 1.56, 0.02], 0.06))
    parts.append(beam([-0.07, 1.62, 1.30], [0.07, 1.62, 1.30], 0.06))
    return merge(parts)

def crown():
    target = 2.58
    r = radial_at(target - 0.18, target + 0.24) * 0.94
    parts = [band(0, target, 0.10, r, 0.22)]
    for k in range(6):
        a = 2 * math.pi * k / 6
        parts.append(cone(r * math.cos(a), target + 0.18, 0.10 + r * math.sin(a), 0.12, 0.32))
    print('crown radius', round(r, 3), 'at y', target)
    return merge(parts)

def mat(name, rgb, metallic=0.0, rough=0.6):
    return {'name': name, 'pbrMetallicRoughness':
            {'baseColorFactor': [rgb[0], rgb[1], rgb[2], 1.0],
             'metallicFactor': metallic, 'roughnessFactor': rough}}

GLASSES_MAT = mat('glasses', (0.12, 0.12, 0.16), metallic=0.2, rough=0.5)
CROWN_MAT = mat('crown_gold', (1.0, 0.76, 0.28), metallic=0.85, rough=0.32)

# Only Paige (glasses) and Mastered Dripple (crown) carry a piece.
# Dripple / Emburr / Booberry: NO piece — color/texture identity only.
ACC = {'paige': (glasses, GLASSES_MAT)}

# ---------- GLB writer (body positions written EXACTLY as loaded) ----------
def write_glb(path, pos, uv, idx, tex_img, acc_geo=None, acc_mat=None, name='Puffle'):
    assert np.array_equal(pos, POS0), 'BODY POSITIONS MUST EQUAL SOURCE — no reshaping!'
    pos = pos.astype(np.float32)
    nrm = compute_normals(pos, idx.reshape(-1, 3).astype(np.int64))
    buf = io.BytesIO()
    views, accs = [], []
    def add(data, target):
        pad = (4 - buf.tell() % 4) % 4
        if pad: buf.write(b'\x00' * pad)
        o = buf.tell(); buf.write(data)
        views.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(data), 'target': target})
        return len(views) - 1
    def acc_for(view, ctype, typ, arr):
        accs.append({'bufferView': view, 'componentType': ctype, 'count': len(arr), 'type': typ,
                     'min': arr.min(0).tolist() if typ != 'SCALAR' else [int(arr.min())],
                     'max': arr.max(0).tolist() if typ != 'SCALAR' else [int(arr.max())]})
        return len(accs) - 1
    idx16 = idx.astype(np.uint16)
    a_pos = acc_for(add(pos.tobytes(), 34962), 5126, 'VEC3', pos)
    a_nrm = acc_for(add(nrm.tobytes(), 34962), 5126, 'VEC3', nrm)
    a_uv = acc_for(add(uv.astype(np.float32).tobytes(), 34962), 5126, 'VEC2', uv)
    a_idx = acc_for(add(idx16.tobytes(), 34963), 5123, 'SCALAR', idx16)
    prims = [{'attributes': {'POSITION': a_pos, 'NORMAL': a_nrm, 'TEXCOORD_0': a_uv},
              'indices': a_idx, 'material': 0}]
    materials = [{'name': 'puffle_atlas', 'doubleSided': True,
                  'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.0}}]
    if acc_geo is not None:
        av, ai = acc_geo
        an = compute_normals(av, ai.reshape(-1, 3).astype(np.int64))
        b_pos = acc_for(add(av.astype(np.float32).tobytes(), 34962), 5126, 'VEC3', av)
        b_nrm = acc_for(add(an.tobytes(), 34962), 5126, 'VEC3', an)
        ai16 = ai.astype(np.uint16)
        b_idx = acc_for(add(ai16.tobytes(), 34963), 5123, 'SCALAR', ai16)
        materials.append(acc_mat)
        prims.append({'attributes': {'POSITION': b_pos, 'NORMAL': b_nrm},
                      'indices': b_idx, 'material': len(materials) - 1})
    png = io.BytesIO(); tex_img.save(png, 'PNG'); png = png.getvalue()
    img_view = add(png, None); del views[-1]['target']
    doc = {'asset': {'version': '2.0', 'generator': 'puffle-sprite-preview'},
           'scene': 0, 'scenes': [{'nodes': [0]}],
           'nodes': [{'mesh': 0, 'name': name}],
           'meshes': [{'name': name, 'primitives': prims}],
           'materials': materials,
           'textures': [{'source': 0, 'sampler': 0}],
           'images': [{'mimeType': 'image/png', 'bufferView': img_view}],
           'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}],
           'accessors': accs, 'bufferViews': views,
           'buffers': [{'byteLength': buf.tell()}]}
    js = json.dumps(doc).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    binb = buf.getvalue(); binb += b'\x00' * ((4 - len(binb) % 4) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binb)))
        f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(binb), 0x004E4942)); f.write(binb)

# ---------- verification (parse the written GLBs back) ----------
def verify(path, expect_prims):
    d = open(path, 'rb').read()
    clen, _ = struct.unpack('<II', d[12:20])
    g = json.loads(d[20:20+clen])
    off = 20 + clen
    blen, _ = struct.unpack('<II', d[off:off+8])
    binb = d[off+8:off+8+blen]
    bvs = g['bufferViews']
    prims = g['meshes'][0]['primitives']
    assert len(prims) == expect_prims, f'{path}: {len(prims)} prims, expected {expect_prims}'
    pa = g['accessors'][prims[0]['attributes']['POSITION']]
    pv = bvs[pa['bufferView']]
    po = pv.get('byteOffset', 0) + pa.get('byteOffset', 0)
    pos = np.frombuffer(binb, dtype=np.float32, count=pa['count']*3, offset=po)
    body_ok = np.array_equal(pos, POS0.reshape(-1))
    iv = bvs[g['images'][0]['bufferView']]
    io_ = iv.get('byteOffset', 0)
    tex = np.asarray(Image.open(io.BytesIO(binb[io_:io_+iv['byteLength']])).convert('RGB')).astype(int)
    face_diff = int(np.abs(tex[FACE] - ATLAS8[FACE].astype(int)).max())
    safe_diff = int(np.abs(tex[FACE_SAFE] - ATLAS8[FACE_SAFE].astype(int)).max())
    return body_ok, face_diff, safe_diff

made = []
BUILD_PLAN = [(k, 'classic') for k in
    ('vesper','nanapuff','ninjapaw','patcha','boltie','swirla','valor',
     'ribbita','scoutie','gloam','twirla','snowbie','shardie','dwellie',
     'wickie','fizzit')]
BUILD_PLAN += [('dripple', f) for f in ('golden','gummy','galaxy','gem','holofoil')]
BUILD_PLAN += [('paige', f) for f in ('golden','gummy','galaxy','gem','holofoil')]
for kind, fam in BUILD_PLAN:
    if True:
        tex = grade(kind, fam)
        fn = f'{kind}_{fam}.glb'
        if kind in ACC:
            piece_fn, piece_mat = ACC[kind]
            write_glb(os.path.join(OUT, fn), POS0, UV0, IDX0, tex,
                      piece_fn(), piece_mat, name=f'{kind}_{fam}')
            prims = 2
        else:
            write_glb(os.path.join(OUT, fn), POS0, UV0, IDX0, tex, name=f'{kind}_{fam}')
            prims = 1
        made.append((fn, prims))
# Mastered Dripple — SAME body size as everyone; crown + clean gold texture only
tex = grade('dripple', 'mastered')
write_glb(os.path.join(OUT, 'dripple_mastered.glb'), POS0, UV0, IDX0, tex,
          crown(), CROWN_MAT, name='dripple_mastered')
made.append(('dripple_mastered.glb', 2))
print('built', len(made))

print('\n--- VERIFICATION (parsed back from written GLBs) ---')
all_ok = True
for fn, prims in made:
    body_ok, fd, sd = verify(os.path.join(OUT, fn), prims)
    ok = body_ok and fd == 0 and sd == 0
    all_ok &= ok
    print(f'{fn:26s} prims={prims} body_identical={body_ok} '
          f'face_max_diff={fd} face+guard_max_diff={sd} {"OK" if ok else "FAIL"}')
print('ALL OK' if all_ok else 'VERIFICATION FAILED')

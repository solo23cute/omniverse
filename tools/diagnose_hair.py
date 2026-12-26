#!/usr/bin/env python3
"""Diagnose why the twins' crown reads bald in the real-people proof.

Loads the untouched CC0 source model, finds the head triangles, samples the
atlas colour under each head triangle, and runs a downward ray-coverage test
over the crown: for a grid of points above the head, the first triangle a
vertical ray hits is classified as hair-textured or skin-textured. Prints
where the crown is covered by hair geometry and where bare scalp shows.
"""
import io
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, "/home/hatch/workspace/armyverse-twins-v3")
from glb_io import GLB

SRC = "/home/hatch/workspace/armyverse-real-people/godot/assets/models/casual-man-rigged.glb"


def main():
    """Run the crown-coverage diagnosis and print a plain report."""
    g = GLB(SRC)
    prim = g.gltf["meshes"][0]["primitives"][0]
    pos = g.read_acc(prim["attributes"]["POSITION"])
    nrm = g.read_acc(prim["attributes"]["NORMAL"])
    uv = g.read_acc(prim["attributes"]["TEXCOORD_0"])
    joints = g.read_acc(prim["attributes"]["JOINTS_0"]).astype(int)
    weights = g.read_acc(prim["attributes"]["WEIGHTS_0"])
    idx = g.read_acc(prim["indices"]).astype(np.int64).reshape(-1, 3)

    skin = g.gltf["skins"][0]
    names = [g.gltf["nodes"][n].get("name") for n in skin["joints"]]
    head_j = names.index("Head")
    neck_j = names.index("neck")
    print("skin order head/neck:", head_j, neck_j)

    # base colour atlas (image index 1, as in the V2 pipeline)
    bv = g.gltf["bufferViews"][g.gltf["images"][1]["bufferView"]]
    off = bv.get("byteOffset", 0)
    img = Image.open(io.BytesIO(bytes(g.bin[off:off + bv["byteLength"]]))).convert("RGB")
    S = img.size[0]
    arr = np.asarray(img).astype(np.float64)
    print("atlas size:", img.size)

    def tex_at(u, v):
        """Sample the atlas at glTF uv (v=0 is the top row in this file)."""
        x = int(np.clip(u, 0, 0.9999) * S)
        y = int(np.clip(v, 0, 0.9999) * S)
        return arr[y, x]

    dom = joints[np.arange(len(pos)), np.argmax(weights, axis=1)]
    cen = pos[idx].mean(axis=1)
    cuv = uv[idx].mean(axis=1)
    head_tri = np.isin(dom[idx].max(axis=1), [head_j]) & (cen[:, 1] > 1.45)
    # dominant joint per triangle = the joint of the majority of its verts
    tri_dom = np.array([np.bincount(dom[t], minlength=24).argmax() for t in idx])
    head_tri = (tri_dom == head_j) & (cen[:, 1] > 1.45)
    print("head triangles (dominant=Head, y>1.45):", int(head_tri.sum()),
          "of", len(idx))

    cols = np.array([tex_at(cuv[i, 0], cuv[i, 1]) for i in np.where(head_tri)[0]])
    lum = (0.299 * cols[:, 0] + 0.587 * cols[:, 1] + 0.114 * cols[:, 2]) / 255.0
    # hair on this model is dark brown (low lum, warm); skin is mid tan
    hair_like = lum < 0.16
    print("head-tri texture: hair-like(dark) %d  skin-like %d"
          % (int(hair_like.sum()), int((~hair_like).sum())))

    hy = cen[head_tri][:, 1]
    print("head tri height range: %.3f .. %.3f" % (hy.min(), hy.max()))
    top = cen[head_tri][hy > np.percentile(hy, 90)]
    print("top-decile head tri centroid mean:", top.mean(axis=0).round(3))

    # UV footprint of hair-like vs skin-like head triangles
    huv = cuv[head_tri]
    print("hair-like UV u range %.3f..%.3f  v range %.3f..%.3f"
          % (huv[hair_like, 0].min(), huv[hair_like, 0].max(),
             huv[hair_like, 1].min(), huv[hair_like, 1].max()))
    print("skin-like UV u range %.3f..%.3f  v range %.3f..%.3f"
          % (huv[~hair_like, 0].min(), huv[~hair_like, 0].max(),
             huv[~hair_like, 1].min(), huv[~hair_like, 1].max()))

    # ---- downward ray coverage over the crown
    tris = pos[idx]
    v0, v1, v2 = tris[:, 0], tris[:, 1], tris[:, 2]
    e1, e2 = v1 - v0, v2 - v0
    tri_col = np.array([tex_at(cuv[i, 0], cuv[i, 1]) for i in range(len(idx))])
    tri_lum = (0.299 * tri_col[:, 0] + 0.587 * tri_col[:, 1]
               + 0.114 * tri_col[:, 2]) / 255.0
    tri_hair = tri_lum < 0.16

    def first_hit(px, pz):
        """First triangle hit by a ray from (px, 2.2, pz) pointing down."""
        o = np.array([px, 2.2, pz])
        d = np.array([0.0, -1.0, 0.0])
        pvec = np.cross(d, e2)
        det = np.einsum("ij,ij->i", e1, pvec)
        ok = np.abs(det) > 1e-10
        inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
        tvec = o - v0
        u = np.einsum("ij,ij->i", tvec, pvec) * inv
        qvec = np.cross(tvec, e1)
        v = np.einsum("j,ij->i", d, qvec) * inv
        t = np.einsum("ij,ij->i", e2, qvec) * inv
        hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0)
        if not hit.any():
            return None
        ti = int(np.argmin(np.where(hit, t, 1e9)))
        return ti, t[ti]

    xs = np.linspace(-0.085, 0.085, 13)
    zs = np.linspace(-0.085, 0.10, 13)
    hair_hits = skin_hits = miss = 0
    skin_pts = []
    for px in xs:
        for pz in zs:
            r = first_hit(px, pz)
            if r is None:
                miss += 1
            elif tri_hair[r[0]]:
                hair_hits += 1
            else:
                skin_hits += 1
                skin_pts.append((round(float(px), 3), round(float(pz), 3)))
    print("crown grid: hair-first %d  skin-first %d  miss %d"
          % (hair_hits, skin_hits, miss))
    print("skin-first points (x,z):", skin_pts)

    # head bounding box and scalp top
    hp = pos[dom == head_j]
    print("head verts bbox x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f"
          % (hp[:, 0].min(), hp[:, 0].max(), hp[:, 1].min(), hp[:, 1].max(),
             hp[:, 2].min(), hp[:, 2].max()))
    # hair-like head verts vs skin-like head verts, top region
    hv = np.where(dom == head_j)[0]
    hcol = np.array([tex_at(uv[i, 0], uv[i, 1]) for i in hv])
    hlum = (0.299 * hcol[:, 0] + 0.587 * hcol[:, 1] + 0.114 * hcol[:, 2]) / 255.0
    for lab, m in (("hair", hlum < 0.16), ("skin", hlum >= 0.16)):
        pp = pos[hv][m]
        if len(pp):
            print("%s head verts: n=%d ymax=%.3f y@top mean x/z spread %.3f/%.3f"
                  % (lab, len(pp), pp[:, 1].max(),
                     pp[:, 0].std(), pp[:, 2].std()))


if __name__ == "__main__":
    main()

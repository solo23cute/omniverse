#!/usr/bin/env python3
"""Regenerate the Godot project's binary assets from files already in this repo.

The repo already carries everything the Godot proof needs, embedded in the
web build for offline bundling:

  js/models/human-woman.js / human-man.js   MakeHuman CC0 human GLBs,
                                            gzip + base64 string chunks
  js/textures/photo-textures.js             ambientCG CC0 photo/PBR maps
                                            as data URIs (color/rough/normal)

Binary files can't ride along with every sync path, so this script rebuilds
godot/assets/ from the repo's own JS files. Run from the repository root:

    python3 tools/extract_assets.py

Output:
    godot/assets/models/human-woman.glb, human-man.glb
    godot/assets/textures/<set>_<map>.jpg   (asphalt/concrete/brick/grass x
                                             color/rough/normal)
Licences: see ASSETS-LICENSE.md.
"""
import base64
import gzip
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def extract_models() -> None:
    out_dir = os.path.join(ROOT, "godot", "assets", "models")
    os.makedirs(out_dir, exist_ok=True)
    for name in ("woman", "man"):
        src = os.path.join(ROOT, "js", "models", f"human-{name}.js")
        with open(src, encoding="utf-8") as fh:
            text = fh.read()
        b64 = "".join(re.findall(r"'([A-Za-z0-9+/=]+)'", text))
        raw = gzip.decompress(base64.b64decode(b64))
        if raw[:4] != b"glTF":
            raise SystemExit(f"{src}: decompressed data is not a GLB")
        dst = os.path.join(out_dir, f"human-{name}.glb")
        with open(dst, "wb") as fh:
            fh.write(raw)
        print(f"wrote {dst} ({len(raw)} bytes)")


def extract_animals() -> None:
    """Animal GLBs (Quaternius CC0; cat/bear/hawk CC-BY — ASSETS-LICENSE.md)
    embedded gzip+base64 in js/models/animals-a.js / animals-b.js."""
    out_dir = os.path.join(ROOT, "godot", "assets", "models", "animals")
    os.makedirs(out_dir, exist_ok=True)
    count = 0
    for part in ("a", "b"):
        src = os.path.join(ROOT, "js", "models", f"animals-{part}.js")
        if not os.path.exists(src):
            print(f"skip {src} (not present)")
            continue
        with open(src, encoding="utf-8") as fh:
            text = fh.read()
        for species, b64 in re.findall(
                r"ARMY_ANIMAL_MODELS\['([a-z_]+)'\]='([A-Za-z0-9+/=]+)'", text):
            raw = gzip.decompress(base64.b64decode(b64))
            if raw[:4] != b"glTF":
                raise SystemExit(f"{src}: {species} is not a GLB")
            dst = os.path.join(out_dir, f"{species}.glb")
            with open(dst, "wb") as fh:
                fh.write(raw)
            count += 1
    print(f"wrote {count} animal GLBs to {out_dir}")


def extract_textures() -> None:
    out_dir = os.path.join(ROOT, "godot", "assets", "textures")
    os.makedirs(out_dir, exist_ok=True)
    src = os.path.join(ROOT, "js", "textures", "photo-textures.js")
    with open(src, encoding="utf-8") as fh:
        text = fh.read()
    match = re.search(r"window\.PHOTO_TEX=(\{.*\});?\s*$", text, re.S)
    if not match:
        raise SystemExit(f"{src}: PHOTO_TEX object not found")
    data = json.loads(match.group(1))
    for tex_set, maps in data.items():
        for map_name, uri in maps.items():
            if not (isinstance(uri, str) and uri.startswith("data:")):
                continue
            mime = uri.split(";", 1)[0].split(":", 1)[1]
            ext = "jpg" if "jpeg" in mime else "png"
            dst = os.path.join(out_dir, f"{tex_set}_{map_name}.{ext}")
            with open(dst, "wb") as fh:
                fh.write(base64.b64decode(uri.split(",", 1)[1]))
            print(f"wrote {dst}")


if __name__ == "__main__":
    extract_models()
    extract_animals()
    extract_textures()
    print("Done. Open godot/project.godot in Godot 4.4+ to import the assets.")
    sys.exit(0)

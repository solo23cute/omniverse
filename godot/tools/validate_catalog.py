#!/usr/bin/env python3
"""Fail if the 3D migration catalogue drifts from the authoritative manifest."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "san-aurelio.manifest.json"
CATALOG_PATH = Path(__file__).resolve().parents[1] / "data" / "world_catalog.json"


def main() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))

    expected = {
        "schema_version": manifest["schema_version"],
        "districts": manifest["districts"],
        "features": manifest["features"],
        "workability_contracts": manifest["workability_contracts"],
        "build_profiles": manifest["builds"],
        "save_preservation": manifest["preserve"],
    }
    for key, value in expected.items():
        if catalog.get(key) != value:
            raise SystemExit(f"Catalogue mismatch: {key}")

    print(
        "Catalogue OK: "
        f"{len(catalog['districts'])} districts, "
        f"{len(catalog['features'])} features, "
        f"{len(catalog['workability_contracts'])} workability contracts."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

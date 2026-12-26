#!/usr/bin/env python3
"""Minimal glTF binary (GLB) reader/writer helpers for the twins V3 pass.

Written fresh for this pass. Supports the subset of glTF 2.0 needed here:
reading accessors (dense or interleaved), appending buffers, and saving a
GLB with an edited JSON chunk. No third-party glTF library is used.
"""
import json
import struct

import numpy as np

_COMP = {5120: ("b", 1), 5121: ("B", 1), 5122: ("h", 2), 5123: ("H", 2),
         5125: ("I", 4), 5126: ("f", 4)}
_NCOMP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


class GLB:
    """A parsed GLB: .gltf is the JSON dict, .bin is the binary chunk."""

    def __init__(self, path):
        """Load a GLB file from disk."""
        raw = open(path, "rb").read()
        assert raw[:4] == b"glTF", "not a GLB"
        jlen = struct.unpack("<I", raw[12:16])[0]
        self.gltf = json.loads(raw[20:20 + jlen])
        off = 20 + jlen
        blen = struct.unpack("<I", raw[off:off + 4])[0]
        self.bin = bytearray(raw[off + 8:off + 8 + blen])

    def read_acc(self, idx):
        """Read accessor idx into a numpy array of shape (count, ncomp)."""
        acc = self.gltf["accessors"][idx]
        bv = self.gltf["bufferViews"][acc["bufferView"]]
        fmt, _ = _COMP[acc["componentType"]]
        n = _NCOMP[acc["type"]]
        base = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        stride = bv.get("byteStride")
        count = acc["count"]
        item = struct.calcsize(fmt) * n
        if stride and stride != item:
            out = np.empty((count, n), dtype=np.float64)
            raw = np.frombuffer(bytes(self.bin), dtype=np.uint8)
            for i in range(count):
                chunk = raw[base + i * stride: base + i * stride + item]
                out[i] = np.frombuffer(chunk.tobytes(), dtype=np.dtype(fmt).newbyteorder("<"))
            return out
        dt = np.dtype(fmt).newbyteorder("<")
        arr = np.frombuffer(bytes(self.bin), dtype=dt,
                            count=count * n, offset=base)
        return arr.reshape(count, n).astype(np.float64) if n > 1 else arr.astype(np.float64)

    def write_acc(self, idx, arr):
        """Overwrite accessor idx in place (same count/shape required)."""
        acc = self.gltf["accessors"][idx]
        bv = self.gltf["bufferViews"][acc["bufferView"]]
        fmt, _ = _COMP[acc["componentType"]]
        base = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        stride = bv.get("byteStride")
        flat = np.asarray(arr)
        n = _NCOMP[acc["type"]]
        item = struct.calcsize(fmt) * n
        dt = np.dtype(fmt).newbyteorder("<")
        if acc["componentType"] == 5126:
            flat = flat.astype("<f4")
        elif acc["componentType"] in (5121, 5123):
            flat = flat.astype(dt)
        raw = flat.tobytes()
        if stride and stride != item:
            for i in range(acc["count"]):
                self.bin[base + i * stride: base + i * stride + item] = \
                    raw[i * item:(i + 1) * item]
        else:
            self.bin[base:base + len(raw)] = raw

    def append_bytes(self, data):
        """Append bytes to the binary chunk (4-byte aligned); returns offset."""
        while len(self.bin) % 4:
            self.bin.append(0)
        off = len(self.bin)
        self.bin += data
        while len(self.bin) % 4:
            self.bin.append(0)
        return off

    def save(self, path):
        """Write the GLB back out with the current JSON and binary chunk."""
        self.gltf["buffers"][0]["byteLength"] = len(self.bin)
        js = json.dumps(self.gltf, separators=(",", ":")).encode()
        while len(js) % 4:
            js += b" "
        total = 12 + 8 + len(js) + 8 + len(self.bin)
        with open(path, "wb") as f:
            f.write(b"glTF")
            f.write(struct.pack("<II", 2, total))
            f.write(struct.pack("<I", len(js)))
            f.write(b"JSON")
            f.write(js)
            f.write(struct.pack("<I", len(self.bin)))
            f.write(b"BIN\x00")
            f.write(bytes(self.bin))


def quat_axis_angle(axis, degrees):
    """Return a quaternion (x, y, z, w) for a rotation about a unit axis."""
    a = np.radians(degrees) / 2.0
    s = np.sin(a)
    return np.array([axis[0] * s, axis[1] * s, axis[2] * s, np.cos(a)])


def quat_mul(a, b):
    """Hamilton product of quaternions a and b, each (x, y, z, w)."""
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return np.array([
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    ])

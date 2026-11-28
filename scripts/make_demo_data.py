"""
scripts/make_demo_data.py
─────────────────────────
Generate synthetic field images for end-to-end vision pipeline demo.

Usage:
    python scripts/make_demo_data.py --out demo_data/

Outputs one 480×320 RGB JPEG per zone (16 tiles total, matching the 4×4 analyst grid).
Healthy zones are bright green; stressed zones are yellowish; severely stressed are reddish.
"""

import argparse
import os
import random

import numpy as np

try:
    from PIL import Image
except ImportError:
    raise SystemExit("Pillow is required: pip install Pillow")


ZONE_COLORS = {
    "healthy":  (60, 160, 60),
    "moderate": (200, 180, 50),
    "severe":   (200, 60,  60),
}

ZONE_PATTERN = [
    ["healthy",  "healthy",  "moderate", "healthy"],
    ["healthy",  "severe",   "moderate", "healthy"],
    ["moderate", "severe",   "healthy",  "healthy"],
    ["healthy",  "healthy",  "moderate", "severe"],
]


def make_tile(label: str, width: int = 480, height: int = 320, seed: int = 0) -> np.ndarray:
    rng = random.Random(seed)
    r, g, b = ZONE_COLORS[label]
    img = np.zeros((height, width, 3), dtype=np.uint8)
    for y in range(height):
        for x in range(width):
            noise = rng.randint(-20, 20)
            img[y, x] = [
                max(0, min(255, r + noise)),
                max(0, min(255, g + noise)),
                max(0, min(255, b + noise)),
            ]
    return img


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate synthetic demo field tiles")
    parser.add_argument("--out", default="demo_data", help="Output directory")
    args = parser.parse_args()

    os.makedirs(args.out, exist_ok=True)

    tile_idx = 0
    for row_idx, row in enumerate(ZONE_PATTERN):
        for col_idx, label in enumerate(row):
            arr = make_tile(label, seed=tile_idx)
            img = Image.fromarray(arr, "RGB")
            fname = f"tile_{tile_idx:02d}_{row_idx}{col_idx}_{label}.jpg"
            path = os.path.join(args.out, fname)
            img.save(path, quality=90)
            print(f"  wrote {path}")
            tile_idx += 1

    print(f"\nDone — {tile_idx} tiles in {args.out}/")


if __name__ == "__main__":
    main()

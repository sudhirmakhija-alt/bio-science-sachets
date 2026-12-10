#!/usr/bin/env python3
"""Moves the anatomy photos from their cream ground (#EEE7DA) onto the Science page ground (#f5f7f2).

Only pixels that are the ground or a neutral shade of it (paper grain, soft shadows, what shows
through the glass) are shifted. The product and ingredients keep their colour, so the pack and
the plate of white collagen don't pick up a tint.

usage: recolour.py <dir of source .webp> <output dir>
"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter

SRC_GROUND = np.array([238, 231, 218], float)
DST_GROUND = np.array([245, 247, 242], float)

src, out = sys.argv[1:3]
for f in sorted(glob.glob(os.path.join(src, "*.webp"))):
    a = np.array(Image.open(f).convert("RGB"), float)
    ratio = a / SRC_GROUND
    spread = ratio.max(2) - ratio.min(2)
    w = np.clip((0.10 - spread) / 0.06, 0, 1)
    w = w * w * (3 - 2 * w)
    w = np.array(Image.fromarray((w * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.2)), float) / 255
    res = a * (1 + w[..., None] * (DST_GROUND / SRC_GROUND - 1))
    Image.fromarray(np.clip(res, 0, 255).round().astype("uint8")).save(
        os.path.join(out, os.path.basename(f)), quality=84, method=6)

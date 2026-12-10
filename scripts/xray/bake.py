"""Screen the artifact's x-ray plates (drawn on pure black) onto Deep Forest (#1C2B1E = --brand).
usage: bake.py <src dir with *.webp> <out dir>"""
import sys, glob, os
import numpy as np
from PIL import Image

BLACK = 0.045
forest = np.array([0x1C, 0x2B, 0x1E], float) / 255
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(src + "/*.webp")):
    a = np.asarray(Image.open(f).convert("RGB"), float) / 255
    a = np.clip((a - BLACK) / (1 - BLACK), 0, 1)  # crush near-black haze so no plate edge shows
    o = 1 - (1 - a) * (1 - forest)
    Image.fromarray((o * 255 + .5).astype("uint8")).save(os.path.join(out, os.path.basename(f)), quality=84, method=6)

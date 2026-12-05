"""Convert the rendered cream frames (transparent PNG) to the WebP files the website loads:
a full-size set for laptops and tablets and a half-size set for phones.

    python frames_to_webp.py <png folder> ../../../images/intro
"""
import os
import sys

from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
full, small = os.path.join(dst, 'cream'), os.path.join(dst, 'cream-s')
os.makedirs(full, exist_ok=True)
os.makedirs(small, exist_ok=True)
sizes = {full: 0, small: 0}
names = sorted(n for n in os.listdir(src) if n.endswith('.png'))
for n in names:
    im = Image.open(os.path.join(src, n)).convert('RGBA')
    for folder, scale in ((full, 1), (small, 2)):
        out = os.path.join(folder, n[:-4] + '.webp')
        frame = im if scale == 1 else im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        frame.save(out, 'WEBP', quality=82, alpha_quality=88, method=6)
        sizes[folder] += os.path.getsize(out)
print(f"{len(names)} frames: full set {sizes[full] / 1024:.0f} KB, phone set {sizes[small] / 1024:.0f} KB")

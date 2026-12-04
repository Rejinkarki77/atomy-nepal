"""
Turn big photos into small, fast web copies for the site.

1. Put your new photos (JPG, PNG or WebP) in the folder  new-photos/
   and name each one after the product id in js/products.js,
   e.g.  new-photos/absolute-set.png,  new-photos/hemo-him.jpg
   For the two big home page photos use  hero.png  and  story.png.
2. Run:   python3 tools/make-web-photos.py
   (needs Python 3 and Pillow:  pip install pillow)

Product photos become images/products/<id>.webp (800 px) and <id>-400.webp (400 px),
cropped to a centred square. hero becomes 4:5 (880 px and 560 px), story becomes 5:4
(1000 px and 600 px). Each copy is usually 10 to 60 KB.
"""
import pathlib
import sys

from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "new-photos"
OUT = ROOT / "images"

# name -> (aspect width:height, [(output file, width), ...])
SPECIAL = {
    "hero": ((4, 5), [("hero.webp", 880), ("hero-560.webp", 560)]),
    "story": ((5, 4), [("story.webp", 1000), ("story-600.webp", 600)]),
}


def crop_to(im, aspect):
    w, h = im.size
    aw, ah = aspect
    if w * ah > h * aw:  # too wide
        nw = h * aw // ah
        left = (w - nw) // 2
        return im.crop((left, 0, left + nw, h))
    nh = w * ah // aw
    top = (h - nh) // 2
    return im.crop((0, top, w, top + nh))


def save(im, path, width):
    width = min(width, im.width)  # never enlarge: that only makes photos blurry
    height = round(im.height * width / im.width)
    im.resize((width, height), Image.LANCZOS).save(path, "WEBP", quality=80, method=6)
    return path.stat().st_size // 1024


def main():
    if not SRC.exists():
        sys.exit(f"Put your photos in {SRC} first.")
    files = [p for p in sorted(SRC.iterdir()) if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    if not files:
        sys.exit(f"No photos found in {SRC}.")
    for f in files:
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        name = f.stem.lower()
        if name in SPECIAL:
            aspect, outputs = SPECIAL[name]
            im = crop_to(im, aspect)
            sizes = [f"{out} {save(im, OUT / out, w)} KB" for out, w in outputs]
        else:
            im = crop_to(im, (1, 1))
            (OUT / "products").mkdir(parents=True, exist_ok=True)
            sizes = [f"{name}.webp {save(im, OUT / 'products' / f'{name}.webp', 800)} KB",
                     f"{name}-400.webp {save(im, OUT / 'products' / f'{name}-400.webp', 400)} KB"]
        print(f"{f.name}: " + ", ".join(sizes))


if __name__ == "__main__":
    main()

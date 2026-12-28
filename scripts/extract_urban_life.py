"""Cut the Urban Life placeholders out of renders/urbanLifeReference.webp.

Run from the project root:  python scripts/extract_urban_life.py
Requires Pillow. Only the pictures that exist nowhere else in better quality are
taken from it; src/data/urbanLifeMedia.js decides which picture is shown where.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Image.open(ROOT / "renders" / "urbanLifeReference.webp").convert("RGB")
TARGET = ROOT / "src" / "assets" / "images"
SCALE = 4

# name: crop box, centre of the "enlarge" icon drawn on the photo, and how far
# away the clean pixels that replace it are.
PHOTOS = {
    "urban-shops-hero": ((329, 500, 609, 640), (597, 511), (-24, 14)),
    "urban-parking-hero": ((955, 500, 1233, 639), (1221, 511), (-22, 0)),
}


def enlarge(image, sharpen=70):
    size = (image.width * SCALE, image.height * SCALE)
    return image.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, sharpen, 2))


def without_icon(image, centre, offset, radius=11):
    x, y = centre
    box = (x - radius, y - radius, x + radius, y + radius)
    donor = image.crop(tuple(v + offset[i % 2] for i, v in enumerate(box)))
    mask = Image.new("L", donor.size, 0)
    ImageDraw.Draw(mask).ellipse((1, 1, 2 * radius - 2, 2 * radius - 2), fill=255)
    image = image.copy()
    image.paste(donor, box[:2], mask.filter(ImageFilter.GaussianBlur(1)))
    return image


for name, (box, icon, offset) in PHOTOS.items():
    enlarge(without_icon(SOURCE, icon, offset).crop(box)).save(TARGET / f"{name}.webp", quality=84)

# The 3D plan: its outline is drawn by hand, as its shadow blends into the page.
LEFT, TOP, RIGHT, BOTTOM = 736, 140, 932, 260
OUTLINE = [(812, 143.6), (913.5, 199.5), (914, 205), (927.5, 212), (927.5, 217), (856.5, 257),
           (843, 250.4), (740, 194), (739.6, 182)]
plan = enlarge(SOURCE.crop((LEFT, TOP, RIGHT, BOTTOM)))
mask = Image.new("L", plan.size, 0)
ImageDraw.Draw(mask).polygon([((x - LEFT) * SCALE, (y - TOP) * SCALE) for x, y in OUTLINE], fill=255)
plan.putalpha(mask.filter(ImageFilter.GaussianBlur(1.5)))
plan.save(TARGET / "urban-plan-3plus1.webp", quality=88)

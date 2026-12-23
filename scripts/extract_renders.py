"""Crop the clean photo areas out of the mockups in /renders into src/assets/images.

Run from the project root:  python scripts/extract_renders.py
Requires Pillow. Replace the outputs with high-resolution originals (same file
names) when they are available, and do not run this script again afterwards.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "renders"
TARGET = ROOT / "src" / "assets" / "images"


def row(prefix, names, columns, top, bottom):
    return {f"{prefix}-{n}": (l, top, r, bottom) for n, (l, r) in zip(names, columns)}


# source file -> {output name: (left, top, right, bottom)}
CROPS = {
    "houseDesign1": {
        "building-exterior": (96, 172, 272, 388),
        "room-living": (909, 196, 1308, 343),
        "room-kitchen": (472, 518, 872, 668),
        "room-bedroom": (908, 522, 1308, 711),
    },
    "houseDesign2": {
        "residences-hero": (549, 234, 1175, 504),
        "plan-isometric-2plus1": (190, 230, 494, 470),
        **row("residences", ["living", "kitchen", "bedroom"],
              [(549, 745), (763, 960), (979, 1175)], 523, 630),
    },
    "lobbyDesign": {
        "lobby-hero": (565, 92, 1175, 498),
        **row("lobby", ["elevators", "concierge", "mailroom"],
              [(565, 756), (774, 965), (984, 1175)], 518, 617),
    },
    "shopsDesign": {
        "shops-hero": (521, 249, 1175, 507),
        **row("shops", ["cafe", "bistro", "retail"],
              [(521, 726), (745, 950), (969, 1175)], 527, 630),
    },
    "officesDesign": {
        "offices-hero": (500, 236, 1238, 503),
        **row("offices", ["executive", "conference", "coworking"],
              [(500, 733), (752, 986), (1004, 1238)], 522, 631),
    },
    "commercialDesign": {
        "gym-hero": (563, 230, 1175, 502),
        **row("gym", ["cardio", "yoga", "terrace"],
              [(563, 755), (773, 965), (983, 1175)], 521, 624),
    },
    "parkingDesign": {
        "parking-hero": (542, 229, 1239, 503),
        **row("parking", ["ev", "bikes", "access"],
              [(542, 762), (781, 1001), (1019, 1239)], 523, 628),
    },
}


def clean_building(image):
    """Remove the highlight band baked into the mockup, then upscale smoothly.

    The band is covered with the same windows from two storeys higher.
    """
    donor = ImageChops.offset(image, 0, 22)
    mask = Image.new("L", image.size, 0)
    ImageDraw.Draw(mask).polygon(
        [(75, 136), (115, 129), (176, 134), (176, 154), (115, 150), (75, 153)], fill=255
    )
    image = Image.composite(donor, image, mask.filter(ImageFilter.GaussianBlur(1)))
    size = (image.width * 4, image.height * 4)
    return image.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))


def cut_out_plan(image):
    """Make the plain background around the 3D plan transparent."""
    image = image.resize((image.width * 3, image.height * 3), Image.LANCZOS)
    marker = (255, 0, 255)
    filled = image.copy()
    w, h = image.size
    for corner in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        ImageDraw.floodfill(filled, corner, marker, thresh=14)
    difference = ImageChops.difference(filled, Image.new("RGB", image.size, marker))
    r, g, b = difference.split()
    alpha = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v else 0)
    image.putalpha(alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1)))
    return image


def main():
    TARGET.mkdir(parents=True, exist_ok=True)
    for source, crops in CROPS.items():
        with Image.open(SOURCE / f"{source}.jpeg") as image:
            for name, box in crops.items():
                cropped = image.convert("RGB").crop(box)
                if name == "building-exterior":
                    cropped = clean_building(cropped)
                if name == "plan-isometric-2plus1":
                    cropped = cut_out_plan(cropped)
                cropped.save(TARGET / f"{name}.webp", quality=90, method=6)
    print(f"Wrote {sum(map(len, CROPS.values()))} images to {TARGET}")


if __name__ == "__main__":
    main()

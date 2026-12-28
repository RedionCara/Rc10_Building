"""Turns the plan measurements in sources.py into src/data/plans/<unit>.json (centimetres).

  python scripts/plans/build.py                 write the files
  python scripts/plans/build.py --check <dir>   also draw each plan over its source picture

Only needed after a plan changes. The pictures stay in renders/mainBuilding, outside the repository.
"""
import json
import sys
from pathlib import Path

from sources import PLANS, SAME

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src/data/plans'


def cut(rects, holes):
    """The walls without the openings, as rectangles that do not overlap."""
    xs = sorted({v for r in rects + holes for v in (r[0], r[2])})
    ys = sorted({v for r in rects + holes for v in (r[1], r[3])})
    inside = lambda r, x, y: r[0] < x < r[2] and r[1] < y < r[3]
    cells = {}
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            x, y = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            cells[i, j] = any(inside(r, x, y) for r in rects) and not any(inside(h, x, y) for h in holes)
    out = []
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            if not cells[i, j]:
                continue
            a = i
            while a + 1 < len(xs) - 1 and cells[a + 1, j]:
                a += 1
            b = j
            while b + 1 < len(ys) - 1 and all(cells[q, b + 1] for q in range(i, a + 1)):
                b += 1
            # A column of cells may give longer pieces than a row.
            c = j
            while c + 1 < len(ys) - 1 and cells[i, c + 1]:
                c += 1
            d = i
            while d + 1 < len(xs) - 1 and all(cells[d + 1, q] for q in range(j, c + 1)):
                d += 1
            if (xs[a + 1] - xs[i]) * (ys[b + 1] - ys[j]) < (xs[d + 1] - xs[i]) * (ys[c + 1] - ys[j]):
                a, b = d, c
            for q in range(j, b + 1):
                for p in range(i, a + 1):
                    cells[p, q] = False
            out.append((xs[i], ys[j], xs[a + 1], ys[b + 1]))
    return out


def convert(p):
    k = 100 / p['scale']
    outdoor = p.get('outdoor', [])
    everything = p['walls'] + [r for _, rs in outdoor for r in rs]
    ox, oy = min(r[0] for r in everything), min(r[1] for r in everything)
    X, Y = lambda v: round((v - ox) * k), lambda v: round((v - oy) * k)
    R = lambda r: [X(r[0]), Y(r[1]), X(r[2]), Y(r[3])]
    size = [X(max(r[2] for r in everything)), Y(max(r[3] for r in everything))]

    def options(item):
        kind, x0, y0, x1, y1, face = item[:6]
        o = dict(item[6]) if len(item) > 6 else {}
        along = X if face in 'ns' else Y
        for key in ('hob', 'sink', 'oven'):
            if key in o:
                o[key] = along(o[key])
        for key in ('fridge', 'tall'):
            if key in o:
                o[key] = [along(v) for v in o[key]]
        return [kind, *R(item[1:5]), face, *([o] if o else [])]

    holes = [o[1:5] for o in p['openings']]
    rooms = []
    for name, area, rects in p['rooms']:
        measured = sum((r[2] - r[0]) * (r[3] - r[1]) for r in rects) / p['scale'] ** 2
        # A room's own label wins; otherwise the size is measured on the drawing.
        rooms.append(dict(id=name, area=area or round(measured, 1), rects=[R(r) for r in rects], **({} if area else {'measured': True})))
    return dict(
        size=size, rooms=rooms,
        outdoor=[dict(id=name, area=round(sum((r[2] - r[0]) * (r[3] - r[1]) for r in rects) / p['scale'] ** 2, 1), rects=[R(r) for r in rects]) for name, rects in outdoor],
        walls=[R(r) for r in cut(p['walls'], holes)], **({'slants': [[[X(x), Y(y)] for x, y in s] for s in p['slants']]} if 'slants' in p else {}),
        openings=[[o[0], *R(o[1:5]), *o[5:]] for o in p['openings']], rails=[R(r) for r in p.get('rails', [])],
        furniture=[options(f) for f in p['furniture']], **({'assumed': p['assumed']} if 'assumed' in p else {}))


def check(id, p, data, folder):
    from PIL import Image, ImageDraw
    im = Image.open(ROOT / 'renders/mainBuilding' / p['file']).convert('RGB')
    if 'view' in p:
        im = im.resize((round(im.width * p['view']), round(im.height * p['view'])))
    xs = [v for r in p['walls'] for v in (r[0], r[2])] + [v for _, rs in p.get('outdoor', []) for r in rs for v in (r[0], r[2])]
    ys = [v for r in p['walls'] for v in (r[1], r[3])] + [v for _, rs in p.get('outdoor', []) for r in rs for v in (r[1], r[3])]
    box = (min(xs) - 12, min(ys) - 12, max(xs) + 12, max(ys) + 12)
    f = 900 / max(box[2] - box[0], box[3] - box[1])
    im = im.crop(box).resize((round((box[2] - box[0]) * f), round((box[3] - box[1]) * f)))
    top = Image.new('RGBA', im.size)
    d = ImageDraw.Draw(top)
    T = lambda r: [(r[0] - box[0]) * f, (r[1] - box[1]) * f, (r[2] - box[0]) * f, (r[3] - box[1]) * f]
    for i, (_, _, rects) in enumerate(p['rooms']):
        for r in rects:
            d.rectangle(T(r), fill=[(255, 200, 60, 70), (80, 200, 120, 70), (80, 150, 255, 70), (220, 90, 220, 70), (90, 220, 220, 70)][i % 5])
    for r in cut(p['walls'], [o[1:5] for o in p['openings']]):
        d.rectangle(T(r), fill=(220, 30, 30, 170))
    for o in p['openings']:
        d.rectangle(T(o[1:5]), fill=(0, 90, 255, 200) if o[0] in 'wfs' else (0, 170, 60, 200))
    for item in p['furniture']:
        d.rectangle(T(item[1:5]), outline=(120, 0, 200, 255), width=2)
        x0, y0, x1, y1 = T(item[1:5])
        m = dict(n=((x0 + x1) / 2, y0), s=((x0 + x1) / 2, y1), w=(x0, (y0 + y1) / 2), e=(x1, (y0 + y1) / 2))[item[5]]
        d.ellipse([m[0] - 4, m[1] - 4, m[0] + 4, m[1] + 4], fill=(120, 0, 200, 255))
    Image.alpha_composite(im.convert('RGBA'), top).convert('RGB').save(folder / f'{id}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    folder = Path(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
    for id, p in PLANS.items():
        data = convert(p)
        (OUT / f'{id}.json').write_text(json.dumps(data, separators=(',', ':')), encoding='utf8')
        if folder:
            folder.mkdir(parents=True, exist_ok=True)
            check(id, p, data, folder)
        print(id, data['size'], len(data['walls']), 'walls', sum(r['area'] for r in data['rooms']).__round__(1), 'm2 rooms')
    print('repeated:', ', '.join(f'{a} = {b}' for a, (b, _) in SAME.items()))

from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'icons'
BG = (29, 92, 150)
WHITE = (255, 255, 255)
SOFT = tuple(round(255 * 0.55 + c * 0.45) for c in BG)


def draw(size, maskable=False):
    s = 4 * size
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable:
        d.rectangle([0, 0, s, s], fill=BG)
        k = 0.78
    else:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=s * 96 / 512, fill=BG)
        k = 1.0
    u = s / 512 * k
    o = s / 2 - 256 * u

    def P(x, y):
        return (o + x * u, o + y * u)

    def box(x0, y0, x1, y1):
        return [P(x0, y0), P(x1, y1)]

    def circle(cx, cy, r, fill):
        d.ellipse(box(cx - r, cy - r, cx + r, cy + r), fill=fill)

    def seg(x0, y0, x1, y1, w, fill):
        d.line([P(x0, y0), P(x1, y1)], fill=fill, width=round(w * u))
        for x, y in ((x0, y0), (x1, y1)):
            circle(x, y, w / 2, fill)

    d.rounded_rectangle(box(103, 83, 169, 330), radius=33 * u, fill=WHITE)
    circle(136, 340, 55, WHITE)
    d.rounded_rectangle(box(121, 101, 151, 330), radius=15 * u, fill=BG)
    circle(136, 340, 37, BG)
    circle(136, 340, 26, WHITE)
    seg(136, 200, 136, 330, 20, WHITE)

    d.rounded_rectangle(box(206, 140, 386, 224), radius=14 * u, fill=SOFT)
    d.rounded_rectangle(box(226, 160, 366, 204), radius=2 * u, fill=BG)
    d.rounded_rectangle(box(206, 288, 442, 372), radius=14 * u, fill=WHITE)
    d.rounded_rectangle(box(226, 308, 422, 352), radius=2 * u, fill=BG)
    seg(376, 238, 376, 274, 14, WHITE)
    seg(432, 238, 432, 274, 14, WHITE)
    seg(386, 256, 422, 256, 14, WHITE)
    return im.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
draw(512).save(OUT / 'icon-512.png')
draw(192).save(OUT / 'icon-192.png')
draw(512, maskable=True).save(OUT / 'icon-maskable-512.png')
im = draw(180)
bg = Image.new('RGBA', im.size, BG + (255,))
bg.alpha_composite(im)
bg.convert('RGB').save(OUT / 'apple-touch-icon.png')

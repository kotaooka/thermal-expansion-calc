import math, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

# ---- ツールごとに変えるところ ----
OUT = "og.png"
NAME = ["熱膨張計算機"]
SUBTITLE = ["測定値を20℃のときの寸法に換算し、", "温度による寸法変化を求める"]
CHIPS = [["JIS B 0680", "線膨張係数"], ["20℃換算 / 寸法変化", "ずれの幅"]]
FIG_W = 420
EN = "--en" in __import__("sys").argv
if EN:
    __import__("sys").argv.remove("--en")
    OUT = "og-en.png"
    NAME = ["Thermal", "Expansion", "Calculator"]
    SUBTITLE = ["Convert measured lengths to 20 °C", "and compute dimension change"]
    CHIPS = [["ISO 1", "CTE"], ["20 °C conversion", "Error range"]]


def figure(d, font):
    # 温度と寸法の変化の図：右上がりの線とずれの幅の帯、20℃の線と部品の温度の点
    x0, x1, y0, y1 = 40, FIG_W - 10, 30, 330
    T0, T1 = -20, 80
    X = lambda T: x0 + (T - T0) / (T1 - T0) * (x1 - x0)
    Y = lambda v: (y0 + y1) / 2 - v * 1.25
    for T in range(T0, T1 + 1, 20):
        d.line([(X(T) * K, y0 * K), (X(T) * K, y1 * K)], fill=(255, 255, 255, 40), width=2 * K)
    for v in (-100, 0, 100):
        d.line([(x0 * K, Y(v) * K), (x1 * K, Y(v) * K)], fill=(255, 255, 255, 70 if v == 0 else 40), width=2 * K)
    f = lambda T: 2.0 * (T - 20)
    h = lambda T: abs(f(T)) * 0.08 + 6
    up = [(X(T) * K, Y(f(T) + h(T)) * K) for T in range(T0, T1 + 1, 2)]
    dn = [(X(T) * K, Y(f(T) - h(T)) * K) for T in range(T1, T0 - 1, -2)]
    d.polygon(up + dn, fill=(255, 255, 255, 46))
    d.line([(X(T0) * K, Y(f(T0)) * K), (X(T1) * K, Y(f(T1)) * K)], fill=(255, 255, 255), width=5 * K)
    yy = y0
    while yy < y1:
        d.line([(X(20) * K, yy * K), (X(20) * K, min(yy + 6, y1) * K)], fill=SOFT, width=2 * K)
        yy += 11
    Tm = 45
    r = 9
    d.ellipse([(X(Tm) - r) * K, (Y(f(Tm)) - r) * K, (X(Tm) + r) * K, (Y(f(Tm)) + r) * K], fill=(243, 176, 76))
    lf = font("Regular", 20)
    d.text(((X(20) + 8) * K, (y0 + 2) * K), "20 °C" if EN else "20℃", font=lf, fill=SOFT)
    d.text(((X(Tm) + 14) * K, (Y(f(Tm)) + 10) * K), "+50 μm", font=lf, fill=(255, 255, 255))
    d.text(((x0 + x1) / 2 * K, (y1 + 26) * K), "Temperature" if EN else "温度", font=lf, fill=SOFT, anchor="mm")


# ---- ここから下は QC Workbench の og 画像で共通（qc-workbench-new-tool の references/images.md） ----
REPO = pathlib.Path(__file__).resolve().parent.parent
FONT_DIRS = [pathlib.Path(sys.argv[1])] if len(sys.argv) > 1 else [pathlib.Path("C:/Windows/Fonts"), pathlib.Path.home() / ".fonts"]
FONT_FILES = {"Regular": ["BIZUDPGothic-Regular.ttf", "BIZ-UDGothicR.ttc"], "Bold": ["BIZUDPGothic-Bold.ttf", "BIZ-UDGothicB.ttc"]}
TOP, BOTTOM = (29, 92, 150), (26, 83, 136)
SOFT = (222, 232, 244)
K = 2
MARGIN, GAP = 72, 48


def font(weight, size):
    for d in FONT_DIRS:
        for name in FONT_FILES[weight]:
            path = d / name
            if not path.exists():
                continue
            for index in range(4):
                try:
                    f = ImageFont.truetype(str(path), size * K, index=index)
                except OSError:
                    break
                if f.getname()[0] == "BIZ UDPGothic":
                    return f
    sys.exit(f"BIZ UDPGothic（{weight}）が見つからない。フォントのフォルダを引数で指定する")


def main():
    W, H = 1200 * K, 630 * K
    im = Image.new("RGB", (W, H))
    g = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        g.line([(0, y), (W, y)], fill=tuple(round(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3)))

    left = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(left)
    d.text((0, 0), "QC Workbench", font=font("Regular", 28), fill=SOFT)
    y = 44
    for line in NAME:
        d.text((-2 * K, y * K), line, font=font("Bold", 66), fill=(255, 255, 255))
        y += 80
    y += 16
    for line in SUBTITLE:
        d.text((0, y * K), line, font=font("Regular", 27), fill=SOFT)
        y += 42
    y += 26
    pf = font("Regular", 22)
    for row in CHIPS:
        x = 0
        for name in row:
            w = d.textlength(name, font=pf) + 40 * K
            d.rounded_rectangle([x, y * K, x + w, (y + 46) * K], radius=23 * K, fill=(255, 255, 255, 28), outline=(255, 255, 255, 110), width=2 * K)
            d.text((x + 20 * K, (y + 9) * K), name, font=pf, fill=(255, 255, 255))
            x += w + 12 * K
        y += 56

    right = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    figure(ImageDraw.Draw(right), font)

    lb, rb = left.getbbox(), right.getbbox()
    M = MARGIN * K
    lx, ly = M - lb[0], (H - (lb[3] - lb[1])) // 2 - lb[1]
    rx, ry = W - M - rb[2], (H - (rb[3] - rb[1])) // 2 - rb[1]
    assert lb[2] + lx + GAP * K <= rb[0] + rx, "左の文字と右の図が近すぎる"
    assert ly + lb[1] >= M // 2, "上下の余白が狭すぎる"
    im.paste(left, (lx, ly), left)
    im.paste(right, (rx, ry), right)
    im.resize((1200, 630), Image.LANCZOS).save(REPO / OUT, optimize=True)
    print(f"{OUT} を書き出した")


if __name__ == "__main__":
    main()

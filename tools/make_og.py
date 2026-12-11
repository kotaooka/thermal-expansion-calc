from qcw_og import EN, K, SOFT, render

OUT = "og.png"
NAME = ["熱膨張計算機"]
SUBTITLE = ["測定値を20℃のときの寸法に換算し、", "温度による寸法変化を求める"]
CHIPS = [["JIS B 0680", "線膨張係数"], ["20℃換算 / 寸法変化", "ずれの幅"]]
FIG_W = 420
if EN:
    OUT = "og-en.png"
    NAME = ["Thermal", "Expansion", "Calculator"]
    SUBTITLE = ["Convert measured lengths to 20 °C", "and compute dimension change"]
    CHIPS = [["ISO 1", "CTE"], ["20 °C conversion", "Error range"]]


def figure(d, font):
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


render(OUT, NAME, SUBTITLE, CHIPS, figure)

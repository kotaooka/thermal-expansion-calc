import json
import random
from decimal import Decimal as D, getcontext
from pathlib import Path

getcontext().prec = 50

OUT = Path(__file__).resolve().parent / 'expected.json'


def to20(L, a, T):
    L20 = L / (1 + a * (T - 20))
    corr = L20 - L
    return L20, corr


def change(L1, a, T1, T2):
    L20 = L1 / (1 + a * (T1 - 20))
    L2 = L20 * (1 + a * (T2 - 20))
    return L20, L2, L2 - L1


def spread(delta, L20, a, p, t, k):
    ea = abs(delta) * p / 100
    et = L20 * a * t * k
    return ea, et, ea + et, (ea * ea + et * et).sqrt()


def main():
    rnd = random.Random(20261208)
    cases = []
    fixed = [
        ('150.012', '23.8', '26.5', '60', '5', '0.5'),
        ('100', '11.5', '20', '20', '0', '0'),
        ('25.4', '17.3', '18.2', '-10', '10', '1'),
        ('1000', '1.2', '35', '80', '20', '0.2'),
        ('8', '110', '28', '-20', '15', '2'),
    ]
    for f in fixed:
        cases.append(f)
    while len(cases) < 30:
        L = D(rnd.choice(['0.5', '3', '12.7', '49.995', '120.003', '350', '1250.4']))
        a = D(rnd.choice(['0.5', '4.5', '10.4', '11.7', '16', '20.5', '23.6', '80', '120']))
        T1 = D(rnd.randint(-300, 800)) / 10
        T2 = D(rnd.randint(-400, 1200)) / 10
        p = D(rnd.choice(['0', '3', '5', '10']))
        t = D(rnd.choice(['0', '0.1', '0.5', '1', '2']))
        cases.append((str(L), str(a), str(T1), str(T2), str(p), str(t)))

    rr = random.Random(20261209)
    out = []
    for Ls, as_, T1s, T2s, ps, ts in cases:
        L, a, T1, T2, p, t = D(Ls), D(as_) / D(10) ** 6, D(T1s), D(T2s), D(ps), D(ts)
        los, his = rr.choice([('-20', '80'), ('-40', '120'), ('0', '40'), ('15.5', '25.5'), ('-55', '150')])
        lo, hi = D(los), D(his)
        L20, corr = to20(L, a, T1)
        s20 = spread(corr, L20, a, p, t, D(1))
        c20, L2, dL = change(L, a, T1, T2)
        sdt = spread(dL, c20, a, p, t, D(1))
        _, Llo, _ = change(L, a, T1, lo)
        _, Lhi, _ = change(L, a, T1, hi)
        out.append({
            'in': {'L': float(Ls), 'alpha': float(as_), 'T1': float(T1s), 'T2': float(T2s), 'p': float(ps), 't': float(ts), 'lo': float(los), 'hi': float(his)},
            'range': {'Llo': float(Llo), 'Lhi': float(Lhi), 'span': float(Lhi - Llo)},
            'to20': {'L20': float(L20), 'corr': float(corr), 'perK': float(L20 * a),
                     'ea': float(s20[0]), 'et': float(s20[1]), 'worst': float(s20[2]), 'rss': float(s20[3])},
            'convert': {'L20': float(c20), 'L2': float(L2), 'delta': float(dL), 'perK': float(c20 * a),
                       'ea': float(sdt[0]), 'et': float(sdt[1]), 'worst': float(sdt[2]), 'rss': float(sdt[3])},
        })
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(out)} cases -> {OUT.name}')


if __name__ == '__main__':
    main()

const assert = require('assert');
const path = require('path');
const T = require('../js/thermal.js');
const M = require('../js/materials.js');
const expected = require('./expected.json');

let passed = 0;
let maxRel = 0;
const fails = [];
function test(name, fn) {
  try { fn(); passed++; } catch (e) { fails.push(`${name}: ${e.message}`); }
}
function near(actual, want, what) {
  const scale = Math.max(Math.abs(want), 1e-9);
  const rel = Math.abs(actual - want) / scale;
  if (Math.abs(want) > 1e-9) maxRel = Math.max(maxRel, rel);
  if (!(rel <= 1e-12)) throw new Error(`${what}: ${actual} != ${want} (rel ${rel})`);
}

expected.forEach((c, i) => {
  const x = c.in;
  test(`20℃換算 #${i}`, () => {
    const r = T.toTwenty({ L: x.L, alpha: x.alpha, T: x.T1, p: x.p, t: x.t });
    for (const k of Object.keys(c.to20)) near(r[k], c.to20[k], `to20.${k}`);
  });
  test(`寸法変化 #${i}`, () => {
    const r = T.change({ L: x.L, alpha: x.alpha, T1: x.T1, T2: x.T2, p: x.p, t: x.t });
    for (const k of Object.keys(c.change)) near(r[k], c.change[k], `change.${k}`);
  });
});

test('20℃ では補正量 0', () => {
  const r = T.toTwenty({ L: 123.456, alpha: 11.5, T: 20, p: 5, t: 0 });
  assert.strictEqual(r.corr, 0);
  assert.strictEqual(r.L20, 123.456);
});
test('T1 = T2 では変化量 0', () => {
  const r = T.change({ L: 50, alpha: 23.6, T1: 31.2, T2: 31.2, p: 5, t: 0.5 });
  assert.ok(Math.abs(r.delta) < 1e-15);
});
test('換算して戻すと元の値', () => {
  const a = T.change({ L: 87.65, alpha: 17.3, T1: 27, T2: 20, p: 0, t: 0 });
  const b = T.change({ L: a.L2, alpha: 17.3, T1: 20, T2: 27, p: 0, t: 0 });
  assert.ok(Math.abs(b.L2 - 87.65) < 1e-12);
  assert.ok(Math.abs(a.L2 - T.toTwenty({ L: 87.65, alpha: 17.3, T: 27, p: 0, t: 0 }).L20) < 1e-12);
});
test('NIST（Doiron 2006）例題1の試験ゲージの温度と係数による標準不確かさ', () => {
  const r = T.toTwenty({ L: 100, alpha: 12, T: 20.5, p: 100 * 0.7 / 12, t: 1 / Math.sqrt(3) });
  const et = Math.round(r.et * 1e3 * 100) / 100;
  const ea = Math.round(r.ea * 1e3 * 1000) / 1000;
  assert.strictEqual(et, 0.69, `温度 ${r.et * 1e3} µm`);
  assert.strictEqual(ea, 0.035, `係数 ${r.ea * 1e3} µm`);
});
test('グラフの帯は 20℃ で温度の誤差の分だけ', () => {
  const b = T.band({ L20: 100, alpha: 10, p: 5, t: 0.5, k: 1 }, 20);
  assert.ok(Math.abs(b.mid) < 1e-15);
  assert.ok(Math.abs(b.half - 100 * 10e-6 * 0.5) < 1e-15);
});

const bad = [
  [{ L: '', alpha: '23.8', T1: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: 'abc', alpha: '23.8', T1: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: '0', alpha: '23.8', T1: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: '-1', alpha: '23.8', T1: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: '10', alpha: '0', T1: '20', p: '5', t: '0.5' }, 'alpha'],
  [{ L: '10', alpha: '-3', T1: '20', p: '5', t: '0.5' }, 'alpha'],
  [{ L: '10', alpha: '23.8', T1: '-300', p: '5', t: '0.5' }, 'T1'],
  [{ L: '10', alpha: '23.8', T1: '20', p: '-1', t: '0.5' }, 'p'],
  [{ L: '10', alpha: '23.8', T1: '20', p: '5', t: '-0.1' }, 't'],
];
bad.forEach(([inp, field], i) => test(`不正な入力 #${i}`, () => {
  const v = T.validate(inp, 'to20');
  assert.strictEqual(v.ok, false);
  assert.ok(v.errors[field], `${field} に理由がない`);
}));
test('寸法変化では変えた後の温度も見る', () => {
  const v = T.validate({ L: '10', alpha: '23.8', T1: '20', T2: '', p: '5', t: '0.5' }, 'change');
  assert.strictEqual(v.ok, false);
  assert.ok(v.errors.T2);
});
test('範囲の下限 ≥ 上限は不正', () => {
  const v = T.validateRange('80', '-20');
  assert.strictEqual(v.ok, false);
});
test('全角の数字・マイナスを読める', () => {
  const v = T.validate({ L: '１５０．０１２', alpha: '23.8', T1: '−5', p: '5', t: '0.5' }, 'to20');
  assert.strictEqual(v.ok, true);
  assert.strictEqual(v.values.L, 150.012);
  assert.strictEqual(v.values.T1, -5);
});


M.MATERIALS.forEach(m => test(`材料 ${m.id}`, () => {
  assert.ok(m.name && m.group, '名前');
  assert.ok(m.alpha > 0 && m.alpha < 300, '係数');
  assert.ok(m.src && m.src.title && /^https?:\/\//.test(m.src.url) && m.src.range, '出典');
}));
test('材料の id は重ならない', () => {
  const ids = M.MATERIALS.map(m => m.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});

const total = passed + fails.length;
console.log(`${passed}/${total} 合格（独立した実装との照合 ${expected.length} 組 × 2、最大の相対差 ${maxRel.toExponential(2)}、材料 ${M.MATERIALS.length} 件）`);
if (fails.length) { fails.forEach(f => console.log('✕ ' + f)); process.exit(1); }

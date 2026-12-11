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
  test(`求めたい温度への換算 #${i}`, () => {
    const r = T.convert({ L: x.L, alpha: x.alpha, T1: x.T1, T2: x.T2, p: x.p, t: x.t });
    for (const k of Object.keys(c.convert)) near(r[k], c.convert[k], `convert.${k}`);
  });
  test(`使う温度の範囲の寸法 #${i}`, () => {
    const r = T.range({ L: x.L, alpha: x.alpha, T1: x.T1, lo: x.lo, hi: x.hi });
    for (const k of Object.keys(c.range)) near(r[k], c.range[k], `range.${k}`);
  });
  test(`求めたい温度 20℃ は 20℃換算と同じ #${i}`, () => {
    const r = T.convert({ L: x.L, alpha: x.alpha, T1: x.T1, T2: 20, p: x.p, t: x.t });
    const map = { L20: 'L20', L2: 'L20', delta: 'corr', perK: 'perK', ea: 'ea', et: 'et', worst: 'worst', rss: 'rss' };
    for (const [k, w] of Object.entries(map)) near(r[k], c.to20[w], `to20.${k}`);
  });
});

test('20℃ で測って 20℃ を求めると変化量 0', () => {
  const r = T.convert({ L: 123.456, alpha: 11.5, T1: 20, T2: 20, p: 5, t: 0 });
  assert.strictEqual(r.delta, 0);
  assert.strictEqual(r.L2, 123.456);
});
test('T1 = T2 では変化量 0', () => {
  const r = T.convert({ L: 50, alpha: 23.6, T1: 31.2, T2: 31.2, p: 5, t: 0.5 });
  assert.ok(Math.abs(r.delta) < 1e-15);
});
test('換算して戻すと元の値', () => {
  const a = T.convert({ L: 87.65, alpha: 17.3, T1: 27, T2: 20, p: 0, t: 0 });
  const b = T.convert({ L: a.L2, alpha: 17.3, T1: 20, T2: 27, p: 0, t: 0 });
  assert.ok(Math.abs(b.L2 - 87.65) < 1e-12);
});
test('温度の誤差は部品の温度にだけかける（求めたい温度によらない）', () => {
  const a = T.convert({ L: 100, alpha: 10, T1: 25, T2: 20, p: 0, t: 0.5 });
  const b = T.convert({ L: 100, alpha: 10, T1: 25, T2: 80, p: 0, t: 0.5 });
  assert.strictEqual(a.et, b.et);
  near(a.et, a.L20 * 10e-6 * 0.5, 'et');
});
test('NIST（Doiron 2006）例題1の試験ゲージの温度と係数による標準不確かさ', () => {
  const r = T.convert({ L: 100, alpha: 12, T1: 20.5, T2: 20, p: 100 * 0.7 / 12, t: 1 / Math.sqrt(3) });
  const et = Math.round(r.et * 1e3 * 100) / 100;
  const ea = Math.round(r.ea * 1e3 * 1000) / 1000;
  assert.strictEqual(et, 0.69, `温度 ${r.et * 1e3} µm`);
  assert.strictEqual(ea, 0.035, `係数 ${r.ea * 1e3} µm`);
});
test('グラフの帯は部品の温度で温度の誤差の分だけ', () => {
  const b = T.band({ L20: 100, alpha: 10, p: 5, t: 0.5, Tref: 26 }, 26);
  assert.ok(Math.abs(b.half - 100 * 10e-6 * 0.5) < 1e-15);
});
[[150.012, 23.8, 26.5, 20, 5, 0.5], [200, 17.3, 20, 85, 3, 1], [50, 100, 23, -10, 10, 0]].forEach(([L, alpha, T1, T2, p, t]) => test(`図と結果が一致する（${T1}℃→${T2}℃）`, () => {
  const r = T.convert({ L, alpha, T1, T2, p, t });
  const b = T1v => T.band({ L20: r.L20, alpha, p, t, Tref: T1 }, T1v);
  near(b(T2).mid - b(T1).mid, r.delta, 'mid');
  near(b(T2).half, r.worst, 'half(T2)');
  near(b(T1).half, r.et, 'half(T1)');
  assert.ok(Math.abs(r.L2 - L - r.delta) <= L * 1e-14, `L2 − L: ${r.L2 - L} != ${r.delta}`);
}));

const bad = [
  [{ L: '', alpha: '23.8', T1: '20', T2: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: 'abc', alpha: '23.8', T1: '20', T2: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: '0', alpha: '23.8', T1: '20', T2: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: '-1', alpha: '23.8', T1: '20', T2: '20', p: '5', t: '0.5' }, 'L'],
  [{ L: '10', alpha: '0', T1: '20', T2: '20', p: '5', t: '0.5' }, 'alpha'],
  [{ L: '10', alpha: '-3', T1: '20', T2: '20', p: '5', t: '0.5' }, 'alpha'],
  [{ L: '10', alpha: '23.8', T1: '-300', T2: '20', p: '5', t: '0.5' }, 'T1'],
  [{ L: '10', alpha: '23.8', T1: '20', T2: '20', p: '-1', t: '0.5' }, 'p'],
  [{ L: '10', alpha: '23.8', T1: '20', T2: '20', p: '5', t: '-0.1' }, 't'],
];
bad.forEach(([inp, field], i) => test(`不正な入力 #${i}`, () => {
  const v = T.validate(inp);
  assert.strictEqual(v.ok, false);
  assert.ok(v.errors[field], `${field} に理由がない`);
}));
test('求めたい温度も見る', () => {
  const v = T.validate({ L: '10', alpha: '23.8', T1: '20', T2: '', p: '5', t: '0.5' });
  assert.strictEqual(v.ok, false);
  assert.ok(v.errors.T2);
});
test('範囲の下限 ≥ 上限は不正', () => {
  const v = T.validateRange('80', '-20');
  assert.strictEqual(v.ok, false);
});
const ok = { L: '10', alpha: '23.8', T1: '20', T2: '30', p: '5', t: '0.5' };
[
  ['コンマは小数点として読まない', { L: '150,012' }, 'L'],
  ['全角のコンマも読まない', { p: '0，5' }, 'p'],
  ['係数は1000未満', { alpha: '1000' }, 'alpha'],
  ['温度は10000℃未満', { T1: '10000' }, 'T1'],
  ['求めたい温度も10000℃未満', { T2: '1e5' }, 'T2'],
  ['大きすぎて計算できない数値', { L: '1e400' }, 'L'],
  ['寸法は1000000 mm未満', { L: '1e6' }, 'L'],
].forEach(([name, patch, field]) => test(name, () => {
  const v = T.validate(Object.assign({}, ok, patch));
  assert.strictEqual(v.ok, false);
  assert.ok(v.errors[field], `${field} に理由がない`);
}));
test('上限ぎりぎりの値は通る', () => {
  const v = T.validate(Object.assign({}, ok, { L: '999999', alpha: '999', T1: '9999', T2: '-273' }));
  assert.strictEqual(v.ok, true);
});
[['1e20', '100000000000000020000'], ['-20', '10000'], ['20', '20.001']].forEach(([lo, hi]) => test(`範囲 ${lo}〜${hi} は不正`, () => {
  assert.strictEqual(T.validateRange(lo, hi).ok, false);
}));
[
  ['', '80', '最小温度と最大温度に数値を入れてください。'],
  ['1,5', '80', 'コンマは使えません。小数点は「.」で入れてください。'],
  ['-20', '10000', '最小温度と最大温度は-273.15℃より高く10000℃より低くしてください。'],
  ['80', '80', '最小温度は最大温度より低くしてください。'],
  ['20', '20.005', '最大温度と最小温度の差は0.01℃以上にしてください。'],
].forEach(([lo, hi, msg]) => test(`範囲 ${lo || '空'}〜${hi} の理由`, () => {
  assert.strictEqual(T.validateRange(lo, hi).msg, msg);
}));
test('範囲 -20〜9999 は通る', () => {
  assert.strictEqual(T.validateRange('-20', '9999').ok, true);
});
test('全角の数字・マイナスを読める', () => {
  const v = T.validate({ L: '１５０．０１２', alpha: '23.8', T1: '−5', T2: '20', p: '5', t: '0.5' });
  assert.strictEqual(v.ok, true);
  assert.strictEqual(v.values.L, 150.012);
  assert.strictEqual(v.values.T1, -5);
});


M.MATERIALS.forEach(m => test(`材料 ${m.id}`, () => {
  assert.ok(m.name && m.group, '名前');
  assert.ok(m.alpha > 0 && m.alpha < 300, '係数');
  assert.ok(m.src && m.src.title && /^https?:\/\//.test(m.src.url) && m.src.range, '出典');
}));
const SOURCE_ALPHA = {
  sus304: 17.3, sus316: 16.0, sus410: 9.9, sus430: 10.4, dc11: 10.6, dc53: 11.5,
  'gb-steel': 10.8, 'gb-carbide': 5.5, 'gb-cera': 9.3, a1100: 23.6, a5052: 23.8, a6061: 23.6,
  c1100: 17.7, c2600: 19.9, cusn6: 18.5, ti: 8.4, alumina: 7.2, quartz: 0.55,
  pom: 100, pa66: 80, pc: 65, peek: 45,
  abs: 95, pp: 100, pmma: 60, pa6: 80, pbt: 94, pps: 46,
  'pa66-gf30-md': 28, 'pa66-gf30-td': 88, 'pbt-gf30-md': 20, 'pbt-gf30-td': 110, 'pps-gf40-md': 10, 'pps-gf40-td': 50,
};
test('材料の係数が出典の値と一致する', () => {
  assert.deepStrictEqual(Object.keys(SOURCE_ALPHA).sort(), M.MATERIALS.map(m => m.id).sort());
  M.MATERIALS.forEach(m => assert.strictEqual(m.alpha, SOURCE_ALPHA[m.id], m.id));
});
test('材料の id は重ならない', () => {
  const ids = M.MATERIALS.map(m => m.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});

const fs = require('fs');
const EN = require('../tools/make-en.js');
const { scan } = require('../tools/i18n-scan.js');
const DICT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'i18n', 'en.json'), 'utf8'));
const built = EN.build();
const onDisk = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const visible = html => html.replace(/<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<script(?! type="application\/ld\+json")[\s\S]*?<\/script>/g, '');
test('英語版：index.html の文に全部訳がある', () => assert.deepStrictEqual(built.missing, []));
test('英語版：en/index.html が作り直されている', () => assert.strictEqual(onDisk('en/index.html'), built.html));
test('英語版：js/i18n-en.js が作り直されている', () => assert.strictEqual(onDisk('js/i18n-en.js'), built.js));
test('英語版：en/manifest.webmanifest が作り直されていて、英語で英語版を開く', () => {
  assert.strictEqual(onDisk('en/manifest.webmanifest'), built.manifest);
  const m = JSON.parse(built.manifest);
  assert.strictEqual(m.lang, 'en');
  assert.ok(!EN.JA.test(m.name + m.short_name + m.description));
  assert.ok(built.html.includes('<link rel="manifest" href="manifest.webmanifest">'));
});
test('英語版：en/index.html に日本語が残っていない（言語のリンクを除く）', () => {
  const left = visible(built.html).replace('>日本語</a>', '></a>').split('\n').filter(l => EN.JA.test(l));
  assert.deepStrictEqual(left, []);
});
const lits = scan();
test('英語版：JS のテンプレート文字列に日本語を直接書かない', () => assert.deepStrictEqual(lits.templates.map(t => t.text), []));
test('英語版：JS の日本語の文に全部訳がある', () => {
  const miss = [...new Set(lits.strings.filter(s => EN.JA.test(s.text) && !(s.text in DICT)).map(s => s.text))];
  assert.deepStrictEqual(miss, []);
});
test('英語版：使っていない訳が無い', () => {
  const used = new Set([...built.used, ...lits.strings.map(s => s.text)]);
  assert.deepStrictEqual(Object.keys(DICT).filter(k => !used.has(k)), []);
});
test('英語版：訳に日本語が混ざらず、{0} などの差し込みが原文と同じ', () => {
  for (const [k, v] of Object.entries(DICT)) {
    assert.ok(!EN.JA.test(v), `日本語が残る：${v}`);
    const ph = s => (s.match(/\{\d+\}/g) || []).sort().join();
    assert.strictEqual(ph(v), ph(k), `差し込みが違う：${k}`);
  }
});
test('英語版：t() が訳と差し込みを返す', () => {
  global.I18N_EN = DICT;
  global.document = { documentElement: { lang: 'en' } };
  delete require.cache[require.resolve('../js/i18n.js')];
  require('../js/i18n.js');
  assert.strictEqual(global.I18N.t('{0}℃のときの寸法', '60'), 'Size at 60 °C');
  assert.strictEqual(global.I18N.t('SUS304'), 'SUS304');
  global.document.documentElement.lang = 'ja';
  delete require.cache[require.resolve('../js/i18n.js')];
  require('../js/i18n.js');
  assert.strictEqual(global.I18N.t('{0}℃のときの寸法', '60'), '60℃のときの寸法');
  delete global.document; delete global.I18N; delete global.I18N_EN;
});

const total = passed + fails.length;
console.log(`${passed}/${total} 合格（独立した実装との照合 ${expected.length} 組 × 3、最大の相対差 ${maxRel.toExponential(2)}、材料 ${M.MATERIALS.length} 件）`);
if (fails.length) { fails.forEach(f => console.log('✕ ' + f)); process.exit(1); }

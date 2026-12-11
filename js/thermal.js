(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Thermal = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const REF = 20;
  const PER = 1e-6;

  function convert({ L, alpha, T1, T2, p, t }) {
    const a = alpha * PER;
    const L20 = L / (1 + a * (T1 - REF));
    const delta = L20 * a * (T2 - T1) + 0;
    const L2 = T2 === REF ? L20 : L20 * (1 + a * (T2 - REF));
    const ea = Math.abs(delta) * p / 100;
    const et = L20 * a * t;
    return { L20, L2, delta, perK: L20 * a, dT: T2 - T1, ea, et, worst: ea + et, rss: Math.hypot(ea, et) };
  }

  function range({ L, alpha, T1, lo, hi }) {
    const a = alpha * PER;
    const L20 = L / (1 + a * (T1 - REF));
    const at = T => T === REF ? L20 : L20 * (1 + a * (T - REF));
    return { Llo: at(lo), Lhi: at(hi), span: L20 * a * (hi - lo) };
  }

  function band({ L20, alpha, p, t, Tref }, T) {
    const a = alpha * PER;
    const mid = L20 * a * (T - REF);
    const half = Math.abs(L20 * a * (T - Tref)) * p / 100 + L20 * a * t;
    return { mid, half };
  }

  function parseNum(s) {
    if (typeof s === 'number') return s;
    if (s === undefined || s === null) return NaN;
    const z = String(s).trim()
      .replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/[．。]/g, '.').replace(/[−－ー‐–—]/g, '-').replace(/[＋]/g, '+');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(z)) return NaN;
    return Number(z);
  }

  const TMAX = 10000, AMAX = 1000, LMAX = 1e6, SPAN_MIN = 0.01;
  const MSG = {
    empty: '数値を入れてください。',
    comma: 'コンマは使えません。小数点は「.」で入れてください。',
    huge: '大きすぎて計算できない数値です。',
    len: '0より大きく1000000 mmより小さい値を入れてください。',
    alpha: '0より大きく1000より小さい値を入れてください。',
    nonneg: '0以上の数値を入れてください。',
    temp: '-273.15℃より高く10000℃より低い温度を入れてください。',
  };
  const RULE = {
    len: v => v > 0 && v < LMAX,
    alpha: v => v > 0 && v < AMAX,
    nonneg: v => v >= 0,
    temp: v => v > -273.15 && v < TMAX,
  };

  function validate(raw) {
    const errors = {};
    const values = {};
    function read(key, rule) {
      const s = raw[key] === undefined || raw[key] === null ? '' : String(raw[key]).trim();
      if (s === '') { errors[key] = MSG.empty; return; }
      if (/[,，]/.test(s)) { errors[key] = MSG.comma; return; }
      const v = parseNum(s);
      if (Number.isNaN(v)) { errors[key] = MSG.empty; return; }
      if (!Number.isFinite(v)) { errors[key] = MSG.huge; return; }
      if (!RULE[rule](v)) { errors[key] = MSG[rule]; return; }
      values[key] = v;
    }
    read('L', 'len');
    read('alpha', 'alpha');
    read('T1', 'temp');
    read('T2', 'temp');
    read('p', 'nonneg');
    read('t', 'nonneg');
    return { ok: Object.keys(errors).length === 0, errors, values };
  }

  function validateRange(lo, hi) {
    if (/[,，]/.test(String(lo ?? '') + String(hi ?? ''))) return { ok: false, msg: MSG.comma };
    const a = parseNum(lo), b = parseNum(hi);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, msg: '最小温度と最大温度に数値を入れてください。' };
    if (a <= -273.15 || b >= TMAX) return { ok: false, msg: '最小温度と最大温度は-273.15℃より高く10000℃より低くしてください。' };
    if (!(a < b)) return { ok: false, msg: '最小温度は最大温度より低くしてください。' };
    if (b - a < SPAN_MIN) return { ok: false, msg: '最大温度と最小温度の差は0.01℃以上にしてください。' };
    return { ok: true, lo: a, hi: b };
  }

  return { REF, convert, range, band, parseNum, validate, validateRange };
});

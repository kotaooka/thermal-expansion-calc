(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Thermal = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const REF = 20;
  const PER = 1e-6;

  function spread(delta, L20, a, p, t, k) {
    const ea = Math.abs(delta) * p / 100;
    const et = L20 * a * t * k;
    return { ea, et, worst: ea + et, rss: Math.hypot(ea, et) };
  }

  function toTwenty({ L, alpha, T, p, t }) {
    const a = alpha * PER;
    const e = a * (T - REF);
    const corr = -L * e / (1 + e) + 0;
    const L20 = L / (1 + e);
    return Object.assign({ L20, corr, perK: L20 * a, dT: T - REF }, spread(corr, L20, a, p, t, 1));
  }

  function change({ L, alpha, T1, T2, p, t }) {
    const a = alpha * PER;
    const L20 = L / (1 + a * (T1 - REF));
    const delta = L20 * a * (T2 - T1) + 0;
    const L2 = L20 * (1 + a * (T2 - REF));
    return Object.assign({ L20, L2, delta, perK: L20 * a, dT: T2 - T1 }, spread(delta, L20, a, p, t, Math.SQRT2));
  }

  function band({ L20, alpha, p, t, k, Tref }, T) {
    const a = alpha * PER;
    const mid = L20 * a * (T - REF);
    const base = Tref === undefined ? REF : Tref;
    const half = Math.abs(L20 * a * (T - base)) * p / 100 + L20 * a * t * k;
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

  function validate(raw, mode) {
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
    if (mode === 'change') read('T2', 'temp');
    read('p', 'nonneg');
    read('t', 'nonneg');
    return { ok: Object.keys(errors).length === 0, errors, values };
  }

  function validateRange(lo, hi) {
    const a = parseNum(lo), b = parseNum(hi);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, msg: '範囲に数値を入れてください。' };
    if (a <= -273.15 || b >= TMAX) return { ok: false, msg: '範囲は-273.15℃より高く10000℃より低くしてください。' };
    if (!(a < b)) return { ok: false, msg: '範囲は下限を上限より小さくしてください。' };
    if (b - a < SPAN_MIN) return { ok: false, msg: '範囲の幅は0.01℃以上にしてください。' };
    return { ok: true, lo: a, hi: b };
  }

  return { REF, toTwenty, change, band, parseNum, validate, validateRange };
});

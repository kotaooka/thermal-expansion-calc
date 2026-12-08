(function () {
  const $ = id => document.getElementById(id);
  const t = I18N.t;
  const BASE = new URL('..', document.currentScript.src);
  const KEY = 'thermal-expansion-calc-inputs';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } },
  };
  function toast(m) { const el = $('toast'); el.textContent = m; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { el.hidden = true; }, 2200); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const MATS = Materials.MATERIALS;
  const byId = id => MATS.find(m => m.id === id);
  const CUSTOM = 'custom';
  const FIELDS = ['alpha', 'L', 'T1', 'T2', 'p', 't', 'lo', 'hi'];
  const EXAMPLE_MAT = ['a5052', 'sus304'].find(byId) || (MATS[0] && MATS[0].id) || CUSTOM;
  const example = () => ({
    mode: 'to20', mat: EXAMPLE_MAT, alpha: EXAMPLE_MAT === CUSTOM ? '23.8' : String(byId(EXAMPLE_MAT).alpha),
    L: '150.012', T1: '26.5', T2: '60', p: '5', t: '0.5', lo: '-20', hi: '80',
  });
  const blank = () => ({ mode: 'to20', mat: CUSTOM, alpha: '', L: '', T1: '', T2: '', p: '0', t: '0', lo: '-20', hi: '80' });

  let st = Object.assign(example(), store.get() || {});
  if (st.mode !== 'to20' && st.mode !== 'change') st.mode = 'to20';
  if (st.mat !== CUSTOM && (!byId(st.mat) || Thermal.parseNum(st.alpha) !== byId(st.mat).alpha)) st.mat = CUSTOM;

  const sel = $('mat');
  (function fillMaterials() {
    const groups = [];
    MATS.forEach(m => { if (!groups.includes(m.group)) groups.push(m.group); });
    let h = '';
    groups.forEach(g => {
      h += `<optgroup label="${esc(t(g))}">` + MATS.filter(m => m.group === g).map(m => `<option value="${m.id}">${esc(t('{0}（{1}）', t(m.name), m.alpha))}</option>`).join('') + '</optgroup>';
    });
    h += `<option value="${CUSTOM}">${esc(t('任意の値'))}</option>`;
    sel.innerHTML = h;
  })();

  function fill() {
    FIELDS.forEach(f => { $(f).value = st[f] ?? ''; });
    sel.value = st.mat;
  }

  const fmt = (v, d) => {
    const s = Math.abs(v).toFixed(d);
    return (v < 0 && Number(s) !== 0 ? '−' : '') + s;
  };
  const sgn = (v, d) => (v > 0 && Number(Math.abs(v).toFixed(d)) !== 0 ? '+' : '') + fmt(v, d);
  const um = v => v * 1000;

  let copyRows = [];

  function showSource() {
    const m = byId(st.mat);
    if (!m) { $('src').textContent = t('係数は資料やメーカーの値を入れてください。'); return; }
    const s = m.src;
    const range = s.note ? t('{0}。{1}', t(s.range), t(s.note)) : t(s.range);
    $('src').innerHTML = `${esc(t('出典：'))}<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(t(s.title))}</a>${esc(t('（{0}）', range))}`;
  }

  function render() {
    const mode = st.mode;
    document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
    const ch = mode === 'change';
    $('T2-f').hidden = !ch;
    $('L-l').firstChild.textContent = (ch ? t('元の寸法') : t('測定値')) + ' ';
    $('T1-l').firstChild.textContent = (ch ? t('元の温度') : t('部品の温度')) + ' ';
    showSource();

    const v = Thermal.validate({ L: st.L, alpha: st.alpha, T1: st.T1, T2: st.T2, p: st.p, t: st.t }, mode);
    ['L', 'alpha', 'T1', 'T2', 'p', 't'].forEach(k => {
      const e = v.errors[k];
      $(k).classList.toggle('bad', !!e);
      $(k).setAttribute('aria-invalid', String(!!e));
      $(k + '-why').textContent = e ? t(e) : '';
    });
    const rg = Thermal.validateRange(st.lo, st.hi);
    ['lo', 'hi'].forEach(k => { $(k).classList.toggle('bad', !rg.ok); $(k).setAttribute('aria-invalid', String(!rg.ok)); });

    if (!v.ok) {
      $('k1').textContent = '—'; $('k2').textContent = '—'; $('k3').textContent = '—';
      $('kpis').classList.add('off');
      $('msgs').innerHTML = `<div class="msg err">${esc(t('印の付いた欄を直すと、計算の結果を出します。'))}</div>`;
      $('res').innerHTML = ''; $('notes').innerHTML = ''; $('plot').innerHTML = ''; $('legend').innerHTML = '';
      copyRows = [];
      return;
    }
    const x = v.values;
    const r = ch ? Thermal.change({ L: x.L, alpha: x.alpha, T1: x.T1, T2: x.T2, p: x.p, t: x.t })
      : Thermal.toTwenty({ L: x.L, alpha: x.alpha, T: x.T1, p: x.p, t: x.t });
    if (![r.L20, r.perK, r.worst, r.rss, ch ? r.delta : r.corr].every(Number.isFinite)) {
      $('k1').textContent = '—'; $('k2').textContent = '—'; $('k3').textContent = '—';
      $('kpis').classList.add('off');
      $('msgs').innerHTML = `<div class="msg err">${esc(t('値が大きすぎて計算できません。寸法を小さくしてください。'))}</div>`;
      $('res').innerHTML = ''; $('notes').innerHTML = ''; $('plot').innerHTML = ''; $('legend').innerHTML = '';
      copyRows = [];
      return;
    }
    $('kpis').classList.remove('off');
    const main = ch ? r.L2 : r.L20;
    const diff = ch ? r.delta : r.corr;
    $('k1l').textContent = ch ? t('{0}℃のときの寸法', fmtT(x.T2)) : t('20℃に換算した寸法');
    $('k2l').textContent = ch ? t('変化量') : t('補正量');
    $('k1').textContent = fmt(main, 5);
    $('k2').textContent = sgn(um(diff), 2);
    $('k3').textContent = `±${fmt(um(r.worst), 2)} / ±${fmt(um(r.rss), 2)}`;

    const rows = [];
    const add = (name, sub, val, unit) => rows.push({ name, sub, val, unit: t(unit) });
    if (ch) {
      add(t('温度差'), t('変えた後の温度 − 元の温度'), fmt(r.dT, 2), 'K');
      add(t('20℃のときの寸法'), 'L₁ ÷ (1 + α × (T₁ − 20))', fmt(r.L20, 5), 'mm');
      add(t('変化量'), 'L₂₀ × α × (T₂ − T₁)', sgn(um(r.delta), 2), 'µm');
      add(t('{0}℃のときの寸法', fmtT(x.T2)), 'L₂₀ × (1 + α × (T₂ − 20))', fmt(r.L2, 5), 'mm');
      add(t('係数のばらつきによるずれ'), t('|変化量| × {0}%', fmtT(x.p)), '±' + fmt(um(r.ea), 2), 'µm');
      add(t('温度の誤差によるずれ'), t('L₂₀ × α × {0}℃ × √2（2つの温度）', fmtT(x.t)), '±' + fmt(um(r.et), 2), 'µm');
    } else {
      add(t('温度差'), t('部品の温度 − 20℃'), fmt(r.dT, 2), 'K');
      add(t('20℃からの伸び'), t('測定値 − 20℃の寸法'), sgn(um(-r.corr), 2), 'µm');
      add(t('20℃に換算した寸法'), 'L ÷ (1 + α × (T − 20))', fmt(r.L20, 5), 'mm');
      add(t('係数のばらつきによるずれ'), t('|補正量| × {0}%', fmtT(x.p)), '±' + fmt(um(r.ea), 2), 'µm');
      add(t('温度の誤差によるずれ'), t('L₂₀ × α × {0}℃', fmtT(x.t)), '±' + fmt(um(r.et), 2), 'µm');
    }
    add(t('ずれの幅（最大）'), t('2つのずれの和'), '±' + fmt(um(r.worst), 2), 'µm');
    add(t('ずれの幅（二乗和）'), t('√（2つのずれの二乗の和）'), '±' + fmt(um(r.rss), 2), 'µm');
    add(t('1℃あたりの変化'), 'L₂₀ × α', fmt(um(r.perK), 3), 'µm/℃');
    $('res').innerHTML = rows.map(o => `<tr><th>${esc(o.name)}<small>${esc(o.sub)}</small></th><td>${o.val}<span class="u">${o.unit}</span></td></tr>`).join('');
    $('msgs').innerHTML = '';

    const notes = [];
    const m = byId(st.mat);
    const temps = ch ? [x.T1, x.T2] : [x.T1];
    if (!ch) notes.push(['info', t('部品の膨張だけを補正しています。測定器（ノギス・マイクロメータ・ゲージ）も部品と同じ温度で、材料の膨張が近いときは、測定器も同じだけ伸びているので補正しすぎになります。')]);
    if (temps.some(T => Math.abs(T - 20) > 50)) notes.push(['warn', t('20℃から50℃より離れた温度です。係数は温度によって変わるので、資料の温度範囲と合っているかを確かめ、結果は目安として見てください。')]);
    if (m && m.group === '樹脂') notes.push(['warn', t('樹脂の係数は、グレード・充填材・成形の向き（流れ方向と直角方向）で大きく変わります。使う材料のグレードの資料の値を入れてください。吸水による寸法変化はこの計算に入りません。')]);
    if (Math.abs(r.dT) > 0 && x.p === 0 && x.t === 0) notes.push(['info', t('係数のばらつきと温度の誤差が0なので、ずれの幅は0になります。温度計の精度や係数の資料の幅を入れると、結果がどれくらいずれうるかが分かります。')]);
    $('notes').innerHTML = notes.map(([k, m]) => `<div class="msg ${k}">${esc(m)}</div>`).join('');

    if (rg.ok) plot(r, x, ch, rg); else { $('plot').innerHTML = `<p class="msg err" style="margin:8px">${esc(t(rg.msg))}</p>`; $('legend').innerHTML = ''; }

    const matName = m ? t(m.name) : t('任意の値');
    copyRows = [[t('項目'), t('値'), t('単位')], [t('計算'), ch ? t('温度による寸法変化') : t('測定値を20℃に換算'), ''], [t('材料'), matName, ''], [t('線膨張係数'), String(x.alpha), '×10^-6/K'],
      [ch ? t('元の寸法') : t('測定値'), String(x.L), 'mm'], [ch ? t('元の温度') : t('部品の温度'), String(x.T1), t('℃')]];
    if (ch) copyRows.push([t('変えた後の温度'), String(x.T2), t('℃')]);
    copyRows.push([t('係数のばらつき'), String(x.p), '±%'], [t('温度の誤差'), String(x.t), t('±℃')]);
    rows.forEach(o => copyRows.push([o.name, o.val.replace('−', '-'), o.unit]));
  }

  function fmtT(v) { return String(Math.round(v * 1000) / 1000).replace('-', '−'); }

  function niceStep(span) {
    const raw = span / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p;
  }

  function plot(r, x, ch, rg) {
    const W = 640, H = 300, ml = 62, mr = 18, mt = 18, mb = 40;
    const Tlo = rg.lo, Thi = rg.hi;
    const base = ch ? x.T1 : 20;
    const k = ch ? Math.SQRT2 : 1;
    const f = T => Thermal.band({ L20: r.L20, alpha: x.alpha, p: x.p, t: x.t, k, Tref: base }, T);
    const yv = T => um(f(T).mid - (ch ? f(x.T1).mid : 0));
    const hv = T => um(f(T).half);
    const N = 80;
    const pts = [];
    for (let i = 0; i <= N; i++) { const T = Tlo + (Thi - Tlo) * i / N; pts.push([T, yv(T), hv(T)]); }
    let ymin = Math.min(...pts.map(p => p[1] - p[2]), 0), ymax = Math.max(...pts.map(p => p[1] + p[2]), 0);
    if (ymax - ymin < 1e-9) { ymax += 1; ymin -= 1; }
    const pad = (ymax - ymin) * 0.08; ymin -= pad; ymax += pad;
    const X = T => ml + (T - Tlo) / (Thi - Tlo) * (W - ml - mr);
    const Y = v => mt + (ymax - v) / (ymax - ymin) * (H - mt - mb);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ch ? t('元の温度からの寸法の変化と温度の図') : t('20℃の寸法からの変化と温度の図'))}">`;
    const xs = niceStep(Thi - Tlo);
    const x0 = Math.ceil(Tlo / xs);
    for (let i = 0; i <= 50; i++) {
      const T = (x0 + i) * xs;
      if (T > Thi + xs * 1e-9) break;
      s += `<line x1="${X(T)}" x2="${X(T)}" y1="${mt}" y2="${H - mb}" stroke="var(--grid)"/><text x="${X(T)}" y="${H - mb + 16}" font-size="11" text-anchor="middle" fill="var(--muted)">${fmtT(+T.toFixed(6))}</text>`;
    }
    const ys = niceStep(ymax - ymin);
    const y0 = Math.ceil(ymin / ys), yd = ys < 1 ? Math.min(12, Math.ceil(-Math.log10(ys) - 1e-9)) : 0;
    for (let i = 0; i <= 50; i++) {
      const v = (y0 + i) * ys;
      if (v > ymax + ys * 1e-9) break;
      const lab = Math.abs(v) < ys * 1e-6 ? '0' : fmt(v, yd);
      s += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${ml - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${lab}</text>`;
    }
    s += `<line x1="${ml}" x2="${W - mr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)"/>`;
    const up = pts.map(p => `${X(p[0])},${Y(p[1] + p[2])}`), dn = pts.map(p => `${X(p[0])},${Y(p[1] - p[2])}`).reverse();
    s += `<polygon points="${up.concat(dn).join(' ')}" fill="var(--accent)" fill-opacity=".16"/>`;
    s += `<polyline points="${pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
    const vline = (T, color, dash, label) => {
      if (T < Tlo || T > Thi) return;
      s += `<line x1="${X(T)}" x2="${X(T)}" y1="${mt}" y2="${H - mb}" stroke="${color}" stroke-dasharray="${dash}" stroke-width="1.5"/>`;
      if (label) s += `<text class="ja" x="${X(T) + 4}" y="${mt + 12}" font-size="11" fill="${color}">${label}</text>`;
    };
    const dot = (T, txt) => {
      if (T < Tlo || T > Thi) return;
      const cx = X(T), cy = Y(yv(T)), right = cx < W - 170;
      s += `<circle cx="${cx}" cy="${cy}" r="5" fill="var(--s2)"/>`;
      s += `<text x="${right ? cx + 10 : cx - 10}" y="${cy + (right ? 20 : -12)}" font-size="12" fill="var(--ink)" text-anchor="${right ? 'start' : 'end'}">${txt}</text>`;
    };
    if (ch) {
      vline(x.T1, 'var(--ink2)', '2 3', esc(t('元の温度')));
      vline(x.T2, 'var(--s2)', '5 4', '');
      dot(x.T2, esc(t('{0}℃  {1} µm', fmtT(x.T2), sgn(um(r.delta), 2))));
    } else {
      vline(20, 'var(--ink2)', '2 3', esc(t('20℃')));
      vline(x.T1, 'var(--s2)', '5 4', '');
      dot(x.T1, esc(t('{0}℃  {1} µm', fmtT(x.T1), sgn(um(-r.corr), 2))));
    }
    const outside = (ch ? [x.T1, x.T2] : [x.T1]).some(T => T < Tlo || T > Thi);
    s += `<text class="ja" x="${(W + ml) / 2}" y="${H - 6}" font-size="11" text-anchor="middle" fill="var(--ink2)">${esc(t('温度（℃）'))}</text>`;
    s += `<text class="ja" x="14" y="${(H - mb) / 2 + mt / 2}" font-size="11" fill="var(--ink2)" transform="rotate(-90 14 ${(H - mb) / 2 + mt / 2})" text-anchor="middle">${esc(ch ? t('元の寸法からの変化（µm）') : t('20℃の寸法からの変化（µm）'))}</text></svg>`;
    $('plot').innerHTML = s + (outside ? `<p class="hint" style="margin:6px 8px">${esc(t('入れた温度が図の範囲の外にあります。範囲を広げると点が出ます。'))}</p>` : '');
    $('legend').innerHTML = `<span style="--c:var(--accent)">${esc(t('寸法の変化'))}</span><span style="--c:color-mix(in srgb, var(--accent) 30%, transparent)">${esc(t('ずれの幅（最大）'))}</span><span class="dash" style="--c:var(--s2)">${esc(ch ? t('変えた後の温度') : t('部品の温度'))}</span>`;
  }

  function save() { store.set(st); }

  FIELDS.forEach(f => $(f).addEventListener('input', () => {
    st[f] = $(f).value;
    if (f === 'alpha' && st.mat !== CUSTOM) {
      const m = byId(st.mat);
      if (!m || Thermal.parseNum(st.alpha) !== m.alpha) { st.mat = CUSTOM; sel.value = CUSTOM; }
    }
    save(); render();
  }));
  sel.addEventListener('change', () => {
    st.mat = sel.value;
    const m = byId(st.mat);
    if (m) { st.alpha = String(m.alpha); $('alpha').value = st.alpha; }
    save(); render();
    if (!m) $('alpha').focus();
  });
  document.querySelectorAll('#mode button').forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.m; save(); render(); }));
  $('example').addEventListener('click', () => { st = example(); save(); fill(); render(); toast(t('例の値を入れました')); });
  $('reset').addEventListener('click', () => { st = blank(); save(); fill(); render(); toast(t('入力を消しました')); });
  $('copy').addEventListener('click', () => {
    if (!copyRows.length) { toast(t('先に正しい値を入れてください')); return; }
    const text = copyRows.map(r => r.join('\t')).join('\n');
    const done = () => toast(t('コピーしました。Excelに貼り付けられます'));
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } if (ok) done(); else toast(t('コピーできませんでした'));
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });

  const THEMES = ['auto', 'light', 'dark'], THEME_LABEL = { auto: t('表示：自動'), light: t('表示：ライト'), dark: t('表示：ダーク') }, THEME_KEY = 'qc-workbench-theme';
  const readTheme = () => { try { const v = localStorage.getItem(THEME_KEY); return THEMES.includes(v) ? v : 'auto'; } catch (e) { return 'auto'; } };
  let theme = readTheme();
  function applyTheme(v) {
    if (v === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = v;
    $('themeBtn').textContent = THEME_LABEL[v];
  }
  $('themeBtn').addEventListener('click', () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % 3];
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { }
    applyTheme(theme);
  });
  window.addEventListener('storage', e => { if (e.key === THEME_KEY || e.key === null) { theme = readTheme(); applyTheme(theme); } });
  applyTheme(theme);

  fill(); render();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(new URL('sw.js', BASE)).then(reg => {
        reg.addEventListener('updatefound', () => {
          const w = reg.installing; if (!w) return;
          w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast(t('新しい版を取り込みました。開き直すと反映されます')); });
        });
      }).catch(() => { });
    });
  }
})();

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { JA } = require('./make-en');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const KEY = 'thermal-expansion-calc-inputs';

function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

const CASES = [
  { mat: 'a5052', alpha: '23.8', L: '150.012', T1: '26.5', T2: '20', p: '5', t: '0.5', lo: '-20', hi: '80' },
  { mat: 'sus304', alpha: '17.3', L: '200', T1: '20', T2: '85', p: '3', t: '1', lo: '-20', hi: '120' },
  { mat: 'pom', alpha: '100', L: '50', T1: '23', T2: '-10', p: '10', t: '0', lo: '-20', hi: '80' },
  { mat: 'custom', alpha: '11.5', L: '10', T1: '20', T2: '20', p: '0', t: '0', lo: '-20', hi: '80' },
  { mat: 'custom', alpha: '', L: '1,5', T1: '-300', T2: '', p: '-1', t: 'x', lo: '80', hi: '-20' },
  { mat: 'custom', alpha: '2000', L: '1e7', T1: '20000', T2: '', p: '0', t: '0', lo: '-20', hi: '20000' },
  { mat: 'quartz', alpha: '0.55', L: '100', T1: '200', T2: '60', p: '0', t: '0', lo: '300', hi: '400' },
];
const MIGRATE = [
  [{ mode: 'to20', mat: 'a5052', alpha: '23.8', L: '150.012', T1: '26.5', T2: '60', p: '5', t: '0.5', lo: '-20', hi: '80' }, '20'],
  [{ mode: 'change', mat: 'sus304', alpha: '17.3', L: '200', T1: '20', T2: '85', p: '3', t: '1', lo: '-20', hi: '120' }, '85'],
  [{ mode: 'change', mat: 'sus304', alpha: '17.3', L: '200', T1: '20', T2: '', p: '3', t: '1', lo: '-20', hi: '120' }, '20'],
];

async function state(page) {
  return page.evaluate(() => ({
    k: ['k1', 'k2', 'k3'].map(id => document.getElementById(id).textContent),
    nums: [...document.querySelectorAll('#res td')].map(td => td.firstChild ? td.firstChild.textContent : ''),
  }));
}

async function leftovers(page) {
  return page.evaluate(re => {
    const ja = new RegExp(re);
    const out = [];
    const text = document.body.innerText.replace('日本語', '');
    text.split('\n').forEach(l => { if (ja.test(l)) out.push(l); });
    document.querySelectorAll('[aria-label],[title],[placeholder],[alt],optgroup[label]').forEach(el => {
      for (const a of ['aria-label', 'title', 'placeholder', 'alt', 'label']) { const v = el.getAttribute(a); if (v && ja.test(v)) out.push(`${a}=${v}`); }
    });
    document.querySelectorAll('option').forEach(o => { if (ja.test(o.textContent)) out.push(o.textContent); });
    if (ja.test(document.title)) out.push(document.title);
    return out;
  }, JA.source);
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const errors = [];
  const problems = [];
  const open = async (url, st) => {
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${url}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`${url}: ${m.text()}`); });
    await page.goto(base);
    await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, st]);
    await page.goto(base + url);
    return page;
  };
  let compared = 0;
  for (const st of CASES) {
    const ja = await open('', st), en = await open('en/', st);
    const a = await state(ja), b = await state(en);
    if (JSON.stringify(a) !== JSON.stringify(b)) problems.push(`数値が違う ${JSON.stringify(st)}\n  ja ${JSON.stringify(a)}\n  en ${JSON.stringify(b)}`);
    compared++;
    const left = await leftovers(en);
    if (left.length) problems.push(`英語版に日本語が残る ${JSON.stringify(st)}: ${left.join(' | ')}`);
    await ja.close(); await en.close();
  }
  for (const [st, want] of MIGRATE) {
    const ja = await open('', st);
    const got = await ja.evaluate(k => [document.getElementById('T2').value, JSON.parse(localStorage.getItem(k) || '{}')], KEY);
    await ja.fill('#L', st.L);
    const saved = await ja.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
    if (got[0] !== want) problems.push(`前の版の入力（${st.mode}）で求めたい温度が ${want} にならない: ${got[0]}`);
    if ('mode' in saved) problems.push(`前の版の mode が保存に残る: ${JSON.stringify(saved)}`);
    await ja.close();
  }
  for (const broken of ['x', 1, true, [1, 2]]) {
    const pg = await open('', broken);
    const k1 = await pg.evaluate(() => document.getElementById('k1').textContent);
    if (k1 !== '149.98880') problems.push(`保存値が ${JSON.stringify(broken)} のときに例の値で開かない: ${k1}`);
    await pg.close();
  }
  const ja = await open('', CASES[1]);
  const btn = async () => ja.evaluate(() => !document.getElementById('to20').hidden);
  if (!(await btn())) problems.push('求めたい温度が 85℃ なのに「20℃にする」が出ない');
  await ja.click('#to20');
  const after = await ja.evaluate(() => [document.getElementById('T2').value, document.getElementById('k1l').textContent]);
  if (after[0] !== '20' || !after[1].startsWith('20℃')) problems.push(`「20℃にする」の後が違う: ${after}`);
  if (await btn()) problems.push('求めたい温度が 20℃ なのに「20℃にする」が出たまま');
  await ja.click('#example');
  await ja.fill('#lo', '-10');
  await ja.fill('#hi', '60');
  const rng = await ja.evaluate(() => ['k4l', 'k4', 'k5l', 'k5', 'k6', 'range-why'].map(id => document.getElementById(id).textContent));
  if (rng[0] !== '−10℃のときの寸法' || rng[2] !== '60℃のときの寸法' || rng[3] !== '150.13159' || rng[5] !== '') problems.push(`最小・最大の温度の寸法が違う: ${rng}`);
  await ja.fill('#T2', '60');
  const at60 = await ja.evaluate(() => document.getElementById('k1').textContent);
  if (at60 !== rng[3]) problems.push(`最大温度と求めたい温度が同じ 60℃ なのに寸法が違う: ${at60} / ${rng[3]}`);
  await ja.fill('#lo', '90');
  const badRange = await ja.evaluate(() => ['k1', 'k4', 'k5', 'k6', 'range-why'].map(id => document.getElementById(id).textContent));
  if (badRange[0] === '—' || badRange[1] !== '—' || badRange[3] !== '—' || !badRange[4]) problems.push(`最小温度 ≥ 最大温度のときの表示が違う: ${badRange}`);
  const plotMsg = await ja.evaluate(() => document.getElementById('plot').textContent);
  if (badRange[4] && plotMsg.includes(badRange[4])) problems.push('最小・最大温度の誤りが、欄の下と図の中に二重に出る');
  await ja.fill('#lo', '-20');
  await ja.fill('#L', '');
  const badMain = await ja.evaluate(() => ['k1', 'k4l', 'k4', 'k5l', 'k5', 'k6', 'range-why'].map(id => document.getElementById(id).textContent));
  if (badMain[0] !== '—' || badMain[1] !== '−20℃のときの寸法' || badMain[2] !== '—' || badMain[3] !== '60℃のときの寸法' || badMain[4] !== '—' || badMain[5] !== '—' || badMain[6] !== '') problems.push(`測った寸法が空で最小・最大温度が正しいときの表示が違う: ${badMain}`);
  await ja.close();
  const en = await open('en/', CASES[0]);
  const ids = await en.evaluate(() => [...document.querySelectorAll('#mat option')].map(o => o.value));
  for (const id of ids) {
    await en.selectOption('#mat', id);
    for (const T2 of ['20', '60']) {
      await en.fill('#T2', T2);
      const left = await leftovers(en);
      if (left.length) problems.push(`英語版に日本語が残る（材料 ${id}・求めたい温度 ${T2}）: ${left.join(' | ')}`);
    }
  }
  for (const b of ['#to20', '#example', '#reset', '#themeBtn', '#themeBtn', '#themeBtn']) {
    await en.click(b);
    const left = await leftovers(en);
    if (left.length) problems.push(`英語版に日本語が残る（${b} の後）: ${left.join(' | ')}`);
  }
  const link = await en.evaluate(() => { const a = document.querySelector('a.lang'); return [a.getAttribute('href'), a.textContent, document.querySelector('a.home').getAttribute('href')]; });
  if (link[0] !== '../' || link[1] !== '日本語') problems.push('言語のリンクが違う: ' + link);
  const LATE = ['#kpis', '#to20', '#range-why', '#src', '#plot', '#legend', '#msgs', '#res', '#notes', '#alpha', '#L', '#T1', '#T2', '#p', '#t', '#lo', '#hi'];
  let shifts = 0;
  for (const lang of ['', 'en/']) {
    const fresh = fs.readFileSync(path.join(ROOT, lang, 'index.html'), 'utf8');
    for (const width of [390, 1280]) {
      const c2 = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height: 800 } });
      await c2.route(/\.js$/, async r => { await new Promise(z => setTimeout(z, 400)); await r.continue(); });
      await c2.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
      const pg = await c2.newPage();
      await pg.goto(base + lang, { waitUntil: 'networkidle' });
      await pg.waitForTimeout(500);
      const r = await pg.evaluate(([html, sels]) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const vals = sels.filter(s => doc.querySelector(s).tagName === 'INPUT' && doc.querySelector(s).value !== document.querySelector(s).value);
        return { cls: window.__cls, vals, diff: sels.filter(s => doc.querySelector(s).outerHTML !== document.querySelector(s).outerHTML) };
      }, [fresh, LATE]);
      if (r.cls > 0.02) problems.push(`開いた直後に画面がずれる（${lang || 'ja/'} ${width}px、JS を 400 ms 遅らせて CLS ${r.cls.toFixed(3)}）`);
      if (width === 1280 && r.diff.length) problems.push(`HTML に書いた最初の表示が、スクリプトが入れる中身と違う（${lang || 'ja/'}）: ${r.diff.join(' ')}`);
      if (width === 1280 && r.vals.length) problems.push(`HTML に書いた入力の値が、スクリプトの既定と違う（${lang || 'ja/'}）: ${r.vals.join(' ')}`);
      shifts++;
      await c2.close();
    }
  }
  await browser.close();
  srv.close();
  errors.forEach(e => problems.push('コンソールのエラー ' + e));
  console.log(`日英の数値の比較 ${compared} 組、前の版の入力の読み込み ${MIGRATE.length} 件、材料 ${ids.length} 件 × 求めたい温度 2 つの表示を確認、開いた直後のずれの確認 ${shifts} 回`);
  if (problems.length) { problems.forEach(p => console.log('✕ ' + p)); process.exit(1); }
  console.log('問題なし');
})();

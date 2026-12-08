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
  { mode: 'to20', mat: 'a5052', alpha: '23.8', L: '150.012', T1: '26.5', T2: '60', p: '5', t: '0.5', lo: '-20', hi: '80' },
  { mode: 'change', mat: 'sus304', alpha: '17.3', L: '200', T1: '20', T2: '85', p: '3', t: '1', lo: '-20', hi: '120' },
  { mode: 'change', mat: 'pom', alpha: '100', L: '50', T1: '23', T2: '-10', p: '10', t: '0', lo: '-20', hi: '80' },
  { mode: 'to20', mat: 'custom', alpha: '11.5', L: '10', T1: '20', T2: '20', p: '0', t: '0', lo: '-20', hi: '80' },
  { mode: 'to20', mat: 'custom', alpha: '', L: '1,5', T1: '-300', T2: '', p: '-1', t: 'x', lo: '80', hi: '-20' },
  { mode: 'change', mat: 'custom', alpha: '2000', L: '1e7', T1: '20000', T2: '', p: '0', t: '0', lo: '-20', hi: '20000' },
  { mode: 'to20', mat: 'quartz', alpha: '0.55', L: '100', T1: '200', T2: '60', p: '0', t: '0', lo: '300', hi: '400' },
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
  const en = await open('en/', CASES[0]);
  const ids = await en.evaluate(() => [...document.querySelectorAll('#mat option')].map(o => o.value));
  for (const id of ids) {
    await en.selectOption('#mat', id);
    for (const m of ['to20', 'change']) {
      await en.click(`#mode button[data-m="${m}"]`);
      const left = await leftovers(en);
      if (left.length) problems.push(`英語版に日本語が残る（材料 ${id}・${m}）: ${left.join(' | ')}`);
    }
  }
  for (const b of ['#example', '#reset', '#themeBtn', '#themeBtn', '#themeBtn']) {
    await en.click(b);
    const left = await leftovers(en);
    if (left.length) problems.push(`英語版に日本語が残る（${b} の後）: ${left.join(' | ')}`);
  }
  const link = await en.evaluate(() => { const a = document.querySelector('a.lang'); return [a.getAttribute('href'), a.textContent, document.querySelector('a.home').getAttribute('href')]; });
  if (link[0] !== '../' || link[1] !== '日本語') problems.push('言語のリンクが違う: ' + link);
  await browser.close();
  srv.close();
  errors.forEach(e => problems.push('コンソールのエラー ' + e));
  console.log(`日英の数値の比較 ${compared} 組、材料 ${ids.length} 件 × 2 モードの表示を確認`);
  if (problems.length) { problems.forEach(p => console.log('✕ ' + p)); process.exit(1); }
  console.log('問題なし');
})();

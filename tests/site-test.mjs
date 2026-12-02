// Playwright checks for The Living Bestiary. Usage: node tests/site-test.mjs [baseURL]
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:8765/';
const out = process.env.OUT || 'test-output';
fs.mkdirSync(out, { recursive: true });
const results = { base, runs: [] };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run(name, ctxOpts, { shots = [], reduced = false } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => failed.push(r.url() + ' ' + (r.failure()?.errorText || '')));
  page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const r = { name, viewport: ctxOpts.viewport, reduced };
  r.entries = await page.locator('article.entry').count();
  r.citationsPerEntry = await page.$$eval('article.entry', els => els.map(e => e.querySelectorAll('.cites a[href^="http"]').length));
  r.motionOffAtStart = await page.evaluate(() => document.documentElement.classList.contains('motion-off'));
  if (shots.includes('top')) await page.screenshot({ path: `${out}/${name}-01-title.png` });

  // Scroll through the whole page in steps, sampling frame times while scrolling.
  await page.evaluate(() => { window.__ft = []; let last = performance.now(); const tick = t => { window.__ft.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const pBefore = await page.$eval('#tatzelwurm', el => getComputedStyle(el).getPropertyValue('--p'));
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(ctxOpts.viewport.height * 0.35);
  let shotDone = false;
  for (let y = 0; y < total; y += step) {
    await page.mouse.wheel(0, step);
    await sleep(60);
    if (!shotDone && shots.includes('entry')) {
      const top = await page.$eval('#bonnacon', el => el.getBoundingClientRect().top);
      if (top < 40) { await sleep(900); await page.screenshot({ path: `${out}/${name}-02-entry.png` }); shotDone = true; }
    }
  }
  await sleep(400);
  const ft = await page.evaluate(() => { window.__stop = true; return window.__ft.slice(2); });
  ft.sort((a, b) => a - b);
  r.frames = { count: ft.length, medianMs: +ft[Math.floor(ft.length / 2)].toFixed(1), p95Ms: +ft[Math.floor(ft.length * 0.95)].toFixed(1), over50ms: ft.filter(x => x > 50).length };
  r.scrollFrameUpdates = await page.evaluate(() => window.__lbFrames);
  r.revealSeen = await page.$$eval('.reveal', els => [els.filter(e => e.classList.contains('seen')).length, els.length]);
  r.dropcapsBloomed = await page.$$eval('.dc-frame', els => els.filter(e => getComputedStyle(e).opacity === '1').length);
  r.pChanged = { before: pBefore.trim(), after: (await page.$eval('#tatzelwurm', el => getComputedStyle(el).getPropertyValue('--p'))).trim() };
  r.margTransforms = await page.$$eval('.marg', els => els.slice(0, 4).map(e => getComputedStyle(e).transform));
  r.overflowX = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  r.horizontalOverflow = r.overflowX.scrollWidth > r.overflowX.clientWidth;
  r.bodyFontPx = await page.$eval('.entry .text p.reveal', el => parseFloat(getComputedStyle(el).fontSize));
  r.minCaptionFontPx = await page.$$eval('figcaption', els => Math.min(...els.map(e => parseFloat(getComputedStyle(e).fontSize))));
  r.imagesBroken = await page.$$eval('img', els => els.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
  r.modernLabels = await page.locator('.miniature .tag.modern').count();
  if (shots.includes('sources')) { await page.locator('#sources').scrollIntoViewIfNeeded(); await sleep(500); await page.screenshot({ path: `${out}/${name}-04-sources.png` }); }

  // Motion toggle.
  await page.evaluate(() => window.scrollTo(0, document.querySelector('#amabie').offsetTop - 60));
  await sleep(500);
  const btn = page.locator('.motion-toggle');
  const before = await btn.getAttribute('aria-pressed');
  await btn.click(); await sleep(200);
  r.toggle = { before, after: await btn.getAttribute('aria-pressed'), htmlMotionOff: await page.evaluate(() => document.documentElement.classList.contains('motion-off')),
    margTransformWhenOff: await page.$eval('#amabie .marg', e => getComputedStyle(e).transform) };
  await btn.click(); await sleep(300);
  r.toggleBack = await btn.getAttribute('aria-pressed');
  if (shots.includes('entry2')) { await page.evaluate(() => window.scrollTo(0, document.querySelector('#dijiang').offsetTop - 20)); await sleep(1300); await page.screenshot({ path: `${out}/${name}-03-entry.png` }); }
  r.consoleErrors = errors; r.failedRequests = failed;
  results.runs.push(r);
  await browser.close();
}

await run('desktop-1440x900', { viewport: { width: 1440, height: 900 } }, { shots: ['top', 'entry', 'entry2', 'sources'] });
await run('phone-390x844', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, { shots: ['top', 'entry', 'entry2', 'sources'] });
await run('phone-390x844-reduced-motion', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, { reduced: true });

let pass = true;
for (const r of results.runs) {
  const ok = r.entries === 12 && r.citationsPerEntry.every(n => n >= 1) && !r.horizontalOverflow && r.consoleErrors.length === 0 && r.failedRequests.length === 0 &&
    r.imagesBroken.length === 0 && r.revealSeen[0] === r.revealSeen[1] && r.dropcapsBloomed === 12 && r.bodyFontPx >= 16 && r.modernLabels === 12 &&
    (r.reduced ? r.motionOffAtStart : (!r.motionOffAtStart && r.pChanged.before !== r.pChanged.after && r.toggle.htmlMotionOff && r.toggle.margTransformWhenOff === 'none'));
  r.pass = ok; pass = pass && ok;
}
results.pass = pass;
fs.writeFileSync(`${out}/playwright-results.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 1));
process.exit(pass ? 0 : 1);

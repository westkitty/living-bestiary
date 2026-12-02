// Records a short scrolling clip of the site (desktop and phone) with Playwright video.
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:8931/';
const out = 'test-output/video'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function rec(name, opts, plan) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...opts, recordVideo: { dir: `${out}/${name}`, size: opts.viewport } });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); await sleep(1200);
  for (const [px, ms] of plan) { const steps = Math.max(1, Math.round(ms / 16)); for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, px / steps); await sleep(16); } await sleep(350); }
  await sleep(600); await ctx.close(); await b.close();
  const f = fs.readdirSync(`${out}/${name}`).find(x => x.endsWith('.webm')); fs.renameSync(`${out}/${name}/${f}`, `${out}/${name}.webm`);
}
await rec('desktop', { viewport: { width: 1280, height: 800 } }, [[900, 1400], [700, 1500], [700, 1500], [800, 1600], [700, 1500], [800, 1600]]);
await rec('phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, [[700, 1400], [600, 1400], [700, 1500], [600, 1400], [700, 1500]]);
console.log(fs.readdirSync(out));

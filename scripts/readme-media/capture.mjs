// Generates README media for Cadence: docs/demo.gif + docs/screenshot-*.png
// Usage: npm i && npx playwright install chromium
//        (serve the repo root: python3 -m http.server 8765) then npm run capture
import { chromium } from 'playwright';
import { execFileSync } from 'child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'fs';
import ffmpeg from 'ffmpeg-static';
import { buildSeed } from './seed.mjs';

const APP = process.argv[2] || 'http://localhost:8765/';
const OUT = process.argv[3] || './out/';
mkdirSync(OUT, { recursive: true });

const NOW = new Date('2026-11-24T09:12:00'); // fixed so the heatmap/streak are stable across runs
const seed = buildSeed(NOW);
const browser = await chromium.launch({ channel: 'chromium' });

async function newPage(opts) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', colorScheme: 'dark', ...opts });
  await ctx.addInitScript(s => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.setItem('cft:chains', JSON.stringify(s.chains));
    localStorage.setItem('cft:focusHistory', JSON.stringify(s.focusHistory));
    localStorage.setItem('cft:focusLog', JSON.stringify(s.focusLog));
    sessionStorage.setItem('seeded', '1');
  }, seed);
  const page = await ctx.newPage();
  await page.clock.install({ time: NOW });
  await page.goto(APP);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);
  return { ctx, page };
}

// ── 1. Hero GIF: a chain advancing through its stages on its own ──
// Frame-by-frame screenshots (not video) so timing is exact regardless of
// how long the fake-clock fast-forward takes in real time.
{
  const FPS = 12, W = 560, H = 820;
  const FR = OUT + '.frames/'; rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
  const { ctx, page } = await newPage({ viewport: { width: W, height: H } });
  let n = 0;
  const snap = async (count = 1) => {
    const buf = await page.screenshot();
    for (let i = 0; i < count; i++) writeFileSync(FR + String(n++).padStart(4, '0') + '.png', buf);
  };
  const hold = s => snap(Math.round(s * FPS));
  // Let CSS transitions (ring sweep, fades) play in real time between frames.
  const settle = () => page.waitForTimeout(60);

  await hold(0.8);                                   // browse view
  await page.click('.uc-select >> text=Laundry');
  await page.waitForTimeout(500); await hold(0.9);   // chain loaded, ready
  await page.click('#ct-start');
  await page.waitForTimeout(300); await hold(0.4);

  // [stage minutes, seconds of GIF time]
  const plan = [[35, 1.8], [5, 0.9], [5, 1.0], [5, 0.9], [60, 1.9]];
  for (const [min, secs] of plan) {
    const frames = Math.round(secs * FPS);
    const per = (min * 60_000) / frames;
    for (let i = 0; i < frames; i++) { await page.clock.runFor(Math.round(per)); await settle(); await snap(); }
    await page.clock.runFor(600); await page.waitForTimeout(450);
    await hold(0.35);                                // beat on each stage change
  }
  await page.waitForTimeout(500); await hold(1.8);   // "Chain Complete"
  await ctx.close();
  const vf = 'scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle';
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', FR + '%04d.png', '-vf', vf, '-loop', '0', OUT + 'demo.gif']);
  rmSync(FR, { recursive: true, force: true });
}

// ── 2. Phone-size screenshots (same aspect, laid side by side in the README) ──
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
{
  // a) Chain editor
  const { ctx, page } = await newPage(phone);
  await page.click('.uc-edit >> nth=0');
  await page.waitForTimeout(700);
  await page.screenshot({ path: OUT + 'screenshot-chain-editor.png' });
  await ctx.close();
}
{
  // b) Focus session in progress with rain playing
  const { ctx, page } = await newPage(phone);
  await page.click('[data-tab="room"]');
  await page.waitForTimeout(500);
  await page.fill('#focus-intention', 'Refactor the sync service');
  await page.click('#focus-buttons button >> nth=0');
  await page.click('#sc-play').catch(() => {});
  await page.clock.runFor(9 * 60_000 + 23_000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  await page.screenshot({ path: OUT + 'screenshot-focus-session.png' });
  await ctx.close();
}
{
  // c) Routine browser (home screen)
  const { ctx, page } = await newPage(phone);
  await page.waitForFunction(() => [...document.querySelectorAll('.routine-card img')].every(i => i.complete));
  await page.waitForTimeout(700);
  await page.screenshot({ path: OUT + 'screenshot-routines.png' });
  await ctx.close();
}

await browser.close();
console.log('done:', readdirSync(OUT));

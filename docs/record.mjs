/** Makes the README images from the real playground: `pnpm record`. Needs Google Chrome and img2webp (`brew install webp`). */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const OUT = new URL('./images/', import.meta.url).pathname;
const FRAME = 70; // milliseconds
const server = await createServer({ root: 'playground', configFile: 'playground/vite.config.ts', server: { port: 5198, strictPort: true }, logLevel: 'error' });
await server.listen();
const URL_ = 'http://localhost:5198/';
const browser = await chromium.launch({ channel: 'chrome' });

/** The cursor is drawn on the page, because screenshots do not have one. It is a popover to stay above the palette. */
function drawCursor() {
  let seed = 7;
  window.setSeed = (n) => { seed = n; };
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  addEventListener('DOMContentLoaded', () => {
    const cursor = document.createElement('div');
    cursor.popover = 'manual';
    cursor.style.cssText = 'position:fixed;inset:auto;margin:0;padding:0;border:0;background:none;pointer-events:none;overflow:visible;left:640px;top:600px';
    cursor.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2v17l4.5-4.2 2.9 6.7 3-1.3-2.9-6.5H18z" fill="#111" stroke="#fff" stroke-width="1.6"/></svg>';
    document.body.append(cursor);
    cursor.showPopover();
    addEventListener('pointermove', (e) => { cursor.style.left = `${e.clientX - 4}px`; cursor.style.top = `${e.clientY - 2}px`; }, true);
    window.raiseCursor = () => { cursor.hidePopover(); cursor.showPopover(); };
  });
}

/** Draws of "Surprise me" with three lively colors, so that the button stays in place and every recording is the same. */
async function luckySeeds(count) {
  const page = await browser.newPage();
  await page.addInitScript(drawCursor);
  await page.goto(URL_);
  await page.waitForFunction(() => document.querySelector('#code')?.textContent);
  const seeds = [];
  for (let seed = 1000; seeds.length < count; seed += 7919) {
    const [classes, colors] = await page.evaluate(async (n) => {
      window.setSeed(n);
      document.querySelector('#surprise').click();
      await new Promise((done) => setTimeout(done, 60));
      return [document.querySelector('#code').textContent, document.querySelectorAll('#rows li').length];
    }, seed);
    const hues = new Set([...classes.matchAll(/([a-z]+)-\d00/g)].map((m) => m[1]));
    if (colors === 3 && hues.size === 3 && /stripes-w-[3-8]/.test(classes) && !/slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive/.test(classes)) seeds.push(seed);
  }
  await page.close();
  return seeds;
}

async function video(scheme, seeds) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 740 }, colorScheme: scheme });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(drawCursor);
  await page.goto(URL_);
  await page.waitForFunction(() => document.querySelector('#code')?.textContent);
  await page.evaluate(() => document.fonts.ready);

  const dir = mkdtempSync(join(tmpdir(), 'stripes-'));
  const args = ['-loop', '0', '-lossy', '-q', '72', '-m', '6'];
  let n = 0;
  const shot = async (duration = FRAME) => {
    await page.evaluate(() => { window.raiseCursor(); return new Promise((done) => setTimeout(() => requestAnimationFrame(done), 25)); });
    const file = join(dir, `${String(n++).padStart(4, '0')}.png`);
    await page.screenshot({ path: file });
    args.push('-d', String(duration), file);
  };
  let at = { x: 640, y: 600 };
  const move = async (to, frames = 7) => {
    const from = at;
    for (let i = 1; i <= frames; i++) {
      const t = i / frames, ease = t * t * (3 - 2 * t);
      at = { x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease };
      await page.mouse.move(at.x, at.y);
      await shot();
    }
  };
  const center = async (selector) => { const b = await page.locator(selector).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const click = async (selector, hold) => { await move(await center(selector)); await page.mouse.click(at.x, at.y); await shot(hold); };

  await shot(900);
  // Drag a divider of the bar.
  await move(await center('#bar div'));
  await page.mouse.down();
  await move({ x: at.x + 90, y: at.y }, 9);
  await move({ x: at.x - 130, y: at.y }, 11);
  await page.mouse.up();
  await shot(350);
  // Turn the dial.
  const dial = await center('#dial');
  await move({ x: dial.x + 11, y: dial.y - 11 });
  await page.mouse.down();
  for (let a = 45; a <= 135; a += 7.5) {
    at = { x: dial.x + 15 * Math.sin((a * Math.PI) / 180), y: dial.y - 15 * Math.cos((a * Math.PI) / 180) };
    await page.mouse.move(at.x, at.y);
    await shot();
  }
  await page.mouse.up();
  await shot(350);
  // Open a gap and close it.
  const gap = await page.locator('#gap').boundingBox();
  await move({ x: gap.x + 8, y: gap.y + gap.height / 2 });
  await page.mouse.down();
  await move({ x: gap.x + gap.width * 0.2, y: at.y }, 8);
  await shot(500);
  await move({ x: gap.x + gap.width * 0.045, y: at.y }, 6);
  await page.mouse.up();
  await shot(500);
  // Pick another color.
  await click('#rows li:nth-child(3) .swatch', 450);
  await click('#palette [title="violet-600"]', 600);
  // Presets, then some luck.
  await click('#presets button:nth-child(5)', 900);
  await click('#presets button:nth-child(4)', 700);
  await click('#presets button:nth-child(3)', 700);
  for (const seed of seeds) {
    await page.evaluate((n) => window.setSeed(n), seed);
    await click('#surprise', 750);
  }
  // Copy, and back to where it started.
  await click('[data-format="css"]', 900);
  await click('[data-format="tailwind"]', 300);
  await click('[data-copy="#code"]', 1000);
  await click('#presets button:nth-child(1)', 500);
  await move({ x: 640, y: 600 });

  const file = join(OUT, `demo-${scheme}.webp`);
  execFileSync('img2webp', [...args, '-o', file], { stdio: 'ignore' });
  if (!process.env.KEEP) rmSync(dir, { recursive: true });
  console.log(file, n, 'frames');
  await page.close();
}

async function pictures() {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light' });
  await page.goto(URL_);
  await page.waitForSelector('.cards article');
  await page.addStyleTag({ content: '.actions { display: none !important } .swatch-box { border: 0 !important }' });
  for (const card of await page.locator('.cards article').all()) {
    const name = (await card.locator('h3').textContent()).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    if (['progress-bar', 'subtle-panel', 'italian-flag', 'watermelon', 'bacon', 'barber-pole', 'thai-flag'].includes(name)) continue; // not in the gallery of the README
    await card.locator('.swatch-box').screenshot({ path: join(OUT, `${name}.png`) });
  }
  // The name, filled with stripes made by the plugin itself.
  await page.evaluate(() => {
    const name = document.createElement('div');
    name.id = 'logo';
    name.className = document.querySelector('#preview').className;
    name.textContent = 'Colorful Stripes';
    name.style.cssText = 'width:max-content;padding:4px 6px 12px;font:700 76px/1.1 "Instrument Sans Variable";letter-spacing:-.035em;color:transparent;background-clip:text;--stripes-w:9px';
    document.documentElement.style.background = 'none';
    document.body.replaceChildren(name);
  });
  await page.locator('#logo').screenshot({ path: join(OUT, 'logo.png'), omitBackground: true });
  await page.close();
}

await pictures();
if (!process.argv.includes('--pictures')) {
  const seeds = await luckySeeds(4);
  await video('light', seeds);
  await video('dark', seeds);
}
await browser.close();
await server.close();

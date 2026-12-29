import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { build, preview } from 'vite';

await build({ logLevel: 'warn' });

const visuals = readdirSync('dist', { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join('dist', entry.name, 'index.html')))
  .map((entry) => entry.name);

const server = await preview({ logLevel: 'warn' });
const base = server.resolvedUrls?.local[0];
if (!base) throw new Error('fallbacks: vite preview reported no local URL');

mkdirSync(join('public', 'fallbacks'), { recursive: true });
const browser = await chromium.launch();
// 1200 px is a 12-column hub iframe card, short viewport lets fullPage crop to content height.
// Reduced motion keeps entry animations from landing mid-frame
const page = await browser.newPage({ viewport: { width: 1200, height: 200 }, reducedMotion: 'reduce' });
for (const visual of visuals) {
  await page.goto(`${base}${visual}/`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const file = join('public', 'fallbacks', `${visual}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(`wrote ${file}`);
}
await browser.close();
await server.close();

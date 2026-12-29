import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import type { Theme } from '../src/shared/theme.ts';

const slugs = [
  'address',
  'biodiversity-ecosystems',
  'cadastre',
  'climate-weather',
  'cultural-resources',
  'elevation',
  'geodetic-control',
  'geology',
  'governmental-units',
  'imagery',
  'international-boundaries',
  'land-use-land-cover',
  'real-property',
  'soils',
  'transportation',
  'utilities',
  'water-inland',
  'water-oceans-coasts',
];
const budget = 250 * 1024;
const errors: string[] = [];

const themes: Theme[] = JSON.parse(readFileSync('src/data/themes.json', 'utf8'));
if (themes.length !== slugs.length) errors.push(`themes.json: expected ${slugs.length} themes, found ${themes.length}`);

const seen = new Set<string>();
for (const theme of themes) {
  if (!slugs.includes(theme.slug)) errors.push(`themes.json: unknown slug "${theme.slug}"`);
  if (seen.has(theme.slug)) errors.push(`themes.json: duplicate slug "${theme.slug}"`);
  seen.add(theme.slug);
  if (theme.status !== 'live' && theme.status !== 'coming-soon') {
    errors.push(`themes.json: "${theme.slug}" has status "${theme.status}"; use "live" or "coming-soon"`);
  }
  if (theme.status === 'live' && !theme.url) errors.push(`themes.json: Live theme "${theme.slug}" has no url`);
  if (!existsSync(join('public', 'svg', `${theme.slug}.svg`))) {
    errors.push(`public/svg: no background drawing for "${theme.slug}"`);
  }
}

const visuals = existsSync('dist')
  ? readdirSync('dist', { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join('dist', entry.name, 'index.html')))
      .map((entry) => entry.name)
  : [];
if (visuals.length === 0) errors.push('dist/ has no visual entries: run `npm run build` before `npm run verify`');

// budget = gzipped entry html plus every bundled asset it loads up front; lazy imports (the arcgis sdk) are excluded
for (const visual of visuals) {
  const html = readFileSync(join('dist', visual, 'index.html'), 'utf8');
  let bytes = gzipSync(html).length;
  for (const match of html.matchAll(/(?:src|href)="[^"]*\/(assets\/[^"]+)"/g)) {
    bytes += gzipSync(readFileSync(join('dist', match[1]!))).length;
  }
  const kb = (bytes / 1024).toFixed(1);
  console.log(`${visual}: ${kb} KB gzipped`);
  if (bytes > budget) errors.push(`${visual}: ${kb} KB gzipped exceeds the ${budget / 1024} KB budget`);
  if (!existsSync(join('public', 'fallbacks', `${visual}.png`))) {
    errors.push(`${visual}: no Fallback at public/fallbacks/${visual}.png; run \`npm run fallbacks\``);
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`verify: ${themes.length} themes and ${visuals.length} visual(s) ok`);

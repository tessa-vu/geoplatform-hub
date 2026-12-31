# geoplatform-hub

Custom Visuals for the GeoPlatform NGDA Portfolio prototype, built as small static apps and embedded in an ArcGIS Hub Premium site through Iframe cards.

| Visual                                                                       | URL path                                     | Status |
| ---------------------------------------------------------------------------- | -------------------------------------------- | ------ |
| Theme Explorer: All 18 NGDA Themes, Live themes link out                     | `/geoplatform-hub/theme-explorer/`           | v1     |
| Elevation 3D: USGS 3DEP elevation over Mount Rainier                         | `/geoplatform-hub/elevation-3d/`             | v1     |
| Layer Animation: Remote sensing layers explode into a stack                  | `/geoplatform-hub/layer-animation/`          | v1     |

Everything in `dist/` is published to a public GitHub Pages site, so the Visuals use only public data and URLs.

## Develop

Requires Node 24 or later.

```sh
npm ci
npm run dev            # http://localhost:5173/geoplatform-hub/theme-explorer/
npm run check          # svelte-check, strict TypeScript
npm run build          # dist/<visual>/index.html
npm run verify         # Theme data rules, the ~250 KB gzipped budget (lazy-loaded ArcGIS SDK is excluded), and a Fallback PNG per Visual (run after build)
npm run fallbacks      # Build, then screenshot every Visual at 1200 px into public/fallbacks/<visual>.png
npm run format:check   # prettier
npm run preview        # Serve dist/ at http://localhost:4173/geoplatform-hub/theme-explorer/
```

- `src/<visual>/`: One Vite entry per Visual (`index.html`, `main.ts`, a Svelte component). Add new entries in `vite.config.ts`.
- `src/data/`: Bundled JSON snapshots the Visuals read; see `src/data/README.md`.
- `src/shared/tokens.css`: USWDS color, spacing, and type tokens matching GeoPlatform.gov.
- `public/fonts/`: Self-hosted Public Sans (SIL OFL 1.1). The Hub site theme imports `fonts.css` from the published site.
- `public/fallbacks/`: One PNG per Visual for the Hub Image card on the Fallback page. Rerun `npm run fallbacks` after a visible change (first run: `npx playwright install chromium`).

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which checks, builds, verifies, and deploys `dist/` to GitHub Pages.

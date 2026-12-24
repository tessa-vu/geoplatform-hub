# geoplatform-hub

Custom Visuals for the GeoPlatform NGDA Portfolio prototype, built as small static apps and embedded in an ArcGIS Hub Premium site through Iframe cards. The Hub site itself is built in ArcGIS Hub, not here.

| Visual                                                   | URL path                           | Status |
| -------------------------------------------------------- | ---------------------------------- | ------ |
| Theme explorer: all 18 NGDA Themes, Live themes link out | `/geoplatform-hub/theme-explorer/` | v0     |

Everything in `dist/` is published to a public GitHub Pages site, so the Visuals use only public data and URLs.

## Develop

Requires Node 24 or later.

```sh
npm ci
npm run dev            # http://localhost:5173/geoplatform-hub/theme-explorer/
npm run check          # svelte-check, strict TypeScript
npm run build          # dist/<visual>/index.html
npm run verify         # theme data rules and the ~250 KB gzipped budget per Visual (run after build)
npm run format:check   # prettier
npm run preview        # serve dist/ at http://localhost:4173/geoplatform-hub/theme-explorer/
```

- `src/<visual>/`: one Vite entry per Visual (`index.html`, `main.ts`, a Svelte component). Add new entries in `vite.config.ts`.
- `src/data/`: bundled JSON snapshots the Visuals read; see `src/data/README.md`.
- `src/shared/tokens.css`: USWDS color, spacing, and type tokens matching GeoPlatform.gov.
- `public/fonts/`: self-hosted Public Sans (SIL OFL 1.1). The Hub site theme imports `fonts.css` from the published site.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which checks, builds, verifies, and deploys `dist/` to GitHub Pages (Settings > Pages > Source: GitHub Actions).

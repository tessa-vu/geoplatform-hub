# Data snapshots

## themes.json

The 18 NGDA Themes in alphabetical order, with canonical slugs. `scripts/verify.ts` enforces the count, the slugs, and a `url` on every Live theme.

- `url` on the four Live themes points to that theme's public NGDA Theme Community site on GeoPlatform (`ngda-<theme>-geoplatform.hub.arcgis.com`), each checked to load publicly on Dec 22, 2026. TODO(verify): replace with the Portfolio site Initiative or Theme page URLs once those exist.
- `leadAgency` and `summary` are left out until each is verified against the theme's public GeoPlatform page.

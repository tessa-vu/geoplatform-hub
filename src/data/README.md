# Data snapshots

## themes.json

The 18 NGDA Themes in alphabetical order, with canonical slugs. `scripts/verify.ts` enforces the count, the slugs, and a `url` on every Live theme.

- `url` on Transportation points to its Theme page on the Portfolio site (`ngda-portfolio-esrifederal.hub.arcgis.com/pages/transportation-page`); Initiative views have fixed panes, so the explorer links to Theme pages. The site is shared with the Organization only, so the link asks visitors outside the org to sign in.
- `url` on Imagery, Elevation, and Soils still points to that theme's public NGDA Theme Community site on GeoPlatform (`ngda-<theme>-geoplatform.hub.arcgis.com`), each checked to load publicly on Dec 22, 2026. TODO(verify): replace each with its Theme page URL once that theme's items are registered.
- `leadAgency` and `summary` are left out until each is verified against the theme's public GeoPlatform page.

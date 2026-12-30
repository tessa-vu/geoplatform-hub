// Loaded with import() after first paint so SDK stays out of initial bundle
import '@arcgis/map-components/components/arcgis-scene';
import '@arcgis/map-components/components/arcgis-zoom';
import '@arcgis/map-components/components/arcgis-navigation-toggle';
import '@arcgis/map-components/components/arcgis-compass';
import '@arcgis/map-components/components/arcgis-home';
import Basemap from '@arcgis/core/Basemap.js';
import Camera from '@arcgis/core/Camera.js';
import Map from '@arcgis/core/Map.js';
import ImageryLayer from '@arcgis/core/layers/ImageryLayer.js';
import TileLayer from '@arcgis/core/layers/TileLayer.js';

// USGS shaded relief has no cached tiles past level 8 around Rainier so base is USGS imagery
export const map = new Map({
  basemap: new Basemap({
    baseLayers: [
      new TileLayer({ url: 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer' }),
    ],
  }),
  ground: 'world-elevation',
});

// 3DEP service is dynamic so it cannot be an ElevationLayer and drapes over terrain 3d instead.
export async function add3dep(): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    const layer = new ImageryLayer({
      url: 'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer',
      rasterFunction: { functionName: 'Hillshade Elevation Tinted' },
    });
    try {
      await layer.load();
      map.add(layer);
      return;
    } catch (err) {
      if (attempt === 5) throw err;
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }
}

// SW of Mount Rainier looking NE at summit
export const camera = new Camera({
  position: { longitude: -121.98, latitude: 46.7, z: 9000 },
  heading: 45,
  tilt: 70,
});

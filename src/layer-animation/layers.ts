export type LayerId = 'rgb' | 'dem' | 'ndvi' | 'landcover' | 'risk';

export interface Layer {
  id: LayerId;
  name: string;
  summary: string;
  bands: string;
  resolution: string;
  composite: number;
}

// Bands and resolutions not tied to real dataset
export const layers: Layer[] = [
  {
    id: 'rgb',
    name: 'True Color Imagery',
    summary: 'Visible light as a natural-color picture of the ground.',
    bands: 'Red, Green, Blue',
    resolution: '10 m',
    composite: 1,
  },
  {
    id: 'dem',
    name: 'Elevation DEM',
    summary: 'Ground height, drawn with shading and contour lines.',
    bands: 'Elevation',
    resolution: '30 m',
    composite: 0.3,
  },
  {
    id: 'ndvi',
    name: 'Vegetation Index (NDVI)',
    summary: 'Plant vigor from the contrast of near infrared and red light.',
    bands: 'Near Infrared, Red',
    resolution: '10 m',
    composite: 0.25,
  },
  {
    id: 'landcover',
    name: 'Land Cover Classes',
    summary: 'Each cell sorted into water, barren, shrub, grass, or forest.',
    bands: 'Class Code',
    resolution: '10 m',
    composite: 0.2,
  },
  {
    id: 'risk',
    name: 'Risk Output',
    summary: 'Zones scored from slope and vegetation, warmer colors for higher risk.',
    bands: 'Risk Score',
    resolution: 'Vector Zones',
    composite: 0.35,
  },
];

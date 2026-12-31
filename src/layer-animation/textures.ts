import type { LayerId } from './layers.ts';

type Rgb = [number, number, number];

interface Fields {
  elev: Float32Array;
  ndvi: Float32Array;
  risk: Float32Array;
  shade: Float32Array;
}

export const size = 192;
const waterLevel = 0.3;

const clamp = (x: number) => Math.min(Math.max(x, 0), 1);

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createNoise(seed: number) {
  const next = mulberry32(seed);
  const lattice = new Float32Array(256 * 256).map(() => next());
  // the mask keeps the index inside the lattice
  const at = (ix: number, iy: number) => lattice[((iy & 255) << 8) | (ix & 255)]!;
  return (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * u;
    const bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * u;
    return top + (bottom - top) * v;
  };
}

function fbm(noise: (x: number, y: number) => number, x: number, y: number) {
  let sum = 0;
  let norm = 0;
  let amp = 0.5;
  let freq = 1;
  for (let octave = 0; octave < 5; octave++) {
    sum += amp * noise(x * freq, y * freq);
    norm += amp;
    amp /= 2;
    freq *= 2;
  }
  return sum / norm;
}

function ramp(stops: Rgb[], t: number): Rgb {
  const x = clamp(t) * (stops.length - 1);
  const i = Math.min(Math.floor(x), stops.length - 2);
  const f = x - i;
  const a = stops[i]!;
  const b = stops[i + 1]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

function createFields(): Fields {
  const heightNoise = createNoise(7);
  const wetNoise = createNoise(19);
  const riskNoise = createNoise(31);
  const n = size * size;
  const elev = new Float32Array(n);
  const ndvi = new Float32Array(n);
  const risk = new Float32Array(n);
  const shade = new Float32Array(n);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      elev[y * size + x] = clamp((fbm(heightNoise, u * 3.2, v * 3.2) - 0.25) / 0.5);
    }
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const e = elev[i]!;
      const west = elev[y * size + Math.max(x - 1, 0)]!;
      const east = elev[y * size + Math.min(x + 1, size - 1)]!;
      const north = elev[Math.max(y - 1, 0) * size + x]!;
      const south = elev[Math.min(y + 1, size - 1) * size + x]!;
      const slope = Math.hypot(east - west, south - north) * 7;
      const wet = fbm(wetNoise, (x / size) * 4, (y / size) * 4);
      const water = e < waterLevel;

      shade[i] = clamp(0.55 + ((west - east) * 0.7 + (north - south) * 0.7) * 22);
      ndvi[i] = water ? -0.2 : clamp(wet * 1.3 - 0.15 - Math.max(e - 0.6, 0) * 1.2) * 0.9;
      risk[i] = water
        ? 0
        : clamp(
            slope * 0.6 + (1 - ndvi[i]!) * 0.45 + (fbm(riskNoise, (x / size) * 5, (y / size) * 5) - 0.5) * 0.7 - 0.2,
          );
    }
  }
  return { elev, ndvi, risk, shade };
}

const water: Rgb[] = [
  [28, 82, 128],
  [66, 133, 170],
];

function rgbPixel(f: Fields, i: number): Rgb {
  const e = f.elev[i]!;
  const shade = f.shade[i]!;
  if (e < waterLevel) {
    const [r, g, b] = ramp(water, e / waterLevel);
    return [r * (0.8 + shade * 0.3), g * (0.8 + shade * 0.3), b * (0.8 + shade * 0.3)];
  }
  const ground = ramp(
    [
      [120, 112, 84],
      [92, 120, 66],
      [46, 94, 52],
      [28, 70, 40],
    ],
    f.ndvi[i]! + 0.1,
  );
  const rock = ramp(
    [
      [150, 140, 124],
      [214, 212, 206],
    ],
    (e - 0.7) * 3.3,
  );
  const mixRock = clamp((e - 0.68) * 4);
  const k = 0.55 + shade * 0.8;
  return [
    (ground[0] + (rock[0] - ground[0]) * mixRock) * k,
    (ground[1] + (rock[1] - ground[1]) * mixRock) * k,
    (ground[2] + (rock[2] - ground[2]) * mixRock) * k,
  ];
}

function demPixel(f: Fields, i: number): Rgb {
  const e = f.elev[i]!;
  const levels = 24;
  const band = Math.floor(e * levels);
  const right = Math.floor(f.elev[Math.min(i + 1, f.elev.length - 1)]! * levels);
  const below = Math.floor(f.elev[Math.min(i + size, f.elev.length - 1)]! * levels);
  if (band !== right || band !== below) {
    return band % 5 === 0 ? [74, 48, 30] : [140, 108, 80];
  }
  const tint = ramp(
    [
      [96, 140, 96],
      [188, 190, 118],
      [196, 152, 98],
      [158, 120, 96],
      [244, 242, 238],
    ],
    e,
  );
  const k = 0.7 + f.shade[i]! * 0.5;
  return [tint[0] * k, tint[1] * k, tint[2] * k];
}

function ndviPixel(f: Fields, i: number): Rgb {
  if (f.elev[i]! < waterLevel) return [150, 170, 184];
  return ramp(
    [
      [166, 126, 86],
      [226, 206, 120],
      [142, 190, 84],
      [56, 140, 64],
      [14, 84, 44],
    ],
    f.ndvi[i]! / 0.9,
  );
}

const classes: { below: number; color: Rgb }[] = [
  { below: 0.22, color: [196, 176, 132] },
  { below: 0.4, color: [168, 160, 92] },
  { below: 0.58, color: [150, 196, 110] },
  { below: 0.74, color: [62, 150, 82] },
  { below: Infinity, color: [22, 94, 52] },
];

function landcoverPixel(f: Fields, i: number): Rgb {
  const e = f.elev[i]!;
  if (e < waterLevel) return [54, 112, 160];
  if (e > 0.92) return [170, 168, 164];
  const ndvi = f.ndvi[i]!;
  return classes.find((c) => ndvi < c.below)!.color;
}

function riskPixel(f: Fields, i: number): Rgb {
  const e = f.elev[i]!;
  const base = 168 + f.shade[i]! * 60;
  if (e < waterLevel) return [150, 172, 190];
  const heat = clamp((f.risk[i]! - 0.28) / 0.3);
  const [r, g, b] = ramp(
    [
      [250, 214, 70],
      [240, 140, 40],
      [214, 60, 40],
      [140, 20, 40],
    ],
    f.risk[i]! * 1.5 - 0.3,
  );
  return [base + (r - base) * heat, base + (g - base) * heat, base + (b - base) * heat];
}

const painters: Record<LayerId, (f: Fields, i: number) => Rgb> = {
  rgb: rgbPixel,
  dem: demPixel,
  ndvi: ndviPixel,
  landcover: landcoverPixel,
  risk: riskPixel,
};

let fields: Fields | undefined;

export function paintLayer(canvas: HTMLCanvasElement, id: LayerId) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(`layer-animation: 2D canvas is not available for "${id}"`);
  fields ??= createFields();
  canvas.width = size;
  canvas.height = size;

  const image = ctx.createImageData(size, size);
  const paint = painters[id];
  for (let i = 0; i < size * size; i++) {
    const [r, g, b] = paint(fields, i);
    image.data[i * 4] = r;
    image.data[i * 4 + 1] = g;
    image.data[i * 4 + 2] = b;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

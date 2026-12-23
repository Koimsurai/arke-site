import type { Random } from '@/home/random';

/** Numbers per stroke in `Engraving.strokes`: x, y, slope, tone, turn, seed. */
export const STROKE_SIZE = 6;

export interface Engraving {
  /** The moon as short strokes, one for each file, on a disc of radius 1 with y pointing down. */
  strokes: Float32Array;
  /** The distance between two lines, and the length of one stroke along them. */
  pitch: number;
  length: number;
}

/** Strokes are shorter than the lines are apart, so the lines look drawn in one go. */
const LENGTH = 0.5;
/** How much the lines sag, like the ones on the planet. */
const SAG = 0.3;

interface Crater {
  x: number;
  y: number;
  z: number;
  size: number;
  depth: number;
}

/** Smooth noise in space, so the moon's surface has no seams. */
function noiseField(random: Random) {
  const table = Float32Array.from({ length: 4096 }, () => random());
  const at = (x: number, y: number, z: number) => table[((x & 15) << 8) | ((y & 15) << 4) | (z & 15)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return (x: number, y: number, z: number) => {
    const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    const [u, v, w] = [ease(x - i), ease(y - j), ease(z - k)];
    const layer = (n: number) =>
      mix(mix(at(i, j, n), at(i + 1, j, n), u), mix(at(i, j + 1, n), at(i + 1, j + 1, n), u), v);
    return mix(layer(k), layer(k + 1), w);
  };
}

function scatterCraters(random: Random): Crater[] {
  return Array.from({ length: 58 }, () => {
    const angle = random() * 2 * Math.PI;
    const far = Math.sqrt(random()) * 0.94;
    const size = 0.028 + 0.125 * random() ** 3.6;
    const [x, y] = [Math.cos(angle) * far, Math.sin(angle) * far];
    return { x, y, z: Math.sqrt(1 - far * far), size, depth: 0.6 + 0.4 * random() };
  });
}

/** How bright the surface is at a point: dark seas, crater walls lit from the right, darker towards the edge. */
function surface(random: Random) {
  const noise = noiseField(random);
  const craters = scatterCraters(random);
  const clouds = (x: number, y: number, z: number) =>
    noise(x * 2.1 + 5, y * 2.1 + 5, z * 2.1 + 5) * 0.62 +
    noise(x * 5.3 + 3, y * 5.3 + 3, z * 5.3 + 3) * 0.26 +
    noise(x * 13 + 1, y * 13 + 1, z * 13 + 1) * 0.12;
  return (x: number, y: number): number => {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const sea = Math.min(1, Math.max(0, (clouds(x, y, z) - 0.42) / 0.16));
    const rough = noise(x * 31 + 7, y * 31 + 7, z * 31 + 7) - 0.5;
    let tone = 0.42 + 0.44 * sea * sea * (3 - 2 * sea) + rough * 0.2;
    for (const c of craters) {
      const away = Math.hypot(x - c.x, y - c.y, z - c.z) / c.size;
      if (away > 1.7) continue;
      const side = (x - c.x) / c.size;
      // A flat floor; the wall that faces the light is on the far side of the bowl, its outside on the near one.
      if (away < 1) tone += -side * 0.8 * c.depth * away ** 5 - 0.07;
      else tone += (side * 0.5 + 0.12) * c.depth * ((1.7 - away) / 0.7) ** 2;
    }
    return Math.min(1, Math.max(0.05, tone)) * (0.45 + 0.55 * z ** 0.45);
  };
}

/** Walks along the lines and calls `visit` for every stroke that lies on the disc. */
function walk(pitch: number, visit: (x: number, y: number, slope: number) => void) {
  for (let base = -1 + pitch / 2; base < 1 + SAG; base += pitch) {
    for (let x = -1 + (pitch * LENGTH) / 2; x < 1; x += pitch * LENGTH) {
      const bend = Math.sqrt(1 - x * x);
      const y = base - SAG * (1 - bend);
      if (x * x + y * y < 1) visit(x, y, Math.max(-1.5, Math.min(1.5, (-SAG * x) / Math.max(0.05, bend))));
    }
  }
}

/** Engraves a moon with exactly as many strokes as there are files. */
export function engrave(files: number, random: Random): Engraving {
  let pitch = Math.sqrt(Math.PI / (files * LENGTH));
  for (;;) {
    let count = 0;
    walk(pitch, () => count++);
    if (count >= files) {
      const brightness = surface(random);
      const strokes = new Float32Array(files * STROKE_SIZE);
      let seen = 0;
      let kept = 0;
      walk(pitch, (x, y, slope) => {
        // Leave out the few too many evenly, so no gap shows.
        if (Math.floor((++seen * files) / count) <= kept) return;
        // The terminator of a waxing moon crosses the disc from the right; every line is equally far along.
        const turn = (1 - x / Math.sqrt(1 - y * y)) / 2 + (random() - 0.5) * 0.03;
        strokes.set([x, y, slope, brightness(x, y), Math.min(1, Math.max(0, turn)), random()], kept * STROKE_SIZE);
        kept++;
      });
      return { strokes, pitch, length: pitch * LENGTH };
    }
    pitch *= Math.min(0.999, Math.sqrt(count / files));
  }
}

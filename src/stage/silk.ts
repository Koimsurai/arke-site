import { SPECTRUM } from '@/lib/spectrum';
import { angleAt, clamp, mix, smooth, type Circle, type Shape } from './shape';

/** As many as in the bow of the first page. */
const LINES = 27;
/** How often the light is looked up along a line. */
const STEPS = 44;
/** How far the lines go on beyond both ends, where Stage.fade takes them away. */
const BEYOND = 0.28;

const fract = (x: number) => x - Math.floor(x);

/** h1 and vn from home/shaders.ts. */
function hash(x: number, y: number): number {
  const [a, b] = [fract(x * 123.34), fract(y * 456.21)];
  const more = a * (a + 45.32) + b * (b + 45.32);
  return fract((a + more) * (b + more));
}

function noise(x: number, y: number): number {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(0, 1, x - left), smooth(0, 1, y - top)];
  const above = mix(hash(left, top), hash(left + 1, top), u);
  return mix(above, mix(hash(left, top + 1), hash(left + 1, top + 1), u), v);
}

const bump = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
const sun = (a: number) =>
  Math.min(1, bump(a, -0.34, 0.25) + 0.42 * bump(a, 0.2, 0.17) + 0.16 * bump(a, 0.6, 0.14) + 0.34 * bump(a, 0.46, 0.2));

/** The colour of a line with this much light on it. The brightest places are nearly white. */
function shine(band: number, light: number): string {
  const x = band * (SPECTRUM.length - 1);
  const i = Math.min(SPECTRUM.length - 2, Math.floor(x));
  const white = 0.02 + 0.3 * smooth(0.8, 1.75, light);
  const [red, green, blue] = SPECTRUM[i].map((from, channel) =>
    Math.round(mix(mix(from, SPECTRUM[i + 1][channel], x - i), 240, white)),
  );
  return `rgb(${red} ${green} ${blue} / ${(1 - Math.exp(-1.5 * light)).toFixed(3)})`;
}

/**
 * The band as it is in the sky of the first page: the light on it is the one of BOW_VERTEX in home/shaders.ts, at the
 * same places and at the same `time`, so that one can go over into the other. `around` is the angle of that bow.
 */
export function drawSilk(
  context: CanvasRenderingContext2D,
  shape: Shape,
  circle: Circle,
  around: number,
  time: number,
): void {
  const first = angleAt(shape, 1 + BEYOND);
  const turn = angleAt(shape, -BEYOND) - first;
  // The gradient goes around once.
  const full = Math.min(1, turn / (2 * Math.PI));
  const columns = Array.from({ length: STEPS + 1 }, (_, i) => {
    const a = (-0.5 - BEYOND + ((1 + 2 * BEYOND) * i) / STEPS) * around;
    return { a, lit: 0.15 + 0.85 * sun(a), bent: noise(a * 2.3 + time * 0.028, 2.3) * 11 + a * 1.5 };
  });
  const pitch = shape.wide / LINES;
  context.lineWidth = Math.max(0.6, pitch * 0.62);
  for (let line = 0; line < LINES; line++) {
    const band = (line + 0.5) / LINES;
    const edge = smooth(-0.1, 0.14, band) * (1 - smooth(0.84, 1.1, band));
    const paint = context.createConicGradient(first - Math.PI / 2, circle.x, circle.y);
    columns.forEach(({ a, lit, bent }, i) => {
      const flow =
        noise(a * 5 + time * 0.03, band * 3.1) * 0.52 +
        noise(a * 11 + band * 61 + time * 0.05, band * 30) * 0.36 +
        noise(a * 34 + band * 31 + time * 0.08, band * 60) * 0.12;
      const fold = (0.5 + 0.5 * Math.sin(band * 7.5 + bent)) ** 3;
      const light = edge * (0.13 + smooth(0.28, 0.74, flow)) * (0.6 + 1.05 * fold) * lit;
      paint.addColorStop(clamp((full * i) / STEPS), shine(band, light));
    });
    context.strokeStyle = paint;
    context.beginPath();
    context.arc(circle.x, circle.y, circle.radius + band * shape.wide, first - Math.PI / 2, first + turn - Math.PI / 2);
    context.stroke();
  }
}

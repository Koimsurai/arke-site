import type { Rect } from '@/home/geometry';
import type { Shape } from '@/stage/shape';

/**
 * Where the bow is in every photo, in widths of the photo from its upper left corner: the centre of the circle, its
 * outer edge and the width of the band. scripts/photos/scene.glsl draws it there.
 */
export const PHOTO_BOW = { x: 0.1, y: 0.889, radius: 0.93, width: 0.054 };

/** The button at the end: a line that opens around a text and closes again, seen from its centre. */
export interface Eye {
  x: number;
  y: number;
  /** Half the width of the flat middle. */
  half: number;
  height: number;
  /** Length of each pointed end. */
  tip: number;
}

/**
 * Numbers per point: where it is (2), which way red is (2), how wide the band is, how far it is split in the middle,
 * the distance along it, and its light.
 */
export const POINT_SIZE = 8;

interface Spot {
  x: number;
  y: number;
  wide: number;
  gap?: number;
  light?: number;
}

const DEGREE = Math.PI / 180;
/** Where the circle of the photos begins and ends, clockwise from straight up. */
const FIRST = -24 * DEGREE;
const LAST = 74 * DEGREE;
/** The band next to the button, in pixels. */
const THIN = 24;

const smooth = (from: number, to: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

type Place = [x: number, y: number];

const bezier = (a: Place, b: Place, c: Place, d: Place, t: number): Place => {
  const s = 1 - t;
  const mix = (i: 0 | 1) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i];
  return [mix(0), mix(1)];
};

/** Half the height of the button, `along` pixels from its centre. The same curve as eyePath() in geometry.ts. */
export function riseOf(eye: Eye, along: number): number {
  const k = Math.min(1, Math.max(0, (eye.half + eye.tip - Math.abs(along)) / eye.tip));
  return eye.height * k * k * k * (k * (k * 6 - 15) + 10);
}

/**
 * The way of the bow through the last two screens, in one piece: from the left edge along the circle that is in the
 * photos, down the right side to the next screen and into the button, where its lines part and close again, and on to
 * the left edge. `edge` is the width of the page, which the bend before the button keeps to.
 */
export function courseThrough(photo: Rect, eye: Eye, edge: number): Float32Array {
  const centre = { x: photo.x + PHOTO_BOW.x * photo.width, y: photo.y + PHOTO_BOW.y * photo.width };
  const wide = PHOTO_BOW.width * photo.width;
  const radius = PHOTO_BOW.radius * photo.width - wide / 2;
  const onCircle = (a: number): Place => [centre.x + Math.sin(a) * radius, centre.y - Math.cos(a) * radius];
  const heading = (a: number): Place => [Math.cos(a), Math.sin(a)];
  const spots: Spot[] = [];
  const add = (steps: number, spot: (t: number) => Spot) => {
    for (let i = spots.length ? 1 : 0; i <= steps; i++) spots.push(spot(i / steps));
  };

  // It has just passed the visitor on the left, so there it is close and wide.
  const [joinX, joinY] = onCircle(FIRST);
  const [headX, headY] = heading(FIRST);
  // Its soft light is wider than the band, so it has to begin well outside the page.
  const outside = -8 * wide;
  const run = joinX - outside;
  if (run > 0) {
    const from: Place = [outside, joinY + run * 0.72];
    const lead: Place = [joinX - headX * run * 0.4, joinY - headY * run * 0.4];
    add(60, (t) => {
      const [x, y] = bezier(from, [outside + run * 0.36, joinY + run * 0.46], lead, [joinX, joinY], t);
      return { x, y, wide: wide * (1 + 1.5 * (1 - smooth(0, 1, t)) + 0.35) };
    });
  }
  add(120, (t) => {
    const a = FIRST + (LAST - FIRST) * t;
    const [x, y] = onCircle(a);
    return { x, y, wide: wide * (1 + 0.35 * smooth(8 * DEGREE, FIRST, a)) };
  });

  const start = onCircle(LAST);
  const [downX, downY] = heading(LAST);
  const fall = eye.y - start[1];
  const right = eye.x + eye.half + eye.tip;
  const bend = Math.min(right + fall * 0.5, edge + 120);
  add(110, (t) => {
    const [x, y] = bezier(
      start,
      [Math.min(start[0] + downX * fall * 0.5, edge), start[1] + downY * fall * 0.5],
      [bend, eye.y],
      [right, eye.y],
      t,
    );
    return { x, y, wide: wide + (THIN - wide) * smooth(0.1, 1, t) };
  });

  const length = 2 * (eye.half + eye.tip);
  add(90, (t) => ({ x: right - length * t, y: eye.y, wide: THIN, gap: 2 * riseOf(eye, length * (0.5 - t)) }));

  // It leaves as it came: up in the same round turn, wider and wider, past the visitor on the left.
  const left = right - length;
  const away = left - outside;
  const rise = Math.min(away * 0.42, fall * 0.6);
  add(80, (t) => {
    const [x, y] = bezier(
      [left, eye.y],
      [left - away * 0.45, eye.y],
      [left - away * 0.8, eye.y - rise * 0.45],
      [outside, eye.y - rise],
      t,
    );
    // A little fainter, as the button is what matters here.
    return { x, y, wide: THIN + (wide * 1.35 - THIN) * smooth(0, 1, t), light: 1 - 0.3 * t };
  });

  const points = new Float32Array(spots.length * POINT_SIZE);
  let along = 0;
  spots.forEach((spot, i) => {
    const before = spots[Math.max(0, i - 1)];
    const after = spots[Math.min(spots.length - 1, i + 1)];
    const reach = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    if (i) along += Math.hypot(spot.x - before.x, spot.y - before.y);
    points.set(
      [
        spot.x,
        spot.y,
        // Red is on the outside of the bow, which is on the left of the way.
        (after.y - before.y) / reach,
        (before.x - after.x) / reach,
        spot.wide,
        spot.gap ?? 0,
        along,
        spot.light ?? 1,
      ],
      i * POINT_SIZE,
    );
  });
  return points;
}

/** The piece of the way that is in view, as a bow that can go somewhere else from there. */
export function shapeOnCourse(points: Float32Array, scrolled: number, height: number): Shape | null {
  const middle = scrolled + height / 2;
  let best = -1;
  let nearest = height;
  for (let i = POINT_SIZE; i < points.length - POINT_SIZE; i += POINT_SIZE) {
    const away = Math.abs(points[i + 1] - middle);
    // The piece on the way out to the left is not the one people look at.
    if (points[i + 5] > 0) break;
    if (away < nearest) [best, nearest] = [i, away];
  }
  if (best < 0) return null;
  const [redX, redY, wide] = [points[best + 2], points[best + 3], points[best + 4]];
  return {
    x: points[best] + (redX * wide) / 2,
    y: points[best + 1] - scrolled + (redY * wide) / 2,
    // Red is inside in the bows that go from page to page.
    turn: Math.atan2(-redX, redY),
    length: 1.5 * height,
    // It is nearly straight where it falls.
    bend: 1 / 4000,
    wide,
    roll: 0,
    lines: 0,
    cut: 0,
  };
}

/** How far along the way it comes down to this height on the page, before the button. */
export function lengthDownTo(points: Float32Array, y: number): number {
  let along = 0;
  for (let i = 0; i < points.length && points[i + 5] === 0; i += POINT_SIZE) {
    if (points[i + 1] <= y) along = points[i + 6];
  }
  return along;
}

/** How far along the way the button begins, in pixels. */
export function lengthToButton(points: Float32Array): number {
  for (let i = 0; i < points.length; i += POINT_SIZE) if (points[i + 5] > 0) return points[i + 6];
  return points[points.length - 2];
}

import type { Rect } from '@/home/geometry';

/**
 * Numbers per point of the middle line: where it is (3), where it is heading (3), the way from the lower edge to the
 * upper one (3), and the distance along it in lanes.
 */
export const POINT_SIZE = 10;
const POINTS = 320;
/** Names can be read in lanes at least this high, in pixels. */
const READABLE = 8;
/** On narrow screens search.css leaves more than this above the title. */
const ROOM_ABOVE = 150;
/** How far the ribbon lights up the screen before where it stays on its own, in pixels. */
const GLOW = 120;
/** How much of the points go to the arch; the others are for the way down from the second screen. */
const ARCH = 0.72;

/** The bow as a ribbon in space, seen from right beside it. */
export interface Ribbon {
  /** Lines of names across the ribbon. */
  lanes: number;
  /** The point on the canvas everything is drawn around. */
  eye: { x: number; y: number };
  /** Pixels that something one ribbon wide takes up at a distance of 1. */
  focus: number;
  /** The part of the way along it, in lanes, where the names can be read. */
  readable: { from: number; to: number };
  points: Float32Array;
}

/** The middle of the ribbon somewhere on the screen, and how wide it looks there. */
interface Spot {
  x: number;
  y: number;
  wide: number;
}

/** What the ribbon looks like on the screen. */
export interface Course {
  lanes: number;
  /** From the near end, outside the screen on the left, at 0 to the far one at 1. */
  at: (t: number) => Spot;
  /** Where it goes behind the window. */
  hidden: number;
  /** The smaller, the wider the angle: things pass by faster and look less squeezed. */
  focus: number;
  /** How many pixels above its own screen it comes from. */
  reach: number;
}

/** Falls in a straight line and levels off at zero around `end`, within about `ease`. */
const ramp = (x: number, end: number, ease: number) => ease * Math.log(1 + Math.exp((end - x) / ease));

/** A straight line down on both sides of zero, rounded where they meet. */
const bend = (x: number, round: number) => Math.hypot(x, round) - round;

function bezier([a, b, c, d]: readonly [Spot, Spot, Spot, Spot], t: number): Spot {
  const s = 1 - t;
  const mix = (key: keyof Spot) =>
    s * s * s * a[key] + 3 * s * s * t * b[key] + 3 * s * t * t * c[key] + t * t * t * d[key];
  return { x: mix('x'), y: mix('y'), wide: mix('wide') };
}

/**
 * With room beside the window the ribbon comes out from under `source`, a window on the second screen, runs down
 * beside the table there, arches over behind the window of this screen and passes the visitor on the left. On narrow
 * screens it comes from the right and passes above the title.
 */
export function courseFor(width: number, height: number, window: Rect, titleTop: number, source: Rect): Course {
  // The lower edge leans to the right, so the ribbon has to end well outside the screen.
  const from = -width * 0.4;
  if (titleTop < ROOM_ABOVE) {
    const right = window.x + window.width;
    const slope = (height * 0.86) / right;
    const apex = right + window.x * 0.5;
    const top = window.y + 24;
    const rise = (height * 0.64 - top) / apex;
    const arch = (x: number): Spot => ({
      x,
      y: top + bend((x - apex) * rise, height * 0.035),
      wide: width * 0.036 + slope * ramp(x, right, width * 0.045),
    });

    // The arch turns up before it gets to its highest point.
    const joint = right + window.x * 0.25;
    const [start, next] = [arch(joint), arch(joint + 1)];
    const turn = window.x * 0.45;
    const reach = Math.max(0, -(source.y + source.height));
    // A little further than the window, so that its edge cuts the ribbon off straight.
    const end = { x: source.x + source.width * 0.8, y: -reach - width * 0.02, wide: width * 0.024 };
    const wide = start.wide + (next.wide - start.wide) * turn;
    const climb = [
      start,
      { x: joint + turn, y: start.y + (next.y - start.y) * turn, wide },
      { x: end.x + window.x * 0.42, y: end.y * 0.35, wide: (wide + end.wide) / 2 },
      end,
    ] as const;
    return {
      lanes: 28,
      at: (t) => (t < ARCH ? arch(from + ((joint - from) * t) / ARCH) : bezier(climb, (t - ARCH) / (1 - ARCH))),
      hidden: window.x,
      focus: width * 0.72,
      reach,
    };
  }
  const slope = (titleTop * 0.82) / width;
  return {
    lanes: 14,
    at: (t) => {
      const x = from + width * 1.46 * t;
      return {
        x,
        y: titleTop * 0.25 + bend(((x - width * 0.86) * titleTop * 0.34) / width, titleTop * 0.04),
        wide: 15 + slope * ramp(x, width * 0.9, width * 0.06),
      };
    },
    hidden: width,
    focus: width * 0.45,
    // Only its glow gets there.
    reach: GLOW,
  };
}

const minus = (a: number[], b: number[]) => a.map((n, i) => n - b[i]);

function unit(a: number[]): number[] {
  const length = Math.hypot(...a);
  return a.map((n) => n / length);
}

/** From 0 at `from` to 1 at `to`, without corners. */
function smooth(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** Turns a course on the screen into the line in space that looks like it. */
export function ribbonAlong(course: Course, width: number, height: number): Ribbon {
  const eye = { x: width / 2, y: height * 0.42 };
  const { lanes, focus, reach } = course;
  const spotAt = (i: number) => course.at(i / (POINTS - 1));
  const inSpace = ({ x, y, wide }: Spot) => [(x - eye.x) / wide, (eye.y - y) / wide, focus / wide];
  const points = new Float32Array(POINTS * POINT_SIZE);
  const readable = { from: 0, to: 0 };
  let along = 0;
  for (let i = 0; i < POINTS; i++) {
    const [before, spot, after] = [spotAt(i - 1), spotAt(i), spotAt(i + 1)];
    const here = inSpace(spot);
    if (i) along += Math.hypot(...minus(here, inSpace(before))) * lanes;
    if (spot.x < 0) readable.from = along;
    if (spot.x < course.hidden && spot.wide > lanes * READABLE) readable.to = along;
    const heading = unit(minus(inSpace(after), inSpace(before)));

    // The ribbon stands upright, but where it runs up the screen that would show only its edge, so it turns there.
    const standing = unit([0, 1, 0].map((n, axis) => n - heading[axis] * heading[1]));
    const [right, up] = unit([after.x - before.x, before.y - after.y]);
    const turned = smooth(0.4, 0.85, up);
    const facing = [-up, right, 0];
    const across = unit(standing.map((n, axis) => n + (facing[axis] - n) * turned));
    points.set([...here, ...heading, ...across, along], i * POINT_SIZE);
  }
  return { lanes, eye: { x: eye.x, y: eye.y + reach }, focus, readable, points };
}

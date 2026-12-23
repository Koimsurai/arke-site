import type { Rect } from '@/home/geometry';

/** Numbers per point of the middle line: where it is (3), where it is heading (3), and the way along it in lanes. */
export const POINT_SIZE = 7;
const POINTS = 320;
/** Names can be read in lanes at least this high, in pixels. */
const READABLE = 8;
/** On narrow screens search.css leaves more than this above the title. */
const ROOM_ABOVE = 150;

/** The bow as a ribbon in space, seen from right beside it. */
export interface Ribbon {
  /** Lines of names across the ribbon. */
  lanes: number;
  /** The point on the screen everything is drawn around. */
  eye: { x: number; y: number };
  /** Pixels that something one ribbon wide takes up at a distance of 1. */
  focus: number;
  /** The part of the way along it, in lanes, where the names can be read. */
  readable: { from: number; to: number };
  points: Float32Array;
}

/** What the ribbon looks like on the screen: its width and its middle at `x` pixels from the left. */
export interface Course {
  lanes: number;
  width: (x: number) => number;
  middle: (x: number) => number;
  /** Where it goes behind the window. */
  hidden: number;
  /** The smaller, the wider the angle: things pass by faster and look less squeezed. */
  focus: number;
}

/** Falls in a straight line and levels off at zero around `end`, within about `ease`. */
const ramp = (x: number, end: number, ease: number) => ease * Math.log(1 + Math.exp((end - x) / ease));

/** A straight line down on both sides of zero, rounded where they meet. */
const bend = (x: number, round: number) => Math.hypot(x, round) - round;

/**
 * With room beside the window the ribbon arches over far behind it and passes the visitor on the left. On narrow
 * screens it does so above the title.
 */
export function courseFor(width: number, height: number, window: Rect, titleTop: number): Course {
  if (titleTop < ROOM_ABOVE) {
    const right = window.x + window.width;
    const slope = (height * 0.86) / right;
    const apex = right + window.x * 0.5;
    const top = window.y + 24;
    const rise = (height * 0.64 - top) / apex;
    return {
      lanes: 28,
      width: (x) => width * 0.036 + slope * ramp(x, right, width * 0.045),
      middle: (x) => top + bend((x - apex) * (x < apex ? rise : rise * 1.5), height * 0.035),
      hidden: window.x,
      focus: width * 0.72,
    };
  }
  const slope = (titleTop * 0.82) / width;
  return {
    lanes: 14,
    width: (x) => 15 + slope * ramp(x, width * 0.9, width * 0.06),
    middle: (x) => titleTop * 0.25 + bend(((x - width * 0.86) * titleTop * 0.34) / width, titleTop * 0.04),
    hidden: width,
    focus: width * 0.45,
  };
}

const minus = (a: number[], b: number[]) => a.map((n, i) => n - b[i]);

/** Turns a course on the screen into the line in space that looks like it. */
export function ribbonAlong(course: Course, width: number, height: number): Ribbon {
  const eye = { x: width / 2, y: height * 0.42 };
  const { lanes, focus } = course;
  // The lower edge leans to the right, so the ribbon has to start well outside the screen.
  const [from, to] = [-width * 0.4, width * 1.06];
  const xAt = (i: number) => from + ((to - from) * i) / (POINTS - 1);
  const at = (i: number) => {
    const x = xAt(i);
    const wide = course.width(x);
    return [(x - eye.x) / wide, (eye.y - course.middle(x)) / wide, focus / wide];
  };
  const points = new Float32Array(POINTS * POINT_SIZE);
  const readable = { from: 0, to: 0 };
  let along = 0;
  for (let i = 0; i < POINTS; i++) {
    const here = at(i);
    if (i) along += Math.hypot(...minus(here, at(i - 1))) * lanes;
    const x = xAt(i);
    if (x < 0) readable.from = along;
    if (x < course.hidden && course.width(x) > lanes * READABLE) readable.to = along;
    const heading = minus(at(i + 1), at(i - 1));
    const length = Math.hypot(...heading);
    points.set([...here, ...heading.map((n) => n / length), along], i * POINT_SIZE);
  }
  return { lanes, eye, focus, readable, points };
}

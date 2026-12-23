import { BOW_INNER, BOW_WIDTH, measure } from '@/home/geometry';

/**
 * The bow at one moment. It is described from the middle of its inner edge rather than from its centre, so that all
 * numbers stay small and what is between two shapes is a bow too: a turn of a quarter rolls it like a wheel.
 * Places along it are 0 at its right end, which is up once it stands beside a text, and 1 at the other.
 */
export interface Shape {
  x: number;
  y: number;
  /** Which way is out in the middle, clockwise from straight up. */
  turn: number;
  /** From end to end along the inner edge. */
  length: number;
  /** One divided by its radius. */
  bend: number;
  wide: number;
  /** 0 is a bow in the sky, 1 one that stands beside a text and tells how far it is read. */
  roll: number;
  /** 0 is drawn as strands along it, 1 as lines across it, one for each change to Arke. */
  lines: number;
  /** 0 goes out softly far beyond its ends, 1 right at them. */
  cut: number;
}

export const clamp = (x: number, low = 0, high = 1): number => Math.min(high, Math.max(low, x));

export const smooth = (from: number, to: number, x: number): number => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export function mixShapes(a: Shape, b: Shape, t: number): Shape {
  // On its way to the side it moves over first and then turns, and the other way round back, so it stays clear of the text.
  const over = a.roll < b.roll ? 1 - (1 - t) ** 1.8 : a.roll > b.roll ? t ** 1.8 : t;
  return {
    x: mix(a.x, b.x, over),
    y: mix(a.y, b.y, t),
    turn: mix(a.turn, b.turn, t),
    length: mix(a.length, b.length, t),
    bend: mix(a.bend, b.bend, t),
    wide: mix(a.wide, b.wide, t),
    roll: mix(a.roll, b.roll, t),
    lines: mix(a.lines, b.lines, t),
    cut: mix(a.cut, b.cut, t),
  };
}

export interface Circle {
  x: number;
  y: number;
  radius: number;
}

export function circleOf({ x, y, turn, bend }: Shape): Circle {
  const radius = 1 / bend;
  return { x: x - Math.sin(turn) * radius, y: y + Math.cos(turn) * radius, radius };
}

/** The angle of a place along the bow, clockwise from straight up. */
export const angleAt = (shape: Shape, place: number): number => shape.turn + (0.5 - place) * shape.length * shape.bend;

/** The point `out` pixels outside the inner edge. */
export function pointOn(shape: Shape, place: number, out = 0): { x: number; y: number } {
  const { x, y, radius } = circleOf(shape);
  const angle = angleAt(shape, place);
  return { x: x + Math.sin(angle) * (radius + out), y: y - Math.cos(angle) * (radius + out) };
}

/** Where the rainbow of the first page is, or waits just above the view when the page is scrolled. */
export function skyShape(width: number, height: number, scrolled = 0): Shape {
  const { degree, centreY, span } = measure(width, Math.max(760, height));
  const radius = BOW_INNER * degree;
  const wide = BOW_WIDTH * degree;
  const y = Math.max(centreY - radius - scrolled, -2 * wide);
  return { x: width / 2, y, turn: 0, length: 2 * span * radius, bend: 1 / radius, wide, roll: 0, lines: 0, cut: 0 };
}

/** Half the angle of the bow over the changelog, which is nearly half a circle. */
export const ARCH_SPAN = 1.43;
/** Its band, compared to its radius. */
const ARCH_BAND = 0.2;

/** The bow over the changelog: its feet are at `ground`, and `radius` is the one of its outer edge. */
export function archShape(centre: number, ground: number, radius: number): Shape {
  const inner = radius * (1 - ARCH_BAND);
  return {
    x: centre,
    y: ground - inner,
    turn: 0,
    length: 2 * ARCH_SPAN * inner,
    bend: 1 / inner,
    wide: radius * ARCH_BAND,
    roll: 0,
    lines: 1,
    cut: 1,
  };
}

/** Below this there is no room for names: the bow stands at the edge and opens a list. */
const NARROW = 900;
/** Between the text and the bow. */
const GAP = 84;
const RAIL = { wide: 39, radius: 1150, above: 128, below: 112 };
const EDGE = { wide: 8, radius: 20_000, above: 84, below: 36 };

export const isNarrow = (width: number): boolean => width < NARROW;

/** The bow beside a text that ends at `right`. Its newest end is up. */
export function railShape(right: number, width: number, height: number, lines: number): Shape {
  const narrow = isNarrow(width);
  const { wide, radius, above, below } = narrow ? EDGE : RAIL;
  const length = Math.max(200, height - above - below);
  return {
    x: narrow ? width - 5 : right + GAP + wide,
    y: above + length / 2,
    turn: -Math.PI / 2,
    length,
    bend: 1 / radius,
    wide,
    roll: 1,
    lines,
    cut: 0,
  };
}

/** How far the middle of a line is from where a straight one would have it. */
const SAG = 0.5;

/** The bow as a thin line from (x, y): down along a list with its start up, or to the right with its start left. */
export function lineShape(x: number, y: number, length: number, down: boolean): Shape {
  return {
    x: down ? x : x + length / 2,
    y: down ? y + length / 2 : y,
    turn: down ? -Math.PI / 2 : -Math.PI,
    length,
    bend: (8 * SAG) / length ** 2,
    wide: down ? 5 : 3,
    roll: 1,
    lines: 0,
    cut: 1,
  };
}

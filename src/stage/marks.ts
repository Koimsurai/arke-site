import { clamp } from './shape';

/** What two names need, and what a patch release or the like gets by with. */
const LINE = { major: 25, minor: 20, least: 15 };
/** A section is being read once it is this close to the top; a link to it leaves it a little higher. */
export const NEAR_TOP = 110;

/** Pushes the marks apart where sections are short, and tells whether the small ones have room for their names. */
export function spread(places: readonly number[], minor: readonly boolean[], height: number) {
  const natural = minor.map((small, i) => (i === 0 ? 0 : small ? LINE.minor : LINE.major));
  const need = natural.reduce((sum, gap) => sum + gap, 0);
  const squeeze = Math.min(1, height / Math.max(1, need));
  const crowded = squeeze * LINE.minor < LINE.least && minor.includes(true);
  const majors = minor.filter((small) => !small).length;
  const gaps = crowded
    ? minor.map((small, i) => (i === 0 || small ? 0 : Math.min(LINE.major, height / majors)))
    : natural.map((gap) => gap * squeeze);
  const ys = places.map((place) => clamp(place) * height);
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gaps[i]);
  if (ys.length) ys[ys.length - 1] = Math.min(ys[ys.length - 1], height);
  for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gaps[i + 1]);
  return { at: ys.map((y) => y / height), crowded };
}

/** Whether a name at one place would cover one at another. */
export const covers = (a: number, b: number, height: number): boolean => Math.abs(a - b) * height < LINE.least;

/**
 * How far the page is scrolled when each section begins to be read. The last ones never get to the top of the window,
 * so they share what is left to scroll.
 */
export function stopsOf(marks: readonly number[], furthest: number): number[] {
  const stops = marks.map((mark) => Math.max(0, mark - NEAR_TOP));
  const first = stops.findIndex((stop) => stop > furthest);
  if (first < 0) return stops;
  const from = first ? stops[first - 1] : 0;
  const share = (furthest - from) / (stops.length - first);
  return stops.map((stop, i) => (i < first ? stop : from + share * (i - first + 1)));
}

/** The value at x on the line through the points; both lists go up. */
export function between(xs: readonly number[], ys: readonly number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (x < xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  }
  return ys[ys.length - 1];
}

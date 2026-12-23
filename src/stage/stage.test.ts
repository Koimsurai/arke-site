import { expect, test } from 'vite-plus/test';
import { aside, Journey } from './journey';
import { between, spread, stopsOf } from './marks';
import { angleAt, archShape, pointOn, railShape, skyShape, type Shape } from './shape';

const gapsOf = (at: readonly number[], height: number) => at.slice(1).map((u, i) => (u - at[i]) * height);

test('marks stay where their sections are when there is room', () => {
  const { at, crowded } = spread([0.1, 0.5, 0.9], [false, false, false], 600);
  expect(at).toEqual([0.1, 0.5, 0.9]);
  expect(crowded).toBe(false);
});

test('marks of short sections move apart, and none leaves the bow', () => {
  const { at } = spread([0.1, 0.11, 0.98, 0.99, 1], [false, false, false, false, false], 600);
  for (const gap of gapsOf(at, 600)) expect(gap).toBeGreaterThanOrEqual(24.9);
  expect(at.at(-1)).toBeLessThanOrEqual(1);
  expect(at[0]).toBeGreaterThanOrEqual(0);
});

test('sections that cannot be scrolled to the top still get their turn', () => {
  expect(stopsOf([310, 710], 1000)).toEqual([200, 600]);
  expect(stopsOf([310, 710, 1510, 1610], 1000)).toEqual([200, 600, 800, 1000]);
  expect(stopsOf([310, 710], 0)).toEqual([0, 0]);
});

test('the reader has a place too when the text starts with its first section', () => {
  const xs = [500, 500, 900, 1000];
  const ys = [0, 0, 0.8, 1];
  expect(between(xs, ys, 1)).toBe(0);
  expect(between(xs, ys, 500)).toBe(0);
  expect(between(xs, ys, 700)).toBeCloseTo(0.4);
  expect(between(xs, ys, 1001)).toBe(1);
});

test('without room for all names the small ones give theirs up', () => {
  const minor = Array.from({ length: 40 }, (_, i) => i % 3 !== 0);
  const { at, crowded } = spread(
    minor.map((_, i) => i / 400),
    minor,
    420,
  );
  expect(crowded).toBe(true);
  const majors = at.filter((_, i) => !minor[i]);
  for (const gap of gapsOf(majors, 420)) expect(gap).toBeGreaterThan(20);
  expect(at.every((u) => u >= 0 && u <= 1)).toBe(true);
  expect(at.toSorted((a, b) => a - b)).toEqual(at);
});

test('the bow beside a text has its newest end up, and stands on the right of the text', () => {
  const rail = railShape(850, 1440, 900);
  const [top, middle, bottom] = [0, 0.5, 1].map((place) => pointOn(rail, place));
  expect(Math.abs(top.y - 128)).toBeLessThan(6);
  expect(Math.abs(bottom.y - 788)).toBeLessThan(6);
  expect(middle.x).toBeLessThan(top.x);
  // Its outer edge is the one next to the text.
  expect(pointOn(rail, 0.5, rail.wide).x).toBeCloseTo(850 + 84);
});

const arch = archShape(720, 700, 640);
const rail = railShape(850, 1440, 900);

test('the bow over the changelog stands on the ground', () => {
  expect(pointOn(arch, 0.5, arch.wide).y).toBeCloseTo(60);
  expect(pointOn(arch, 0).x).toBeGreaterThan(1200);
  expect(angleAt(arch, 0.5)).toBe(0);
});

test('the bow of the first page is as large as the real one there', () => {
  const sky = skyShape(1440, 900);
  expect(1 / sky.bend).toBeCloseTo(50.4 * 22);
  expect(sky.y).toBeCloseTo(18 + 3.3 * 22);
});

/** What the bow does on its way, in steps of a frame on a slow screen. */
function travel(from: Shape | null, to: Shape | null): (Shape | null)[] {
  const journey = new Journey(from);
  const shapes = [];
  for (let i = 0; i < 200; i++) {
    const { shape, done } = journey.go(1 / 30, to, 1440);
    shapes.push(shape);
    if (done) return shapes;
  }
  throw new Error('it never arrives');
}

test('the bows of two skies turn into one another', () => {
  const way = travel(skyShape(1440, 900), arch);
  expect(way.at(-1)).toEqual(arch);
  for (const shape of way) expect(shape && pointOn(shape, 0.5).x).toBeCloseTo(720);
});

test('any other bow leaves by its edge and comes in by the other, as it is', () => {
  const way = travel(rail, arch);
  expect(way.at(-1)).toEqual(arch);
  const change = way.findIndex((shape) => shape?.roll === 0);
  expect(change).toBeGreaterThan(5);
  for (const shape of way.slice(0, change)) expect(shape).toEqual({ ...rail, x: shape?.x });
  for (const shape of way.slice(change)) expect(shape).toEqual({ ...arch, y: shape?.y });
  expect(way[change - 1]?.x).toBeGreaterThan(1300);
  expect(way[change]?.y).toBeLessThan(-300);
});

test('a page without a bow sees it go, and one that was out of the view does not have to leave', () => {
  expect(travel(arch, null).at(-1)).toBeNull();
  expect(travel(null, null)).toEqual([null]);
  expect(travel(skyShape(1440, 900, 5000), rail)).toHaveLength(travel(null, rail).length);
  const gone = aside(arch, 1, 1440);
  for (const place of [0, 0.5, 1]) expect(pointOn(gone, place).y).toBeLessThan(0);
});

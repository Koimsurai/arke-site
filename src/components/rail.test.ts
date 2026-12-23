import { expect, test } from 'vite-plus/test';
import { between, spread, stopsOf } from './rail';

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

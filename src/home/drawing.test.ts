import { describe, expect, it } from 'vite-plus/test';
import type { GL } from './gl';
import { Pacer } from './pacer';
import { ratioFor, Sharpness } from './sharpness';

/** How many pictures a screen with this many refreshes a second gets in its third second. */
function drawn(refreshes: number, full = false): number {
  const pacer = new Pacer();
  let count = 0;
  for (let i = 0; i < refreshes * 3; i++) if (pacer.due((i * 1000) / refreshes, full) && i >= refreshes * 2) count++;
  return count;
}

describe('the pacer', () => {
  it.each([
    [60, 60],
    [120, 60],
    [144, 72],
    [165, 55],
    [240, 60],
  ])('at %i Hz draws slow things %i times a second', (refreshes, expected) => {
    expect(Math.abs(drawn(refreshes) - expected)).toBeLessThanOrEqual(1);
  });

  it('draws fast movements on every frame', () => {
    expect(drawn(165, true)).toBe(165);
  });

  it('draws half as often while the visitor does nothing', () => {
    const pacer = new Pacer();
    pacer.wake(0);
    const times = Array.from({ length: 180 }, (_, i) => (i * 1000) / 60).filter((time) => pacer.due(time));
    expect(times.filter((time) => time < 1000)).toHaveLength(60);
    expect(times.filter((time) => time >= 2000)).toHaveLength(30);
  });
});

describe('the resolution', () => {
  it('stays while the graphics card is fast enough', () => {
    expect(ratioFor(2, 4.9)).toBe(2);
  });

  it('goes down as far as the time asks for, but not below 1', () => {
    expect(ratioFor(2, 8)).toBe(1.5);
    expect(ratioFor(1.5, 60)).toBe(1);
    expect(ratioFor(1, 60)).toBe(1);
  });

  it('goes down soon when the page can hardly be scrolled, and is remembered for the next visit', () => {
    // Without a way to ask the graphics card.
    const gl = { getExtension: () => null } as unknown as GL;
    /** How many pictures it takes to go down, with this many seconds between them. */
    const picturesUntilLower = (sharpness: Sharpness, passed: number) => {
      for (let i = 1; i < 200; i++) if (sharpness.lower(i * passed)) return i;
      return Infinity;
    };
    expect(picturesUntilLower(new Sharpness(gl, 'slow', 2), 0.03)).toBeGreaterThanOrEqual(90);
    const first = new Sharpness(gl, 'very slow', 2);
    expect(picturesUntilLower(first, 0.1)).toBeLessThan(25);
    expect(first.ratio).toBeLessThan(2);
    expect(new Sharpness(gl, 'very slow', 2).ratio).toBe(first.ratio);
    expect(new Sharpness(gl, 'another one', 2).ratio).toBe(2);
  });
});

import { describe, expect, it } from 'vite-plus/test';
import { Pacer } from './pacer';
import { ratioFor } from './sharpness';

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
    expect(ratioFor(2, 7.9, 1)).toBe(2);
  });

  it('goes down as far as the time asks for, but not below the lowest', () => {
    expect(ratioFor(2, 11.4, 1)).toBe(1.25);
    expect(ratioFor(1.5, 60, 1)).toBe(1);
    expect(ratioFor(1, 60, 4 / 3)).toBe(1);
  });
});

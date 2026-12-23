import { describe, expect, it } from 'vite-plus/test';
import { seededRandom } from '@/home/random';
import { engrave, STROKE_SIZE } from './engraving';
import { TASKS } from './tasks';

describe('engraving', () => {
  const counts = [...new Set(TASKS.map((task) => task.files))];

  it.each(counts)('draws exactly one stroke for each of %i files', (files) => {
    const { strokes } = engrave(files, seededRandom(1));
    expect(strokes).toHaveLength(files * STROKE_SIZE);
    for (let i = 0; i < strokes.length; i += STROKE_SIZE) {
      const [x, y, , tone, turn] = strokes.subarray(i, i + STROKE_SIZE);
      if (Math.hypot(x, y) > 1.0001 || tone <= 0 || tone > 1 || turn < 0 || turn > 1) {
        throw new Error(`stroke ${i / STROKE_SIZE} is wrong: ${[x, y, tone, turn].join(' ')}`);
      }
    }
  });

  it('fills the moon evenly, so half the files make a half moon', () => {
    const { strokes } = engrave(20_000, seededRandom(1));
    let half = 0;
    for (let i = 4; i < strokes.length; i += STROKE_SIZE) if (strokes[i] < 0.5) half++;
    expect(half / 20_000).toBeCloseTo(0.5, 2);
  });
});

import { describe, expect, it } from 'vite-plus/test';
import { seededRandom } from '@/home/random';
import { TASKS } from '@/speed/tasks';
import { makeFiles, shuffledTurns, visibleFiles } from './files';

describe('the poured files', () => {
  it.each([...new Set(TASKS.map((task) => task.files))])('makes %i files in name order, none twice', (count) => {
    const stems = makeFiles(count, seededRandom(1)).map(({ name }) => name.split('.')[0]);
    expect(new Set(stems).size).toBe(count);
    expect(stems).toEqual([...stems].sort());
  });

  it('gives every file its own turn', () => {
    const turns = shuffledTurns(1000, seededRandom(1));
    expect([...turns].sort((a, b) => a - b)).toEqual(Array.from({ length: 1000 }, (_, i) => i));
    expect([...turns.subarray(0, 5)]).not.toEqual([0, 1, 2, 3, 4]);
  });

  it('shows only files that are there, from the scrolled place on', () => {
    const turns = Uint32Array.from([4, 0, 3, 1, 2]);
    const copied = (turn: number) => turn < 3;
    expect(visibleFiles(turns, copied, 0, 2)).toEqual([1, 3]);
    expect(visibleFiles(turns, copied, 1, 9)).toEqual([3, 4]);
    expect(visibleFiles(turns, () => false, 0, 9)).toEqual([]);
  });
});

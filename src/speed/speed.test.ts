import { describe, expect, it } from 'vite-plus/test';
import { seededRandom } from '@/home/random';
import { makeFiles } from './files';
import { TASKS } from './tasks';

describe('the poured files', () => {
  it.each([...new Set(TASKS.map((task) => task.files))])('makes %i files in name order, none twice', (count) => {
    const stems = makeFiles(count, seededRandom(1)).map(({ name }) => name.split('.')[0]);
    expect(new Set(stems).size).toBe(count);
    expect(stems).toEqual([...stems].sort());
  });
});

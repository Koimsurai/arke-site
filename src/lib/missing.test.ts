import { expect, test } from 'vite-plus/test';
import { addMissing } from './missing';

test('what an old browser lacks does the same as in a new one', () => {
  const old = {} as unknown[];
  addMissing(old);
  const list = [3, 1, 2, 10];
  const up = (a: number, b: number) => a - b;
  for (const place of [0, 3, -1, -4, 4, -5]) expect(old.at.call(list, place)).toBe(list.at(place));
  for (const most of [0, 2, 99]) {
    const fits = (item: unknown) => Number(item) <= most;
    expect(old.findLastIndex.call(list, fits)).toBe(list.findLastIndex(fits));
  }
  expect(old.toReversed.call(list)).toEqual(list.toReversed());
  expect(old.toSorted.call(list, up as never)).toEqual(list.toSorted(up));
  expect(list).toEqual([3, 1, 2, 10]);
  expect(Object.keys(old)).toEqual([]);
});

test('what a browser has stays as it is', () => {
  const own = { at: 'its own' };
  addMissing(own);
  expect(own.at).toBe('its own');
});

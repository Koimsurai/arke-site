import { describe, expect, it } from 'vite-plus/test';
import { canMerge, change, filesOf, lookedAt, START, tabOf, type Desk, type DeskAction } from './desk';

const after = (...actions: DeskAction[]): Desk => actions.reduce(change, START);
const ids = (desk: Desk, folder: keyof Desk['files']) => desk.files[folder].map(({ id }) => id);

describe('tabs and panes', () => {
  it('makes a split of two tabs and gives both back', () => {
    const split = after({ type: 'merge', tab: 2 });
    expect(tabOf(split).panes).toEqual(['photos', 'picks']);
    expect(split.tabs).toHaveLength(2);
    expect(split.pane).toBe(1);
    expect(canMerge(split, 3)).toBe(false);
    const apart = change(split, { type: 'split' });
    expect(apart.tabs.map((tab) => tab.panes)).toEqual([['photos'], ['picks'], ['wallpaper']]);
    expect(new Set(apart.tabs.map((tab) => tab.id)).size).toBe(3);
  });

  it('shows the same folder twice when split by the button, and once after', () => {
    const split = after({ type: 'split' });
    expect(tabOf(split).panes).toEqual(['photos', 'photos']);
    expect(change(split, { type: 'split' }).tabs.map((tab) => tab.panes)).toEqual([
      ['photos'],
      ['picks'],
      ['wallpaper'],
    ]);
  });

  it('never merges a tab with itself', () => {
    expect(canMerge(START, START.active)).toBe(false);
    expect(after({ type: 'merge', tab: START.active })).toBe(START);
  });
});

describe('files', () => {
  it('moves files, and copies them under new ids', () => {
    const moved = after({ type: 'move', files: [0, 2], to: 'picks' });
    expect(ids(moved, 'photos')).toEqual([1, 3, 4, 5]);
    expect(ids(moved, 'picks')).toEqual([0, 2]);
    const copied = after({ type: 'move', files: [0], to: 'picks', copy: true });
    expect(ids(copied, 'photos')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(ids(copied, 'picks')).toEqual([12]);
    expect(after({ type: 'move', files: [0], to: 'photos' })).toBe(START);
  });

  it('selects one, several and a range', () => {
    const range = after({ type: 'select', pane: 0, file: 3, how: 'range' });
    expect(range.selected).toEqual([0, 1, 2, 3]);
    expect(change(range, { type: 'select', pane: 0, file: 1, how: 'toggle' }).selected).toEqual([0, 2, 3]);
    expect(change(range, { type: 'select', pane: 0, file: 4, how: 'only' }).selected).toEqual([4]);
  });
});

describe('Quick Look', () => {
  it('follows the selection and stops at both ends', () => {
    let desk = after({ type: 'look', open: true });
    expect(lookedAt(desk)?.photo).toBe('lake');
    expect(change(desk, { type: 'step', by: -1 })).toBe(desk);
    for (let i = 0; i < 9; i++) desk = change(desk, { type: 'step', by: 1 });
    expect(lookedAt(desk)).toBe(filesOf(desk).at(-1));
    expect(desk.look).toBe(true);
  });

  it('needs something to show', () => {
    expect(after({ type: 'open', tab: 2 }, { type: 'look', open: true }).look).toBe(false);
  });
});

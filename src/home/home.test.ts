import { describe, expect, it } from 'vite-plus/test';
import { names } from '@/locales/zh-TW/names';
import { escapeHtml, formatSize } from './format';
import { BOW_INNER, BOW_WIDTH, eyePath, measure } from './geometry';
import { FILE_COUNT, KINDS, Library, kindOfName } from './library';
import { seededRandom } from './random';
import { isDaytime, labelOf } from './site-files';

describe('format', () => {
  it('writes sizes the way Arke does', () => {
    const sizes = [0, 1023, 1024, 10_240, 1_048_576, 17.2 * 1_048_576, 3 * 2 ** 30];
    expect(sizes.map((size) => formatSize(size, 'en'))).toEqual([
      '0 B',
      '1023 B',
      '1.0 KB',
      '10 KB',
      '1.0 MB',
      '17 MB',
      '3.0 GB',
    ]);
  });

  it('escapes names before they go into the page', () => {
    expect(escapeHtml('<b title="a&b">')).toBe('&lt;b title=&quot;a&amp;b&quot;&gt;');
  });
});

describe('library', () => {
  const library = new Library(seededRandom(20261223), names);

  it('is the same for every visitor', () => {
    const again = new Library(seededRandom(20261223), names);
    expect(again.names.slice(0, 50)).toEqual(library.names.slice(0, 50));
  });

  it('sorts both ways', () => {
    const newest = library.view('time', true, '');
    expect(newest).toHaveLength(FILE_COUNT);
    expect(library.times[newest[0]]).toBeGreaterThan(library.times[newest[1]]);
    const smallest = library.view('size', false, '');
    expect(library.sizes[smallest[0]]).toBeLessThanOrEqual(library.sizes[smallest[1]]);
  });

  it('leaves out removed files and files that do not match', () => {
    const found = library.view('name', false, '發票');
    expect(found.length).toBeGreaterThan(0);
    for (const id of found) expect(library.names[id]).toContain('發票');
    library.removed[found[0]] = 1;
    expect(library.view('name', false, '發票')).toHaveLength(found.length - 1);
    library.removed[found[0]] = 0;
  });

  it('knows the kind of a file from its name', () => {
    expect(['a.pdf', 'b.7z', 'c.xlsx', 'd.png'].map(kindOfName)).toEqual(['pdf', 'archive', 'sheet', 'photo']);
  });
});

describe('site files', () => {
  it('shows names without the extension, except for folders', () => {
    expect(labelOf({ name: 'Arke.txt', kind: KINDS.indexOf('text') })).toBe('Arke');
    expect(labelOf({ name: 'v1.2', kind: KINDS.indexOf('folder') })).toBe('v1.2');
  });

  it('takes a daytime name for the morning', () => {
    expect(['夜晚', '早晨', '白天', 'Night', 'Sunday'].map(isDaytime)).toEqual([false, true, true, false, true]);
    expect(['Mattina', 'Poranek', 'Ранок', 'Ngày', 'กลางวัน'].every(isDaytime)).toBe(true);
  });
});

describe('geometry', () => {
  it.each([
    [1440, 900],
    [1920, 1080],
    [2560, 1300],
    [390, 844],
  ])('fits everything into %i x %i', (width, height) => {
    const g = measure(width, height);
    expect(g.window.x).toBeGreaterThanOrEqual(10);
    expect(g.window.y + g.window.height).toBeLessThanOrEqual(height);
    // The top of the bow stays on screen and the window hides the middle of the planet.
    expect(g.centreY - (BOW_INNER + BOW_WIDTH) * g.degree).toBeGreaterThanOrEqual(0);
    expect(g.window.y).toBeGreaterThan(g.centreY - g.rim);
  });

  it('closes the outline of a button', () => {
    const eye = { angle: 0, radius: 900, half: 40, height: 20, tip: 60 };
    expect(eyePath(measure(1440, 900), eye)).toMatch(/^M.*Z$/);
    expect(eyePath(measure(1440, 900), eye, 4, true)).not.toContain('Z');
  });
});

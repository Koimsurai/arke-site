import { describe, expect, it } from 'vite-plus/test';
import { seededRandom } from '@/home/random';
import { names } from '@/locales/zh-TW/names';
import { Computer, COMPUTER_FILES } from './computer';
import { markWords } from './finder';
import { LANE_LENGTH, LANES, LANES_EACH, Lanes, PIECE, type Cell } from './lanes';
import { parseQuery, type Subject } from './query';
import { courseFor, ribbonAlong, type Course } from './ribbon';

const NOW = Date.UTC(2026, 11, 23, 15);
const DAY = 864e5;
const MB = 1024 ** 2;

const invoice: Subject = {
  name: 'invoice 2026-12 oak.pdf',
  folder: 'C:\\Users\\iris\\Documents\\Invoices',
  kind: 'pdf',
  size: 3 * MB,
  time: NOW - 3 * DAY,
};
const finds = (query: string, file: Partial<Subject> = {}) =>
  parseQuery(query, NOW).matches({ ...invoice, ...file }) && !parseQuery(query, NOW).empty;

describe('the search syntax', () => {
  it('needs every word, in any case and order', () => {
    expect(finds('OAK invoice')).toBe(true);
    expect(finds('oak receipt')).toBe(false);
    expect(finds('"12 oak"')).toBe(true);
    expect(finds('"oak 12"')).toBe(false);
    expect(finds("'invoice")).toBe(true);
  });

  it('matches wildcards against the whole name', () => {
    expect(finds('invoice*')).toBe(true);
    expect(finds('*.pdf')).toBe(true);
    expect(finds('oak*')).toBe(false);
    expect(finds('*oak.pd?')).toBe(true);
    expect(finds('*.*', { name: 'readme' })).toBe(true);
    expect(finds('*oice*2*oak*')).toBe(true);
    expect(finds('*oak*2026*')).toBe(false);
    expect(finds('?nvoice*oak.p?f')).toBe(true);
    expect(finds('*oak.pdf?')).toBe(false);
    expect(finds('a+(b).*', { name: 'a+(b).txt' })).toBe(true);
  });

  it('answers at once however many wildcards there are', () => {
    const start = performance.now();
    expect(finds(`${'*'.repeat(30)}x`)).toBe(false);
    expect(finds(`${'*o'.repeat(30)}x`, { name: 'o'.repeat(250) })).toBe(false);
    expect(performance.now() - start).toBeLessThan(200);
  });

  it('filters by kind and ending', () => {
    expect(finds('type:document')).toBe(true);
    expect(finds('type:image;document')).toBe(true);
    expect(finds('type:video')).toBe(false);
    expect(finds('ext:docx;pdf')).toBe(true);
    expect(finds('ext:df')).toBe(false);
  });

  it('filters by size', () => {
    expect(finds('size:>1mb')).toBe(true);
    expect(finds('size:>3mb')).toBe(false);
    expect(finds('size:>=3mb')).toBe(true);
    expect(finds('size:1mb..10mb')).toBe(true);
    expect(finds('size:<1.5mb')).toBe(false);
    expect(finds('size:large')).toBe(true);
    expect(finds('size:huge')).toBe(false);
  });

  it('filters by date', () => {
    expect(finds('dm:7d')).toBe(true);
    expect(finds('dm:48h')).toBe(false);
    expect(finds('dm:today')).toBe(false);
    expect(finds('dm:今天', { time: NOW - 1 })).toBe(true);
    expect(finds('dm:yesterday', { time: NOW - DAY })).toBe(true);
    expect(finds('dm:2026-12')).toBe(true);
    expect(finds('dm:2026-12-20')).toBe(true);
    expect(finds('dm:2026-12-19')).toBe(false);
    expect(finds('dm:>2026-01-01')).toBe(true);
    expect(finds('dm:2025')).toBe(false);
  });

  it('looks inside a folder', () => {
    expect(finds('documents\\oak')).toBe(true);
    expect(finds('photos\\oak')).toBe(false);
    expect(finds('invoices\\')).toBe(true);
  });

  it('waits until a filter is complete', () => {
    for (const query of ['', '  ', 'size:', 'size:>', 'dm:2', 'type:im', 'ext:', '"', '\\']) {
      expect(parseQuery(query, NOW).empty, query).toBe(true);
    }
    expect(parseQuery('oak size:>', NOW)).toMatchObject({ words: ['oak'], empty: false });
  });

  it('marks what was looked for and nothing else', () => {
    expect(markWords('Oak & oak.pdf', ['oak'])).toBe('<mark>Oak</mark> &amp; <mark>oak</mark>.pdf');
    expect(markWords('banana', ['ana', 'nan'])).toBe('b<mark>anana</mark>');
    expect(markWords('<b>', [])).toBe('&lt;b&gt;');
  });
});

const computer = await Computer.create(seededRandom(20261224), names, NOW, () => Promise.resolve());

describe('the made-up computer', () => {
  const found = (query: string) => computer.find(parseQuery(query, NOW));

  it('has files of every colour of the bow, none from the future', () => {
    expect(new Set(computer.kinds)).toEqual(new Set([0, 1, 2, 3, 4, 5, 6]));
    expect(Math.max(...computer.times.subarray(0, 50_000))).toBeLessThanOrEqual(NOW);
    expect(found('*.*')).toHaveLength(COMPUTER_FILES);
    expect(found('')).toHaveLength(0);
  });

  it('lists names that start with the word first, then the newest', () => {
    const files = [...found('禾光')];
    const starts = files.map((file) => computer.names[file].startsWith('禾光'));
    const first = starts.lastIndexOf(true) + 1;
    expect(first).toBeGreaterThan(0);
    expect(starts.indexOf(false)).toBe(first);
    const times = files.slice(0, first).map((file) => computer.times[file]);
    expect(times).toEqual(times.toSorted((a, b) => b - a));
  });

  describe('and the names on the bow', () => {
    const lanes = new Lanes(computer, seededRandom(1), (name) => name.length * 17);
    const close = ({ x }: Cell) => x < 1200;

    it('fill every lane from end to end, each in the lanes of its kind', () => {
      const ends = new Map<number, number>();
      for (const { lane, x, width, file } of lanes.cells) {
        expect(x).toBe(ends.get(lane) ?? 0);
        expect(x % PIECE).toBe(0);
        expect(computer.kinds[file]).toBe(Math.floor(lane / LANES_EACH));
        ends.set(lane, x + width);
      }
      expect(ends.size).toBe(LANES);
      for (const end of ends.values()) expect(end).toBeGreaterThan(LANE_LENGTH * 0.95);
      expect(Math.max(...ends.values())).toBeLessThanOrEqual(LANE_LENGTH);
    });

    it('light up only if they were found, and enough of them do', () => {
      for (const query of ['禾光', '禾光*.pdf', 'type:image dm:7d', 'size:>100mb', '沒有這個檔案', '']) {
        const files = new Set(found(query));
        const changed = lanes.show(Uint32Array.from(files), close);
        for (const { file, lit } of lanes.cells) expect(lit).toBe(files.has(file));
        for (const { lane, width, file } of changed) {
          expect(computer.kinds[file]).toBe(Math.floor(lane / LANES_EACH));
          expect(computer.names[file].length * 17).toBeLessThan(width);
        }
      }
      lanes.show(found('禾光*.pdf'), close);
      const red = lanes.cells.filter((cell) => cell.lane < LANES_EACH && close(cell));
      expect(red.filter(({ lit }) => lit).length).toBeGreaterThan(red.length / 2);
    });
  });
});

describe('the course of the bow', () => {
  const spotsOf = (course: Course) => Array.from({ length: 400 }, (_, i) => course.at(i / 399));

  // The windows and the table as they are laid out at these sizes.
  describe.each([
    [1280, 820, 474],
    [1440, 900, 533],
    [1920, 1080, 620],
    [2560, 1440, 620],
  ])('at %i by %i', (width, height, pane) => {
    const window = { x: (width - 780) / 2, y: 131, width: 780, height: height * 0.56 };
    const source = { x: width / 2 + 36, y: -height * 0.66, width: pane, height: height * 0.33 };
    const course = courseFor(width, height, window, 68, source);
    const spots = spotsOf(course);

    it('comes out from under the window on the second screen and passes the visitor on the left', () => {
      expect(course.reach).toBeCloseTo(height * 0.33);
      const far = spots[spots.length - 1];
      expect(far.y).toBeLessThan(-course.reach);
      expect(far.x).toBeGreaterThan(source.x);
      expect(far.x).toBeLessThan(source.x + source.width);
      const near = spots.find(({ x }) => x >= 0);
      expect(near?.wide).toBeGreaterThan(far.wide * 12);
    });

    it('stays clear of the table, the title and the edge of the screen', () => {
      for (const { x, y, wide } of spots) {
        if (y < 0) expect(x - wide / 2).toBeGreaterThan(width / 2 + 360);
        if (Math.abs(x - width / 2) < 120) expect(y - wide / 2).toBeGreaterThan(110);
        expect(x + wide / 2).toBeLessThan(width);
      }
    });

    it('is one smooth line that gets narrower all the way', () => {
      for (let i = 1; i < spots.length; i++) {
        expect(spots[i].wide).toBeLessThan(spots[i - 1].wide);
        expect(Math.hypot(spots[i].x - spots[i - 1].x, spots[i].y - spots[i - 1].y)).toBeLessThan(width / 50);
      }
      const { eye, readable, points } = ribbonAlong(course, width, height);
      expect(eye.y).toBeCloseTo(course.reach + height * 0.42);
      expect(readable.from).toBeGreaterThan(0);
      expect(readable.to).toBeGreaterThan(readable.from);
      expect(points.every(Number.isFinite)).toBe(true);
    });
  });

  it('passes above the title where there is no room beside the window', () => {
    const source = { x: 201, y: -560, width: 179, height: 280 };
    const course = courseFor(390, 844, { x: 12, y: 270, width: 366, height: 390 }, 220, source);
    for (const { x, y, wide } of spotsOf(course)) {
      if (x >= 80 && x <= 390) expect(y + wide / 2).toBeLessThan(220);
      if (x >= 0 && x <= 390) expect(y - wide / 2).toBeGreaterThan(0);
    }
  });
});

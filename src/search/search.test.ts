import { describe, expect, it } from 'vite-plus/test';
import { names } from '@/home/names/zh-TW';
import { seededRandom } from '@/home/random';
import { Computer, COMPUTER_FILES } from './computer';
import { markWords } from './finder';
import { LANE_LENGTH, LANES, LANES_EACH, Lanes, PIECE, type Cell } from './lanes';
import { parseQuery, type Subject } from './query';
import { courseFor, ribbonAlong } from './ribbon';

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

describe('the made-up computer', () => {
  const computer = new Computer(seededRandom(20261224), names, NOW);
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
  it('passes the visitor on the left and stays clear of the title', () => {
    for (const [width, height] of [
      [1280, 820],
      [1440, 900],
      [2560, 1440],
    ]) {
      const window = { x: (width - 780) / 2, y: 131, width: 780, height: height * 0.56 };
      const course = courseFor(width, height, window, 68);
      expect(course.width(0)).toBeGreaterThan(course.width(width) * 6);
      expect(course.middle(width / 2) - course.width(width / 2) / 2).toBeGreaterThan(110);
      const { readable, points } = ribbonAlong(course, width, height);
      expect(readable.from).toBeGreaterThan(0);
      expect(readable.to).toBeGreaterThan(readable.from);
      expect(points.every(Number.isFinite)).toBe(true);
    }
  });

  it('passes above the title where there is no room beside the window', () => {
    const course = courseFor(390, 844, { x: 12, y: 270, width: 366, height: 390 }, 220);
    for (let x = 80; x <= 390; x += 10) expect(course.middle(x) + course.width(x) / 2).toBeLessThan(220);
  });
});

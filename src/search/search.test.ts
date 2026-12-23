import { describe, expect, it } from 'vite-plus/test';
import { names } from '@/home/names/zh-TW';
import { seededRandom } from '@/home/random';
import { Computer, COMPUTER_FILES } from './computer';
import { alongBow, bowFor, pointOn } from './field';
import { markWords } from './finder';
import { parseQuery, type Subject } from './query';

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

  it('is lined up by date, year after year', () => {
    expect(computer.years.map(({ year }) => year)).toEqual([2026, 2025, 2024, 2023, 2022, 2021]);
    expect(computer.years[0].from).toBe(0);
    expect(computer.years.at(-1)?.to).toBe(1);
    const [, { from, to }] = computer.years;
    for (const file of found('dm:2025')) {
      expect(computer.placeOf[file]).toBeGreaterThan(from);
      expect(computer.placeOf[file]).toBeLessThan(to);
    }
  });

  it('puts the bow above the title and the newest files inside the screen', () => {
    for (const width of [360, 1440, 2560]) {
      const bow = bowFor(width, 230);
      expect(pointOn(bow, 0.5, 0).y).toBeCloseTo(204);
      expect(pointOn(bow, 0.5, 1).y).toBeGreaterThan(40);
      expect(pointOn(bow, 1, 0).x).toBeGreaterThan(width);
      const newest = pointOn(bow, alongBow(0), 0.5);
      expect(newest.x).toBeGreaterThan(0);
      expect(newest.x).toBeLessThan(width * 0.1);
    }
  });
});

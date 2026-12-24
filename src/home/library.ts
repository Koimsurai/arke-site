import type { NameBook } from './names';
import { nudge, type Random } from './random';

export const FILE_COUNT = 100_000;

/** Every kind of file the window knows. The first seven make up the rainbow, red to violet. */
export const KINDS = [
  'pdf',
  'archive',
  'code',
  'sheet',
  'audio',
  'doc',
  'photo',
  'text',
  'installer',
  'app',
  'link',
  'vector',
  'config',
  'folder',
] as const;
export type Kind = (typeof KINDS)[number];
export const kindIndex = (kind: Kind): number => KINDS.indexOf(kind);

/** How the files are shared between the seven kinds, and the typical size of each (natural log). */
const SPREAD = [0.13, 0.11, 0.13, 0.13, 0.13, 0.16, 0.21];
const TYPICAL_SIZE = [12.2, 17, 8.6, 10.4, 15.6, 10.6, 14.8];

const DAY = 864e5;
export const NEWEST = Date.UTC(2026, 11, 23, 3);
const YEARS = 5.2 * 365 * DAY;

export type SortKey = 'name' | 'time' | 'kind' | 'size';

interface Sortable {
  id: number;
  name: string;
  kind: number;
  time: number;
  size: number;
}

/** Which of two files comes first. */
export const byKey: Record<SortKey, (a: Sortable, b: Sortable) => number> = {
  name: (a, b) => {
    const [first, second] = [a.name.toLowerCase(), b.name.toLowerCase()];
    return first < second ? -1 : first > second ? 1 : a.id - b.id;
  },
  kind: (a, b) => a.kind - b.kind || b.time - a.time,
  time: (a, b) => a.time - b.time || a.id - b.id,
  size: (a, b) => a.size - b.size || a.id - b.id,
};

const two = (n: number) => String(n).padStart(2, '0');

/** The folder of 100,000 files, one flat column per property so sorting and filtering stay quick. */
export class Library {
  readonly names: string[] = [];
  readonly lower: string[] = [];
  readonly kinds = new Uint8Array(FILE_COUNT);
  readonly times = new Float64Array(FILE_COUNT);
  readonly sizes = new Float64Array(FILE_COUNT);
  /** 0 for the files that are there; see disk.ts for the others. */
  readonly removed = new Uint8Array(FILE_COUNT);
  private readonly orders = new Map<SortKey, Int32Array>();

  constructor(random: Random, book: NameBook) {
    for (let i = 0; i < FILE_COUNT; i++) {
      let share = random();
      let kind = 0;
      while (kind < SPREAD.length - 1 && (share -= SPREAD[kind]) > 0) kind++;
      const time = NEWEST - YEARS * Math.pow(random(), 1.25);
      const date = new Date(time);
      this.kinds[i] = kind;
      this.times[i] = time;
      this.sizes[i] = Math.floor(Math.exp(TYPICAL_SIZE[kind] + nudge(random, 2.1)));
      this.names[i] = book.makers[kind](random, {
        year: date.getUTCFullYear(),
        month: two(date.getUTCMonth() + 1),
        day: two(date.getUTCDate()),
      });
      this.lower[i] = this.names[i].toLowerCase();
    }
  }

  /** All files in ascending order of `key`, sorted once and kept. */
  sorted(key: SortKey): Int32Array {
    const known = this.orders.get(key);
    if (known) return known;
    const { lower, kinds, times, sizes } = this;
    const compare: Record<SortKey, (a: number, b: number) => number> = {
      name: (a, b) => (lower[a] < lower[b] ? -1 : lower[a] > lower[b] ? 1 : a - b),
      kind: (a, b) => kinds[a] - kinds[b] || times[b] - times[a],
      time: (a, b) => times[a] - times[b] || a - b,
      size: (a, b) => sizes[a] - sizes[b] || a - b,
    };
    const order = Int32Array.from({ length: FILE_COUNT }, (_, i) => i).sort(compare[key]);
    this.orders.set(key, order);
    return order;
  }

  /** What a list shows: the files that are there, or in another state, and match the search. */
  view(key: SortKey, descending: boolean, query: string, state = 0): Int32Array {
    const order = this.sorted(key);
    const out = new Int32Array(FILE_COUNT);
    let count = 0;
    for (let j = 0; j < FILE_COUNT; j++) {
      const i = order[descending ? FILE_COUNT - 1 - j : j];
      if (this.removed[i] === state && (!query || this.lower[i].includes(query))) out[count++] = i;
    }
    return out.subarray(0, count);
  }
}

const EXTENSIONS: Record<string, Kind | undefined> = {
  pdf: 'pdf',
  zip: 'archive',
  '7z': 'archive',
  json: 'code',
  ts: 'code',
  xlsx: 'sheet',
  mp3: 'audio',
  docx: 'doc',
  txt: 'text',
};

export const kindOfName = (name: string): Kind => EXTENSIONS[name.split('.').pop() ?? ''] ?? 'photo';

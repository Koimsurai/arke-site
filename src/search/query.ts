import type { Kind } from '@/home/library';

/** What a query looks at. */
export interface Subject {
  /** The name in lower case. */
  name: string;
  folder: string;
  kind: Kind;
  size: number;
  time: number;
}

type Test = (file: Subject) => boolean;

export interface Query {
  /** Parts of the name to look for, also marked in the results. */
  words: string[];
  /** True when nothing was asked for yet. */
  empty: boolean;
  matches: Test;
}

const HOUR = 36e5;
const DAY = 24 * HOUR;
const [KB, MB, GB] = [1024, 1024 ** 2, 1024 ** 3];
const UNITS = new Map([
  ['', 1],
  ['b', 1],
  ['kb', KB],
  ['mb', MB],
  ['gb', GB],
]);
const PERIODS = new Map([
  ['h', HOUR],
  ['d', DAY],
  ['w', 7 * DAY],
]);

/** From and to, both included. */
type Span = [number, number];

/** The size words, the same as in Everything. */
const SIZES = new Map<string, Span>([
  ['empty', [0, 0]],
  ['tiny', [1, 10 * KB]],
  ['small', [10 * KB, 100 * KB]],
  ['medium', [100 * KB, MB]],
  ['large', [MB, 16 * MB]],
  ['huge', [16 * MB, 128 * MB]],
  ['gigantic', [128 * MB, Infinity]],
]);

/** The made-up computer has no videos, and only files are found there. */
const TYPES = new Map<string, readonly Kind[]>([
  ['document', ['pdf', 'doc', 'sheet', 'text']],
  ['image', ['photo', 'vector']],
  ['audio', ['audio']],
  ['archive', ['archive']],
  ['code', ['code', 'config']],
  ['app', ['app', 'installer']],
  ['video', []],
  ['folder', []],
]);

/** Reads `>x`, `<x`, `x..y` or `x`, where `read` turns one value into the span it stands for. */
function readSpan(text: string, read: (value: string) => Span | null): Span | null {
  const between = text.split('..');
  if (between.length === 2) {
    const [from, to] = between.map(read);
    return from && to && [from[0], to[1]];
  }
  const [, sign, value] = /^([<>]?=?)(.*)$/.exec(text) ?? [];
  const at = read(value);
  if (!at) return null;
  if (sign === '>') return [at[1] + 1, Infinity];
  if (sign === '>=') return [at[0], Infinity];
  if (sign === '<') return [-Infinity, at[0] - 1];
  if (sign === '<=') return [-Infinity, at[1]];
  return at;
}

function readSize(text: string): Span | null {
  const word = SIZES.get(text);
  if (word) return word;
  const [, amount, unit = ''] = /^(\d+(?:\.\d+)?)([kmg]?b)?$/.exec(text) ?? [];
  if (!amount) return null;
  const bytes = Number(amount) * (UNITS.get(unit) ?? 1);
  return [bytes, bytes];
}

const readTime =
  (now: number) =>
  (text: string): Span | null => {
    const today = now - (now % DAY);
    if (text === 'today' || text === '今天') return [today, Infinity];
    if (text === 'yesterday' || text === '昨天') return [today - DAY, today - 1];
    const [, amount, period = ''] = /^(\d+)([hdw])$/.exec(text) ?? [];
    if (amount) return [now - Number(amount) * (PERIODS.get(period) ?? 0), Infinity];
    const [, year, month = '', day = ''] = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/.exec(text) ?? [];
    if (!year) return null;
    const [y, m, d] = [Number(year), Number(month || 1) - 1, Number(day || 1)];
    const end = day ? Date.UTC(y, m, d + 1) : month ? Date.UTC(y, m + 1) : Date.UTC(y + 1, 0);
    return [Date.UTC(y, m, d), end - 1];
  };

const within = (span: Span | null, value: (file: Subject) => number): Test | null =>
  span && ((file) => value(file) >= span[0] && value(file) <= span[1]);

/**
 * `*` is any run of characters, `?` exactly one, and the pattern covers the whole name. Not as a regular expression:
 * with a few `*` in a row, those try so many ways that the page would stand still for minutes.
 */
function wildcard(pattern: string): Test {
  if (pattern === '*.*') return () => true;
  return ({ name }) => {
    let [at, next] = [0, 0];
    // Where the last `*` is, and where in the name to go on when it takes one more character.
    let [star, retry] = [-1, 0];
    while (at < name.length) {
      if (pattern[next] === '*') {
        star = next++;
        retry = at;
      } else if (pattern[next] === '?' || pattern[next] === name[at]) {
        at++;
        next++;
      } else if (star >= 0) {
        next = star + 1;
        at = ++retry;
      } else return false;
    }
    return /^\**$/.test(pattern.slice(next));
  };
}

/** A filter such as `size:>10mb`; null while it is not complete, undefined if this is no filter. */
function readFilter(token: string, now: number): Test | null | undefined {
  const [, name, value] = /^(ext|type|size|dm|file|folder):(.*)$/.exec(token) ?? [];
  if (!name) return undefined;
  if (name === 'file') return () => true;
  if (name === 'folder') return () => false;
  if (name === 'size') return within(readSpan(value, readSize), (file) => file.size);
  if (name === 'dm') return within(readSpan(value, readTime(now)), (file) => file.time);
  const options = value.split(';').filter(Boolean);
  if (name === 'ext') return options.length ? (file) => options.some((o) => file.name.endsWith(`.${o}`)) : null;
  const known = options.flatMap((o) => TYPES.get(o) ?? []);
  return options.some((o) => TYPES.has(o)) ? (file) => known.includes(file.kind) : null;
}

/** Understands Arke's search syntax (docs/search.md there) as far as made-up files without contents allow. */
export function parseQuery(text: string, now: number): Query {
  const words: string[] = [];
  const tests: Test[] = [];
  for (const token of text.toLowerCase().match(/(?:"[^"]*"?|[^\s"])+/g) ?? []) {
    const filter = readFilter(token, now);
    if (filter) tests.push(filter);
    if (filter !== undefined) continue;
    const plain = token.replaceAll('"', '').replace(/^'/, '');
    const cut = plain.lastIndexOf('\\');
    if (cut > 0) {
      const folder = plain.slice(0, cut);
      tests.push((file) => file.folder.toLowerCase().includes(folder));
    }
    const name = plain.slice(cut + 1);
    if (/[*?]/.test(name)) tests.push(wildcard(name));
    else if (name) words.push(name);
  }
  return {
    words,
    empty: !words.length && !tests.length,
    matches: (file) => words.every((word) => file.name.includes(word)) && tests.every((test) => test(file)),
  };
}

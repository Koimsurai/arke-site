import type { Kind } from '@/home/library';
import { nudge, pick, whole, type Random } from '@/home/random';

export interface PouredFile {
  name: string;
  kind: Kind;
  size: number;
}

const WORDS =
  'alloc async batch buffer cache chunk codec config context core cursor decode encode error event fetch filter format frame future glyph graph handle hash index input iter layout lexer lock macro match merge node parse path pool queue range render scan shape slice stream table thread token trace tree value window worker'.split(
    ' ',
  );

/** The measurement copied the source code of open-source packages, so these are that kind of file. */
const ENDINGS: readonly (readonly [string, Kind, number])[] = [
  ['.rs', 'code', 9000],
  ['.rs', 'code', 5000],
  ['.rs', 'code', 14_000],
  ['.toml', 'config', 900],
  ['.md', 'text', 4200],
  ['.json', 'config', 1300],
  ['.txt', 'text', 2100],
  ['.svg', 'vector', 3000],
];

/** What else is in the place of the folder that gets deleted. */
export const NEIGHBOURS: readonly PouredFile[] = [
  { name: 'budget.xlsx', kind: 'sheet', size: 18_400 },
  { name: 'cover.jpg', kind: 'photo', size: 2_340_000 },
  { name: 'notes.md', kind: 'text', size: 5200 },
];

/** The files in name order, the way both lists show them. */
export function makeFiles(count: number, random: Random): PouredFile[] {
  const used = new Set<string>();
  while (used.size < count) {
    const parts = Array.from({ length: 2 + whole(random, 2) }, () => pick(random, WORDS));
    used.add(parts.join('_'));
  }
  return [...used].sort().map((stem) => {
    const [ending, kind, size] = pick(random, ENDINGS);
    return { name: stem + ending, kind, size: Math.max(40, Math.round(size * Math.exp(nudge(random, 1.6)))) };
  });
}

/** A random turn for each file: programs don't work through a folder in name order. */
export function shuffledTurns(count: number, random: Random): Uint32Array {
  const turns = Uint32Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = whole(random, i + 1);
    [turns[i], turns[j]] = [turns[j], turns[i]];
  }
  return turns;
}

/** Which files to show: `room` of those that are there, after skipping the first `skip`. */
export function visibleFiles(turns: Uint32Array, isThere: (turn: number) => boolean, skip: number, room: number) {
  const found: number[] = [];
  let left = skip;
  for (let i = 0; i < turns.length && found.length < room; i++) {
    if (!isThere(turns[i])) continue;
    if (left > 0) left--;
    else found.push(i);
  }
  return found;
}

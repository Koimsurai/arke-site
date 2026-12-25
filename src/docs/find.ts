import type { PageId } from './pages';

/** Something the search can lead to: a page, a section of one, a shortcut or a filter. */
export interface Entry {
  page: PageId;
  /** The section, or nothing for the page itself. */
  id: string;
  title: string;
  text: string;
  /** Shown as keys instead of as text. */
  keys?: string;
  /** What else people call it. It counts like the title, but nobody sees it. */
  words?: string;
}

/** What a search leads to. */
export interface Answer {
  found: Entry[];
  /** What to mark in the texts. */
  marks: readonly string[];
  /** Nothing had all of the words, so these only have some. */
  near: boolean;
}

const EXCERPT = { before: 16, length: 90 };

/** Words that only make a question of the others. */
const FILLERS = new Set(
  (
    'a an and are can do does for how i in is it my not of on or the to what when why ' +
    'das der die ich ist kann mein nicht warum was wie comment est la le les pas pourquoi que ' +
    'como cómo el es no por qué as um uma come il perché как не почему что як чому jak nie ' +
    '怎麼 如何 什麼 可以 可不 會不 不會 沒有 怎么 什么 会不 不会 没有'
  ).split(' '),
);

/** Scripts without spaces between the words, and how many letters of them make a piece to look for. */
const DENSE = /[\u3400-\u9fff\u3040-\u30ff]+|[\u0e00-\u0e7f]+/g;
const pieceOf = (run: string) => (/[\u0e00-\u0e7f]/.test(run) ? 4 : 2);
/** Two of these are nearly always grammar. */
const HIRAGANA = /^[\u3040-\u309f]+$/;
const HANGUL = /[\uac00-\ud7af]/;

/** How much more a word in the title is worth, and what an entry has to be worth at least. */
const IN_TITLE = 2.5;
const ENOUGH = 2.2;
/** Those with less than this part of what the best one is worth are left out. */
const NEXT_TO_BEST = 0.45;
const NEAR = 8;

const lower = (text = '') => text.toLowerCase();
const meaningOf = (words: readonly string[]) => {
  const meaning = words.filter((word) => !FILLERS.has(word));
  return meaning.length ? meaning : words;
};

/**
 * What has all of the words, the best first: those with them in the title before those with them in the text. Chinese
 * has no spaces between words, so any part of a text counts.
 */
export function find(entries: readonly Entry[], words: readonly string[]): Entry[] {
  const has = (text: string) => words.every((word) => text.includes(word));
  const ranks = entries.map((entry): [Entry, number] => {
    const title = `${lower(entry.title)} ${lower(entry.words)}`;
    const keys = lower(entry.keys);
    if (has(title) || (keys && has(keys))) return [entry, entry.id ? 1 : 0];
    return [entry, has(`${title} ${keys} ${lower(entry.text)}`) ? 2 : 3];
  });
  return ranks
    .filter(([, rank]) => rank < 3)
    .toSorted((a, b) => a[1] - b[1])
    .map(([entry]) => entry);
}

/** The parts of a run of letters without spaces, all of one length. */
const partsOf = (run: string, length: number): string[] =>
  run.length <= length ? [run] : Array.from({ length: run.length - length + 1 }, (_, i) => run.slice(i, i + length));

/** What to look for one by one: words, their beginnings when they have another ending here, and pieces of the rest. */
function piecesOf(question: string, known: (piece: string) => boolean): string[] {
  const dense = [...question.matchAll(DENSE)].flatMap(([run]) => partsOf(run, pieceOf(run)));
  const spaced = question
    .replace(DENSE, ' ')
    .split(/[^\p{L}\p{M}\p{N}+#-]+/u)
    .filter((word) => word.length > 1)
    .map((word) => {
      const least = HANGUL.test(word) ? 2 : Math.max(5, word.length * 0.6);
      let end = word.length;
      while (end > least && !known(word.slice(0, end))) end--;
      return word.slice(0, end);
    });
  return [...new Set([...dense, ...spaced])].filter(
    (piece) => piece.length > 1 && !FILLERS.has(piece) && !HIRAGANA.test(piece) && known(piece),
  );
}

/** What has the most of a question that nothing answers word by word. What is rare says more. */
function findNear(entries: readonly Entry[], question: string): Answer {
  const texts = entries.map((entry) => ({
    title: `${lower(entry.title)} ${lower(entry.words)}`,
    text: `${lower(entry.keys)} ${lower(entry.text)}`,
  }));
  const holders = (piece: string) => texts.filter(({ title, text }) => title.includes(piece) || text.includes(piece));
  const known = (piece: string) => holders(piece).length > 0;
  const weights = piecesOf(question, known).map((piece): [string, number] => [
    piece,
    Math.log(entries.length / holders(piece).length),
  ]);
  const worth = texts.map(({ title, text }) => {
    const parts = weights.map(([piece, weight]) => {
      if (title.includes(piece)) return weight * IN_TITLE;
      return text.includes(piece) ? weight : 0;
    });
    return parts.reduce((sum, part) => sum + part, 0);
  });
  const least = Math.max(ENOUGH, Math.max(0, ...worth) * NEXT_TO_BEST);
  const found = entries
    .map((entry, i): [Entry, number] => [entry, worth[i]])
    .filter(([, much]) => much >= least)
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, NEAR)
    .map(([entry]) => entry);
  return { found, marks: weights.map(([piece]) => piece), near: true };
}

/** Answers what someone typed, as words to look for or as a question. */
export function answer(entries: readonly Entry[], words: readonly string[]): Answer {
  const marks = meaningOf(words);
  const found = find(entries, marks);
  return found.length ? { found, marks, near: false } : findNear(entries, words.join(' '));
}

/** The part of a text around the first of the words, or its beginning when they are in the title already. */
export function excerptOf({ title, text }: Pick<Entry, 'title' | 'text'>, all: readonly string[]): string {
  const words = all.every((word) => title.toLowerCase().includes(word)) ? [] : all;
  const lowered = text.toLowerCase();
  const places = words.map((word) => lowered.indexOf(word)).filter((place) => place >= 0);
  const from = Math.max(0, Math.min(...places, text.length) - EXCERPT.before);
  const start = places.length ? from : 0;
  const end = start + EXCERPT.length;
  return `${start ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

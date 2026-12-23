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
}

const EXCERPT = { before: 16, length: 90 };

/**
 * What has all of the words, the best first: those with them in the title before those with them in the text. Chinese
 * has no spaces between words, so any part of a text counts.
 */
export function find(entries: readonly Entry[], words: readonly string[]): Entry[] {
  const has = (text: string) => words.every((word) => text.includes(word));
  const ranks = entries.map((entry): [Entry, number] => {
    const title = entry.title.toLowerCase();
    const keys = entry.keys?.toLowerCase() ?? '';
    if (has(title) || (keys && has(keys))) return [entry, entry.id ? 1 : 0];
    return [entry, has(`${title} ${keys} ${entry.text.toLowerCase()}`) ? 2 : 3];
  });
  return ranks
    .filter(([, rank]) => rank < 3)
    .toSorted((a, b) => a[1] - b[1])
    .map(([entry]) => entry);
}

/** The part of a text around the first of the words, or its beginning when they are in the title already. */
export function excerptOf({ title, text }: Pick<Entry, 'title' | 'text'>, all: readonly string[]): string {
  const words = all.every((word) => title.toLowerCase().includes(word)) ? [] : all;
  const lower = text.toLowerCase();
  const places = words.map((word) => lower.indexOf(word)).filter((place) => place >= 0);
  const from = Math.max(0, Math.min(...places, text.length) - EXCERPT.before);
  const start = places.length ? from : 0;
  const end = start + EXCERPT.length;
  return `${start ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

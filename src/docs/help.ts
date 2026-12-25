import type { Locale } from '@/i18n/locales';
import { textsIn } from '@/i18n/texts';
import type { Entry } from './find';
import { PAGES, type PageId } from './pages';
import { passagesOf, renderPage, withLinks, type Page } from './render';

type Read = (page: PageId) => Promise<string> | string;
/** A section by its number on the page, as its name is another one in every language. */
type Place = readonly [PageId, number];

/** What goes wrong and is explained on the page it belongs to. Whoever has a problem looks at the questions first. */
const ELSEWHERE: readonly Place[] = [
  ['default', 0],
  ['default', 1],
  ['default', 4],
  ['update', 1],
  ['computer', 0],
];

const wordsIn = (locale: Locale) => textsIn(locale).docs.help.words;

/** Where the answers are to what people call by another name than the page does. */
const WORDS: Record<keyof ReturnType<typeof wordsIn>, readonly Place[]> = {
  free: [['faq', 0]],
  virus: [
    ['faq', 3],
    ['update', 1],
  ],
  remove: [['update', 2]],
  broken: [['faq', 9]],
  restore: [
    ['default', 4],
    ['default', 0],
  ],
};

/** All pages as plain text, for the search. */
export async function entriesIn(locale: Locale, read: Read): Promise<Entry[]> {
  const words = Object.entries(wordsIn(locale)) as [keyof typeof WORDS, string][];
  const pages = await Promise.all(
    PAGES.map(async (page) =>
      passagesOf(await read(page)).map((passage, i): Entry => {
        // The first passage is what comes before the sections.
        const own = words.filter(([name]) => WORDS[name].some(([on, at]) => on === page && at === i - 1));
        return { page, ...passage, ...(own.length && { words: own.map(([, more]) => more).join(' ') }) };
      }),
    ),
  );
  return pages.flat();
}

export async function pageIn(locale: Locale, id: PageId, read: Read): Promise<Page> {
  const { copy, help } = textsIn(locale).docs;
  const page = renderPage(await read(id), { locale, copy });
  if (id !== 'faq') return page;
  const links = await Promise.all(
    ELSEWHERE.map(async ([other, at]): Promise<[string, string]> => {
      const section = renderPage(await read(other), { locale, copy }).sections[at];
      return [`/docs/${other}#${section.id}`, section.title];
    }),
  );
  return withLinks(page, locale, help.elsewhere, links);
}

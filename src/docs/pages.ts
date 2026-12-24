/** The pages by chapter, in the order they are listed. Each is a Markdown file in src/locales/<language>/docs. */
export const CHAPTERS = [
  { id: 'begin', pages: ['start', 'default', 'update', 'linux'] },
  { id: 'use', pages: ['features', 'keyboard', 'search', 'computer'] },
  { id: 'help', pages: ['faq'] },
  { id: 'about', pages: ['system', 'limits', 'project'] },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]['id'];
export type PageId = (typeof CHAPTERS)[number]['pages'][number];

export const PAGES: readonly PageId[] = CHAPTERS.flatMap(({ pages }): readonly PageId[] => pages);

const CHAPTER_OF = new Map<PageId, ChapterId>(
  CHAPTERS.flatMap(({ id, pages }) => pages.map((page): [PageId, ChapterId] => [page, id])),
);

export const chapterOf = (page: PageId): ChapterId => CHAPTER_OF.get(page) ?? CHAPTERS[0].id;

/** `/docs` alone is the first page. Undefined when there is no such page. */
export const pageOf = (param: string | undefined): PageId | undefined => PAGES.find((id) => id === (param ?? PAGES[0]));

/** What the address of a page has after `/docs`. */
export const paramOf = (id: PageId): string | undefined => (id === PAGES[0] ? undefined : id);

/** The pages in the order they are listed. Each is a Markdown file in src/locales/<language>/docs. */
export const PAGES = ['start', 'keyboard', 'search', 'faq', 'system', 'limits'] as const;

export type PageId = (typeof PAGES)[number];

/** `/docs` alone is the first page. Undefined when there is no such page. */
export const pageOf = (param: string | undefined): PageId | undefined => PAGES.find((id) => id === (param ?? PAGES[0]));

/** What the address of a page has after `/docs`. */
export const paramOf = (id: PageId): string | undefined => (id === PAGES[0] ? undefined : id);

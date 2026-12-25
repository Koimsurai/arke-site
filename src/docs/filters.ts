import type { TFunction } from 'i18next';

interface Filter {
  /** The text about it is `search.kinds.<id>` in docs.json. */
  id: string;
  examples: string[];
  live: boolean;
}

/**
 * What can be written in the search box of Arke. The files on the page are made up and have no contents, so not all of
 * it can be tried.
 */
export const filtersOf = (t: TFunction<'docs'>): Filter[] => [
  { id: 'type', examples: ['type:image', 'type:document;archive'], live: true },
  { id: 'ext', examples: ['ext:pdf;docx', '*.png'], live: true },
  { id: 'size', examples: ['size:>10mb', 'size:1mb..10mb', 'size:large'], live: true },
  { id: 'dm', examples: ['dm:today', 'dm:7d', 'dm:2026-11', 'dm:>2026-01-01'], live: true },
  { id: 'tag', examples: [t('search.tag')], live: false },
  { id: 'path', examples: [t('search.path')], live: true },
  { id: 'folder', examples: ['file:', 'folder:'], live: false },
  { id: 'content', examples: [t('search.content')], live: false },
];

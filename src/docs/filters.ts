/**
 * What can be written in the search box of Arke. The files on the page are made up and have no contents, so not all of
 * it can be tried.
 */
export const FILTERS = [
  { id: 'type', examples: ['type:image', 'type:document;archive'], live: true },
  { id: 'ext', examples: ['ext:pdf;docx', '*.png'], live: true },
  { id: 'size', examples: ['size:>10mb', 'size:1mb..10mb', 'size:large'], live: true },
  { id: 'dm', examples: ['dm:today', 'dm:7d', 'dm:2026-11', 'dm:>2026-01-01'], live: true },
  { id: 'path', examples: ['2025\\發票'], live: true },
  { id: 'folder', examples: ['file:', 'folder:'], live: false },
  { id: 'content', examples: ['content:"交貨日期"'], live: false },
] as const;

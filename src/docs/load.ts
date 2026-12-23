import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import type { Entry } from './find';
import { pageOf, PAGES, type PageId } from './pages';
import { passagesOf, renderPage } from './render';

const files = import.meta.glob<string>('../locales/zh-TW/docs/*.md', { query: '?raw', import: 'default' });
const markdownOf = (id: PageId) => files[`../locales/zh-TW/docs/${id}.md`]();

/** Reads a page on the server, so the browser needs neither the other pages nor the Markdown parser. */
export const loadPage = createServerFn({ method: 'GET' })
  .validator((param: string | undefined) => param)
  .handler(async ({ data }) => {
    const id = pageOf(data);
    if (!id) throw notFound();
    return { id, page: renderPage(await markdownOf(id)) };
  });

/** All pages as plain text, for the search. */
const loadEntries = createServerFn({ method: 'GET' }).handler(async (): Promise<Entry[]> => {
  const pages = await Promise.all(
    PAGES.map(async (page) => passagesOf(await markdownOf(page)).map((passage) => ({ page, ...passage }))),
  );
  return pages.flat();
});

let reading: Promise<Entry[]> | null = null;

/** The same, fetched once. Ask early, so they are there when someone types. */
export function readEntries(): Promise<Entry[]> {
  reading ??= loadEntries().catch(() => {
    reading = null;
    return [];
  });
  return reading;
}

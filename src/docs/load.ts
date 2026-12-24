import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import type { Locale } from '@/i18n/locales';
import { loadTexts, textsIn } from '@/i18n/texts';
import type { Entry } from './find';
import { pageOf, PAGES, type PageId } from './pages';
import { passagesOf, renderPage } from './render';

const files = import.meta.glob<string>('../locales/*/docs/*.md', { query: '?raw', import: 'default' });
const markdownOf = (locale: Locale, id: PageId) => files[`../locales/${locale}/docs/${id}.md`]();

/** Reads a page on the server, so the browser needs neither the other pages nor the Markdown parser. */
export const loadPage = createServerFn({ method: 'GET' })
  .validator((asked: { locale: Locale; page?: string }) => asked)
  .handler(async ({ data: { locale, page } }) => {
    const id = pageOf(page);
    if (!id) throw notFound();
    await loadTexts(locale);
    return { id, page: renderPage(await markdownOf(locale, id), { locale, copy: textsIn(locale).docs.copy }) };
  });

/** All pages as plain text, for the search. */
const loadEntries = createServerFn({ method: 'GET' })
  .validator((locale: Locale) => locale)
  .handler(async ({ data: locale }): Promise<Entry[]> => {
    const pages = await Promise.all(
      PAGES.map(async (page) => passagesOf(await markdownOf(locale, page)).map((passage) => ({ page, ...passage }))),
    );
    return pages.flat();
  });

const reading = new Map<Locale, Promise<Entry[]>>();

/** The same, fetched once. Ask early, so they are there when someone types. */
export function readEntries(locale: Locale): Promise<Entry[]> {
  const entries =
    reading.get(locale) ??
    loadEntries({ data: locale }).catch(() => {
      reading.delete(locale);
      return [];
    });
  reading.set(locale, entries);
  return entries;
}

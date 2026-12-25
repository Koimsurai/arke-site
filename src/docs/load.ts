import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import type { Locale } from '@/i18n/locales';
import { loadTexts } from '@/i18n/texts';
import type { Entry } from './find';
import { entriesIn, pageIn } from './help';
import { pageOf, type PageId } from './pages';

const files = import.meta.glob<string>('../locales/*/docs/*.md', { query: '?raw', import: 'default' });
const readIn = (locale: Locale) => (id: PageId) => files[`../locales/${locale}/docs/${id}.md`]();

/** Reads a page on the server, so the browser needs neither the other pages nor the Markdown parser. */
export const loadPage = createServerFn({ method: 'GET' })
  .validator((asked: { locale: Locale; page?: string }) => asked)
  .handler(async ({ data: { locale, page } }) => {
    const id = pageOf(page);
    if (!id) throw notFound();
    await loadTexts(locale);
    return { id, page: await pageIn(locale, id, readIn(locale)) };
  });

const loadEntries = createServerFn({ method: 'GET' })
  .validator((locale: Locale) => locale)
  .handler(async ({ data: locale }): Promise<Entry[]> => {
    await loadTexts(locale);
    return entriesIn(locale, readIn(locale));
  });

const reading = new Map<Locale, Promise<Entry[]>>();

/** All pages as plain text, fetched once. Ask early, so they are there when someone types. */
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

import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { pageOf } from './pages';
import { renderPage } from './render';

const files = import.meta.glob<string>('../locales/zh-TW/docs/*.md', { query: '?raw', import: 'default' });

/** Reads a page on the server, so the browser needs neither the other pages nor the Markdown parser. */
export const loadPage = createServerFn({ method: 'GET' })
  .validator((param: string | undefined) => param)
  .handler(async ({ data }) => {
    const id = pageOf(data);
    if (!id) throw notFound();
    return { id, page: renderPage(await files[`../locales/zh-TW/docs/${id}.md`]()) };
  });

import { defineHandler } from 'nitro';
import { PAGES, paramOf } from '../../src/docs/pages';
import { addressIn, LOCALES, type Locale } from '../../src/i18n/locales';
import { SITE } from '../../src/lib/release';

const paths = ['/', '/changelog', ...PAGES.map((page) => ['/docs', paramOf(page)].filter(Boolean).join('/'))];

const link = (language: Locale | 'x-default', address: string) =>
  `<xhtml:link rel="alternate" hreflang="${language}" href="${SITE}${address}"/>`;

/** Every page in every language, each with the same list of all its languages: search engines ignore it otherwise. */
const urls = paths.flatMap((path) => {
  const languages = [...LOCALES.map((locale) => link(locale, addressIn(locale, path))), link('x-default', path)];
  return LOCALES.map((locale) => `<url><loc>${SITE}${addressIn(locale, path)}</loc>${languages.join('')}</url>`);
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;

export default defineHandler(
  () => new Response(sitemap, { headers: { 'content-type': 'application/xml; charset=utf-8' } }),
);

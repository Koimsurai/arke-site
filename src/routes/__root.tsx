import '@fontsource/instrument-serif/400.css';
import '../styles/index.css';
import { HeadContent, Outlet, Scripts, createRootRoute, redirect } from '@tanstack/react-router';
import logo from '@/assets/arke/logo.svg?url';
import share from '@/assets/share.jpg?url';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { addressIn, LOCALES, localeIn, pageIn, withoutText } from '@/i18n/locales';
import { createI18n } from '@/i18n/start-i18n';
import { loadTexts } from '@/i18n/texts';
import { preferredLocale } from '@/i18n/visitor';
import { aboutPage } from '@/lib/about-page';
import { firstFontsOf, fontSheetOf, loadFontSheet } from '@/lib/fonts';
import { SITE } from '@/lib/release';
import { visitScripts } from '@/lib/visits';
import { BowStage } from '@/stage/BowStage';

export const Route = createRootRoute({
  // Every page has its language in its address. The ones without, such as `/` and `/docs`, lead to the visitor's.
  beforeLoad: async ({ location }) => {
    const pathname = withoutText(location.pathname);
    const locale = localeIn(pathname) ?? preferredLocale();
    if (pathname !== location.pathname || pathname.split('/')[1] !== locale) {
      throw redirect({
        href: `${addressIn(locale, pathname)}${location.searchStr}`,
        statusCode: 307,
        headers: { 'Cache-Control': 'private, no-store', Vary: 'Accept-Language, Cookie' },
      });
    }
    await Promise.all([loadTexts(locale), loadFontSheet(locale)]);
    return { locale };
  },
  head: ({ match, matches }) => {
    const { locale } = match.context;
    const { t } = createI18n(locale);
    const page = matches[matches.length - 1].pathname;
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        // The other pages have their own.
        ...aboutPage(t('meta.title'), t('meta.description')),
        { name: 'theme-color', content: '#030304' },
        { property: 'og:site_name', content: 'Arke' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: SITE + addressIn(locale, page) },
        { property: 'og:image', content: SITE + share },
        { property: 'og:image:alt', content: t('meta.title') },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [
        // Browsers that cannot show the SVG take the first, and iPhones the last for their home screen.
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', type: 'image/svg+xml', href: logo },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'stylesheet', href: fontSheetOf(locale) },
        ...firstFontsOf(locale).map((href) => ({
          rel: 'preload',
          as: 'font',
          type: 'font/woff2',
          href,
          crossOrigin: 'anonymous' as const,
        })),
        { rel: 'canonical', href: SITE + addressIn(locale, page) },
        ...LOCALES.map((other) => ({ rel: 'alternate', hrefLang: other, href: SITE + addressIn(other, page) })),
        // For everyone else: the address that looks at the language of the browser.
        { rel: 'alternate', hrefLang: 'x-default', href: SITE + pageIn(page) },
      ],
      scripts: visitScripts(),
    };
  },
  component: Root,
});

function Root() {
  const { locale } = Route.useRouteContext();
  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <BowStage />
          {/* The drawings write on the page themselves, so another language is another page. */}
          <Outlet key={locale} />
        </LocaleProvider>
        <Scripts />
      </body>
    </html>
  );
}

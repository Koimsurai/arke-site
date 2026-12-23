import '@fontsource/instrument-serif/400.css';
import '@fontsource/noto-serif-tc/500.css';
import '../styles/index.css';
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router';
import logo from '@/assets/arke/logo.svg?url';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { DEFAULT_LOCALE, createI18n } from '@/i18n/start-i18n';
import { BowStage } from '@/stage/BowStage';

export const Route = createRootRoute({
  head: () => {
    const { t } = createI18n(DEFAULT_LOCALE);
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { title: t('meta.title') },
        { name: 'description', content: t('meta.description') },
        { name: 'theme-color', content: '#030304' },
      ],
      links: [{ rel: 'icon', type: 'image/svg+xml', href: logo }],
    };
  },
  component: Root,
});

function Root() {
  return (
    <html lang={DEFAULT_LOCALE}>
      <head>
        <HeadContent />
      </head>
      <body>
        <LocaleProvider locale={DEFAULT_LOCALE}>
          <BowStage />
          <Outlet />
        </LocaleProvider>
        <Scripts />
      </body>
    </html>
  );
}

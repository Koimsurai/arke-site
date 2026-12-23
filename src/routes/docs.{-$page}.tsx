import { createFileRoute } from '@tanstack/react-router';
import { Docs, MissingPage } from '@/docs/Docs';
import { loadPage } from '@/docs/load';
import { DEFAULT_LOCALE, createI18n } from '@/i18n/start-i18n';
import { fontFor } from '@/lib/fonts';

export const Route = createFileRoute('/docs/{-$page}')({
  loader: async ({ params }) => {
    const loaded = await loadPage({ data: params.page });
    const i18n = createI18n(DEFAULT_LOCALE);
    const around = [i18n.t('nav', { returnObjects: true }), i18n.getResourceBundle(DEFAULT_LOCALE, 'docs')];
    await fontFor(JSON.stringify([loaded.page, around]));
    return loaded;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { t } = createI18n(DEFAULT_LOCALE);
    return {
      meta: [
        { title: t('titleOf', { ns: 'docs', page: loaderData.page.title }) },
        { name: 'description', content: loaderData.page.summary },
      ],
    };
  },
  component: Page,
  notFoundComponent: MissingPage,
});

function Page() {
  return <Docs {...Route.useLoaderData()} />;
}

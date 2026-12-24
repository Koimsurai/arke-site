import { createFileRoute } from '@tanstack/react-router';
import { Docs, MissingPage } from '@/docs/Docs';
import { loadPage } from '@/docs/load';
import { createI18n } from '@/i18n/start-i18n';
import { textsIn } from '@/i18n/texts';
import { fontFor } from '@/lib/fonts';

export const Route = createFileRoute('/$locale/docs/{-$page}')({
  loader: async ({ params, context: { locale } }) => {
    const loaded = await loadPage({ data: { locale, page: params.page } });
    const { common, docs } = textsIn(locale);
    await fontFor(locale, JSON.stringify([loaded.page, common.nav, docs]));
    return loaded;
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const { t } = createI18n(match.context.locale);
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

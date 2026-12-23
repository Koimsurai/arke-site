import { createFileRoute } from '@tanstack/react-router';
import { Docs, MissingPage } from '@/docs/Docs';
import { loadPage } from '@/docs/load';
import { DEFAULT_LOCALE, createI18n } from '@/i18n/start-i18n';

export const Route = createFileRoute('/docs/{-$page}')({
  loader: ({ params }) => loadPage({ data: params.page }),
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

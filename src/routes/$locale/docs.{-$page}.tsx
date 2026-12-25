import { createFileRoute } from '@tanstack/react-router';
import { Docs, MissingPage } from '@/docs/Docs';
import { loadPage } from '@/docs/load';
import { createI18n } from '@/i18n/start-i18n';
import { textsIn } from '@/i18n/texts';
import { aboutPage } from '@/lib/about-page';
import { fontFor } from '@/lib/fonts';

export const Route = createFileRoute('/$locale/docs/{-$page}')({
  loader: async ({ params, context: { locale } }) => {
    const loaded = await loadPage({ data: { locale, page: params.page } });
    // Only the titles have a font that has to be fetched.
    const { title, sections } = loaded.page;
    await fontFor(locale, JSON.stringify([title, sections, textsIn(locale).common.nav]));
    return loaded;
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const { t } = createI18n(match.context.locale);
    const { title, summary } = loaderData.page;
    return { meta: aboutPage(t('titleOf', { ns: 'docs', page: title }), summary) };
  },
  component: Page,
  notFoundComponent: MissingPage,
});

function Page() {
  return <Docs {...Route.useLoaderData()} />;
}

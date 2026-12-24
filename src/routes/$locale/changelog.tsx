import { createFileRoute } from '@tanstack/react-router';
import { Changelog } from '@/changelog/Changelog';
import { outlineOf } from '@/changelog/parse';
import { releasesIn } from '@/changelog/releases';
import { createI18n } from '@/i18n/start-i18n';
import { textsIn } from '@/i18n/texts';
import { fontFor } from '@/lib/fonts';

export const Route = createFileRoute('/$locale/changelog')({
  loader: async ({ context: { locale } }) => {
    const releases = await releasesIn(locale);
    const { nav, changelog } = textsIn(locale).common;
    await fontFor(locale, JSON.stringify([releases, nav, changelog]));
    // What is returned here is also written into the page, so only what shows at first.
    return { outline: releases.map(outlineOf), latest: releases[0] };
  },
  head: ({ match }) => {
    const { t } = createI18n(match.context.locale);
    return {
      meta: [{ title: t('changelog.title') }, { name: 'description', content: t('changelog.description') }],
    };
  },
  component: Page,
});

function Page() {
  return <Changelog {...Route.useLoaderData()} />;
}

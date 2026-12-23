import { createFileRoute } from '@tanstack/react-router';
import { Changelog } from '@/changelog/Changelog';
import { outlineOf } from '@/changelog/parse';
import { DEFAULT_LOCALE, createI18n } from '@/i18n/start-i18n';
import { fontFor } from '@/lib/fonts';

export const Route = createFileRoute('/changelog')({
  loader: async () => {
    const { releases } = await import('@/changelog/releases');
    const { t } = createI18n(DEFAULT_LOCALE);
    await fontFor(
      JSON.stringify([releases, t('nav', { returnObjects: true }), t('changelog', { returnObjects: true })]),
    );
    // What is returned here is also written into the page, so only what shows at first.
    return { outline: releases.map(outlineOf), latest: releases[0] };
  },
  head: () => {
    const { t } = createI18n(DEFAULT_LOCALE);
    return {
      meta: [{ title: t('changelog.title') }, { name: 'description', content: t('changelog.description') }],
    };
  },
  component: Page,
});

function Page() {
  return <Changelog {...Route.useLoaderData()} />;
}

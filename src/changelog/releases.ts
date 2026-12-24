import type { Locale } from '@/i18n/locales';
import { parseChangelog, type Release } from './parse';

const files = import.meta.glob<string>('../locales/*/changelog.md', { query: '?raw', import: 'default' });
const read = new Map<Locale, Release[]>();

/** Every release with all its texts. That is a lot, so it is only fetched when it is needed. */
export async function releasesIn(locale: Locale): Promise<Release[]> {
  const releases = read.get(locale) ?? parseChangelog(await files[`../locales/${locale}/changelog.md`]());
  read.set(locale, releases);
  return releases;
}

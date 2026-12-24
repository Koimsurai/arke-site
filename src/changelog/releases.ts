import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { parseChangelog, type Release } from './parse';

const files = import.meta.glob<string>('../locales/*/changelog.md', { query: '?raw', import: 'default' });
const pathOf = (locale: Locale) => `../locales/${locale}/changelog.md`;
const read = new Map<Locale, Release[]>();

/** Arke itself only writes its changelog in a few languages: the one that visitors of this one get. */
export const languageOf = (locale: Locale): Locale => (pathOf(locale) in files ? locale : DEFAULT_LOCALE);

/** Every release with all its texts. That is a lot, so it is only fetched when it is needed. */
export async function releasesIn(visitor: Locale): Promise<Release[]> {
  const locale = languageOf(visitor);
  const releases = read.get(locale) ?? parseChangelog(await files[pathOf(locale)]());
  read.set(locale, releases);
  return releases;
}

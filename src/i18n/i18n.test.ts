import { describe, expect, it, test } from 'vite-plus/test';
import { counted, formatCount, formatDay, formatSeconds, formatSize, formatTime } from '@/home/format';
import { seededRandom } from '@/home/random';
import { isDaytime } from '@/home/site-files';
import { Computer } from '@/search/computer';
import { parseQuery } from '@/search/query';
import { addressIn, LOCALES, localeFor, localeIn, pageIn, withoutText, type Locale } from './locales';
import { createI18n } from './start-i18n';
import { loadTexts, textsIn } from './texts';

await Promise.all(LOCALES.map(loadTexts));

test('an address says its language', () => {
  expect(['/', '/docs', '/en', '/zh-tw/docs', '/zh-CN/changelog', '/english'].map(localeIn)).toEqual([
    undefined,
    undefined,
    'en',
    'zh-TW',
    'zh-CN',
    undefined,
  ]);
  expect(['/en', '/en/docs/faq', '/docs', '/'].map((path) => addressIn('zh-TW', path))).toEqual([
    '/zh-TW',
    '/zh-TW/docs/faq',
    '/zh-TW/docs',
    '/zh-TW',
  ]);
  expect(['/en', '/en/docs', '/'].map(pageIn)).toEqual(['/', '/docs', '/']);
});

test('what was written right after a link is no part of it', () => {
  const typed = ['/', '/zh-CN/docs/faq', '/zh-CN这个', '/zh-CN%e8%bf%99', '/en/docs/）。', '/这', '/en and more'];
  expect(typed.map(withoutText)).toEqual(['/', '/zh-CN/docs/faq', '/zh-CN', '/zh-CN', '/en/docs', '/', '/en']);
});

test.each([
  ['zh-TW,zh;q=0.9,en;q=0.8', 'zh-TW'],
  ['zh-HK', 'zh-TW'],
  ['zh-Hant-MO', 'zh-TW'],
  ['zh-CN,zh;q=0.9', 'zh-CN'],
  ['zh-SG', 'zh-CN'],
  ['zh', 'zh-CN'],
  ['en-GB,en;q=0.9', 'en'],
  ['sv,zh-TW;q=0.5,en;q=0.8', 'en'],
  ['sv-SE', 'en'],
  ['th-TH', 'th'],
  ['uk-UA,ru;q=0.9', 'uk'],
  ['ja-JP', 'ja'],
  ['de-AT', 'de'],
  ['es-419,es;q=0.9', 'es'],
  ['pt-PT', 'pt-BR'],
  ['*', 'en'],
  ['', 'en'],
])('a browser that asks for %j gets %s', (accepted, locale) => {
  expect(localeFor(accepted)).toBe(locale);
});

/** Every text with the path to it. */
function flat(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as object).flatMap(([key, inner]) => flat(inner, `${path}.${key}`));
}

const holesIn = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).toSorted();

describe.each(LOCALES)('the texts in %s', (locale) => {
  const { arke, common, docs, names } = textsIn(locale);
  const { t } = createI18n(locale);

  it('are the same ones as in the other languages, with the same things to fill in', () => {
    const texts = new Map(flat({ arke, common, docs }).filter(([path]) => !/_(?:one|few)$/.test(path)));
    const { names: _, ...inChinese } = textsIn('zh-TW');
    const others = new Map(flat(inChinese));
    expect([...texts.keys()].toSorted()).toEqual([...others.keys()].toSorted());
    for (const [path, text] of texts) {
      expect(text, path).not.toBe('');
      expect(holesIn(text), path).toEqual(holesIn(others.get(path) ?? ''));
    }
  });

  it('have names for files that a folder may have', () => {
    expect(names.makers).toHaveLength(7);
    for (const name of [common.hero.tagline, common.hero.download, common.site.nav, common.site.rainbow]) {
      expect(name).not.toMatch(/[\\/:*?"<>|]/);
    }
    expect(isDaytime(common.site.night)).toBe(false);
  });

  it('have examples that find something on the made-up computer', async () => {
    const now = Date.UTC(2026, 11, 23, 15);
    const computer = await Computer.create(seededRandom(20261224), names, now, () => Promise.resolve());
    const queries = [
      t('search.greeting'),
      docs.search.path,
      ...Object.values(common.search.examples).map(({ query }) => query),
    ];
    for (const query of queries) expect(computer.find(parseQuery(query, now)).length, query).toBeGreaterThan(10);
  });
});

test('one is not many in every language', () => {
  const itemsIn = (locale: Locale) => (n: number) => createI18n(locale).t('window.items', counted(n, locale));
  expect([1, 2, 1200].map(itemsIn('en'))).toEqual(['1 item', '2 items', '1,200 items']);
  expect(itemsIn('zh-TW')(1)).toBe('1 個項目');
  for (const locale of ['ru', 'uk', 'pl'] as const) {
    expect(new Set([1, 2, 5].map((n) => itemsIn(locale)(n).replace(/\d+/, ''))).size, locale).toBe(3);
  }
});

test('numbers are written the way each language writes them', () => {
  const written = (locale: Locale) => [formatCount(20_000, locale), formatSeconds(7.1, locale)];
  expect(written('zh-TW')).toEqual(['20,000', '7.1']);
  expect(written('de')).toEqual(['20.000', '7,1']);
  expect(written('es')).toEqual(['20\u00a0000', '7,1']);
  expect(formatSize(1.5 * 1_048_576, 'ru')).toBe('1,5 MB');
});

test('dates say as much as they have to', () => {
  const evening = Date.UTC(2026, 11, 3, 21, 5);
  const written = (locale: Locale, now: number) => formatTime(evening, locale, now);
  expect(written('en', evening + 60_000)).toBe('Today 21:05');
  // Less than a day later, but on the next one.
  const morning = Date.UTC(2026, 11, 4, 8);
  expect(written('zh-TW', morning)).toBe('昨天 21:05');
  expect(written('de', morning)).toBe('Gestern 21:05');
  const christmas = Date.UTC(2026, 11, 25);
  expect(written('zh-TW', christmas)).toBe('12 月 3 日');
  expect(written('en', christmas)).toBe('Dec 3');
  expect(written('en', Date.UTC(2027, 0, 9))).toBe('Dec 3, 2026');
  expect(formatDay('2026-12-03', 'zh-CN')).toBe('2026/12/3');
  expect(formatDay('2026-12-03', 'en')).toBe('Dec 3, 2026');
  expect(formatDay('2026-12-03', 'de')).toBe('03.12.2026');
});

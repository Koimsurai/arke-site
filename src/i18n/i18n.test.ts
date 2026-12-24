import { describe, expect, it, test } from 'vite-plus/test';
import { counted, formatDay, formatTime } from '@/home/format';
import { seededRandom } from '@/home/random';
import { isDaytime } from '@/home/site-files';
import { Computer } from '@/search/computer';
import { parseQuery } from '@/search/query';
import { addressIn, LOCALES, localeFor, localeIn, pageIn } from './locales';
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

test.each([
  ['zh-TW,zh;q=0.9,en;q=0.8', 'zh-TW'],
  ['zh-HK', 'zh-TW'],
  ['zh-Hant-MO', 'zh-TW'],
  ['zh-CN,zh;q=0.9', 'zh-CN'],
  ['zh-SG', 'zh-CN'],
  ['zh', 'zh-CN'],
  ['en-GB,en;q=0.9', 'en'],
  ['ja,zh-TW;q=0.5,en;q=0.8', 'en'],
  ['ja-JP', 'en'],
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
  const { common, docs, names } = textsIn(locale);
  const { t } = createI18n(locale);

  it('are the same ones as in the other languages, with the same things to fill in', () => {
    const texts = new Map(flat({ common, docs }).filter(([path]) => !path.endsWith('_one')));
    const others = new Map(flat({ common: textsIn('zh-TW').common, docs: textsIn('zh-TW').docs }));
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

test('one is not many in English', () => {
  const { t } = createI18n('en');
  expect([1, 2, 1200].map((n) => t('window.items', counted(n)))).toEqual(['1 item', '2 items', '1,200 items']);
  expect(createI18n('zh-TW').t('window.items', counted(1))).toBe('1 個項目');
});

test('dates look like those of a Windows in that language', () => {
  const evening = Date.UTC(2026, 11, 3, 21, 5);
  expect(formatTime(evening, 'zh-TW')).toBe('2026/12/3 21:05');
  expect(formatTime(evening, 'en')).toBe('12/3/2026 9:05 PM');
  expect(formatTime(Date.UTC(2026, 0, 3, 0, 5), 'en')).toBe('1/3/2026 12:05 AM');
  expect(formatDay('2026-12-03', 'zh-CN')).toBe('2026/12/3');
  expect(formatDay('2026-12-03', 'en')).toBe('Dec 3, 2026');
});

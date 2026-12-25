import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vite-plus/test';
import { LOCALES, type Locale } from '@/i18n/locales';
import { loadTexts, textsIn } from '@/i18n/texts';
import { wordsOf } from '@/changelog/parse';
import { answer, excerptOf, find } from './find';
import { entriesIn, pageIn } from './help';
import { PAGES, pageOf, paramOf, type PageId } from './pages';
import { renderPage, type Page } from './render';
import { comboOf, GROUPS, KEY_OF_CODE, isModifier, ROWS, SHORTCUT_OF } from './shortcuts';

await Promise.all(LOCALES.map(loadTexts));

const AROUND = { locale: 'zh-TW', copy: '複製' } as const;
const folderOf = (locale: Locale) => join(import.meta.dirname, '../locales', locale, 'docs');
const read = (locale: Locale, id: PageId) => readFileSync(join(folderOf(locale), `${id}.md`), 'utf8');
const pagesIn = (locale: Locale): Map<PageId, Page> =>
  new Map(PAGES.map((id) => [id, renderPage(read(locale, id), { ...AROUND, locale })]));
const entriesOf = (locale: Locale) => entriesIn(locale, (page) => read(locale, page));
/** How many there are of everything, which a translation does not change. */
const shapeOf = (pages: Map<PageId, Page>) =>
  [...pages].map(([id, { intro, body, sections }]) => {
    const count = (tag: string) => `${intro}${body}`.split(`<${tag}`).length - 1;
    return [id, sections.length, ...['p>', 'a href="http', 'a href="/', 'code', 'tr', 'li', 'div'].map(count)];
  });

describe.each(LOCALES)('the pages in %s', (locale) => {
  const pages = pagesIn(locale);

  test('have a file each, and every file is a page', () => {
    expect(readdirSync(folderOf(locale)).toSorted()).toEqual(PAGES.map((id) => `${id}.md`).toSorted());
    for (const [id, { title, summary, sections }] of pages) {
      expect(title).toBe(textsIn(locale).docs.pages[id]);
      expect(summary).not.toBe('');
      expect(sections.length).toBeGreaterThan(1);
      expect(new Set(sections.map((section) => section.id)).size).toBe(sections.length);
    }
  });

  test('have the same paragraphs, links, tables and commands as in the other languages', () => {
    expect(shapeOf(pages)).toEqual(shapeOf(pagesIn('zh-TW')));
  });

  test('have links that lead somewhere, in the same language', () => {
    for (const { intro, body } of pages.values()) {
      for (const [, address, section] of `${intro}${body}`.matchAll(/href="(\/[^"#]*)#?([^"]*)/g)) {
        expect(address.startsWith(`/${locale}/`), address).toBe(true);
        const path = address.slice(locale.length + 1);
        const [, name] = /^\/docs\/(\w+)$/.exec(path) ?? [];
        const page = name ? pageOf(name) : undefined;
        expect(path === '/changelog' || page, path).toBeTruthy();
        const ids = page ? pages.get(page)?.sections.map(({ id }) => id) : [];
        if (section) expect(ids).toContain(decodeURIComponent(section));
      }
    }
  });
});

test('the address of a page leads back to it', () => {
  for (const id of PAGES) expect(pageOf(paramOf(id))).toBe(id);
  expect(pageOf('nothing')).toBeUndefined();
});

test('a warning and a command come out as such', () => {
  const { body } = renderPage('# A\n\nB.\n\n## C\n\n> [!WARNING]\n> Look `out`.\n\n```\na > b\n```\n', AROUND);
  expect(body).toContain('class="callout warning"><p>Look <code>out</code>.</p>');
  expect(body).toContain('<code>a &gt; b</code></pre><button type="button">複製</button>');
});

test('the search finds titles before texts, and the part of a text around a word', async () => {
  const entries = await entriesOf('zh-TW');
  const [first] = find(entries, ['win+e']);
  expect(first.title).toBe('按 Win+E 也開 Arke');
  expect(find(entries, ['快速鍵'])[0]).toMatchObject({ page: 'keyboard', id: '' });
  const [command] = find(entries, ['restore-explorer']);
  expect(command.page).toBe('default');
  expect(excerptOf(command, ['restore-explorer'])).toContain('arke --restore-explorer');
  expect(excerptOf(first, ['win+e'])).toMatch(/^這是/);
  expect(command.text).not.toContain('複製');
  expect(answer(entries, ['qwxz'])).toMatchObject({ found: [], near: true });
});

/** Questions as people type them, and the page and the number of the section that answers them. */
const QUESTIONS: [Locale, string, PageId, number][] = [
  ['zh-TW', '怎麼移除', 'update', 2],
  ['zh-TW', '如何解除安裝', 'update', 2],
  ['zh-TW', '閃退', 'faq', 9],
  ['zh-TW', '資料夾打不開', 'default', 4],
  ['zh-TW', '右鍵選單很慢', 'faq', 6],
  ['zh-TW', '會不會有病毒', 'faq', 3],
  ['zh-TW', '關掉自動更新', 'update', 0],
  ['zh-TW', '找不到檔案', 'computer', 0],
  ['zh-CN', '怎么卸载', 'update', 2],
  ['en', 'how to uninstall', 'update', 2],
  ['en', 'crashes on startup', 'faq', 9],
  ['en', 'is it free', 'faq', 0],
  ['en', 'antivirus false positive', 'faq', 3],
  ['de', 'wie deinstallieren', 'update', 2],
  ['ja', 'アンインストール方法', 'update', 2],
  ['ko', '무료인가요', 'faq', 0],
  ['ru', 'как удалить', 'update', 2],
];

test.each(QUESTIONS)('in %s, "%s" leads to %s', async (locale, question, page, section) => {
  const { found } = answer(await entriesOf(locale), wordsOf(question));
  const wanted = renderPage(read(locale, page), { ...AROUND, locale }).sections[section].id;
  expect(found.slice(0, 3).map((entry) => `${entry.page}#${entry.id}`)).toContain(`${page}#${wanted}`);
});

test('the questions also name those that are answered on other pages', async () => {
  const { body, sections } = await pageIn('en', 'faq', (page) => read('en', page));
  expect(sections.at(-1)).toEqual({ id: 'elsewhere', title: 'Answered on other pages' });
  expect(body.match(/<a href="\/en\/docs\/\w+#[^"]+">/g)?.length).toBeGreaterThan(4);
});

test('a page is split before its first section', () => {
  const page = renderPage('# Title\n\nFirst `code`.\n\n## One two\n\nText.\n\n### Small\n\n## Three\n', AROUND);
  expect(page.title).toBe('Title');
  expect(page.summary).toBe('First code.');
  expect(page.body).toMatch(/^<h2 id="One-two"><a href="#One-two">One two<\/a><\/h2>/);
  expect(page.sections.map(({ id }) => id)).toEqual(['One-two', 'Three']);
});

test('no line breaks before a sign in French, and commands stay as they are', () => {
  const { body, sections } = renderPage('# A\n\nB.\n\n## Prêt ?\n\n« Oui » : 20 000 `a : b`\n', {
    ...AROUND,
    locale: 'fr',
  });
  expect(sections).toEqual([{ id: 'Prêt-?', title: 'Prêt\u202f?' }]);
  expect(body).toContain('<h2 id="Prêt-?"><a href="#Prêt-?">Prêt\u202f?</a></h2>');
  expect(body).toContain('«\u00a0Oui\u00a0»\u00a0: 20\u00a0000 <code>a : b</code>');
});

test('no line ends with a word of one letter in Polish', () => {
  const { body } = renderPage('# A\n\nB.\n\n## C\n\nPliki i 20 000 folderów (w oknie), 10 MB\n', {
    ...AROUND,
    locale: 'pl',
  });
  expect(body).toContain('Pliki i\u00a020\u00a0000 folderów (w\u00a0oknie), 10\u00a0MB');
});

test('every shortcut has its texts and its keys on the keyboard', () => {
  const ids = GROUPS.flatMap(({ shortcuts }) => shortcuts.map(({ id }) => id));
  expect(ids.toSorted()).toEqual(Object.keys(textsIn('zh-TW').docs.shortcuts).toSorted());
  const keys = new Set(KEY_OF_CODE.values());
  const combos = GROUPS.flatMap(({ shortcuts }) => shortcuts.flatMap((shortcut) => shortcut.keys));
  expect(SHORTCUT_OF.size).toBe(combos.length);
  for (const combo of combos) {
    const parts = combo.split('+');
    const held = new Set(parts.filter(isModifier));
    const [key] = parts.filter((part) => !isModifier(part));
    expect(keys, combo).toContain(key);
    expect(comboOf(held, key)).toBe(combo);
  }
});

test('every row of the keyboard is as wide as the others', () => {
  for (const row of ROWS) expect(row.reduce((sum, { width }) => sum + width, 0)).toBe(16);
});

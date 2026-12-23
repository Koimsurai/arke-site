import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vite-plus/test';
import texts from '@/locales/zh-TW/docs.json';
import { excerptOf, find } from './find';
import { PAGES, pageOf, paramOf } from './pages';
import { passagesOf, renderPage } from './render';
import { comboOf, GROUPS, KEY_OF_CODE, isModifier, ROWS, SHORTCUT_OF } from './shortcuts';

const folder = join(import.meta.dirname, '../locales/zh-TW/docs');
const pages = new Map(PAGES.map((id) => [id, renderPage(readFileSync(join(folder, `${id}.md`), 'utf8'))]));

test('every page has a file, and every file a page', () => {
  expect(readdirSync(folder).toSorted()).toEqual(PAGES.map((id) => `${id}.md`).toSorted());
  for (const [id, { title, summary, sections }] of pages) {
    expect(title).toBe(texts.pages[id]);
    expect(summary).not.toBe('');
    expect(sections.length).toBeGreaterThan(1);
    expect(new Set(sections.map((section) => section.id)).size).toBe(sections.length);
  }
});

test('the address of a page leads back to it', () => {
  for (const id of PAGES) expect(pageOf(paramOf(id))).toBe(id);
  expect(pageOf('nothing')).toBeUndefined();
});

test('links inside the documentation lead somewhere', () => {
  for (const { intro, body } of pages.values()) {
    for (const [, path, section] of `${intro}${body}`.matchAll(/href="(\/[^"#]*)#?([^"]*)/g)) {
      const [, name] = /^\/docs\/(\w+)$/.exec(path) ?? [];
      const page = name ? pageOf(name) : undefined;
      expect(path === '/changelog' || page, path).toBeTruthy();
      const ids = page ? pages.get(page)?.sections.map(({ id }) => id) : [];
      if (section) expect(ids).toContain(decodeURIComponent(section));
    }
  }
});

test('a warning and a command come out as such', () => {
  const { body } = renderPage('# A\n\nB.\n\n## C\n\n> [!WARNING]\n> Look `out`.\n\n```\na > b\n```\n');
  expect(body).toContain('class="callout warning"><p>Look <code>out</code>.</p>');
  expect(body).toContain('<code>a &gt; b</code></pre><button type="button">複製</button>');
});

test('the search finds titles before texts, and the part of a text around a word', () => {
  const entries = PAGES.flatMap((page) =>
    passagesOf(readFileSync(join(folder, `${page}.md`), 'utf8')).map((passage) => ({ page, ...passage })),
  );
  const [first] = find(entries, ['win+e']);
  expect(first.title).toBe('按 Win+E 也開 Arke');
  expect(find(entries, ['快速鍵'])[0]).toMatchObject({ page: 'keyboard', id: '' });
  const [command] = find(entries, ['restore-explorer']);
  expect(command.page).toBe('default');
  expect(excerptOf(command, ['restore-explorer'])).toContain('arke --restore-explorer');
  expect(excerptOf(first, ['win+e'])).toMatch(/^這是/);
  expect(command.text).not.toContain('複製');
  expect(find(entries, ['沒有這種東西'])).toEqual([]);
});

test('a page is split before its first section', () => {
  const page = renderPage('# Title\n\nFirst `code`.\n\n## One two\n\nText.\n\n### Small\n\n## Three\n');
  expect(page.title).toBe('Title');
  expect(page.summary).toBe('First code.');
  expect(page.body).toMatch(/^<h2 id="One-two"><a href="#One-two">One two<\/a><\/h2>/);
  expect(page.sections.map(({ id }) => id)).toEqual(['One-two', 'Three']);
});

test('every shortcut has its texts and its keys on the keyboard', () => {
  const ids = GROUPS.flatMap(({ shortcuts }) => shortcuts.map(({ id }) => id));
  expect(ids.toSorted()).toEqual(Object.keys(texts.shortcuts).toSorted());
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

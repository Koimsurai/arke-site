import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vite-plus/test';
import texts from '@/locales/zh-TW/docs.json';
import { PAGES, pageOf, paramOf } from './pages';
import { renderPage } from './render';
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
    for (const [, path] of `${intro}${body}`.matchAll(/href="(\/[^"#]*)/g)) {
      const [, name] = /^\/docs\/(\w+)$/.exec(path) ?? [];
      expect(path === '/changelog' || (name && pageOf(name)), path).toBeTruthy();
    }
  }
});

test('a page is split before its first section', () => {
  const page = renderPage('# Title\n\nFirst `code`.\n\n## One two\n\nText.\n\n### Small\n\n## Three\n');
  expect(page.title).toBe('Title');
  expect(page.summary).toBe('First code.');
  expect(page.body).toMatch(/^<h2 id="One-two">One two<\/h2>/);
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

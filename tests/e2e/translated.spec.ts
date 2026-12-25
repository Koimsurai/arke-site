import { expect, test, type Page } from '@playwright/test';
import { SERVICES } from '../../playwright.config';

// Reports come from people, not from robots.
test.use({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36' });

/** Changes the page the way Chrome does when it translates: every text is replaced by elements with another one. */
function translate() {
  const change = (root: Node) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walk.nextNode()) {
      const text = walk.currentNode as Text;
      const kept = text.parentElement?.closest('script, style, font, .notranslate, [translate=no]');
      if (text.data.trim() && !kept) texts.push(text);
    }
    for (const text of texts) {
      const font = document.createElement('font');
      font.textContent = `*${text.data}`;
      text.replaceWith(font);
    }
  };
  change(document.body);
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes)
      for (const node of addedNodes) if (node instanceof Element && node.localName !== 'font') change(node);
  }).observe(document.body, { childList: true, subtree: true });
}

/** Opens a page and collects what breaks on it. */
async function open(page: Page, path: string) {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.evaluate(translate);
  return errors;
}

test('the changelog can be searched while the browser translates it', async ({ page }) => {
  const errors = await open(page, '/en/changelog');
  await expect(page.locator('h1')).toHaveText('*Changelog');
  for (const words of ['thumb', 'thumbnails', 'tag', '']) {
    await page.locator('.changelog-search input').fill(words);
    await page.waitForTimeout(300);
  }
  await page.locator('.changelog-search input').fill('thumbnails');
  await expect(page.locator('.changelog output')).toContainText('changes');
  await expect(page.locator('.releases mark').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the docs can be searched while the browser translates them', async ({ page }) => {
  const errors = await open(page, '/en/docs/search');
  for (const query of ['report', 'report 2026', 'type:image']) {
    await page.locator('.try input').fill(query);
    await page.waitForTimeout(300);
  }
  await page.keyboard.press('Control+k');
  for (const words of ['tab', 'tabs', 'tag']) {
    await page.locator('.docs-finder input').fill(words);
    await page.waitForTimeout(200);
  }
  await expect(page.locator('.docs-finder mark').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the keyboard says what a key does while the browser translates it', async ({ page }) => {
  const errors = await open(page, '/en/docs/keyboard');
  for (const key of ['C', 'V', 'Q', 'T']) {
    await page
      .locator('.key', { has: page.getByText(new RegExp(`^\\*?${key}$`)) })
      .first()
      .hover();
    await page.waitForTimeout(100);
  }
  await expect(page.locator('.board-says .combo')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the first screen keeps its texts, and nobody is told when React has to start over', async ({ page, request }) => {
  // Before the scripts of the page run.
  await page.addInitScript(`addEventListener('readystatechange', () => {
    if (document.readyState === 'interactive') (${translate.toString()})();
  }, { capture: true, once: true });`);
  const recovered: string[] = [];
  page.on('console', (message) => message.type() === 'error' && recovered.push(message.text()));
  await page.goto('/en?translated');
  await page.waitForTimeout(3000);
  expect(recovered.join()).toContain('418');
  await expect(page.locator('#download text')).toHaveText('Download Arke');
  await expect(page.locator('#download font')).toHaveCount(0);
  await expect(page.locator('#title')).toHaveText('Arke');
  const all = (await (await request.get(`${SERVICES}/received`)).json()) as { body: string }[];
  expect(all.filter(({ body }) => body.includes('/en?translated'))).toEqual([]);
});

import { expect, test, type Page } from '@playwright/test';

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe('changelog', () => {
  test('all releases are there, and an old one can be linked to', async ({ page }) => {
    await page.goto('/changelog#0.13.0');
    const release = page.locator('section[id="0.13.0"]');
    await expect(release.getByRole('heading', { name: '新功能' })).toBeInViewport();
    await expect(page.locator('.bow-toc li.on')).toHaveText('0.13.0');
    await expect(page.locator('section[id="0.1.0"] li').first()).toBeAttached();
  });

  test('a search leaves only what it finds', async ({ page }) => {
    await page.goto('/changelog');
    // The other releases come after the page itself.
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    const box = page.getByRole('searchbox', { name: '搜尋更新紀錄' });
    await box.fill('縮圖');
    await expect(page.locator('.changelog output')).toHaveText(/^找到 \d+ 項$/);
    const found = Number((await page.locator('.changelog output').textContent())?.replace(/\D/g, ''));
    await expect(page.locator('.releases li')).toHaveCount(found);
    expect(await page.locator('.releases li').filter({ hasNotText: '縮圖' }).count()).toBe(0);
    await expect(page.locator('.releases mark').first()).toHaveText('縮圖');

    await box.fill('#515');
    await expect(page.locator('.releases li').filter({ hasNotText: '#515' })).toHaveCount(0);
    await box.fill('沒有這種改動');
    await expect(page.getByText('沒有符合的改動')).toBeVisible();
    await box.fill('');
    await expect(page.locator('.releases section:visible')).toHaveCount(
      await page.locator('.releases section').count(),
    );
  });

  test('the bow says what a line stands for and leads to its release', async ({ page }) => {
    await page.goto('/changelog');
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    const bow = await page.locator('.changelog-sky').boundingBox();
    if (!bow) throw new Error('no bow');
    // A little below its top, in the middle of the band.
    await page.mouse.move(bow.x + bow.width / 2, bow.y + 98 + (bow.height - 98) * 0.1);
    const version = (await page.locator('.changelog-pointed b').textContent()) ?? '';
    expect(version).toMatch(/^0\.\d+\.\d+$/);
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.locator(`section[id="${version}"] h2`)).toBeInViewport();
  });
});

test.describe('documentation', () => {
  test('every page opens from the list', async ({ page }) => {
    await page.goto('/docs');
    const menu = page.getByRole('navigation', { name: '說明的目錄' });
    const names = await menu.getByRole('link').allTextContents();
    expect(names.length).toBeGreaterThan(5);
    for (const name of names) {
      await menu.getByRole('link', { name, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(page).toHaveTitle(`${name} — Arke 說明`);
      await expect(menu.locator('a[aria-current="page"]')).toHaveText(name);
      expect(await page.locator('.article h2').count()).toBeGreaterThan(1);
    }
  });

  test('the pages lead on to one another', async ({ page }) => {
    await page.goto('/docs');
    await expect(page.locator('.docs-ends a')).toHaveCount(1);
    await page.locator('.docs-ends .next').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('設成預設的檔案總管');
    await page.locator('.docs-ends .previous').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('安裝');
    await page.goto('/docs/system');
    await page.locator('.article').getByRole('link', { name: '更新和移除' }).first().click();
    await expect(page.getByRole('heading', { level: 2, name: '移除 Arke' })).toBeInViewport();
  });

  test('the table of contents leads to a section and follows the reader', async ({ page }) => {
    await page.goto('/docs/faq');
    const names = page.locator('.docs-toc li');
    await expect(names).toHaveCount(await page.locator('.article h2').count());
    const title = (await names.nth(1).textContent()) ?? '';
    await names.nth(1).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeInViewport();
    await expect(page.locator('.docs-toc li.on')).toHaveText(title);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(names.last()).toHaveClass(/on/);
  });

  test('on a phone the list of pages opens from the bar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/docs/faq');
    const last = page.locator('.docs-menu ol li').last();
    await expect(last).toBeHidden();
    await page.getByRole('button', { name: '說明的目錄' }).click();
    const title = (await last.textContent()) ?? '';
    await last.getByRole('link').click();
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeInViewport();
    await expect(last).toBeHidden();
  });

  test('the search leads to sections, shortcuts and filters', async ({ page }) => {
    await page.goto('/docs');
    // The page listens once it is awake.
    await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
    await page.getByRole('button', { name: /搜尋說明/ }).click();
    const box = page.getByRole('combobox', { name: '搜尋說明' });
    const found = page.getByRole('option');
    await expect(found).toHaveCount(10);
    await box.fill('win+e');
    await expect(found.first()).toContainText('按 Win+E 也開 Arke');
    await box.press('Enter');
    await expect(box).toBeHidden();
    await expect(page.getByRole('heading', { level: 2, name: '按 Win+E 也開 Arke' })).toBeInViewport();

    await page.keyboard.press('Control+k');
    await box.fill('重新命名');
    await expect(found.first()).toContainText('F2');
    await box.fill('沒有這種東西');
    await expect(page.getByText('找不到「沒有這種東西」')).toBeVisible();
    await box.press('Escape');
    await expect(box).toBeHidden();
  });

  test('a page that does not exist says so', async ({ page }) => {
    const response = await page.goto('/docs/nothing');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('沒有這一頁');
  });

  test('the keyboard shows what the held keys do', async ({ page }) => {
    await page.goto('/docs/keyboard');
    const key = (name: string) => page.locator('.key').filter({ has: page.getByText(name, { exact: true }) });
    await expect(key('F')).toContainText('搜尋');
    await page.locator('.board').click({ position: { x: 5, y: 5 } });
    await page.keyboard.down('Control');
    await page.keyboard.down('Shift');
    await expect(key('F')).toContainText('搜全部');
    await page.keyboard.down('KeyP');
    await expect(page.locator('.board-says')).toContainText('找命令並執行');
    await page.keyboard.up('KeyP');
    await page.keyboard.up('Shift');
    await page.keyboard.up('Control');
    await page.getByRole('button', { name: 'Alt', exact: true }).click();
    await expect(key('C')).toContainText('複製');
    await expect(key('F')).not.toHaveClass(/used/);
  });

  test.describe('with a finger', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('a tapped key goes on showing what it does', async ({ page }) => {
      await page.goto('/docs/keyboard');
      await page
        .locator('.key')
        .filter({ has: page.getByText('K', { exact: true }) })
        .tap();
      await expect(page.locator('.board-says')).toContainText('搜尋整台電腦');
    });
  });

  test('examples of the search syntax can be tried', async ({ page }) => {
    await page.goto('/docs/search');
    const found = page.locator('.try output');
    await expect(found).toHaveText(/^找到/);
    for (const example of await page.locator('.filters button').allTextContents()) {
      await page.locator('.filters').getByRole('button', { name: example, exact: true }).click();
      await expect(page.locator('.try input')).toHaveValue(example);
      await expect(found, example).toHaveText(/^找到 [1-9]/);
    }
  });
});

test('the first page leads to the others and back', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await page.locator('.hero').getByRole('link', { name: '說明' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '安裝' })).toBeVisible();
  // The styles of the first page are still there. They must not reach the results of the search, which are a list.
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('option')).toHaveCount(10);
  const lefts = await page
    .getByRole('option')
    .evaluateAll((options) => options.map((option) => option.getBoundingClientRect().left));
  expect(new Set(lefts).size).toBe(1);
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: '更新紀錄', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: '更新紀錄' })).toBeVisible();
  await page.getByRole('link', { name: 'Arke 首頁' }).click();
  await expect(page.locator('#status')).toHaveText(/^7 /);
  expect(problems).toEqual([]);
});

test('all pages share one bow, which moves from page to page', async ({ page }) => {
  await page.goto('/docs');
  const beside = page.locator('.bow-toc.beside');
  // Here it waits out of the view.
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  await page.locator('#bow-stage').evaluate((bow) => bow.setAttribute('data-same', ''));
  await page.locator('.site-header').getByRole('link', { name: '更新紀錄' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '更新紀錄' })).toBeVisible();
  // It is over the title first, and beside the text once that is read.
  await expect(beside).not.toBeAttached();
  await page.evaluate(() => scrollTo(0, 1.5 * innerHeight));
  await expect(beside).toBeAttached();
  await page.getByRole('link', { name: 'Arke 首頁' }).click();
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await expect(page.locator('#bow-stage[data-same]')).toBeAttached();
});

test('nothing sticks out on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['/changelog', '/docs', '/docs/keyboard', '/docs/search', '/docs/system']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await fits(page), path).toBe(0);
  }
});

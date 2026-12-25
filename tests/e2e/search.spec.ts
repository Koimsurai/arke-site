import { expect, test, type Page } from '@playwright/test';

const show = (page: Page) => page.locator('.finder').evaluate((section) => section.scrollIntoView({ block: 'start' }));
const box = (page: Page) => page.getByRole('textbox', { name: '搜尋整台電腦' });
const count = async (page: Page) =>
  Number(((await page.locator('.finder-status').textContent()) ?? '').replace(/\D/g, ''));

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test('a word types itself, and stops for whoever types', async ({ page }) => {
  await show(page);
  await expect(box(page)).toHaveValue('禾光');
  await expect(page.locator('.found').first()).toContainText('禾光');
  await expect(page.locator('.found mark').first()).toHaveText('禾光');

  await page.reload();
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await show(page);
  await box(page).click();
  await page.keyboard.type('pdf');
  await page.waitForTimeout(2200);
  await expect(box(page)).toHaveValue('pdf');
});

test('the list follows each key', async ({ page }) => {
  await show(page);
  await box(page).fill('發票');
  const all = await count(page);
  await box(page).pressSequentially(' 2026');
  const fewer = await count(page);
  expect(fewer).toBeGreaterThan(0);
  expect(fewer).toBeLessThan(all);
  await box(page).fill('沒有這個檔案');
  await expect(page.locator('.finder-list')).toContainText('沒有符合的項目');
  await page.locator('.finder').getByRole('button', { name: '清除' }).click();
  await expect(box(page)).toHaveValue('');
  await expect(box(page)).toBeFocused();
  await box(page).fill('沒有這個檔案');
  await page.keyboard.press('Escape');
  await expect(box(page)).toHaveValue('');
  await expect(page.locator('.prompt')).toBeVisible();
  await expect(page.locator('.finder-status')).toHaveText('整台電腦 100,000 項 · 即時更新');
});

test('results can be walked through and scrolled', async ({ page }) => {
  await show(page);
  await box(page).fill('發票');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.found.selected')).toHaveAttribute('data-at', '1');
  // While the rows still come in, Playwright would scroll the page to get at them.
  await expect
    .poll(() => page.locator('.finder-rows').evaluate((rows) => rows.getAnimations({ subtree: true }).length))
    .toBe(0);
  await page.locator('.found').nth(4).click();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.found.selected')).toHaveAttribute('data-at', '5');
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowDown');
  await expect(page.locator('.found.selected')).toBeInViewport({ ratio: 1 });

  const list = page.locator('.finder-list');
  await list.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(page.locator('.found').last()).toHaveAttribute('data-at', String((await count(page)) - 1));
  expect(await page.locator('.found').count()).toBeLessThan(40);
});

test('every example finds something', async ({ page }) => {
  await show(page);
  const examples = page.locator('.examples button');
  for (let i = 0; i < (await examples.count()); i++) {
    await examples.nth(i).click();
    await expect(box(page)).toHaveValue((await examples.nth(i).locator('code').textContent()) ?? '');
    expect(await count(page)).toBeGreaterThan(10);
  }
});

test('nothing sticks out on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await show(page);
  await box(page).fill('發票');
  await expect(page.locator('.found').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

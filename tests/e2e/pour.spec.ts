import { expect, test, type Page } from '@playwright/test';

const show = (page: Page, selector: string) =>
  page.locator(selector).evaluate((section) => section.scrollIntoView({ block: 'start' }));

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test('pasting starts by itself, runs at its real speed and leaves a list that works', async ({ page }) => {
  const arke = page.locator('[data-racer=arke]');
  const dialog = page.locator('.dialog');
  await expect(arke.locator('.list')).toContainText('這個資料夾是空的');
  await expect(dialog).toBeHidden();
  await show(page, '.pour');
  await expect(dialog).toBeVisible();
  const start = Date.now();
  await expect(arke).toHaveClass(/done/);
  const took = (Date.now() - start) / 1000;
  expect(took).toBeGreaterThan(6);
  expect(took).toBeLessThan(9);
  await expect(arke.locator('.time')).toHaveText('7.1');
  await expect(arke.locator('.foot')).toHaveText('20,034 個項目');

  // Arke is finished and can be used while File Explorer is still busy.
  await expect(dialog).toContainText(/1\d% 已完成/);
  const list = arke.locator('.list');
  const first = await list.locator('.poured').first().textContent();
  await list.evaluate((element) => element.scrollTo(0, 26 * 5000));
  await expect(list.locator('.poured').first()).not.toHaveText(first ?? '');
  await list.locator('.poured').nth(2).click();
  await expect(list.locator('.selected')).toHaveCount(1);
});

test('a task waits for its own keys', async ({ page }) => {
  await show(page, '.pour');
  await page.locator('button.task').nth(3).click();
  await expect(page.locator('.go')).toContainText('Shift+Delete');
  await expect(page.locator('[data-racer=arke] .foot')).toHaveText('20,034 個項目');
  await page.keyboard.press('Control+v');
  await page.keyboard.press('Delete');
  await page.waitForTimeout(1200);
  await expect(page.locator('[data-racer=arke] .time')).toHaveText('0.0');
  await page.keyboard.press('Shift+Delete');
  await expect(page.locator('[data-racer=arke]')).toHaveClass(/done/);
  await expect(page.locator('[data-racer=arke] .list')).toContainText('這個資料夾是空的');
  // None of these keys reached the first screen.
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test('the progress window follows to the corner and can be closed', async ({ page }) => {
  const dialog = page.locator('.dialog');
  await show(page, '.pour');
  await expect(dialog).toBeVisible();
  await show(page, '.hero');
  await expect(dialog).toHaveClass(/following/);
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await dialog.getByRole('button', { name: '關閉' }).click();
  await expect(dialog).toBeHidden();
});

test('reduced motion shows the result at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await show(page, '.pour');
  await expect(page.locator('[data-racer=explorer] .time')).toHaveText('41.6');
  await expect(page.locator('.dialog')).toBeHidden();
});

test('a phone held sideways starts it too', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await show(page, '.pour');
  await expect(page.locator('[data-racer=arke] .time')).not.toHaveText('0.0');
});

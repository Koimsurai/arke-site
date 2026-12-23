import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/moons');
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test('the race starts once it is in view and runs at its real speed', async ({ page }) => {
  const arke = page.locator('[data-racer=arke]');
  const explorer = page.locator('[data-racer=explorer]');
  await expect(arke.locator('.time')).toHaveText('0.0');
  await page.locator('.speed').evaluate((section) => section.scrollIntoView());
  const start = Date.now();
  await expect(arke).toHaveClass(/done/);
  const took = (Date.now() - start) / 1000;
  expect(took).toBeGreaterThan(6);
  expect(took).toBeLessThan(10);
  await expect(arke.locator('.time')).toHaveText('7.1');
  await expect(arke.locator('.files')).toHaveText('20,034');
  await expect(explorer).not.toHaveClass(/done/);
});

test('picking a task in the list runs that one', async ({ page }) => {
  await page.locator('button.task').nth(4).click();
  await expect(page.locator('.speed h2')).toHaveText('把裝了 20,034 個檔案的資料夾丟進資源回收筒');
  await expect(page.locator('[data-racer=explorer]')).toHaveClass(/done/);
  await expect(page.locator('[data-racer=arke] .time')).toHaveText('0.1');
  await expect(page.locator('[data-racer=explorer] .time')).toHaveText('1.5');
});

test('keys do not touch the first screen when it is out of sight', async ({ page }) => {
  await page.locator('.speed').evaluate((section) => section.scrollIntoView());
  await expect(page.locator('.speed')).toBeInViewport({ ratio: 0.99 });
  await page.waitForTimeout(200);
  await page.keyboard.press('Delete');
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test('reduced motion shows the result at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('[data-racer=arke] .time')).toHaveText('7.1');
  await expect(page.locator('[data-racer=explorer] .time')).toHaveText('41.6');
});

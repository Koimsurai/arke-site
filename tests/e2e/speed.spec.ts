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
  await show(page, '.speed');
  await expect(dialog).toBeVisible();
  const start = Date.now();
  const names = arke.locator('.poured');
  const early = await names.allTextContents();
  await expect(arke).toHaveClass(/done/);
  const took = (Date.now() - start) / 1000;
  // The names in view stay where they are while thousands more arrive, or the list would flicker.
  expect(early.length).toBeGreaterThan(5);
  expect((await names.allTextContents()).slice(0, early.length)).toEqual(early);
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

/** How much of its bar in the table a program has. */
const barOf = (page: Page, task: string, racer: string) =>
  page
    .locator(`[data-task=${task}] [data-lane=${racer}]`)
    .evaluate((bar) => Number(getComputedStyle(bar).getPropertyValue('--done') || 1));

test('a row of the table starts its task, and its bars grow meanwhile', async ({ page }) => {
  await show(page, '.speed');
  // From down here the windows are out of sight, so the page goes back to them.
  await page.locator('.note').evaluate((note) => note.scrollIntoView({ block: 'start' }));
  await page.locator('button.task').nth(3).click();
  await expect(page.locator('.speed h2')).toBeInViewport();
  await expect(page.locator('[data-racer=arke]')).toHaveClass(/done/);
  // Arke's folder is gone and what was beside it stays; File Explorer still has its folder.
  await expect(page.locator('[data-racer=arke] .foot')).toHaveText('3 個項目');
  await expect(page.locator('[data-racer=explorer] .foot')).toHaveText('4 個項目');
  expect(await barOf(page, 'erase', 'arke')).toBe(1);
  expect(await barOf(page, 'erase', 'explorer')).toBeLessThan(0.9);
  // Only the row of the task that runs changes.
  expect(await barOf(page, 'copy', 'explorer')).toBe(1);
  await page.locator('button.task').nth(4).click();
  await expect(page.locator('[data-racer=explorer]')).toHaveClass(/done/);
  expect(await barOf(page, 'erase', 'explorer')).toBe(1);
});

test('a finished task starts again with its own keys only', async ({ page }) => {
  await show(page, '.speed');
  await page.locator('button.task').nth(4).click();
  const time = page.locator('[data-racer=explorer] .time');
  await expect(time).toHaveText('1.5');
  // The files that rose are out of the way three seconds later.
  await page.waitForTimeout(5500);
  await page.keyboard.press('Control+v');
  await page.keyboard.press('Shift+Delete');
  await page.waitForTimeout(400);
  await expect(time).toHaveText('1.5');
  await page.keyboard.press('Delete');
  await expect(time).not.toHaveText('1.5');
  await expect(time).toHaveText('1.5');
  // None of these keys reached the first screen.
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test('the progress window stays on its own screen and can be closed', async ({ page }) => {
  const dialog = page.locator('.dialog');
  await show(page, '.speed');
  await expect(dialog).toBeVisible();
  await show(page, '.finder');
  await expect(dialog).not.toBeInViewport();
  await show(page, '.speed');
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await dialog.getByRole('button', { name: '關閉' }).click();
  await expect(dialog).toBeHidden();
});

test('reduced motion shows the result at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await show(page, '.speed');
  await expect(page.locator('[data-racer=explorer] .time')).toHaveText('41.6');
  await expect(page.locator('.dialog')).toBeHidden();
});

for (const [width, height, tallest] of [
  [1440, 900, 900],
  [390, 844, 1040],
]) {
  test(`the windows keep their size at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await show(page, '.speed');
    await expect(page.locator('[data-racer=arke] .files')).toHaveText(/^[1-9]\d?,/);
    const sizes = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
      const [section, arke, explorer] = ['.speed', '[data-racer=arke] .frame', '[data-racer=explorer] .frame'].map(box);
      return {
        section: section?.height ?? 0,
        frames: [arke?.height, explorer?.height],
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(sizes.section).toBeLessThanOrEqual(tallest);
    expect(sizes.frames[0]).toBeLessThan(340);
    expect(sizes.frames[1]).toBe(sizes.frames[0]);
    expect(sizes.overflow).toBeLessThanOrEqual(0);
  });
}

test('a phone held sideways starts it too', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await show(page, '.speed');
  await expect(page.locator('[data-racer=arke] .time')).not.toHaveText('0.0');
});

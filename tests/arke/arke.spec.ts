import { expect, test } from '@playwright/test';
import { pretendGraphicsCard } from '../e2e/graphics';

test('the real Arke starts, draws its window and tells the page what happens in it', async ({ page }, info) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.text().startsWith('Arke:') && problems.push(message.text()));

  // Only Arke is drawn.
  await pretendGraphicsCard(page, { draw: false });
  await page.addInitScript(() => {
    for (const [name, value] of Object.entries({ hardwareConcurrency: 8, deviceMemory: 8 })) {
      Object.defineProperty(navigator, name, { value });
    }
    Object.defineProperty(GPUAdapterInfo.prototype, 'isFallbackAdapter', { value: false });
  });
  await page.goto('/zh-TW');
  await expect(page.locator('#sky')).toHaveAttribute('width');
  await page.waitForTimeout(3000);
  for (const x of [300, 320, 340]) await page.mouse.move(x, 200);

  const state = () => page.evaluate(() => document.querySelector('#arke-window')?.className);
  await expect.poll(async () => problems[0] ?? (await state()), { timeout: 90_000 }).toBe('on');
  await expect(page.locator('#window')).toHaveClass(/\breal\b/);
  await page.waitForTimeout(2000);
  const window = page.locator('#arke-window');
  const picture = await window.screenshot({ path: info.outputPath('started.png') });
  // Without files and text in it the picture would be much smaller.
  expect(picture.length).toBeGreaterThan(100_000);

  // The files are the page, so it is gone with them and comes back with them.
  const hero = page.locator('.hero');
  await expect(hero).not.toHaveClass(/can-undo/);
  await window.click({ position: { x: 540, y: 450 } });
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Delete');
  await expect(hero).toHaveClass(/can-undo/, { timeout: 30_000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: info.outputPath('deleted.png') });
  await page.keyboard.press('Control+z');
  await expect(hero).not.toHaveClass(/can-undo/, { timeout: 30_000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: info.outputPath('back.png') });
  expect(problems).toEqual([]);
});

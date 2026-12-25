import { expect, test, type Locator, type Page } from '@playwright/test';

const show = (page: Page) => page.locator('.desk').evaluate((section) => section.scrollIntoView({ block: 'start' }));
const pane = (page: Page, side: number) => page.locator(`[data-pane="${side}"]`);
const files = (page: Page, side: number) => pane(page, side).getByRole('option');
const tab = (page: Page, name: string) => page.locator('.desk-tabs').getByRole('button', { name });
const look = (page: Page) => page.locator('.look-card');

async function drag(page: Page, what: Locator, to: Locator, at = 0.5) {
  const [from, target] = [await what.boundingBox(), await to.boundingBox()];
  if (!from || !target) throw new Error('nothing to drag');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width * at, target.y + target.height / 2, { steps: 8 });
}

/** Goes there and stops what the page shows by itself. */
async function open(page: Page) {
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await show(page);
  await page.locator('.desk h2').click();
}

test('the first visit shows how it goes', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await show(page);
  await expect(page.locator('[data-pane]')).toHaveCount(2);
  await expect(files(page, 1)).toHaveCount(1);
  await expect(look(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(look(page)).toBeHidden();
});

test('what moves by itself scrolls with the page, and what is held stays with the pointer', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: '把照片拖到另一邊' }).click();
  const ghost = page.locator('.desk-ghost');
  await expect(ghost.locator('img')).toBeVisible();
  const [before, after] = await ghost.evaluate((element) => {
    const placeInScreen = () => {
      const screen = element.closest('.desk')?.getBoundingClientRect();
      return Math.round(element.getBoundingClientRect().top - (screen?.top ?? 0));
    };
    const place = placeInScreen();
    scrollBy({ top: -180, behavior: 'instant' });
    return [place, placeInScreen()];
  });
  expect(after).toBe(before);
  await expect(files(page, 1)).toHaveCount(1);

  await show(page);
  await drag(page, files(page, 0).first(), pane(page, 1));
  const top = (await ghost.boundingBox())?.y;
  await page.evaluate(() => scrollBy({ top: -60, behavior: 'instant' }));
  expect((await ghost.boundingBox())?.y).toBe(top);
  await page.mouse.up();
});

test('a tab dragged to the right half opens beside the other one', async ({ page }) => {
  await open(page);
  await drag(page, tab(page, '精選'), page.locator('.desk-main'), 0.75);
  await expect(page.locator('.desk-drop')).toHaveText('放開即可並排開啟「精選」');
  await page.mouse.up();
  await expect(page.locator('[data-pane]')).toHaveCount(2);
  await expect(pane(page, 1)).toContainText('把檔案拖進來');
  await expect(page.locator('.desk-tabs .desk-tab')).toHaveCount(2);
  await pane(page, 1).getByRole('button', { name: '取消分割' }).click();
  await expect(page.locator('.desk-tabs .desk-tab')).toHaveCount(3);

  // Let go over the tabs again and nothing happens.
  await drag(page, tab(page, '精選'), tab(page, '桌布'));
  await page.mouse.up();
  await expect(page.locator('[data-pane]')).toHaveCount(1);
});

test('a tab opens with the keys', async ({ page }) => {
  await open(page);
  for (const [key, name] of [
    ['Space', '精選'],
    ['Enter', '桌布'],
  ]) {
    await tab(page, name).press(key);
    await expect(tab(page, name)).toHaveClass(/on/);
  }
});

test('files move between the panes, and onto a tab', async ({ page }) => {
  await open(page);
  await drag(page, tab(page, '精選'), page.locator('.desk-main'), 0.75);
  await page.mouse.up();
  await files(page, 0).nth(1).click();
  await files(page, 0)
    .nth(2)
    .click({ modifiers: ['Shift'] });
  await expect(pane(page, 0)).toContainText('已選取 2 個');
  await drag(page, files(page, 0).nth(1), pane(page, 1));
  await expect(page.locator('.desk-ghost')).toContainText('移動到「精選」');
  await page.mouse.up();
  await expect(files(page, 0)).toHaveCount(4);
  await expect(files(page, 1)).toHaveCount(2);
  await drag(page, files(page, 1).first(), tab(page, '桌布'));
  await page.mouse.up();
  await expect(files(page, 1)).toHaveCount(1);
});

test('Quick Look opens with the space bar and follows the arrows', async ({ page }) => {
  await open(page);
  await files(page, 0).first().click();
  // Only around the keys: Playwright scrolls by itself when something still covers what it clicks.
  const scrolled = await page.evaluate(() => scrollY);
  await page.keyboard.press('Space');
  await expect(look(page)).toBeVisible();
  await expect(look(page)).toContainText('秋天的湖.webp');
  await expect(look(page)).toContainText('1 / 6');
  await page.keyboard.press('ArrowRight');
  await expect(look(page)).toContainText('草原.webp');
  expect(await page.evaluate(() => scrollY)).toBe(scrolled);
  await look(page).getByRole('button', { name: '下一個' }).click();
  await expect(look(page).getByRole('img', { name: '雪山' })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(look(page)).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(files(page, 0).nth(3)).toHaveAttribute('aria-selected', 'true');
  await files(page, 0).nth(4).dblclick();
  await expect(look(page)).toContainText('外海.webp');
});

test('the lines below do it by themselves', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: '把照片拖到另一邊' }).click();
  await expect(files(page, 1)).toHaveCount(1);
  await page.getByRole('button', { name: '選一張按空白鍵' }).click();
  await expect(look(page)).toBeVisible();
});

test('the page never gets wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  for (const screen of ['.desk', '.get']) {
    await page.locator(screen).evaluate((section) => section.scrollIntoView());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  }
});

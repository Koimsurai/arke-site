import { expect, test, type Locator, type Page } from '@playwright/test';

const row = (page: Page, index: number) => page.locator('.row').nth(index);
const status = (page: Page) => page.locator('#status');
const title = (page: Page) => page.locator('#title');

/** Presses `target` in the middle and moves the pointer by (x, y) without letting go. */
async function dragBy(page: Page, target: Locator, x: number, y: number) {
  const box = await target.boundingBox();
  if (!box) throw new Error('nothing to drag');
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + x, from.y + y, { steps: 10 });
}

let problems: string[];

test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  await page.goto('/');
  await expect(status(page)).toHaveText(/^7 /);
});

test.afterEach(() => {
  expect(problems).toEqual([]);
});

test('files and the things on the page point at each other', async ({ page }) => {
  await row(page, 0).hover();
  await expect(page.locator('#marker')).toHaveClass(/on/);
  await page.locator('#download .fill').hover();
  await expect(page.locator('.row.hover')).toHaveText(/^下載 Arke\.exe/);
});

test('deleting a file removes that part of the page, and undo brings it back', async ({ page }) => {
  await expect(page.locator('#undo')).toBeHidden();
  await row(page, 0).click();
  await page.click('#delete');
  await expect(title(page)).toBeHidden();
  await expect(page.locator('.row.selected')).toHaveText(/^永遠不卡/);
  await page.locator('#undo .fill').click();
  await expect(title(page)).toBeVisible();
  await expect(page.locator('#undo')).toBeHidden();
});

test('the right-click menu works like the one in Arke', async ({ page }) => {
  const menu = page.locator('.menu');
  await row(page, 1).click({ button: 'right' });
  await menu.getByText('刪除').click();
  await expect(page.locator('#tagline')).toBeHidden();
  await expect(menu).toBeHidden();
  await page.locator('#list').click({ button: 'right', position: { x: 300, y: 260 } });
  await menu.getByText('復原').click();
  await expect(page.locator('#tagline')).toBeVisible();
  await row(page, 1).click({ button: 'right' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('folders open and close', async ({ page }) => {
  await page.click('#preview-toggle');
  await expect(page.locator('.preview')).toBeHidden();
  await page.click('#preview-toggle');
  await expect(page.locator('.preview')).toBeVisible();
  await row(page, 4).click();
  await page.keyboard.press('Enter');
  await expect(status(page)).toHaveText(/^100,000 /);
  await page.click('#up');
  await expect(status(page)).toHaveText(/^7 /);
  await page.click('#back');
  await expect(status(page)).toHaveText(/^100,000 /);
  await page.click('[data-place="documents"]');
  await expect(status(page)).toHaveText(/^4 /);
  // Folders of Windows stay where they are.
  await page.click('[data-place="user"]');
  await page.locator('.row', { hasText: '桌面' }).click();
  await expect(page.locator('#delete')).toBeDisabled();
});

test('files are cut, pasted and deleted, and come back', async ({ page }) => {
  await page.click('[data-place="documents"]');
  await row(page, 0).click();
  const name = (await row(page, 0).locator('.name').textContent()) ?? '';
  const file = page.locator('.row', { hasText: name });
  await page.keyboard.press('Control+x');
  await expect(row(page, 0)).toHaveClass(/cut/);
  await page.click('[data-place="downloads"]');
  await page.focus('#list');
  await page.keyboard.press('Control+v');
  await expect(page.locator('.row.selected')).toContainText(name);
  await page.keyboard.press('Delete');
  await expect(file).toHaveCount(0);

  await page.click('[data-place="bin"]');
  await file.click({ button: 'right' });
  await page.locator('.menu').getByText('還原', { exact: true }).click();
  await expect(status(page)).toHaveText(/^0 /);
  for (let i = 0; i < 3; i++) await page.keyboard.press('Control+z');
  await page.click('[data-place="documents"]');
  await expect(file).toBeVisible();
});

test('the keys go on in the list after a menu', async ({ page }) => {
  await page.click('[data-place="documents"]');
  await row(page, 0).click({ button: 'right' });
  await page.locator('.menu').getByRole('menuitem', { name: '複製', exact: true }).click();
  await page.keyboard.press('Control+v');
  await expect(page.locator('.row.selected')).toContainText('(2)');

  await row(page, 0).click();
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');
  await expect(page.locator('.row.selected')).toHaveCount(3);
  await page.keyboard.press('Shift+ArrowUp');
  await expect(page.locator('.row.selected')).toHaveCount(2);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.row.selected')).toHaveCount(1);
  await expect(row(page, 2)).toHaveClass(/selected/);

  await row(page, 0).click({ button: 'right' });
  await expect(page.locator('#menu .menu')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#menu .menu')).toHaveCount(0);
});

test('what a search from Home finds can be deleted', async ({ page }) => {
  await page.click('[data-place="documents"]');
  const name = (await row(page, 0).locator('.name').textContent()) ?? '';
  await page.click('[data-place="home"]');
  await page.locator('#search').fill(name);
  const file = page.locator('.row', { hasText: name });
  await file.click();
  await page.locator('#list').press('Delete');
  await expect(file).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(file).toHaveCount(1);
});

test('a new folder gets its name and takes files that are dragged to it', async ({ page }) => {
  await page.click('[data-place="documents"]');
  await page.locator('#list').click({ button: 'right', position: { x: 300, y: 260 } });
  await page.locator('.menu').getByText('新增', { exact: true }).hover();
  await page.locator('.menu.sub').getByText('資料夾').click();
  await page.keyboard.type('2027');
  await page.keyboard.press('Enter');
  const folder = page.locator('.row', { hasText: '2027' });
  await expect(folder).toHaveClass(/selected/);
  const [from, to] = await Promise.all([row(page, 2).boundingBox(), folder.boundingBox()]);
  if (!from || !to) throw new Error('nothing to drag');
  await page.mouse.move(from.x + 80, from.y + 15);
  await page.mouse.down();
  await page.mouse.move(to.x + 120, to.y + 15, { steps: 6 });
  await expect(page.locator('#ghost')).toContainText('移動到「2027」');
  await page.mouse.up();
  await expect(folder).toContainText('1 個');
  await folder.dblclick();
  await expect(status(page)).toHaveText(/^1 /);
});

test('what is dragged stays under the pointer when the page scrolls', async ({ page }) => {
  const scroll = () => page.evaluate(() => scrollBy({ top: 40, behavior: 'instant' }));
  const top = async (selector: string) => Math.round((await page.locator(selector).boundingBox())?.y ?? NaN);
  await dragBy(page, row(page, 0), 60, 40);
  const file = await top('#ghost');
  await scroll();
  await expect.poll(() => top('#ghost')).toBe(file);
  await page.keyboard.press('Escape');
  await page.mouse.up();

  await dragBy(page, title(page), 30, -20);
  const part = await top('#title');
  await scroll();
  await expect.poll(() => top('#title')).toBe(part);
  await page.mouse.up();
});

test('a tab shows two folders, and files go from one to the other', async ({ page }) => {
  const [left, right] = [page.locator('.window .main').nth(0), page.locator('.window .main').nth(1)];
  await page.click('[data-place="documents"]');
  await left.locator('[data-do="split"]').click();
  await page.click('[data-place="desktop"]');
  await expect(right).toHaveClass(/active/);
  await expect(left.locator('.path b')).toHaveText('文件');
  await expect(right.locator('.path b')).toHaveText('桌面');
  const before = await right.locator('.row').count();
  await left
    .locator('.row')
    .nth(0)
    .dragTo(right.locator('.status'), { targetPosition: { x: 20, y: -60 }, force: true });
  await expect(right.locator('.row')).toHaveCount(before + 1);
  await right.locator('.list').click({ position: { x: 100, y: 300 } });
  await right.locator('[data-do="split"]').click();
  await expect(right).toBeHidden();
  await expect(left.locator('.path b')).toHaveText('桌面');
});

test('views, the order and the settings are kept', async ({ page }) => {
  const menu = page.locator('.menu');
  await page.click('[data-workspace="photos"]');
  await page.locator('.main [data-do="view"]').first().click();
  await menu.getByText('相片').click();
  await expect(page.locator('.row img').first()).toBeVisible();
  await page.click('[data-place="documents"]');
  await expect(page.locator('#list')).toHaveAttribute('data-view', 'details');
  await page.click('#back');
  await expect(page.locator('#list')).toHaveAttribute('data-view', 'photos');
  await page.click('[data-do="settings"]');
  await menu.getByText('顯示副檔名').click();
  await expect(row(page, 0)).not.toContainText('.');
});

test('the shelf collects files from several folders', async ({ page }) => {
  for (const place of ['documents', 'downloads']) {
    await page.click(`[data-place="${place}"]`);
    await row(page, 0).click();
    await page.keyboard.press('Control+Shift+a');
  }
  await page.click('[data-place="desktop"]');
  const before = await page.locator('.row').count();
  await page.click('#shelf');
  await page.locator('.menu').getByText('複製到這裡').click();
  await expect(page.locator('.row')).toHaveCount(before + 2);
  await expect(page.locator('.row.selected')).toHaveCount(2);
});

test('Quick Look opens with the space bar and follows the selection', async ({ page }) => {
  const card = page.locator('#look');
  await page.click('[data-place="documents"]');
  await row(page, 0).click();
  await page.keyboard.press('Space');
  await expect(card).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(card.locator('.preview-name')).toHaveText((await row(page, 1).locator('.name').textContent()) ?? '');
  await page.keyboard.press('Escape');
  await expect(card).toBeHidden();
});

test('the window can be maximized, and closed like everything else', async ({ page }) => {
  const panel = page.locator('#window');
  await page.click('[data-caption="max"]');
  await expect(async () => expect((await panel.boundingBox())?.width).toBe(1416)).toPass();
  await page.click('[data-caption="max"]');
  await expect(async () => expect((await panel.boundingBox())?.width).toBe(1200)).toPass();
  await page.click('[data-caption="close"]');
  await expect(panel).toBeHidden();
  await page.locator('#undo .fill').click();
  await expect(panel).toBeVisible();
});

test('favourites open in the tab that is shown', async ({ page }) => {
  const tabs = page.locator('#tabs [data-tab]');
  const lit = page.locator('#tabs .on');
  await page.click('[data-place="downloads"]');
  await expect(page.locator('#favorites .on')).toHaveText('下載');
  await expect(lit).toHaveText('下載');
  await expect(tabs).toHaveText(['下載', '彩虹', '設計稿']);

  // Each tab has its own way back.
  await tabs.nth(2).click();
  await expect(page.locator('#back')).toBeDisabled();
  await tabs.nth(0).click();
  await page.click('#back');
  await expect(status(page)).toHaveText(/^7 /);
  await expect(page.locator('#favorites .on')).toHaveCount(0);

  await page.click('[data-place="desktop"]', { modifiers: ['Control'] });
  await expect(tabs).toHaveText(['arke.page', '桌面', '彩虹', '設計稿']);
  await expect(lit).toHaveText('arke.page');
  await page.click('[data-place="documents"]', { button: 'middle' });
  await expect(tabs).toHaveCount(5);
  await tabs.nth(1).click({ button: 'middle' });
  await expect(tabs).toHaveText(['arke.page', '桌面', '彩虹', '設計稿']);
  // Closing the tab that is shown brings up the next one; the last one cannot be closed.
  for (const next of ['桌面', '彩虹', '設計稿']) {
    await page.locator('#tabs .on + .close').click();
    await expect(lit).toHaveText(next);
  }
  await expect(page.locator('#tabs .close')).toHaveCount(0);
});

test('a workspace has its own tabs and is left as it was', async ({ page }) => {
  const tabs = page.locator('#tabs [data-tab]');
  const heading = page.locator('#workspace');
  const menu = page.locator('#menu');
  await expect(heading).toHaveText('工作');
  await tabs.nth(1).click();
  await page.locator('#list').evaluate((list) => list.scrollTo(0, 32 * 400));
  await page.locator('.row[data-row="402"]').click();
  const selected = (await page.locator('.row.selected .name').textContent()) ?? '';

  await page.click('[data-workspace="photos"]');
  await expect(heading).toHaveText('照片');
  await expect(tabs).toHaveText(['京都 2026-11', '家人']);
  await expect(status(page)).toHaveText('4 個項目');
  await page.click('[data-workspace="work"]');
  await expect(page.locator('#tabs .on')).toHaveText('彩虹');
  await expect(page.locator('.row.selected .name')).toHaveText(selected);

  // On the workspace that is open, a click brings up the list of all.
  await page.click('[data-workspace="work"]');
  await expect(menu.locator('button')).toHaveText(['工作3 個分頁', '照片2 個分頁', '個人2 個分頁']);
  await page.click('[data-workspace="work"]');
  await expect(menu).toBeHidden();
  await heading.click();
  await menu.getByText('個人').click();
  await expect(menu).toBeHidden();
  await expect(tabs).toHaveText(['食譜', '下載']);
  // Whoever takes hold of the title gets to see its file.
  await dragBy(page, title(page), 20, -10);
  await page.mouse.up();
  await expect(status(page)).toHaveText(/^7 /);
});

test('a deleted folder leaves the tabs of all workspaces', async ({ page }) => {
  await page.click('[data-workspace="photos"]');
  await expect(status(page)).toHaveText('4 個項目');
  await page.click('[data-workspace="work"]');
  await row(page, 4).click();
  await page.click('#delete');
  await expect(page.locator('#tabs [data-tab]')).toHaveText(['arke.page', '設計稿']);
  await page.keyboard.press('Control+z');
  await expect(page.locator('#tabs [data-tab]')).toHaveText(['arke.page', '彩虹', '設計稿']);
});

test('renaming a file changes the page while typing', async ({ page }) => {
  await page.click('#rename');
  await page.keyboard.type('Hello, 世界');
  await expect(title(page)).toHaveText('Hello, 世界');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Control+z');
  await expect(title(page)).toHaveText('Arke');

  await row(page, 2).click();
  await page.keyboard.press('F2');
  await page.keyboard.type('Download');
  await expect(page.locator('#download tspan')).toHaveText('Download');
  await page.keyboard.press('Escape');
  await expect(page.locator('#download tspan')).toHaveText('下載 Arke');
});

test('renaming goes on when the window changes its size', async ({ page }) => {
  await row(page, 1).click();
  await page.keyboard.press('F2');
  await page.keyboard.type('Hello');
  await page.setViewportSize({ width: 390, height: 500 });
  await expect(page.locator('#window .side')).toBeHidden();
  await page.keyboard.type(' World');
  await page.keyboard.press('Enter');
  await expect(row(page, 1)).toContainText(/^Hello World\./);
  await expect(page.locator('.row')).toHaveCount(7);
});

test('a name may contain markup without it running', async ({ page }) => {
  await page.click('#rename');
  await page.keyboard.type('<img src=x>"');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('<img src=x>"');
  await expect(row(page, 0).locator('.name')).toHaveText('<img src=x>".txt');
});

test('things can be dragged into the planet', async ({ page }) => {
  await dragBy(page, title(page), 60, -20);
  await page.mouse.up();
  await expect(title(page)).toHaveCSS('translate', 'none');
  await expect(title(page)).toBeVisible();
  await dragBy(page, title(page), 0, 170);
  await page.mouse.up();
  await expect(title(page)).toBeHidden();

  const address = page.url();
  await dragBy(page, page.locator('#download .fill'), -30, 120);
  await page.mouse.up();
  await expect(page.locator('#download')).toBeHidden();
  expect(page.url()).toBe(address);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  await expect(title(page)).toBeVisible();
  await expect(page.locator('#download')).toBeVisible();
});

test('the whole page can be deleted and brought back', async ({ page }) => {
  await row(page, 0).click();
  for (let left = 7; left > 0; left--) {
    await expect(status(page)).toHaveText(new RegExp(`^${left} `));
    await page.click('#delete');
  }
  await expect(page.locator('#window')).toBeHidden();
  await expect(async () => {
    const box = await page.locator('#undo .rim').boundingBox();
    expect(Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - 720)).toBeLessThan(1);
  }).toPass();
  for (let i = 0; i < 7; i++) await page.keyboard.press('Control+z');
  await expect(page.locator('#window')).toBeVisible();
  await expect(title(page)).toBeVisible();
  await expect(status(page)).toHaveText(/^7 /);
});

test('100,000 files can be searched, deleted and restored', async ({ page }) => {
  await row(page, 4).dblclick();
  await expect(status(page)).toHaveText(/^100,000 /);
  await page.fill('#search', '發票');
  await expect(status(page)).not.toHaveText(/^100,000 /);
  const found = Number(((await status(page).textContent()) ?? '').split(' ')[0].replace(',', ''));
  expect(found).toBeGreaterThan(1000);
  await page.focus('#list');
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Delete');
  await expect(status(page)).toHaveText(/^0 /);
  await page.fill('#search', '');
  await expect(status(page)).toHaveText(new RegExp(`^${(100_000 - found).toLocaleString('en-US')} `));
  await page.focus('#list');
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Delete');
  await expect(status(page)).toHaveText(/^0 /);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  await expect(status(page)).toHaveText(/^100,000 /);
});

test('the layout fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#window .side')).toBeHidden();
  await expect(page.locator('.preview')).toBeHidden();
  // In one step: the list is written anew after a resize, and boundingBox() may look at a row that is just gone.
  const nameWidth = await page.evaluate(() => document.querySelector('.row .name')?.getBoundingClientRect().width);
  expect(nameWidth).toBeGreaterThan(150);
  expect((await status(page).boundingBox())?.height).toBeLessThan(34);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.click('#delete');
  await expect(async () => {
    // Not boundingBox(), which adds room for the stroke: the tips of the two buttons touch.
    const [download, undo] = await page
      .locator('.eye .rim')
      .evaluateAll((rims) =>
        rims.map((rim) => rim.getBoundingClientRect()).map(({ left, right }) => ({ left, right })),
      );
    expect(download.left).toBeGreaterThanOrEqual(0);
    expect(download.right).toBeLessThanOrEqual(undo.left + 1);
    expect(undo.right).toBeLessThanOrEqual(390);
  }).toPass({ timeout: 10_000 });
});

test('the page works without WebGL', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    // oxlint-disable-next-line typescript/unbound-method -- the proxy passes `this` on
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (target, canvas, args: unknown[]) =>
        args[0] === 'webgl2' ? null : (Reflect.apply(target, canvas, args) as unknown),
    });
  });
  await page.goto(baseURL ?? '/');
  await expect(status(page)).toHaveText(/^7 /);
  await row(page, 0).click();
  await page.click('#delete');
  await expect(title(page)).toBeHidden();
  await page.locator('#undo .fill').click();
  await expect(title(page)).toBeVisible();
  await page.close();
});

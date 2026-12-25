import { expect, test, type Page } from '@playwright/test';

interface Shift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
  sources: { node?: Node }[];
}

/** Adds up what moved by itself since the page was opened, and says what it was. */
const shifts = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ sum: number; what: string[] }>((resolve) => {
        const found: Shift[] = [];
        new PerformanceObserver((list) => found.push(...(list.getEntries() as Shift[]))).observe({
          type: 'layout-shift',
          buffered: true,
        });
        setTimeout(() => {
          const own = found.filter(({ hadRecentInput }) => !hadRecentInput);
          const nameOf = (node?: Node) => (node instanceof Element ? `${node.tagName}.${node.className}` : 'text');
          resolve({
            sum: own.reduce((sum, { value }) => sum + value, 0),
            what: own.map(
              ({ value, sources }) => `${value.toFixed(4)} ${sources.map(({ node }) => nameOf(node)).join(', ')}`,
            ),
          });
        }, 500);
      }),
  );

for (const path of ['/en', '/zh-TW', '/en/changelog', '/zh-TW/docs/keyboard']) {
  test(`nothing jumps while ${path} loads`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'load' });
    // Fonts come after that.
    await page.waitForTimeout(2000);
    const { sum, what } = await shifts(page);
    expect(sum, what.join('\n')).toBeLessThan(0.05);
  });
}

// The styles place the first screen until its scripts are there, and then the scripts do.
for (const [width, height] of [
  [1440, 900],
  [1100, 800],
  [2560, 1300],
  [390, 844],
]) {
  test(`the first screen is in its place without scripts at ${width}x${height}`, async ({ page, browser }) => {
    const places = (of: Page) =>
      of.evaluate(() =>
        ['#window', '#title', '#window .main'].flatMap((name) => {
          const { x, y, width: wide, height: high } = document.querySelector(name)?.getBoundingClientRect() ?? {};
          return [x, y, wide, high].map(Number);
        }),
      );
    await page.setViewportSize({ width, height });
    await page.goto('/en', { waitUntil: 'load' });
    await expect(page.locator('#rows .row').first()).toBeVisible();
    const after = await places(page);

    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height } });
    const plain = await context.newPage();
    await plain.goto('/en', { waitUntil: 'load' });
    const before = await places(plain);
    await context.close();
    before.forEach((value, i) =>
      expect(Math.abs(value - after[i]), `${before.join()} -> ${after.join()}`).toBeLessThan(2),
    );
  });
}

// The browser goes back to where the reader was, and may be there before the page is as long as it was.
for (const path of ['/en/changelog', '/en/docs/features']) {
  test(`reloading ${path} further down keeps the place`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'load' });
    const there = 1200;
    await expect
      .poll(async () => {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), there);
        await page.waitForTimeout(200);
        return page.evaluate(() => Math.round(window.scrollY));
      })
      .toBe(there);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(2000);
    const { sum, what } = await shifts(page);
    expect(sum, what.join('\n')).toBeLessThan(0.05);
    // A text further up may wrap one line later once its font is there. The browser scrolls along with that.
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - there)).toBeLessThan(32);
  });
}

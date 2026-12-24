import { expect, test, type Page } from '@playwright/test';
import { pretendGraphicsCard } from './graphics';

// The real Arke needs a graphics card, which CI has none of. These look at everything around it: tests/e2e/arke is a
// build that fails.

/** Moves the mouse once the sky is there, which is when the download starts. */
async function moveMouse(page: Page) {
  await expect(page.locator('.hero')).not.toHaveClass(/flat/);
  await expect(page.locator('#sky')).toHaveAttribute('width');
  await page.waitForTimeout(3000);
  for (const x of [300, 320, 340]) await page.mouse.move(x, 200);
}

/** A good computer, or a bad one with `less`. */
const computer = (page: Page, less: object = {}) =>
  page.addInitScript((less) => {
    const values = {
      gpu: { requestAdapter: () => Promise.resolve({ info: { isFallbackAdapter: false } }) },
      hardwareConcurrency: 16,
      deviceMemory: 8,
      connection: { effectiveType: '4g' },
      userAgentData: {},
      ...less,
    };
    for (const [name, value] of Object.entries(values)) Object.defineProperty(navigator, name, { value });
  }, less);

test('the files of the real Arke are served, and nothing else', async ({ request }) => {
  const now = await request.get('/arke/now');
  expect(await now.text()).toBe('broken');
  expect(now.headers()['cache-control']).toBe('public, max-age=300');

  const script = await request.get('/arke/broken/arke_web.js');
  expect(script.headers()['content-type']).toContain('text/javascript');
  expect(script.headers()['cache-control']).toContain('immutable');

  for (const at of ['broken/nothing.js', 'broken/.hidden.js', 'broken', '..%2Freal.spec.js', 'broken%2F..%2Fnow']) {
    const response = await request.get(`/arke/${at}`, { maxRedirects: 0 });
    expect(response.status(), at).toBe(404);
  }
});

test('pages are isolated, which the threads of the real Arke need', async ({ page }) => {
  await page.goto('/en');
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
});

test('nobody downloads it whose computer would not run it well', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(new URL(request.url()).pathname));
  await pretendGraphicsCard(page, { draw: false });
  await computer(page, { hardwareConcurrency: 4 });
  await page.goto('/en');
  await moveMouse(page);
  await page.waitForTimeout(1000);
  expect(asked.filter((path) => path.startsWith('/arke/'))).toEqual([]);
});

test('if it does not start, the window stays as it is', async ({ page }) => {
  await pretendGraphicsCard(page, { draw: false });
  await computer(page);
  const failed = page.waitForEvent('console', (message) => message.text().startsWith('Arke:'));
  await page.goto('/en');
  await moveMouse(page);
  await failed;

  await page.locator('.row').first().click();
  await page.keyboard.press('Delete');
  await expect(page.locator('#status')).toHaveText(/^6 /);
  await expect(page.locator('#window')).not.toHaveClass(/real/);
});

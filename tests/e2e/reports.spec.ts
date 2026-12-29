import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { SERVICES } from '../../playwright.config';

// Nothing is sent from robots, and the browser of the tests says it is one.
test.use({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36' });

const received = async (request: APIRequestContext, word: string) => {
  const all = (await (await request.get(`${SERVICES}/received`)).json()) as { url: string; body: string }[];
  return all.filter(({ body }) => body.includes(word));
};

/** Does it from a file of the site: what other scripts do is not reported. */
async function breakWith(page: Page, message: string, where: 'error' | 'promise' | 'blocked') {
  const file = `/assets/broken-${message}.js`;
  const body = {
    error: `throw new Error('${message}');`,
    promise: `void Promise.reject(new Error('${message}'));`,
    blocked: `fetch('https://example.com/${message}').catch(() => undefined);`,
  }[where];
  await page.route(`**${file}`, (route) => route.fulfill({ contentType: 'text/javascript', body }));
  // Not with addScriptTag, which fails when the security policy blocks something.
  await page.evaluate((src) => document.head.append(Object.assign(document.createElement('script'), { src })), file);
}

for (const where of ['error', 'promise'] as const) {
  test(`an ${where} on the page reaches GlitchTip, without what it need not know`, async ({ page, request }) => {
    await page.goto('/en/docs/faq');
    await page.locator('html').click({ position: { x: 5, y: 5 } });
    const word = `broken-${where}-${Date.now()}`;
    await breakWith(page, word, where);
    await expect.poll(async () => (await received(request, word)).length).toBe(1);
    const [{ url, body }] = await received(request, word);
    expect(url).toBe('/api/7/envelope/?sentry_key=secret');
    expect(body).toContain('/en/docs/faq');
    expect(body).not.toMatch(/breadcrumbs|ip_address|"user"/);
  });
}

test('errors in a loop do not flood it, and the package comes with the first one', async ({ page, request }) => {
  const sent: string[] = [];
  page.on('request', (asked) => sent.push(asked.url()));
  await page.goto('/en/docs/faq');
  await page.waitForLoadState('networkidle');
  const before = sent.length;
  const word = `loop-${Date.now()}`;
  for (let i = 0; i < 25; i++) await breakWith(page, `${word}-${i}`, 'error');
  await expect.poll(async () => (await received(request, word)).length).toBe(10);
  await page.waitForTimeout(500);
  expect(await received(request, word)).toHaveLength(10);
  expect(sent.slice(before).filter((url) => url.endsWith('.js') && !url.includes(word))).not.toHaveLength(0);
});

test('what the security policy blocks is reported', async ({ page, request }) => {
  await page.goto('/en/docs/faq');
  const word = `blocked-${Date.now()}`;
  await breakWith(page, word, 'blocked');
  await expect
    .poll(async () => (await received(request, word)).map(({ url }) => url))
    .toEqual(['/api/7/security/?sentry_key=secret']);
});

test('what others put into the page is not reported', async ({ page, request }) => {
  await page.goto('/en/docs/faq');
  const word = `foreign-${Date.now()}`;
  await page.evaluate((name) => {
    new Image().src = `https://example.com/${name}.png`;
    setTimeout(() => {
      throw new Error(name);
    });
  }, word);
  // Whatever is sent at all is there by the time this one is.
  await breakWith(page, `after-${word}`, 'error');
  await expect.poll(async () => (await received(request, `after-${word}`)).length).toBe(1);
  expect(await received(request, word)).toHaveLength(1);
});

test('visits are not counted without a name from Plausible', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('script[src^="/s/"]')).toHaveCount(0);
});

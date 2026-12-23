import { expect, test } from '@playwright/test';

// The other tests run on whatever the machine has; on CI, without a graphics card, that is the plain version.
// This one draws in software if it must, to find out whether the shaders compile and something shows.
test('all screens are drawn', async ({ page }) => {
  test.slow();
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  await page.setViewportSize({ width: 960, height: 760 });
  await page.addInitScript(() => {
    // oxlint-disable-next-line typescript/unbound-method -- the proxy passes `this` on
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (target, canvas, [kind, options]: [string, object | undefined]) =>
        Reflect.apply(target, canvas, [
          kind,
          { ...options, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true },
        ]) as unknown,
    });
    // oxlint-disable-next-line typescript/unbound-method -- the same
    WebGL2RenderingContext.prototype.getParameter = new Proxy(WebGL2RenderingContext.prototype.getParameter, {
      apply: (target, gl, [name]: [number]) =>
        name === 0x9246 ? 'a graphics card' : (Reflect.apply(target, gl, [name]) as unknown),
    });
  });
  await page.goto('/');

  const brightest = (canvas: SVGElement | HTMLElement) => {
    const small = document.createElement('canvas');
    small.width = small.height = 64;
    const g = small.getContext('2d');
    g?.drawImage(canvas as HTMLCanvasElement, 0, 0, 64, 64);
    return Math.max(...(g?.getImageData(0, 0, 64, 64).data.filter((_, i) => i % 4 !== 3) ?? []));
  };
  await expect(page.locator('.hero')).not.toHaveClass(/flat/);
  await expect(page.locator('.speed')).not.toHaveClass(/flat/);
  await expect(async () => {
    expect(await page.locator('#sky').evaluate(brightest)).toBeGreaterThan(60);
  }).toPass({ timeout: 60_000 });
  for (const screen of ['.speed', '.finder', '.desk', '.get']) {
    await page.locator(screen).evaluate((section) => section.scrollIntoView());
    await expect(async () => {
      expect(await page.locator(`${screen} canvas`).evaluate(brightest)).toBeGreaterThan(60);
    }).toPass({ timeout: 60_000 });
  }
  await expect(page.locator('.finder')).not.toHaveClass(/flat/);
  expect(problems).toEqual([]);
});

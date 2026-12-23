import { expect, test } from '@playwright/test';

// The other tests run on whatever the machine has; on CI, without a graphics card, that is the plain version.
// These draw in software if they must, to find out whether the shaders compile and something shows. CI keeps the
// pictures they take.
for (const [width, height] of [
  [1440, 900],
  [960, 760],
  [390, 844],
]) {
  test(`all screens are drawn at ${width} by ${height}`, async ({ page }, testInfo) => {
    test.slow();
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    await page.setViewportSize({ width, height });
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
    const shoot = (name: string) => page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
    /** Scrolls until the top of this screen is `share` of the way down the window. */
    const scrollTo = (screen: string, share: number) =>
      page.locator(screen).evaluate((section, part) => {
        window.scrollBy(0, section.getBoundingClientRect().top - window.innerHeight * part);
      }, share);

    await expect(page.locator('.hero')).not.toHaveClass(/flat/);
    await expect(page.locator('.speed')).not.toHaveClass(/flat/);
    await expect(async () => {
      expect(await page.locator('#sky').evaluate(brightest)).toBeGreaterThan(60);
    }).toPass({ timeout: 60_000 });
    await shoot('1-folder');
    for (const [screen, name] of [
      ['.speed', '2-speed'],
      ['.finder', '3-search'],
    ]) {
      await scrollTo(screen, 0);
      await expect(async () => {
        expect(await page.locator(`${screen} canvas`).evaluate(brightest)).toBeGreaterThan(60);
      }).toPass({ timeout: 60_000 });
      await shoot(name);
    }
    await expect(page.locator('.finder')).not.toHaveClass(/flat/);
    await scrollTo('.finder', 0.5);
    await shoot('2-to-3');
    expect(problems).toEqual([]);
  });
}

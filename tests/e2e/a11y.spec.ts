import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Minor findings are left out. Languages have texts of their own, and with them labels that may turn out the same.
for (const path of ['/en', '/zh-TW', '/ja', '/en/changelog', '/en/docs', '/de/docs/keyboard', '/en/docs/search']) {
  test(`${path} can be used with a screen reader and the keyboard`, async ({ page }) => {
    // Colors are only right once nothing is fading in any more.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    await page.waitForTimeout(1500);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const found = violations
      .filter(({ impact }) => impact !== 'minor')
      .flatMap(({ id, nodes }) =>
        nodes.map(
          ({ target, any, all, none }) => `${id} ${target.join(' ')}: ${[...any, ...all, ...none][0]?.message}`,
        ),
      );
    expect(found.join('\n')).toBe('');
  });
}

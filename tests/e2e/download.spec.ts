import { expect, test } from '@playwright/test';

test('the last screen has every download', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
  const screen = page.locator('.get');
  await screen.evaluate((section) => section.scrollIntoView());

  const latest = 'https://github.com/Koimsurai/Arke/releases/latest/download';
  await expect(screen.getByRole('link', { name: '下載 Arke' })).toHaveAttribute('href', `${latest}/arke-setup.exe`);
  for (const [name, file] of [
    ['免安裝版', 'arke.exe'],
    ['ARM64 安裝版', 'arke-arm64-setup.exe'],
    ['ARM64 免安裝版', 'arke-arm64.exe'],
  ]) {
    await expect(screen.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute(
      'href',
      `${latest}/${file}`,
    );
  }
  for (const [name, command] of [
    ['Scoop', 'scoop install arke/arke'],
    ['Linux 預覽版', `${latest}/install.sh | sh`],
  ]) {
    const row = screen.locator('.get-commands > div', { hasText: name });
    await row.getByRole('button', { name: '複製' }).click();
    await expect(row.getByRole('button', { name: '已複製' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(command);
  }
  await screen.getByRole('link', { name: 'Linux 預覽版' }).click();
  await expect(page).toHaveURL(/\/docs\/linux$/);
});

import { expect, test, type Page } from '@playwright/test';

const PAGES = ['', '/changelog', '/docs', '/docs/keyboard', '/docs/search', '/docs/system'];
const LANGUAGES = 'en zh-TW zh-CN ja ko de fr es pt-BR it pl ru uk vi th'.split(' ');

const menu = (page: Page) => page.getByRole('button', { name: /: (English|繁體中文|简体中文|Deutsch)$/ });
const choose = async (page: Page, name: string) => {
  await menu(page).click();
  await page.locator('.languages').getByRole('link', { name }).click();
};

test.describe('an address without a language', () => {
  for (const [accepted, language] of [
    ['zh-CN,zh;q=0.9', 'zh-CN'],
    ['zh-HK,zh;q=0.9', 'zh-TW'],
    ['de-DE,de;q=0.9,en;q=0.8', 'de'],
    ['pt-PT', 'pt-BR'],
    ['th', 'th'],
    ['sv', 'en'],
  ]) {
    test(`leads to ${language} for ${accepted}`, async ({ request }) => {
      const go = (path: string, cookie = '') =>
        request.get(path, { maxRedirects: 0, headers: { 'accept-language': accepted, cookie } });
      const response = await go('/docs/faq?a=1');
      expect(response.status()).toBe(307);
      expect(response.headers().location).toBe(`/${language}/docs/faq?a=1`);
      expect(response.headers().vary).toContain('Accept-Language');
      expect((await go('/')).headers().location).toBe(`/${language}`);
      // A choice made here counts more than the browser.
      expect((await go('/', 'locale=zh-TW')).headers().location).toBe('/zh-TW');
      expect((await go('/', 'locale=nonsense')).headers().location).toBe(`/${language}`);
    });
  }

  test('and one in the wrong case lead to the right one', async ({ request }) => {
    const response = await request.get('/zh-tw/docs', { maxRedirects: 0 });
    expect(response.headers().location).toBe('/zh-TW/docs');
  });

  test('and one with the text that came after the link lead to the page', async ({ request }) => {
    for (const [typed, meant] of [
      ['/zh-CN这个网站', '/zh-CN'],
      ['/ja/docs/faq）。', '/ja/docs/faq'],
      ['/这', '/en'],
    ]) {
      const response = await request.get(encodeURI(typed), { maxRedirects: 0, headers: { 'accept-language': 'en' } });
      expect([response.status(), response.headers().location]).toEqual([307, meant]);
    }
  });
});

for (const language of LANGUAGES) {
  test(`every page in ${language} is whole`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    await page.setViewportSize({ width: 360, height: 740 });
    for (const path of PAGES) {
      await page.goto(`/${language}${path}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://arke.page/${language}${path}`);
      await expect(page.locator('link[rel=alternate]')).toHaveCount(LANGUAGES.length + 1);
      const sticksOut = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(sticksOut, path).toBe(0);
      // A text that is missing shows its name, such as `nav.docs`.
      const text = await page.locator('body').innerText();
      expect(
        text.match(/\b(?:nav|hero|speed|search|desk|download|window|docs|pages|shortcuts)\.\w+\b/g),
        path,
      ).toBeNull();
    }
    expect(problems).toEqual([]);
  });
}

for (const language of ['zh-TW', 'zh-CN', 'ja', 'ko']) {
  test(`the fonts cut for ${language} have every letter of the site`, async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(`/${language}${path}`);
      // The changelog comes one release after the other.
      if (path === '/changelog') await expect(page.locator('section[id="0.1.0"]')).toBeAttached();
      const missing = await page.evaluate(() => {
        const ranges = [...document.fonts]
          .filter(({ family }) => family.includes('Cut Serif'))
          .flatMap(({ unicodeRange }) => unicodeRange.split(','))
          .map((range) => (range.match(/[\da-f]+/gi) ?? []).map((hex) => Number.parseInt(hex, 16)));
        const has = (letter: number) => ranges.some(([from, to = from]) => letter >= from && letter <= to);
        const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found = new Set<string>();
        while (texts.nextNode()) {
          const { parentElement: parent, textContent: text } = texts.currentNode;
          if (!parent || !getComputedStyle(parent).fontFamily.includes('Cut Serif')) continue;
          for (const letter of text ?? '') if (/\S/.test(letter) && !has(letter.codePointAt(0) ?? 0)) found.add(letter);
        }
        return [...found].join('');
      });
      expect(missing, path).toBe('');
    }
  });
}

test('the menu shows the same page in another language, and remembers it', async ({ page }) => {
  await page.goto('/docs/update');
  await expect(page).toHaveURL('/zh-TW/docs/update');
  // The page listens once it is awake.
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  await choose(page, 'English');
  await expect(page).toHaveURL('/en/docs/update');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Update and remove');
  await expect(page).toHaveTitle('Update and remove — Arke docs');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('.article').getByRole('link', { name: 'changelog' }).click();
  await expect(page).toHaveURL('/en/changelog');
  await expect(page.locator('section[id="0.14.2"] time')).toHaveText('Dec 22, 2026');

  await page.goto('/');
  await expect(page).toHaveURL('/en');
  await expect(page.locator('#title')).toHaveText('Arke');
});

for (const [path, section] of [
  ['/zh-TW/changelog', 24],
  ['/zh-TW/docs/faq', 7],
] as const) {
  test(`whoever reads ${path} goes on there in another language`, async ({ page }) => {
    /** The number of the section that is read. */
    const read = () =>
      page.locator('.releases > section, .docs .article h2').evaluateAll((all) => {
        return all.findLastIndex((element) => element.getBoundingClientRect().top <= 110);
      });
    await page.goto(path);
    await expect(page.locator('section[id="0.1.1"] li, .docs-toc li.on').first()).toBeAttached();
    await page
      .locator('.releases > section, .docs .article h2')
      .nth(section)
      .evaluate((element) => {
        const top = element.getBoundingClientRect().top + scrollY - 60;
        scrollTo({ top: top + 40, behavior: 'instant' });
        return top;
      })
      .then(async (top) => {
        await expect(page.locator('.site-header')).toHaveAttribute('data-away');
        await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top);
      });
    // The header is back after the way up, and has to be: a click on what is out of the view scrolls there.
    await expect(page.locator('.site-header')).not.toHaveAttribute('data-away');
    await expect.poll(read).toBe(section);
    await menu(page).click();
    // Playwright's click may scroll the page while the menu opens.
    await page.locator('.languages').getByRole('link', { name: 'English' }).press('Enter');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('section[id="0.1.1"] li, .docs-toc li.on').first()).toBeAttached();
    await expect.poll(read).toBe(section);
  });
}

test('the first page changes its files with the language', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 個項目/);
  await choose(page, '简体中文');
  await expect(page).toHaveURL('/zh-CN');
  await expect(page.locator('#rows')).toContainText('永远不卡的 Windows 文件管理器.txt');
  await choose(page, 'English');
  await expect(page.locator('#status')).toHaveText(/^7 items/);
  // The picture of the sky that covers the change goes away.
  await expect(page.locator('#sky')).toHaveCount(1);
  await expect(page.locator('.old-sky')).toHaveCount(0);
  await page.locator('#rows .row').filter({ hasText: 'Rainbow' }).dblclick();
  await expect(page.locator('#status')).toHaveText(/^100,000 items/);
  await expect(page.locator('#rows')).toContainText(/Yesterday \d\d:\d\d|Dec \d+/);
  await page.locator('.finder').evaluate((section) => section.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.finder input')).toHaveValue('Harlow');
  await expect(page.locator('.found mark').first()).toHaveText('Harlow');
  await page.goBack();
  await expect(page.locator('#rows')).toContainText('永远不卡的 Windows 文件管理器.txt');
  expect(problems).toEqual([]);
});

test('a language without a changelog of its own gets the English one, and says so', async ({ page }) => {
  await page.goto('/de/changelog');
  await expect(page.locator('.changelog-facts')).toContainText(/1\.\d{3}/);
  await expect(page.locator('.changelog-facts small')).toContainText('Englisch');
  await expect(page.locator('section[id="0.14.2"] ul').first()).toHaveAttribute('lang', 'en');
  await expect(page.locator('section[id="0.14.2"] time')).toHaveText('22.12.2026');
  await page.goto('/zh-CN/changelog');
  await expect(page.locator('section[id="0.14.2"] ul').first()).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('.changelog-facts small')).toHaveCount(0);
});

test('the list of languages fits on a phone on its side', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 340 });
  await page.goto('/en/docs');
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  await menu(page).click();
  const box = await page.locator('.languages ul').boundingBox();
  expect(box && box.y + box.height).toBeLessThanOrEqual(340);
  await page.locator('.languages').getByRole('link', { name: 'Русский' }).click();
  await expect(page).toHaveURL('/ru/docs');
});

test('the menu closes without a choice', async ({ page }) => {
  await page.goto('/en/docs');
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  const list = page.locator('.languages ul');
  await menu(page).click();
  await expect(list).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await menu(page).click();
  await page.locator('h1').click();
  await expect(list).toBeHidden();
});

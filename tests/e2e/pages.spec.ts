import { expect, test, type Page } from '@playwright/test';

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test('the licenses of the packages and fonts come with the site', async ({ request }) => {
  const response = await request.get('/licenses.txt', { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  const text = await response.text();
  for (const name of ['react-dom', 'i18next', '@fontsource/instrument-serif', '@fontsource/noto-serif-tc']) {
    expect(text).toContain(`## ${name} - `);
  }
});

test('search engines find every page in every language', async ({ request }) => {
  expect(await (await request.get('/robots.txt', { maxRedirects: 0 })).text()).toContain(
    'Sitemap: https://arke.page/sitemap.xml',
  );
  const response = await request.get('/sitemap.xml', { maxRedirects: 0 });
  expect(response.headers()['content-type']).toContain('application/xml');
  const addresses = [...(await response.text()).matchAll(/<loc>https:\/\/arke\.page(.*?)<\/loc>/g)].map(([, at]) => at);
  expect(addresses).toHaveLength(14 * 15);
  expect(addresses).toEqual(expect.arrayContaining(['/en', '/zh-TW/docs', '/ru/docs/linux', '/ja/changelog']));
  const statuses = await Promise.all(
    addresses.map(async (at) => (await request.get(at, { maxRedirects: 0 })).status()),
  );
  expect(new Set(statuses)).toEqual(new Set([200]));
});

test('what is looked for at the top of the site is there', async ({ request }) => {
  for (const [at, type] of [
    ['/favicon.ico', 'image/'],
    ['/apple-touch-icon.png', 'image/png'],
    ['/llms.txt', 'text/plain'],
  ]) {
    const response = await request.get(at, { maxRedirects: 0 });
    expect(response.status(), at).toBe(200);
    expect(response.headers()['content-type'], at).toContain(type);
  }
  const text = await (await request.get('/llms.txt')).text();
  const links = [...text.matchAll(/\]\(https:\/\/arke\.page(.*?)\)/g)].map(([, at]) => at);
  expect(links.length).toBeGreaterThan(10);
  for (const at of links) expect((await request.get(at, { maxRedirects: 0 })).status(), at).toBe(200);
});

test('a link to the site shows a picture and what the page is', async ({ page, request }) => {
  await page.goto('/en/docs/faq');
  const preview = (name: string) => page.locator(`meta[property="og:${name}"]`);
  await expect(preview('title')).toHaveAttribute('content', 'Common questions — Arke docs');
  await expect(preview('description')).toHaveAttribute('content', /GitHub/);
  await expect(preview('url')).toHaveAttribute('content', 'https://arke.page/en/docs/faq');
  const picture = await preview('image').getAttribute('content');
  const response = await request.get(new URL(picture ?? '').pathname, { maxRedirects: 0 });
  expect(response.headers()['content-type']).toBe('image/jpeg');
});

test('pages and files come with the security headers', async ({ page, request }) => {
  await page.goto('/en');
  const script = await page.locator('link[rel=modulepreload]').first().getAttribute('href');
  for (const at of ['/en', script ?? '', '/robots.txt']) {
    const headers = (await request.get(at)).headers();
    expect(headers['x-content-type-options'], at).toBe('nosniff');
    expect(headers['content-security-policy'], at).toContain("default-src 'self'");
  }
});

test('only what is the same for everyone may be kept', async ({ request }) => {
  const kept = async (at: string) => {
    const response = await request.get(at, { maxRedirects: 0 });
    return [response.status(), response.headers()['cache-control']];
  };
  const page = 'public, max-age=300, stale-while-revalidate=86400, no-transform';
  expect(await kept('/en')).toEqual([200, page]);
  expect(await kept('/ja/docs/faq')).toEqual([200, page]);
  expect(await kept('/')).toEqual([307, 'private, no-store']);
  expect(await kept('/en/nothing')).toEqual([404, undefined]);
  expect(await kept('/assets/nothing.js')).toEqual([404, 'no-store']);
  expect((await request.get('/en')).headers()['set-cookie']).toBeUndefined();
});

test('pages from before an update still get their files', async ({ request }) => {
  const response = await request.get('/assets/earlier-build.svg');
  expect(response.status()).toBe(200);
  expect(response.headers()).toMatchObject({
    'content-type': 'image/svg+xml',
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
  });
  expect((await request.get('/assets/..%2Fpages.spec.ts')).status()).toBe(404);
});

test('an address without a page says so, and leads on', async ({ page }) => {
  const response = await page.goto('/nothing/here');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('沒有這一頁');
  await page.locator('.docs-toc').waitFor({ state: 'attached' });
  await page.getByRole('link', { name: 'Arke 首頁' }).click();
  await expect(page.locator('#status')).toHaveText(/^7 /);
});

test.describe('changelog', () => {
  test('whoever comes back or loads it again is where they were', async ({ page }) => {
    /** The release that is read, and where it is. */
    const place = () =>
      page.evaluate(() => {
        const sections = [...document.querySelectorAll('.releases > section')];
        const read = sections.find((section) => section.getBoundingClientRect().bottom > 100);
        return [read?.id, Math.round((read?.getBoundingClientRect().top ?? 0) / 10)];
      });
    /** The router keeps the place only after the browser has said that it scrolled. */
    const scrolled = () =>
      page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await page.goto('/changelog');
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    await page.evaluate(() => scrollTo({ top: 9000, behavior: 'instant' }));
    await page.evaluate(() => scrollBy({ top: -100, behavior: 'instant' }));
    await scrolled();
    const before = await place();
    // A click of the test itself scrolls the page in WebKit when the header is still on its way.
    await page
      .locator('.site-header')
      .getByRole('link', { name: '說明' })
      .evaluate((link: HTMLElement) => link.click());
    await expect(page.getByRole('heading', { level: 1, name: '安裝' })).toBeVisible();
    await page.goBack();
    await expect.poll(place).toEqual(before);
    await scrolled();
    await page.reload();
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    await expect.poll(place).toEqual(before);
  });

  test('all releases are there, and an old one can be linked to', async ({ page }) => {
    await page.goto('/changelog#0.13.0');
    const release = page.locator('section[id="0.13.0"]');
    await expect(release.getByRole('heading', { name: '新功能' })).toBeInViewport();
    await expect(page.locator('.bow-toc li.on')).toHaveText('0.13.0');
    await expect(page.locator('section[id="0.1.0"] li').first()).toBeAttached();
  });

  test('a search leaves only what it finds', async ({ page }) => {
    await page.goto('/changelog');
    // The other releases come after the page itself.
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    const box = page.getByRole('searchbox', { name: '搜尋更新紀錄' });
    await box.fill('縮圖');
    await expect(page.locator('.changelog output')).toHaveText(/^找到 \d+ 項$/);
    const found = Number((await page.locator('.changelog output').textContent())?.replace(/\D/g, ''));
    await expect(page.locator('.releases li')).toHaveCount(found);
    expect(await page.locator('.releases li').filter({ hasNotText: '縮圖' }).count()).toBe(0);
    await expect(page.locator('.releases mark').first()).toHaveText('縮圖');

    await box.fill('#515');
    await expect(page.locator('.releases li').filter({ hasNotText: '#515' })).toHaveCount(0);
    await box.fill('沒有這種改動');
    await expect(page.getByText('沒有符合的改動')).toBeVisible();
    await box.fill('');
    await expect(page.locator('.releases section:visible')).toHaveCount(
      await page.locator('.releases section').count(),
    );
  });

  test('the bow says what a line stands for and leads to its release', async ({ page }) => {
    await page.goto('/changelog');
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    const bow = await page.locator('.changelog-sky').boundingBox();
    if (!bow) throw new Error('no bow');
    // A little below its top, in the middle of the band.
    await page.mouse.move(bow.x + bow.width / 2, bow.y + 98 + (bow.height - 98) * 0.1);
    const version = (await page.locator('.changelog-pointed b').textContent()) ?? '';
    expect(version).toMatch(/^0\.\d+\.\d+$/);
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.locator(`section[id="${version}"] h2`)).toBeInViewport();
  });

  test('after a search the bow leads only to what was found', async ({ page }) => {
    await page.goto('/changelog');
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    await page.getByRole('searchbox', { name: '搜尋更新紀錄' }).fill('#515');
    await expect(page.locator('.changelog output')).toHaveText(/^找到 \d+ 項$/);
    const shown = await page
      .locator('.releases section:visible')
      .evaluateAll((sections) => sections.map(({ id }) => id));
    const bow = await page.locator('.changelog-sky').boundingBox();
    if (!bow) throw new Error('no bow');
    const [centre, ground, radius] = [bow.x + bow.width / 2, bow.y + bow.height, (bow.height - 98) * 0.9];
    const pointed = new Set<string>();
    for (let angle = -1.4; angle <= 1.4; angle += 0.04) {
      await page.mouse.move(centre + Math.sin(angle) * radius, ground - Math.cos(angle) * radius);
      const version = page.locator('.changelog-pointed b');
      if (await version.count()) pointed.add((await version.textContent()) ?? '');
    }
    expect(pointed.size).toBeGreaterThan(0);
    expect(shown).toEqual(expect.arrayContaining([...pointed]));
  });

  test('a broken address still shows the page', async ({ page }) => {
    await page.goto('/zh-TW/changelog#%');
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    await expect(page.getByRole('heading', { level: 1, name: '更新紀錄' })).toBeVisible();
  });

  test('a link to the page itself leads to its top', async ({ page }) => {
    await page.goto('/changelog');
    await expect(page.locator('section[id="0.1.1"] li').first()).toBeAttached();
    await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }));
    await page.evaluate(() => scrollTo({ top: 1400, behavior: 'instant' }));
    await page.locator('.site-header').getByRole('link', { name: '更新紀錄' }).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });
});

test.describe('documentation', () => {
  test('every page opens from the list', async ({ page }) => {
    await page.goto('/docs');
    const menu = page.getByRole('navigation', { name: '說明的目錄' });
    const names = await menu.getByRole('link').allTextContents();
    expect(names.length).toBeGreaterThan(5);
    for (const name of names) {
      await menu.getByRole('link', { name, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(page).toHaveTitle(`${name} — Arke 說明`);
      await expect(menu.locator('a[aria-current="page"]')).toHaveText(name);
      expect(await page.locator('.article h2').count()).toBeGreaterThan(1);
    }
  });

  test('the pages lead on to one another', async ({ page }) => {
    await page.goto('/docs');
    await expect(page.locator('.docs-ends a')).toHaveCount(1);
    await page.locator('.docs-ends .next').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('設成預設的檔案總管');
    await page.locator('.docs-ends .previous').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('安裝');
    await page.goto('/docs/system');
    await page.locator('.article').getByRole('link', { name: '更新和移除' }).first().click();
    await expect(page.getByRole('heading', { level: 2, name: '移除 Arke' })).toBeInViewport();
  });

  test('the table of contents leads to a section and follows the reader', async ({ page }) => {
    await page.goto('/docs/faq');
    const names = page.locator('.docs-toc li');
    await expect(names).toHaveCount(await page.locator('.article h2').count());
    const title = (await names.nth(1).textContent()) ?? '';
    await names.nth(1).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeInViewport();
    await expect(page.locator('.docs-toc li.on')).toHaveText(title);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(names.last()).toHaveClass(/on/);
  });

  test('on a phone the list of pages opens from the bar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/docs/faq');
    const last = page.locator('.docs-menu ol li').last();
    await expect(last).toBeHidden();
    await page.getByRole('button', { name: '說明的目錄' }).click();
    const title = (await last.textContent()) ?? '';
    await last.getByRole('link').click();
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeInViewport();
    await expect(last).toBeHidden();
  });

  test('on a phone a page begins with what is on it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/docs/faq');
    const question = page.locator('.docs-contents').getByRole('link', { name: 'Arke 打不開' });
    await question.click();
    await expect(page.getByRole('heading', { level: 2, name: 'Arke 打不開' })).toBeInViewport();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(question).toBeHidden();
  });

  test('the search leads to sections, shortcuts and filters', async ({ page }) => {
    await page.goto('/docs');
    // The page listens once it is awake.
    await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
    await page.getByRole('button', { name: /搜尋說明/ }).click();
    const box = page.getByRole('combobox', { name: '搜尋說明' });
    const found = page.getByRole('option');
    await expect(found).toHaveCount(12);
    await box.fill('win+e');
    await expect(found.first()).toContainText('按 Win+E 也開 Arke');
    await box.press('Enter');
    await expect(box).toBeHidden();
    const answer = page.getByRole('heading', { level: 2, name: '按 Win+E 也開 Arke' });
    await expect(answer).toBeInViewport();
    // The same one again, from somewhere else on that page.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(answer).not.toBeInViewport();
    await page.keyboard.press('Control+k');
    await box.fill('win+e');
    await expect(found.first()).toContainText('按 Win+E 也開 Arke');
    await box.press('Enter');
    await expect(answer).toBeInViewport();

    await page.keyboard.press('Control+k');
    await box.fill('重新命名');
    await expect(found.first()).toContainText('F2');
    // A question that nothing answers word by word.
    await box.fill('右鍵選單很慢');
    await expect(page.getByText('這些比較接近')).toBeVisible();
    await expect(found.first()).toContainText('右鍵選單');
    await box.fill('qwxz');
    await expect(page.getByText('找不到「qwxz」')).toBeVisible();
    await expect(page.locator('dialog').getByRole('link', { name: '到討論區問我' })).toBeVisible();
    await box.press('Escape');
    // It is hidden a moment before it is gone, and only then the keys open it again.
    await expect(page.locator('dialog')).toHaveCount(0);

    await page.keyboard.press('Control+k');
    await expect(box).toBeVisible();
    await page.goBack();
    await expect(box).toBeHidden();
  });

  test('a page that does not exist says so', async ({ page }) => {
    const response = await page.goto('/docs/nothing');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('沒有這一頁');
  });

  test('the keyboard shows what the held keys do', async ({ page }) => {
    await page.goto('/docs/keyboard');
    const key = (name: string) => page.locator('.key').filter({ has: page.getByText(name, { exact: true }) });
    await expect(key('F')).toContainText('搜尋');
    await page.locator('.board').click({ position: { x: 5, y: 5 } });
    await page.keyboard.down('Control');
    await page.keyboard.down('Shift');
    await expect(key('F')).toContainText('搜全部');
    await page.keyboard.down('KeyP');
    await expect(page.locator('.board-says')).toContainText('找命令並執行');
    await page.keyboard.up('KeyP');
    await page.keyboard.up('Shift');
    await page.keyboard.up('Control');
    await page.getByRole('button', { name: 'Alt', exact: true }).click();
    await expect(key('C')).toContainText('複製');
    await expect(key('F')).not.toHaveClass(/used/);
  });

  test.describe('with a finger', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('a tapped key goes on showing what it does', async ({ page }) => {
      await page.goto('/docs/keyboard');
      const key = page.locator('.key').filter({ has: page.getByText('K', { exact: true }) });
      // On a slow computer the first tap can come before the page listens.
      await expect(async () => {
        await key.tap();
        await expect(page.locator('.board-says')).toContainText('搜尋整台電腦', { timeout: 1000 });
      }).toPass();
    });
  });

  test('examples of the search syntax can be tried', async ({ page }) => {
    await page.goto('/docs/search');
    const found = page.locator('.try output');
    await expect(found).toHaveText(/^找到/);
    // The made-up files have no tags.
    await expect(page.locator('.filters')).toContainText('tag:工作');
    for (const example of await page.locator('.filters button').allTextContents()) {
      await page.locator('.filters').getByRole('button', { name: example, exact: true }).click();
      await expect(page.locator('.try input')).toHaveValue(example);
      await expect(found, example).toHaveText(/^找到 [1-9]/);
    }
  });
});

test('the first page leads to the others and back', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/');
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await page.locator('.hero').getByRole('link', { name: '說明' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '安裝' })).toBeVisible();
  // The styles of the first page are still there. They must not reach the results of the search, which are a list.
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('option')).toHaveCount(12);
  const lefts = await page
    .getByRole('option')
    .evaluateAll((options) => options.map((option) => option.getBoundingClientRect().left));
  expect(new Set(lefts).size).toBe(1);
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: '更新紀錄', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: '更新紀錄' })).toBeVisible();
  await page.getByRole('link', { name: 'Arke 首頁' }).click();
  await expect(page.locator('#status')).toHaveText(/^7 /);
  expect(problems).toEqual([]);
});

test('all pages share one bow, which moves from page to page', async ({ page }) => {
  await page.goto('/docs');
  const beside = page.locator('.bow-toc.beside');
  // Here it waits out of the view.
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  await page.locator('#bow-stage').evaluate((bow) => bow.setAttribute('data-same', ''));
  await page.locator('.site-header').getByRole('link', { name: '更新紀錄' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '更新紀錄' })).toBeVisible();
  // It is over the title first, and beside the text once that is read.
  await expect(beside).not.toBeAttached();
  await page.evaluate(() => scrollTo(0, 1.5 * innerHeight));
  await expect(beside).toBeAttached();
  // The header went away on the way down.
  await page.evaluate(() => scrollBy(0, -100));
  await page.getByRole('link', { name: 'Arke 首頁' }).click();
  await expect(page.locator('#status')).toHaveText(/^7 /);
  await expect(page.locator('#bow-stage[data-same]')).toBeAttached();
});

test.describe('the header', () => {
  // Each with something that is there once the page listens.
  for (const [path, width, awake] of [
    ['/changelog', 1280, 'section[id="0.1.1"] li'],
    ['/docs/faq', 1280, '.docs-toc li.on'],
    ['/docs/faq', 390, '.docs-toc li.on'],
  ] as const) {
    test(`goes and comes with the scrolling on ${path}, ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.goto(path);
      const header = page.locator('.site-header');
      await expect(header).toBeInViewport();
      await expect(page.locator(awake).first()).toBeAttached();
      await page.evaluate(() => scrollTo(0, 400));
      await expect(header).not.toBeInViewport();
      await page.evaluate(() => scrollTo(0, 360));
      await expect(header).toBeInViewport({ ratio: 1 });
      // The bar of the documentation makes room for it.
      if (width < 900) await expect.poll(async () => (await page.locator('.docs-side').boundingBox())?.y).toBe(60);
      // With its menu open it stays.
      await header.getByRole('button').click();
      await page.evaluate(() => scrollTo(0, 420));
      await expect(header.locator('.languages ul')).toBeInViewport();
      await page.keyboard.press('Escape');
      await page.evaluate(() => scrollTo(0, 0));
      await expect(header).not.toHaveAttribute('data-over');
    });
  }

  test('lies in the sky of the first page, and over the page further down', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#status')).toHaveText(/^7 /);
    const header = page.locator('.site-header');
    await expect(header).toBeHidden();
    await page.evaluate(() => scrollTo(0, 1500));
    await page.evaluate(() => scrollTo(0, 1400));
    await expect(header).toBeInViewport({ ratio: 1 });
    await expect(header.getByRole('link', { name: '在 GitHub 給顆星' })).toHaveAttribute('href', /Koimsurai\/Arke$/);
    // The dark behind it fades on the way to the top.
    const dark = () => header.evaluate((bar) => Number(bar.style.getPropertyValue('--over')));
    expect(await dark()).toBe(1);
    await page.evaluate(() => scrollTo(0, 40));
    await expect.poll(dark).toBe(0.25);
    await expect(header).toBeInViewport({ ratio: 1 });

    await page.evaluate(() => scrollTo(0, 0));
    await expect(header).toBeHidden();
    await expect(page.locator('.hero > nav')).toHaveCSS('opacity', '1');
    await expect(page.locator('.hero > nav')).toBeInViewport();
    // Going down again takes the links along with the page.
    await page.evaluate(() => scrollTo(0, 30));
    await expect(header).toBeHidden();
  });

  // Otherwise something would jump when the links in the sky take over at the top.
  for (const width of [1440, 700, 390, 360]) {
    test(`has its links where those in the sky are, ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ['/en', '/de', '/zh-TW']) {
        await page.goto(path);
        await expect(page.locator('#status')).toHaveText(/^7 /);
        const places = (name: string) =>
          page.locator(`${name} .mark, ${name} nav a, ${name} button`).evaluateAll((all) =>
            all
              .map((one) => one.getBoundingClientRect())
              .filter((box) => box.width)
              .map(({ x, width: wide }) => [Math.round(x), Math.round(wide)]),
          );
        const inSky = (await places('.hero:has(> nav)')).slice(0, (await places('.site-header')).length);
        expect(await places('.site-header'), path).toEqual(inSky);
        expect(
          inSky.every(([x, wide]) => x >= 0 && x + wide <= width),
          path,
        ).toBe(true);
      }
    });
  }

  test('is out of the way of a section one goes to', async ({ page }) => {
    await page.goto('/docs/faq');
    await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.locator('.docs-toc li').nth(1).getByRole('link').click();
    await expect(page.locator('.docs-toc li').nth(1)).toHaveClass(/on/);
    await expect(page.locator('.site-header')).not.toBeInViewport();
  });
});

test('a file that does not come once is asked for again', async ({ page }) => {
  let lost = 0;
  await page.route(/\/assets\/(zh-TW|en)-[^/]*\.js$/, (route) =>
    lost++ % 2 ? route.continue() : route.fulfill({ status: 503, body: '' }),
  );
  await page.goto('/zh-TW/docs/faq');
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  expect(lost).toBe(2);
  // Only a page that breaks again at once is left as it is.
  await page.evaluate(() => sessionStorage.setItem('loaded-again', '0'));
  await page.getByRole('button', { name: /繁體中文$/ }).click();
  await page.locator('.languages').getByRole('link', { name: 'English' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Common questions');
  await expect(page.locator('.docs-toc li.on')).toHaveCount(1);
  expect(lost).toBe(4);
});

test('nothing sticks out on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['/changelog', '/docs', '/docs/keyboard', '/docs/search', '/docs/system']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await fits(page), path).toBe(0);
  }
});

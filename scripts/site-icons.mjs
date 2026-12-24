// Makes the icons that browsers look for at the top of the site, from Arke's logo: node scripts/site-icons.mjs
// E2E_CHANNEL=msedge uses the installed Edge. Only needed again when the logo changes.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const top = join(import.meta.dirname, '../public');
const logo = readFileSync(join(import.meta.dirname, '../src/assets/arke/logo.svg'), 'utf8');
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL });

/** The logo as a PNG, with nothing behind it unless there is a color. */
async function draw(size, logoSize, color = 'transparent') {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<body style="margin:0;height:100vh;display:grid;place-items:center;background:${color}">${logo}`,
  );
  await page.addStyleTag({ content: `svg{width:${logoSize}px;height:${logoSize}px}` });
  return page.screenshot({ omitBackground: true });
}

/** An .ico file is a list of pictures, which can be in the PNG format. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let offset = head.length;
  pictures.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...pictures.map(({ png }) => png)]);
}

const pictures = [];
for (const size of [16, 32, 48]) pictures.push({ size, png: await draw(size, size) });
writeFileSync(join(top, 'favicon.ico'), ico(pictures));
// An iPhone cuts the corners itself and paints what is see-through black, so its icon has a background.
writeFileSync(join(top, 'apple-touch-icon.png'), await draw(180, 132, '#0e0d10'));
await browser.close();

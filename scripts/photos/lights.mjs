// Makes the soft light that each photo throws on the dark around it, as a tiny picture that is stretched on the page.
// Blurring the photo there instead makes the page stop for a moment. Run it after render.mjs:
// node scripts/photos/lights.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const PHOTOS = ['sea', 'mountains', 'dunes', 'meadow', 'lake', 'night'];
const folder = join(import.meta.dirname, '../../src/assets/photos');

/** Runs in the browser. The picture is as much larger than the photo as .look-light in desk.css. */
async function blur(photo) {
  const image = await createImageBitmap(await (await fetch(photo)).blob());
  const canvas = new OffscreenCanvas(156, 100);
  const context = canvas.getContext('2d');
  context.filter = 'blur(9px) saturate(1.5)';
  context.drawImage(image, 18, 17, 120, 66);
  const file = await canvas.convertToBlob({ type: 'image/webp', quality: 0.9 });
  return [...new Uint8Array(await file.arrayBuffer())];
}

const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL });
try {
  const page = await browser.newPage();
  for (const name of PHOTOS) {
    const photo = `data:image/webp;base64,${readFileSync(join(folder, `${name}-s.webp`)).toString('base64')}`;
    // oxlint-disable-next-line no-await-in-loop -- six small pictures
    const light = await page.evaluate(blur, photo);
    writeFileSync(join(folder, `${name}-light.webp`), Buffer.from(light));
    console.log(name, light.length);
  }
} finally {
  await browser.close();
}

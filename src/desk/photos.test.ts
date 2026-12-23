import { statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vite-plus/test';
import { PHOTOS } from './desk';
import { PHOTO_SIZES } from './photos';

it.each(PHOTOS)('the size the window shows for %s is the real one', (photo) => {
  expect(PHOTO_SIZES[photo]).toBe(statSync(join(import.meta.dirname, `../assets/photos/${photo}.webp`)).size);
});

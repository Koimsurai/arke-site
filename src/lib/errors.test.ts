import { expect, test } from 'vite-plus/test';
import { isNoise } from './errors';
import { visitScripts } from './visits';

test('errors that say nothing about the site are left out', () => {
  expect(isNoise(new TypeError('x is not a function'), [{ filename: 'https://arke.page/assets/a.js' }])).toBe(false);
  expect(isNoise(new DOMException('The operation was aborted.', 'AbortError'))).toBe(false);
  expect(isNoise('text')).toBe(false);

  expect(isNoise(new TypeError('x'), [{ filename: 'chrome-extension://abc/inject.js' }])).toBe(true);
  expect(isNoise(new TypeError('x'), [{ filename: 'safari-web-extension://abc/a.js' }])).toBe(true);
  expect(isNoise(new TypeError('x'), [{ filename: 'webkit-masked-url://hidden/' }])).toBe(true);
  expect(isNoise('ResizeObserver loop completed with undelivered notifications.')).toBe(true);
  expect(isNoise(new DOMException('Transition was skipped', 'AbortError'))).toBe(true);
});

test('visits are only counted when Plausible knows the site', () => {
  expect(visitScripts('')).toEqual([]);
  expect(visitScripts('pa-abc.js')[0]).toEqual({ src: '/s/js/pa-abc.js', async: true });
});

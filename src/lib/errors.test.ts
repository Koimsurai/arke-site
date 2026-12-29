import { expect, test } from 'vite-plus/test';
import { isNoise } from './errors';
import { visitScripts } from './visits';

test('errors that say nothing about the site are left out', () => {
  expect(isNoise(new TypeError('x is not a function'), [{ filename: 'https://arke.page/assets/a.js' }])).toBe(false);
  expect(isNoise(new DOMException('The operation was aborted.', 'AbortError'))).toBe(false);
  expect(isNoise('text')).toBe(false);
  const arke = 'https://arke.page/arke/a05c5c221ea8/arke_web_bg.wasm:wasm-function[1]:0x1';
  expect(isNoise(new Error('unreachable'), [{ filename: '<anonymous>' }, { filename: arke }])).toBe(false);
  const react = (code: string) => new Error(`Minified React error #${code} for the full message`);
  expect(isNoise(react('418; visit https://react.dev/errors/418?args[]=text&args[]='))).toBe(false);

  expect(isNoise(react('418; visit https://react.dev/errors/418?args[]=HTML&args[]='))).toBe(true);
  expect(isNoise(react('422; visit https://react.dev/errors/422'))).toBe(true);
  expect(isNoise(new TypeError('Failed to fetch dynamically imported module: https://arke.page/assets/a.js'))).toBe(
    true,
  );
  expect(isNoise(new TypeError('x'), [{ filename: '<anonymous>' }])).toBe(true);
  expect(isNoise(new SyntaxError('x'), [{ filename: 'https://arke.page/zh-CN' }])).toBe(true);
  expect(isNoise('Script error.', [{ filename: '' }])).toBe(true);
  expect(isNoise(new TypeError('x'), [{ filename: 'chrome-extension://abc/assets/inject.js' }])).toBe(true);
  expect(isNoise(new TypeError('x'), [{ filename: 'safari-web-extension://abc/a.js' }])).toBe(true);
  expect(isNoise(new TypeError('x'), [{ filename: 'webkit-masked-url://hidden/' }])).toBe(true);
  expect(isNoise('ResizeObserver loop completed with undelivered notifications.')).toBe(true);
  expect(isNoise(new DOMException('Transition was skipped', 'AbortError'))).toBe(true);
});

test('visits are only counted when Plausible knows the site', () => {
  expect(visitScripts('')).toEqual([]);
  expect(visitScripts('pa-abc.js')[0]).toEqual({ src: '/s/js/pa-abc.js', async: true });
});

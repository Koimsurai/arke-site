import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite-plus';
import { cutFonts } from './scripts/cut-fonts';
import { REPORTS } from './src/lib/reports';

const LETTERS = path.resolve(import.meta.dirname, '.letters');

/** Sent with everything. Only the one about HTTPS is up to the proxy in front (deploy/nginx). */
const HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': 'strict-origin-when-cross-origin',
  // The threads of the real Arke (src/home/real) share their memory, which browsers only allow a page that keeps to itself.
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-embedder-policy': 'require-corp',
  'content-security-policy': [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    // The page brings its data in inline scripts, the drawings set styles, and the real Arke is WebAssembly.
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    // Whatever it stops shows up with the errors of the site.
    `report-uri ${REPORTS.blocked}`,
  ].join('; '),
};

// Build and dev server. Lint and formatting live in vite.config.ts, unit tests in vitest.config.ts.
export default defineConfig(async ({ command }) => ({
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(import.meta.dirname, './src') },
      { find: '@letters', replacement: await cutFonts(LETTERS) },
    ],
  },
  build: {
    // The license texts of the packages and fonts have to come with the site.
    license: { fileName: 'licenses.txt' },
    rolldownOptions: { output: { postBanner: '/* Licenses of the packages in this file: /licenses.txt */' } },
  },
  // They turn the lines of an error back into our own. The scripts do not name them, and the Dockerfile takes them out.
  environments: { client: { build: { sourcemap: 'hidden' } } },
  // Parts of the error reporting that the site does not use.
  define: { __SENTRY_DEBUG__: 'false', __SENTRY_TRACING__: 'false' },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    nitro({
      serverDir: './server',
      compressPublicAssets: { gzip: true, brotli: true },
      // Not on the development server, which needs a WebSocket and evaluated code.
      routeRules: command === 'build' ? { '/**': { headers: HEADERS } } : {},
    }),
  ],
}));

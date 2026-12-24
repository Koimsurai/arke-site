import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite-plus';

/** Sent with everything. Only the one about HTTPS is up to the proxy in front (deploy/nginx). */
const HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'content-security-policy': [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    // The page brings its data in inline scripts, and the drawings set styles.
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
  ].join('; '),
};

// Build and dev server. Lint and formatting live in vite.config.ts, unit tests in vitest.config.ts.
export default defineConfig(({ command }) => ({
  resolve: {
    alias: [{ find: '@', replacement: path.resolve(import.meta.dirname, './src') }],
  },
  build: {
    // The license texts of the packages and fonts have to come with the site.
    license: { fileName: 'licenses.txt' },
    rolldownOptions: { output: { postBanner: '/* Licenses of the packages in this file: /licenses.txt */' } },
  },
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

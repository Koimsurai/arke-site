import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite-plus';

// Build and dev server. Lint and formatting live in vite.config.ts, unit tests in vitest.config.ts.
export default defineConfig({
  resolve: {
    alias: [{ find: '@', replacement: path.resolve(import.meta.dirname, './src') }],
  },
  build: {
    // The license texts of the packages and fonts have to come with the site.
    license: { fileName: 'licenses.txt' },
    rolldownOptions: { output: { postBanner: '/* Licenses of the packages in this file: /licenses.txt */' } },
  },
  plugins: [tailwindcss(), tanstackStart(), viteReact(), nitro({ compressPublicAssets: { gzip: true, brotli: true } })],
});

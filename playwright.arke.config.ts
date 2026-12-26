import { defineConfig } from '@playwright/test';
import site from './playwright.config';

const PORT = 13995;

// Starts a build of the real Arke in the site, drawn in software, so it needs no graphics card. ARKE_WEB is the folder
// with the build. .github/workflows/arke.yml runs this before visitors get one.
export default defineConfig(site, {
  testDir: './tests/arke',
  timeout: 180_000,
  retries: 1,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // The small one that tests use otherwise has no WebGPU.
    channel: 'chromium',
    launchOptions: {
      // All of them, so that the page and Arke draw with the same driver. Otherwise the page cannot copy what Arke draws.
      args: [
        '--enable-unsafe-webgpu',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--use-webgpu-adapter=swiftshader',
        '--use-angle=swiftshader',
        '--use-vulkan=swiftshader',
        '--enable-features=Vulkan',
      ],
    },
  },
  webServer: {
    command: 'node .output/server/index.mjs',
    env: { PORT: String(PORT), HOST: '127.0.0.1', ARKE_WEB: process.env.ARKE_WEB ?? '.arke-web' },
    url: `http://127.0.0.1:${PORT}/`,
  },
});

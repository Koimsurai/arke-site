import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 13996);
/** Stands in for GlitchTip. */
export const SERVICES = `http://127.0.0.1:${PORT + 100}`;

// Runs against the production build, so `pnpm build` has to come first.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['list']] : [['list']],
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // Addresses without a language lead to this one. languages.spec.ts looks at the others.
    locale: 'zh-TW',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Set to `msedge` or `chrome` to use an installed browser instead of the downloaded one.
    channel: process.env.E2E_CHANNEL,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: [
    {
      command: 'node .output/server/index.mjs',
      env: {
        PORT: String(PORT),
        HOST: '127.0.0.1',
        KEPT_ASSETS: 'tests/e2e/kept',
        ARKE_WEB: 'tests/e2e/arke',
        SENTRY_DSN: `${SERVICES.replace('//', '//secret@')}/7`,
      },
      url: `http://127.0.0.1:${PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'node tests/e2e/services.mjs',
      env: { PORT: String(PORT + 100) },
      url: `${SERVICES}/received`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});

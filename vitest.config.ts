import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite-plus';

// Kept apart from vite.config.start.ts: the unit tests need neither TanStack Start nor Nitro.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['{src,server}/**/*.test.ts'],
    environment: 'node',
  },
});

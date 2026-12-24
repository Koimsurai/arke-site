// `pnpm build && pnpm lighthouse`. Not part of CI: the performance score of a shared machine says little, so only what
// stays the same from run to run fails here. The reports are in .lighthouseci.
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'PORT=13995 HOST=127.0.0.1 node .output/server/index.mjs',
      startServerReadyPattern: 'Listening',
      url: ['http://127.0.0.1:13995/en', 'http://127.0.0.1:13995/en/changelog', 'http://127.0.0.1:13995/en/docs'],
      numberOfRuns: 1,
      settings: {
        preset: 'desktop',
        // One text, not a list: it is only put behind the others.
        chromeFlags: '--no-sandbox --disable-dev-shm-usage --enable-unsafe-swiftshader',
      },
    },
    assert: {
      assertions: {
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:seo': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:performance': ['warn', { minScore: 0.5 }],
        'errors-in-console': 'error',
        'unsized-images': 'error',
        deprecations: 'error',
      },
    },
  },
};

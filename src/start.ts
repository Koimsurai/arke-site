import { createMiddleware, createStart } from '@tanstack/react-start';

/**
 * A page is the same for everyone, so Cloudflare and browsers may keep it for five minutes. For a day after that they
 * still show it at once, and get the new one meanwhile. The files it needs are kept longer: see server/routes/assets.
 * With `no-transform` Cloudflare leaves the page alone, and does not put its own visitor counting in.
 */
const PAGE = 'public, max-age=300, stale-while-revalidate=86400, no-transform';

const keepPages = createMiddleware().server(async ({ next }) => {
  const result = await next();
  const { status, headers } = result.response;
  if (status === 200 && headers.get('content-type')?.startsWith('text/html')) headers.set('cache-control', PAGE);
  return result;
});

export const startInstance = createStart(() => ({ requestMiddleware: [keepPages] }));

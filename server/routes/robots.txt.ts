import { defineHandler } from 'nitro';
import { SITE } from '../../src/lib/release';

export default defineHandler(
  () =>
    new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    }),
);

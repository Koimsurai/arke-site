import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { defineHandler } from 'nitro';

const TYPES: Record<string, string | undefined> = {
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

/**
 * Only asked for files that this build does not have. Pages from before an update, kept by Cloudflare or still open
 * somewhere, need them: deploy/start.sh puts the files of every build into one folder.
 */
export default defineHandler(async (event) => {
  const folder = process.env.KEPT_ASSETS;
  const name = event.context.params?.name ?? '';
  const type = TYPES[path.extname(name)];
  const known = folder && /^[\w.-]+$/.test(name);
  const file = known && type ? await readFile(path.join(folder, name)).catch(() => null) : null;
  if (!file || !type) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
  return new Response(file, {
    headers: { 'content-type': type, 'cache-control': 'public, max-age=31536000, immutable' },
  });
});

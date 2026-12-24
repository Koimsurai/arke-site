import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { defineHandler } from 'nitro';

const TYPES: Record<string, string | undefined> = {
  '.js': 'text/javascript; charset=utf-8',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

const missing = () => new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
const sizeOf = async (file: string) => (await stat(file).catch(() => null))?.size;

/**
 * The real Arke for the first screen, which arke-web/build.sh puts into a folder of its own for every build. /arke/now
 * says which one is the newest. Without the folder there is none, and the page keeps the window it has.
 */
export default defineHandler(async (event) => {
  const folder = process.env.ARKE_WEB;
  const asked = event.context.params?.path ?? '';
  if (!folder) return missing();
  if (asked === 'now') {
    const build = await readFile(path.join(folder, 'now'), 'utf8').catch(() => '');
    if (!build) return missing();
    return new Response(build.trim(), {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' },
    });
  }

  const type = TYPES[path.extname(asked)];
  // No part may start with a dot, so nothing outside the folder can be asked for.
  if (!type || !/^[\w-]+(\/[\w-][\w.-]*)+$/.test(asked)) return missing();
  const file = path.join(folder, asked);
  const packed = /\bbr\b/.test(event.req.headers.get('accept-encoding') ?? '') ? await sizeOf(`${file}.br`) : undefined;
  const size = packed ?? (await sizeOf(file));
  if (size === undefined) return missing();
  const body = Readable.toWeb(createReadStream(packed ? `${file}.br` : file)) as ReadableStream;
  return new Response(body, {
    headers: {
      'content-type': type,
      'content-length': String(size),
      'cache-control': 'public, max-age=31536000, immutable',
      vary: 'accept-encoding',
      ...(packed && { 'content-encoding': 'br' }),
    },
  });
});

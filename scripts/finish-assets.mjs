// Runs in the Dockerfile after `sentry-cli sourcemaps inject` has written an id into every script of a finished build.
// Nitro packed those scripts and noted their sizes before that, and sends exactly as many bytes as it noted: without
// this, every script ends a little too early and the page stays white.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const ASSETS = '.output/public/assets';
const SERVER = '.output/server';

const PACK = {
  '.br': (data) =>
    brotliCompressSync(data, {
      params: {
        [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
        [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
      },
    }),
  '.gz': (data) => gzipSync(data, { level: constants.Z_BEST_COMPRESSION }),
};

// GlitchTip has the source maps by now, and nobody else needs them.
for (const name of readdirSync(ASSETS)) if (/\.map(\.br|\.gz)?$/.test(name)) rmSync(join(ASSETS, name));

let packed = 0;
for (const name of readdirSync(ASSETS)) {
  const kind = extname(name);
  if (!(kind in PACK) || !name.endsWith(`.js${kind}`)) continue;
  writeFileSync(join(ASSETS, name), PACK[kind](readFileSync(join(ASSETS, name.slice(0, -kind.length)))));
  packed += 1;
}

// Nitro's list is part of the server: a JavaScript object with one entry for each file.
const ENTRY =
  /("\/[^"]*": \{\s*"type": "[^"]*",\s*(?:"encoding": "[^"]*",\s*)?"etag": )"(?:[^"\\]|\\.)*"(,\s*"mtime": )"[^"]*"(,\s*"size": )[\d.e+]+(,\s*"path": "(\.\.\/public\/[^"]*)"\s*\}),?/g;
const count = (text) => text.match(/"path": "\.\.\/public\//g)?.length ?? 0;

const listed = readdirSync(SERVER, { recursive: true })
  .map((name) => join(SERVER, name))
  .filter((file) => file.endsWith('.mjs') && !file.includes('node_modules') && count(readFileSync(file, 'utf8')));
if (listed.length !== 1) throw new Error(`the list of files is in ${listed.length} files: ${listed.join(', ')}`);

const [file] = listed;
const before = readFileSync(file, 'utf8');
let seen = 0;
let gone = 0;
const after = before.replace(ENTRY, (_, name, mtime, size, end, path) => {
  seen += 1;
  const at = resolve(SERVER, path);
  if (!existsSync(at)) {
    gone += 1;
    return '';
  }
  const data = readFileSync(at);
  const tag = `${data.length.toString(16)}-${createHash('sha1').update(data).digest('base64').slice(0, 27)}`;
  return `${name}${JSON.stringify(`"${tag}"`)}${mtime}"${statSync(at).mtime.toISOString()}"${size}${data.length}${end},`;
});
// A single file that was missed is one script that breaks, so rather no update at all.
if (seen !== count(before))
  throw new Error(`Nitro writes its list in another way now: read ${seen} of ${count(before)}`);
writeFileSync(file, after);
console.log(`${packed} files packed again, ${seen - gone} listed, ${gone} source maps removed`);

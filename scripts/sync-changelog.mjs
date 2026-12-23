// Copies the changelog of a release from an Arke checkout: pnpm sync:changelog <path to the Arke repository> <tag>
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [checkout, tag] = process.argv.slice(2);
if (!checkout || !tag) {
  console.error('usage: pnpm sync:changelog <path to the Arke repository> <tag>');
  process.exit(1);
}

for (const locale of ['zh-TW']) {
  // From the tag and not from the working tree, which may be ahead of the release.
  const text = execFileSync('git', ['-C', checkout, 'show', `${tag}:CHANGELOG.${locale}.md`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  writeFileSync(join(import.meta.dirname, '../src/locales', locale, 'changelog.md'), text);
}

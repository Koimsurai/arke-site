// Copies the changelogs of a release from an Arke checkout: pnpm sync:changelog <path to the Arke repository> <tag>
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [checkout, tag] = process.argv.slice(2);
if (!checkout || !tag) {
  console.error('usage: pnpm sync:changelog <path to the Arke repository> <tag>');
  process.exit(1);
}

const FILES = { en: 'CHANGELOG.md', 'zh-TW': 'CHANGELOG.zh-TW.md', 'zh-CN': 'CHANGELOG.zh-CN.md' };

for (const [locale, file] of Object.entries(FILES)) {
  // From the tag and not from the working tree, which may be ahead of the release.
  const text = execFileSync('git', ['-C', checkout, 'show', `${tag}:${file}`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  writeFileSync(join(import.meta.dirname, '../src/locales', locale, 'changelog.md'), text);
}

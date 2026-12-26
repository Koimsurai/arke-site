// Brings the site to a release of Arke: pnpm sync:release <path to an Arke repository> <tag>
// Copies its changelogs, and writes down its version, the size of the installer and the stars.
// .github/workflows/arke.yml does this for each release by itself.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [checkout, tag] = process.argv.slice(2);
if (!checkout || !/^v\d+\.\d+\.\d+$/.test(tag ?? '')) {
  console.error('usage: pnpm sync:release <path to an Arke repository> <tag>');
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

async function ask(about) {
  const answer = await fetch(`https://api.github.com/repos/Koimsurai/Arke${about}`);
  if (!answer.ok) throw new Error(`GitHub answers ${answer.status} for ${answer.url}`);
  return answer.json();
}

const [{ stargazers_count: stars }, { assets, tag_name: latest }] = await Promise.all([
  ask(''),
  ask('/releases/latest'),
]);
const setup = assets.find(({ name }) => name === 'arke-setup.exe');
if (!setup) throw new Error(`${latest} has no arke-setup.exe`);
if (latest !== tag) console.warn(`The size is that of ${latest}, the latest release.`);

const file = join(import.meta.dirname, '../src/lib/release.ts');
let text = readFileSync(file, 'utf8');
for (const [before, after] of [
  [/version: '[^']+'/, `version: '${tag.slice(1)}'`],
  [/size: '[^']+'/, `size: '${Math.round(setup.size / 1024 ** 2)} MB'`],
  [/STARS = '[^']+'/, `STARS = '${Math.floor(stars / 1000)}k'`],
]) {
  if (!before.test(text)) throw new Error(`src/lib/release.ts has nothing like ${before}`);
  text = text.replace(before, after);
}
writeFileSync(file, text);

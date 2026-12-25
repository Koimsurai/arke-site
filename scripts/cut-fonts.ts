import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { Blob, Face } from 'harfbuzzjs';
import subsetFont from 'subset-font';
import { LANGUAGES } from '../src/i18n/locales';

/** The serif of each East Asian language: its package, and what the package calls the file with the characters. */
const FONTS = {
  'zh-TW': { family: 'Cut Serif TC', name: 'noto-serif-tc', characters: 'chinese-traditional' },
  'zh-CN': { family: 'Cut Serif SC', name: 'noto-serif-sc', characters: 'chinese-simplified' },
  ja: { family: 'Cut Serif JP', name: 'noto-serif-jp', characters: 'japanese' },
  ko: { family: 'Cut Serif KR', name: 'noto-serif-kr', characters: 'korean' },
};
type CutLocale = keyof typeof FONTS;
const CUT = Object.keys(FONTS) as CutLocale[];

const { resolve } = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const LOCALES = path.join(ROOT, 'src/locales');
/** The letters, digits and signs of a keyboard, whatever the texts have. */
const KEYBOARD = String.fromCodePoint(...Array.from({ length: 95 }, (_, i) => 32 + i));

const read = (...names: string[]) => readFileSync(path.join(LOCALES, ...names), 'utf8');

/** What the pages show, in the order in which most visitors get to see it. */
function textsOf(locale: CutLocale): Record<string, string> {
  const pages = readdirSync(path.join(LOCALES, locale, 'docs')).toSorted();
  const own = existsSync(path.join(LOCALES, locale, 'changelog.md'));
  return {
    home: KEYBOARD + LANGUAGES[locale] + read(locale, 'common.json'),
    docs: read(locale, 'docs.json') + pages.map((page) => read(locale, 'docs', page)).join(''),
    // Languages without a changelog of their own show the English one. The units are those of its dates.
    changelog: `${read(own ? locale : 'en', 'changelog.md')}年月日년월일`,
  };
}

/** As CSS wants it: `U+4e00-4e03,U+4e07`. */
function rangesOf(letters: number[]): string {
  const ranges: [from: number, to: number][] = [];
  for (const letter of letters.toSorted((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last?.[1] === letter - 1) last[1] = letter;
    else ranges.push([letter, letter]);
  }
  const hex = (n: number) => n.toString(16);
  return ranges.map(([from, to]) => `U+${hex(from)}${to > from ? `-${hex(to)}` : ''}`).join(',');
}

const lettersOf = (text: string) => [...new Set(text)].map((letter) => letter.codePointAt(0) ?? 0);

/** The pieces the package itself splits the font into, by what each is called: `[12]` or `latin`. */
function piecesOf(name: string): [part: string, has: (letter: number) => boolean][] {
  const pieces = JSON.parse(readFileSync(resolve(`@fontsource/${name}/unicode.json`), 'utf8')) as Record<
    string,
    string
  >;
  return Object.entries(pieces).map(([part, ranges]) => {
    const bounds = ranges.split(',').map((range) =>
      range
        .slice(2)
        .split('-')
        .map((hex) => Number.parseInt(hex, 16)),
    );
    return [part.replace(/[[\]]/g, ''), (letter) => bounds.some(([from, to = from]) => letter >= from && letter <= to)];
  });
}

async function cut(locale: CutLocale, { family, name, characters }: (typeof FONTS)['ja'], folder: string) {
  const texts = textsOf(locale);
  const all = Object.values(texts).join('');
  const open = async (part: string) => {
    const whole = readFileSync(resolve(`@fontsource/${name}/files/${name}-${part}-500-normal.woff2`));
    const font = await subsetFont(whole, all, { targetFormat: 'sfnt' });
    return { part, font, has: new Set(new Face(new Blob(font)).collectUnicodes()) };
  };
  const most = await open(characters);
  // Some letters are only in the pieces, such as the commas of traditional Chinese.
  const others = lettersOf(all).filter((letter) => !most.has.has(letter));
  const pieces = piecesOf(name).filter(([, has]) => others.some(has));
  const sources = [most, ...(await Promise.all(pieces.map(([part]) => open(part))))];

  const done = new Set<number>();
  const rules: string[] = [];
  for (const [page, text] of Object.entries(texts)) {
    for (const { part, font, has } of sources) {
      const letters = lettersOf(text).filter((letter) => has.has(letter) && !done.has(letter));
      if (!letters.length) continue;
      for (const letter of letters) done.add(letter);
      const file = `${locale}-${page}${part === characters ? '' : `-${part}`}.woff2`;
      // oxlint-disable-next-line no-await-in-loop -- the next file depends on what is in this one
      writeFileSync(
        path.join(folder, file),
        await subsetFont(font, String.fromCodePoint(...letters), { targetFormat: 'woff2' }),
      );
      rules.push(
        `@font-face{font-family:"${family}";font-weight:500;font-display:swap;src:url("./${file}") format("woff2");unicode-range:${rangesOf(letters)}}`,
      );
    }
  }
  writeFileSync(path.join(folder, `${locale}.css`), rules.join('\n'));
}

/**
 * An East Asian font has thousands of characters, and in the pieces it is usually split into, the few hundred that a
 * page shows are spread over dozens of them. All texts of the site are known when it is built, so this cuts out exactly
 * their letters: one file for the first page, one with what the documentation needs besides, one for the changelog.
 * Returns the folder with them.
 */
export async function cutFonts(folder: string): Promise<string> {
  const hash = createHash('sha256').update(readFileSync(import.meta.filename));
  for (const locale of CUT) {
    hash.update(JSON.stringify(textsOf(locale)));
    hash.update(readFileSync(resolve(`@fontsource/${FONTS[locale].name}/package.json`)));
  }
  const stamp = path.join(folder, 'stamp');
  const now = hash.digest('hex');
  if (existsSync(stamp) && readFileSync(stamp, 'utf8') === now) return folder;
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  await Promise.all(CUT.map((locale) => cut(locale, FONTS[locale], folder)));
  writeFileSync(stamp, now);
  return folder;
}

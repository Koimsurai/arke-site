import instrument from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url';
import everyJapanese from '@fontsource/noto-serif-jp/500.css?url';
import everyKorean from '@fontsource/noto-serif-kr/500.css?url';
import everySimplified from '@fontsource/noto-serif-sc/500.css?url';
import everyTraditional from '@fontsource/noto-serif-tc/500.css?url';
import thai from '@fontsource/noto-serif-thai/500.css?url';
import thaiLetters from '@fontsource/noto-serif-thai/files/noto-serif-thai-thai-500-normal.woff2?url';
import every from '@fontsource/source-serif-4/400.css?url';
import latinLetters from '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2?url';
import latin from '@fontsource/source-serif-4/latin-400.css?url';
import japaneseLetters from '@letters/ja-home.woff2?url';
import japanese from '@letters/ja.css?url';
import koreanLetters from '@letters/ko-home.woff2?url';
import korean from '@letters/ko.css?url';
import simplifiedLetters from '@letters/zh-CN-home.woff2?url';
import simplified from '@letters/zh-CN.css?url';
import traditionalLetters from '@letters/zh-TW-home.woff2?url';
import traditional from '@letters/zh-TW.css?url';
import type { Locale } from '@/i18n/locales';

interface Font {
  family: string;
  css: string;
  /** The file every page needs. */
  first: string;
  /** For the East Asian ones, which have only the letters of the site (scripts/cut-fonts.ts): all the others. */
  rest?: string;
}

const LATIN: Font = { family: 'Source Serif 4', css: latin, first: latinLetters };
/** The same with the letters of Polish, Vietnamese and Cyrillic. */
const EVERY: Font = { ...LATIN, css: every };

/**
 * The serif for the texts of each language: styles/index.css names the same ones. The East Asian ones have nearly the
 * same letters as the first, but their quotation marks are as wide as a character.
 */
const FONTS: Record<Locale, Font> = {
  en: LATIN,
  'zh-TW': { family: 'Cut Serif TC', css: traditional, first: traditionalLetters, rest: everyTraditional },
  'zh-CN': { family: 'Cut Serif SC', css: simplified, first: simplifiedLetters, rest: everySimplified },
  ja: { family: 'Cut Serif JP', css: japanese, first: japaneseLetters, rest: everyJapanese },
  ko: { family: 'Cut Serif KR', css: korean, first: koreanLetters, rest: everyKorean },
  de: LATIN,
  fr: LATIN,
  es: LATIN,
  'pt-BR': LATIN,
  it: LATIN,
  pl: EVERY,
  ru: EVERY,
  uk: EVERY,
  vi: EVERY,
  th: { family: 'Noto Serif Thai', css: thai, first: thaiLetters },
};

/** The style sheet that says where the letters are. Only the one for the language of the page is loaded. */
export const fontSheetOf = (locale: Locale): string => FONTS[locale].css;

/** What the first text of a page is written with, to be loaded before the browser finds out by itself. */
export const firstFontsOf = (locale: Locale): string[] =>
  // Vietnamese titles have the font of the texts, see styles/index.css.
  locale === 'vi' ? [FONTS[locale].first] : [instrument, FONTS[locale].first];

/** A page does not wait longer than this many milliseconds for its letters. */
const PATIENCE = 700;

const inTime = (work: Promise<unknown>) =>
  Promise.race([
    work,
    new Promise((resolve) => {
      setTimeout(resolve, PATIENCE);
    }),
  ]);

async function addSheet(href: string): Promise<void> {
  if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  const done = new Promise((resolve) => {
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', resolve, { once: true });
  });
  document.head.append(link);
  await inTime(done);
}

/** Fetches that style sheet for a visitor who changes the language. For the first page it is in the head already. */
export async function loadFontSheet(locale: Locale): Promise<void> {
  if (typeof document !== 'undefined') await addSheet(fontSheetOf(locale));
}

/** For words that a visitor wrote, which can have any letter. */
export function loadEveryLetter(locale: Locale) {
  const { rest } = FONTS[locale];
  if (rest) void addSheet(rest);
}

/**
 * Letters that arrive late make the browser lay out the whole page again, which can be seen. So the ones for a text are
 * fetched before the page with it is shown.
 */
export async function fontFor(locale: Locale, text: string): Promise<void> {
  if (typeof document === 'undefined') return;
  const letters = [...new Set(text)].join('');
  // Without the font the page is still readable.
  await inTime(document.fonts.load(`500 16px "${FONTS[locale].family}"`, letters).catch(() => null));
}

import japanese from '@fontsource/noto-serif-jp/500.css?url';
import korean from '@fontsource/noto-serif-kr/500.css?url';
import simplified from '@fontsource/noto-serif-sc/500.css?url';
import traditional from '@fontsource/noto-serif-tc/500.css?url';
import thai from '@fontsource/noto-serif-thai/500.css?url';
import every from '@fontsource/source-serif-4/400.css?url';
import latin from '@fontsource/source-serif-4/latin-400.css?url';
import type { Locale } from '@/i18n/locales';

interface Font {
  family: string;
  css: string;
}

const LATIN: Font = { family: 'Source Serif 4', css: latin };
/** The same with the letters of Polish, Vietnamese and Cyrillic. */
const EVERY: Font = { ...LATIN, css: every };

/**
 * The serif for the texts of each language: styles/index.css names the same ones. The East Asian ones have nearly the
 * same letters as the first, but their quotation marks are as wide as a character.
 */
const FONTS: Record<Locale, Font> = {
  en: LATIN,
  'zh-TW': { family: 'Noto Serif TC', css: traditional },
  'zh-CN': { family: 'Noto Serif SC', css: simplified },
  ja: { family: 'Noto Serif JP', css: japanese },
  ko: { family: 'Noto Serif KR', css: korean },
  de: LATIN,
  fr: LATIN,
  es: LATIN,
  'pt-BR': LATIN,
  it: LATIN,
  pl: EVERY,
  ru: EVERY,
  uk: EVERY,
  vi: EVERY,
  th: { family: 'Noto Serif Thai', css: thai },
};

/** The style sheet that says where the letters are. Only the one for the language of the page is loaded. */
export const fontSheetOf = (locale: Locale): string => FONTS[locale].css;

/** A page does not wait longer than this many milliseconds for its letters. */
const PATIENCE = 700;

const inTime = (work: Promise<unknown>) =>
  Promise.race([
    work,
    new Promise((resolve) => {
      setTimeout(resolve, PATIENCE);
    }),
  ]);

/** Fetches that style sheet for a visitor who changes the language. For the first page it is in the head already. */
export async function loadFontSheet(locale: Locale): Promise<void> {
  if (typeof document === 'undefined') return;
  const href = fontSheetOf(locale);
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  const done = new Promise((resolve) => {
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', resolve, { once: true });
  });
  document.head.append(link);
  await inTime(done);
}

/**
 * An East Asian font comes in many small pieces. Each one that arrives late makes the browser lay out the whole page
 * again, which can be seen. So the pieces for a text are fetched before the page with it is shown.
 */
export async function fontFor(locale: Locale, text: string): Promise<void> {
  if (typeof document === 'undefined') return;
  const letters = [...new Set(text)].join('');
  // Without the font the page is still readable.
  await inTime(document.fonts.load(`500 16px "${FONTS[locale].family}"`, letters).catch(() => null));
}

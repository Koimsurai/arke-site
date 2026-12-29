/** The languages of the site: how each is written in an address, and what it calls itself. */
export const LANGUAGES = {
  en: 'English',
  'zh-TW': '繁體中文',
  'zh-CN': '简体中文',
  ja: '日本語',
  ko: '한국어',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  'pt-BR': 'Português (Brasil)',
  it: 'Italiano',
  pl: 'Polski',
  ru: 'Русский',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  th: 'ไทย',
} as const;

export type Locale = keyof typeof LANGUAGES;
export const LOCALES = Object.keys(LANGUAGES) as Locale[];

/** For everyone whose language is not here. */
export const DEFAULT_LOCALE: Locale = 'en';

/**
 * An address up to the first letter that none of ours has. Many programs take what is written right after a link for a
 * part of it, as in `https://arke.page/zh-CN这个网站`.
 */
export const withoutText = (pathname: string): string => pathname.replace(/(?:\/?(?:[^!-~]|%[89a-f])).*$/i, '') || '/';

/** The language an address starts with, even if someone typed `/zh-tw`. */
export function localeIn(pathname: string): Locale | undefined {
  const first = pathname.split('/')[1].toLowerCase();
  return LOCALES.find((locale) => locale.toLowerCase() === first);
}

/** An address without its language: `/docs` for `/en/docs`, and `/` for the first page. */
export const pageIn = (pathname: string): string =>
  (localeIn(pathname) ? pathname.replace(/^\/[^/]*/, '') : pathname) || '/';

/** Whether it is the first page, in any language. */
export const isHome = ({ pathname }: { pathname: string }): boolean => pageIn(pathname) === '/';

/** The same page in another language, or in one at all. */
export function addressIn(locale: Locale, pathname: string): string {
  const page = pageIn(pathname);
  return `/${locale}${page === '/' ? '' : page}`;
}

/** Language and script, which is what tells zh-HK from zh-CN and leaves en-GB with en-US. */
function kindOf(tag: string): string | null {
  try {
    const { language, script } = new Intl.Locale(tag).maximize();
    return `${language}-${script}`;
  } catch {
    return null; // such as `*`
  }
}

/** The best of our languages for a browser that sends this `Accept-Language`. */
export function localeFor(accepted: string): Locale {
  const wanted = accepted
    .split(',')
    .map((part) => {
      const [tag, weight = '1'] = part.split(/;\s*q=/);
      return { kind: kindOf(tag.trim()), weight: Number(weight) };
    })
    .toSorted((a, b) => b.weight - a.weight);
  for (const { kind } of wanted) {
    const locale = LOCALES.find((ours) => kind && kindOf(ours) === kind);
    if (locale) return locale;
  }
  return DEFAULT_LOCALE;
}

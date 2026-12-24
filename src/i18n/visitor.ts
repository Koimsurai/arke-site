import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie, getRequestHeader } from '@tanstack/react-start/server';
import { localeFor, localeIn, type Locale } from './locales';

const COOKIE = 'locale';
const YEAR = 365 * 24 * 60 * 60;

const readVisitor = createIsomorphicFn()
  .server(() => ({ chosen: getCookie(COOKIE), accepted: getRequestHeader('accept-language') }))
  .client(() => ({
    chosen: new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(document.cookie)?.[1],
    accepted: navigator.languages.join(','),
  }));

/** The language for an address without one: what the visitor chose here before, or what their browser asks for. */
export function preferredLocale(): Locale {
  const { chosen, accepted } = readVisitor();
  return localeIn(`/${chosen ?? ''}`) ?? localeFor(accepted ?? '');
}

/** Only for someone who picks a language. Following a link to a page is not a choice. */
export function rememberLocale(locale: Locale): void {
  document.cookie = `${COOKIE}=${locale}; path=/; max-age=${YEAR}; samesite=lax`;
}

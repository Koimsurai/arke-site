import { createContext, use } from 'react';
import { DEFAULT_LOCALE, type Locale } from './locales';

export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** The language of the page, which also belongs in every link to another page. */
export const useLocale = (): Locale => use(LocaleContext);

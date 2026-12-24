import { createInstance, type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Locale } from './locales';
import { textsIn } from './texts';

/** One instance per render, so concurrent server requests never share a language. */
export function createI18n(locale: Locale): I18nInstance {
  const { arke, common, docs } = textsIn(locale);
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    resources: { [locale]: { arke, common, docs } },
    lng: locale,
    fallbackLng: false,
    defaultNS: 'common',
    interpolation: { escapeValue: false }, // React and the DOM code escape on their own
  });
  return instance;
}

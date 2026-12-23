import { createInstance, type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import zhTW from '@/locales/zh-TW/common.json';
import zhTWDocs from '@/locales/zh-TW/docs.json';

export type Locale = 'zh-TW';
export const DEFAULT_LOCALE: Locale = 'zh-TW';

const RESOURCES = { 'zh-TW': { common: zhTW, docs: zhTWDocs } };

/** One instance per render, so concurrent server requests never share a language. */
export function createI18n(locale: Locale): I18nInstance {
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    resources: RESOURCES,
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    defaultNS: 'common',
    interpolation: { escapeValue: false }, // React and the DOM code escape on their own
  });
  return instance;
}

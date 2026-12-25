import type zhTW from '@/locales/zh-TW';
import type { Locale } from './locales';

/** Everything a language needs, so a text that is missing in one of them is a type error. */
type Texts = typeof zhTW;

/** Each language is a file of its own: nobody waits for the others. */
const LOADERS: Record<Locale, () => Promise<{ default: Texts }>> = {
  en: () => import('@/locales/en'),
  'zh-TW': () => import('@/locales/zh-TW'),
  'zh-CN': () => import('@/locales/zh-CN'),
  ja: () => import('@/locales/ja'),
  ko: () => import('@/locales/ko'),
  de: () => import('@/locales/de'),
  fr: () => import('@/locales/fr'),
  es: () => import('@/locales/es'),
  'pt-BR': () => import('@/locales/pt-BR'),
  it: () => import('@/locales/it'),
  pl: () => import('@/locales/pl'),
  ru: () => import('@/locales/ru'),
  uk: () => import('@/locales/uk'),
  vi: () => import('@/locales/vi'),
  th: () => import('@/locales/th'),
};

const loaded = new Map<Locale, Texts>();

/** Has to be done before anything is shown in a language: in __root.tsx, and in client.tsx for the first page. */
export async function loadTexts(locale: Locale): Promise<void> {
  if (!loaded.has(locale)) loaded.set(locale, (await LOADERS[locale]()).default);
}

export function textsIn(locale: Locale): Texts {
  const texts = loaded.get(locale);
  if (!texts) throw new Error(`the texts for ${locale} are not loaded`);
  return texts;
}

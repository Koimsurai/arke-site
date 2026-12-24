import { useMemo, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { LocaleContext } from './locale-context';
import type { Locale } from './locales';
import { createI18n } from './start-i18n';

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const i18n = useMemo(() => createI18n(locale), [locale]);
  return (
    <LocaleContext value={locale}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </LocaleContext>
  );
}

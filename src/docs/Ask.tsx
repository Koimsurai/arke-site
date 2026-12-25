import { useTranslation } from 'react-i18next';
import { LINKS } from '@/lib/release';

/** Where to go for whoever has read everything and still does not know. */
export function Ask() {
  const { t } = useTranslation('docs');
  return (
    <p className="docs-ask">
      {t('help.ask')} <a href={LINKS.discussions}>{t('help.askLink')}</a>
    </p>
  );
}

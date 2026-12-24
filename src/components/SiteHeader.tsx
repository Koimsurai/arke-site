import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/locale-context';
import { DOWNLOADS, LINKS } from '@/lib/release';
import { LanguageMenu } from './LanguageMenu';
import { Mark } from './Mark';
import './site-header.css';

/** The top of every page but the first, whose links lie in the sky. */
export function SiteHeader() {
  const { t } = useTranslation();
  const locale = useLocale();
  return (
    <header className="site-header">
      <Link to="/$locale" params={{ locale }} aria-label={t('nav.home')}>
        <Mark />
      </Link>
      <nav>
        <Link to="/$locale/docs/{-$page}" params={{ locale }}>
          {t('nav.docs')}
          <i className="here" />
        </Link>
        <Link to="/$locale/changelog" params={{ locale }}>
          {t('nav.changelog')}
          <i className="here" />
        </Link>
        <a className="optional" href={LINKS.repository}>
          GitHub
        </a>
        <a href={DOWNLOADS.setup}>{t('nav.download')}</a>
        <LanguageMenu />
      </nav>
    </header>
  );
}

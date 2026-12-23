import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { DOWNLOADS, LINKS } from '@/lib/release';
import { Mark } from './Mark';
import './site-header.css';

/** The top of every page but the first, whose links lie in the sky. */
export function SiteHeader() {
  const { t } = useTranslation();
  return (
    <header className="site-header">
      <Link to="/" aria-label={t('nav.home')}>
        <Mark />
      </Link>
      <nav>
        <Link to="/docs/{-$page}">
          {t('nav.docs')}
          <i className="here" />
        </Link>
        <Link to="/changelog">
          {t('nav.changelog')}
          <i className="here" />
        </Link>
        <a className="optional" href={LINKS.repository}>
          GitHub
        </a>
        <a href={DOWNLOADS.setup}>{t('nav.download')}</a>
      </nav>
    </header>
  );
}

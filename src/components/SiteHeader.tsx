import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/locale-context';
import { toTop } from '@/lib/reading';
import { DOWNLOADS } from '@/lib/release';
import { LanguageMenu } from './LanguageMenu';
import { Mark } from './Mark';
import { shy } from './shy';
import { StarLink } from './StarLink';
import './site-header.css';

/**
 * The top of every page. It goes away while one scrolls down and comes back on the way up. On the first page the links
 * lie in the sky, so there it only comes further down.
 */
export function SiteHeader({ home = false }: { home?: boolean }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!headerRef.current) return;
    const life = new AbortController();
    shy(headerRef.current, { home, signal: life.signal });
    return () => life.abort();
  }, [home]);

  return (
    <header className={`site-header${home ? ' of-home' : ''}`} ref={headerRef} data-away={home || undefined}>
      <Link to="/$locale" params={{ locale }} aria-label={t('nav.home')} onClick={toTop}>
        <Mark />
      </Link>
      <nav>
        <Link to="/$locale/docs/{-$page}" params={{ locale }} onClick={toTop}>
          {t('nav.docs')}
          <i className="here" />
        </Link>
        <Link to="/$locale/changelog" params={{ locale }} onClick={toTop}>
          {t('nav.changelog')}
          <i className="here" />
        </Link>
        <a href={DOWNLOADS.setup}>{t('nav.download')}</a>
        <StarLink />
        <LanguageMenu />
      </nav>
    </header>
  );
}

import { useTranslation } from 'react-i18next';
import { LINKS, STARS } from '@/lib/release';
import './star-link.css';

/** To Arke on GitHub, with how many people have starred it. */
export function StarLink() {
  const { t } = useTranslation();
  return (
    <a className="star" href={LINKS.repository} aria-label={`${t('nav.star')} (${STARS})`}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.6l1.95 4.03 4.4.62-3.2 3.08.78 4.4L8 11.63l-3.93 2.1.78-4.4-3.2-3.08 4.4-.62z" />
      </svg>
      <span>{t('nav.star')}</span>
      <b>{STARS}</b>
    </a>
  );
}

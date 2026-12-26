import { useLocation, useRouter } from '@tanstack/react-router';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/locale-context';
import { addressIn, LANGUAGES, LOCALES, type Locale } from '@/i18n/locales';
import { rememberLocale } from '@/i18n/visitor';
import { keepReading } from '@/lib/reading';
import { Icon } from './Icon';
import './language-menu.css';

/** The same page in the other languages. */
export function LanguageMenu() {
  const { t } = useTranslation();
  const locale = useLocale();
  const router = useRouter();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const life = new AbortController();
    const { signal } = life;
    const outside = ({ target }: Event) => {
      if (target instanceof Node && !rootRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside, { signal });
    document.addEventListener('focusin', outside, { signal });
    addEventListener('keydown', (event) => event.key === 'Escape' && setOpen(false), { signal });
    return () => life.abort();
  }, [open]);

  const choose = (event: MouseEvent, other: Locale) => {
    rememberLocale(other);
    setOpen(false);
    // The real Arke takes its language when it starts, and that is with the page.
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || document.querySelector('#arke-window')) {
      return;
    }
    event.preventDefault();
    const address = addressIn(other, pathname);
    keepReading(address);
    void router.navigate({ href: address, resetScroll: false });
  };

  return (
    <div className="languages" ref={rootRef}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${t('nav.languages')}: ${LANGUAGES[locale]}`}
        onClick={() => setOpen(!open)}
      >
        <Icon name="globe" />
        <span>{LANGUAGES[locale]}</span>
      </button>
      {open && (
        <ul>
          {LOCALES.map((other) => (
            <li key={other}>
              <a
                href={addressIn(other, pathname)}
                lang={other}
                hrefLang={other}
                aria-current={other === locale || undefined}
                onClick={(event) => choose(event, other)}
              >
                {LANGUAGES[other]}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

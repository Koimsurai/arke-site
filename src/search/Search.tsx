import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/arke/logo.svg?url';
import { Icon } from '@/components/Icon';
import { LINKS } from '@/lib/release';
import { Finder } from './finder';
import './search.css';

/** Queries to try, each with what it finds. */
const EXAMPLES = ['name', 'ending', 'recent', 'big'] as const;

/** The third screen: a made-up computer with 100,000 files, searched while typing. */
export function Search() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const finderRef = useRef<Finder | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const life = new AbortController();
    const texts = {
      ready: (total: string) => t('search.ready', { total }),
      matched: (total: string) => t('search.matched', { total }),
    };
    finderRef.current = new Finder(sectionRef.current, texts, t('search.greeting'), life.signal);
    return () => life.abort();
  }, [t]);

  return (
    <section className="finder" ref={sectionRef}>
      <canvas aria-hidden="true" />
      <ol className="years" aria-hidden="true" />
      <i className="finder-dot" />
      <h2>{t('search.title')}</h2>
      <div className="finder-window">
        <div className="finder-bar">
          <img src={logo} alt="" />
          <label>
            <Icon name="search" />
            <input spellCheck={false} autoComplete="off" aria-label={t('search.title')} />
            <button type="button" aria-label={t('search.clear')} onClick={() => finderRef.current?.ask('')}>
              <Icon name="win-close" />
            </button>
            <span className="scope">
              <Icon name="drive" />
              {t('search.scope')}
            </span>
          </label>
          <span className="controls">
            {['win-min', 'win-max', 'win-close'].map((name) => (
              <Icon key={name} name={name} />
            ))}
          </span>
        </div>
        <div className="finder-heads">
          <span>{t('window.columns.name')}</span>
          <span>{t('search.location')}</span>
          <span>{t('window.columns.time')}</span>
          <span>{t('window.columns.size')}</span>
        </div>
        <div className="finder-list" tabIndex={-1}>
          <div className="finder-rows" />
          <p className="prompt">{t('search.prompt')}</p>
          <p className="nothing-found">{t('window.noMatch')}</p>
        </div>
        <output className="finder-status" />
      </div>
      <div className="examples">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => finderRef.current?.ask(t(`search.examples.${example}.query`))}
          >
            <code>{t(`search.examples.${example}.query`)}</code>
            <span>{t(`search.examples.${example}.meaning`)}</span>
          </button>
        ))}
      </div>
      <p className="finder-note">
        {t('search.note')} <a href={LINKS.syntax}>{t('search.syntax')}</a>
      </p>
    </section>
  );
}

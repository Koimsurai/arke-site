import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/arke/logo.svg?url';
import { Icon } from '@/components/Icon';
import { counted } from '@/home/format';
import { useLocale } from '@/i18n/locale-context';
import { stageNow } from '@/stage/current';
import { Finder } from './finder';
import './search.css';

/** Queries to try, each with what it finds. */
const EXAMPLES = ['name', 'ending', 'recent', 'big'] as const;

/** The third screen: a made-up computer with 100,000 files, searched while typing. */
export function Search() {
  const { t } = useTranslation();
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const finderRef = useRef<Finder | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const life = new AbortController();
    const texts = {
      ready: (total: number) => t('search.ready', counted(total, locale)),
      matched: (total: number) => t('search.matched', counted(total, locale)),
      greeting: t('search.greeting'),
    };
    const section = sectionRef.current;
    // Making up a computer takes a while. A bow that comes from another page goes first.
    void Promise.resolve(stageNow()?.still()).then(() => {
      if (!life.signal.aborted) finderRef.current = new Finder(section, locale, texts, life.signal);
    });
    return () => life.abort();
  }, [t, locale]);

  return (
    <section className="finder" ref={sectionRef}>
      <canvas aria-hidden="true" />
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
        {t('search.note')}{' '}
        <Link to="/$locale/docs/{-$page}" params={{ locale, page: 'search' }}>
          {t('search.syntax')}
        </Link>
      </p>
    </section>
  );
}

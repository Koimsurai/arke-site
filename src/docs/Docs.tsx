import { Link } from '@tanstack/react-router';
import { useMemo, useRef, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { BowToc } from '@/components/BowToc';
import { SiteHeader } from '@/components/SiteHeader';
import { Keyboard } from './Keyboard';
import { PAGES, paramOf, type PageId } from './pages';
import type { Page } from './render';
import { SearchGuide } from './SearchGuide';
import '@/components/article.css';
import './docs.css';

/** Pages with something to try, which comes before their first section. */
const PARTS: Partial<Record<PageId, { Part: ComponentType; id: string; title: string }>> = {
  keyboard: { Part: Keyboard, id: 'shortcuts', title: 'keyboard.all' },
  search: { Part: SearchGuide, id: 'filters', title: 'search.filters' },
};

function Pages() {
  const { t } = useTranslation('docs');
  return (
    <nav className="docs-pages" aria-label={t('label')}>
      <ul>
        {PAGES.map((page) => (
          <li key={page}>
            <Link
              to="/docs/{-$page}"
              params={{ page: paramOf(page) }}
              activeOptions={{ exact: true, includeHash: false }}
            >
              {t(`pages.${page}`)}
              <i className="here" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Docs({ id, page }: { id: PageId; page: Page }) {
  const { t } = useTranslation('docs');
  const textRef = useRef<HTMLElement>(null);
  const part = PARTS[id];
  const sections = useMemo(
    () => (part ? [{ id: part.id, title: t(part.title) }, ...page.sections] : page.sections),
    [part, page, t],
  );
  const next = PAGES.at(PAGES.indexOf(id) + 1);
  return (
    <main className="docs">
      <SiteHeader />
      <article className="article" ref={textRef}>
        <Pages />
        <h1>{page.title}</h1>
        {/* eslint-disable @eslint-react/dom-no-dangerously-set-innerhtml -- made from our own files */}
        <div className="lead" dangerouslySetInnerHTML={{ __html: page.intro }} />
        {part && <part.Part />}
        <div className="prose" dangerouslySetInnerHTML={{ __html: page.body }} />
        {/* eslint-enable @eslint-react/dom-no-dangerously-set-innerhtml */}
        {next && (
          <p className="docs-next">
            <span>{t('next')}</span>
            <Link to="/docs/{-$page}" params={{ page: paramOf(next) }}>
              {t(`pages.${next}`)}
            </Link>
          </p>
        )}
      </article>
      <BowToc key={id} label={t('contents')} items={sections} text={textRef} />
    </main>
  );
}

/** The bow stands beside this page too, with no names on it. */
const NOTHING: never[] = [];

export function MissingPage() {
  const { t } = useTranslation('docs');
  const textRef = useRef<HTMLElement>(null);
  return (
    <main className="docs">
      <SiteHeader />
      <article className="article" ref={textRef}>
        <Pages />
        <h1>{t('missing')}</h1>
      </article>
      <BowToc label={t('contents')} items={NOTHING} text={textRef} />
    </main>
  );
}

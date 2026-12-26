import { Link, useRouter } from '@tanstack/react-router';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { SiteHeader } from '@/components/SiteHeader';
import { useLocale } from '@/i18n/locale-context';
import { goOnReading, toTop } from '@/lib/reading';
import { stageNow } from '@/stage/current';
import { glideTo } from '@/stage/glide';
import { Ask } from './Ask';
import { Finder } from './Finder';
import { follow } from './follow';
import { Keyboard } from './Keyboard';
import { readEntries } from './load';
import { CHAPTERS, chapterOf, PAGES, paramOf, type PageId } from './pages';
import type { Page, Section } from './render';
import { SearchGuide } from './SearchGuide';
import '@/components/article.css';
import './docs.css';
import './frame.css';

/** Pages with something to try, which comes before their first section. */
const PARTS: Partial<Record<PageId, { Part: ComponentType; id: string; title: string }>> = {
  keyboard: { Part: Keyboard, id: 'shortcuts', title: 'keyboard.all' },
  search: { Part: SearchGuide, id: 'filters', title: 'search.filters' },
};

const NOTHING: readonly Section[] = [];

/** How long a button says that something was copied. */
const COPIED = 1600;

interface MenuProps {
  id?: PageId;
  sections: readonly Section[];
  onFind: () => void;
  onGo: (section: string) => void;
}

/** The list of all pages: on the left, or on a phone behind a button in a bar. */
function Menu({ id, sections, onFind, onGo }: MenuProps) {
  const { t } = useTranslation('docs');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const life = new AbortController();
    const { signal } = life;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside, { signal });
    addEventListener('keydown', (event) => event.key === 'Escape' && setOpen(false), { signal });
    return () => life.abort();
  }, [open]);

  const find = () => {
    setOpen(false);
    onFind();
  };

  return (
    <div className="docs-side" ref={rootRef} data-open={open || undefined}>
      <div className="docs-bar">
        <button
          type="button"
          aria-expanded={open}
          aria-label={id ? `${t('menu')}: ${t(`pages.${id}`)}` : t('menu')}
          onClick={() => setOpen(!open)}
        >
          <Icon name="chevron-right" />
          <span>{id ? t(`pages.${id}`) : t('menu')}</span>
        </button>
        <button type="button" aria-label={t('find.open')} onClick={find}>
          <Icon name="search" />
        </button>
      </div>
      <div className="docs-menu">
        <button type="button" className="docs-find" onClick={find} onPointerEnter={() => void readEntries(locale)}>
          <Icon name="search" />
          <span>{t('find.open')}</span>
          <kbd>Ctrl K</kbd>
        </button>
        <nav aria-label={t('menu')}>
          {CHAPTERS.map(({ id: chapter, pages }) => (
            <section key={chapter}>
              <h2>{t(`chapters.${chapter}`)}</h2>
              <ul>
                {pages.map((page) => (
                  <li key={page}>
                    <Link
                      to="/$locale/docs/{-$page}"
                      params={{ locale, page: paramOf(page) }}
                      activeOptions={{ exact: true, includeHash: false }}
                      onClick={(event) => {
                        setOpen(false);
                        toTop(event);
                      }}
                    >
                      <i className="here" />
                      <span>{t(`pages.${page}`)}</span>
                    </Link>
                    {page === id && (
                      <Sections
                        sections={sections}
                        onGo={(section) => {
                          setOpen(false);
                          onGo(section);
                        }}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Sections({ sections, onGo }: { sections: readonly Section[]; onGo: (id: string) => void }) {
  return (
    <ol>
      {sections.map(({ id, title }) => (
        <li key={id} data-id={id}>
          <a
            href={`#${id}`}
            onClick={(event) => {
              event.preventDefault();
              onGo(id);
            }}
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** What is around every page: the header, the list of pages, the sections of this one and the search. */
function Frame({ id, sections, children }: { id?: PageId; sections: readonly Section[]; children: ReactNode }) {
  const { t } = useTranslation('docs');
  const router = useRouter();
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLElement>(null);
  const tocRef = useRef<HTMLElement>(null);
  const [finding, setFinding] = useState(false);

  // This is a place to look things up in. The bow goes out of the view and waits there for the next page.
  useEffect(() => stageNow()?.leave(), []);

  useEffect(() => {
    const [root, text, list] = [rootRef.current, textRef.current, tocRef.current];
    if (!root || !text || !list) return;
    const life = new AbortController();
    follow({ root, list, text, signal: life.signal });
    return () => life.abort();
  }, [sections]);

  useEffect(() => {
    const life = new AbortController();
    addEventListener(
      'keydown',
      (event) => {
        if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.code !== 'KeyK') return;
        // On the keyboard to try, it is a key like any other.
        if (document.activeElement?.closest('.board')) return;
        event.preventDefault();
        setFinding(true);
      },
      { signal: life.signal },
    );
    return () => life.abort();
  }, []);

  const go = useCallback((section: string) => {
    const element = section ? document.getElementById(section) : rootRef.current;
    if (!element || !textRef.current) return;
    history.replaceState(history.state, '', section ? `#${section}` : location.pathname);
    void glideTo(element, textRef.current);
  }, []);

  const found = (section?: string) => {
    setFinding(false);
    if (section !== undefined) go(section);
  };

  /** The texts are plain HTML, so what can be clicked in them is taken care of here. */
  const click = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const copy = event.target.closest<HTMLElement>('.code > button');
    if (copy) {
      const code = copy.parentElement?.querySelector('code');
      if (!code) return;
      navigator.clipboard.writeText(code.textContent.trim()).then(
        () => {
          copy.textContent = t('copied');
          setTimeout(() => {
            copy.textContent = t('copy');
          }, COPIED);
        },
        // The browser refuses it. Selected, it takes only one key.
        () => getSelection()?.selectAllChildren(code),
      );
      return;
    }
    const href = event.target.closest('a')?.getAttribute('href');
    if (!href || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    if (href.startsWith('#')) go(decodeURIComponent(href.slice(1)));
    else if (href.startsWith('/')) void router.navigate({ href: decodeURI(href) });
    else return;
    event.preventDefault();
  };

  return (
    <main className="docs" ref={rootRef}>
      <SiteHeader />
      <Menu id={id} sections={sections} onFind={() => setFinding(true)} onGo={go} />
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- the links and buttons inside have keys of their own */}
      <article className="article" ref={textRef} onClick={click}>
        {children}
      </article>
      <nav className="docs-toc" aria-label={t('contents')}>
        {sections.length > 0 && <p>{t('contents')}</p>}
        <div ref={(element) => void (tocRef.current = element)}>
          <Sections sections={sections} onGo={go} />
        </div>
      </nav>
      {finding && <Finder here={id} onClose={found} />}
    </main>
  );
}

export function Docs({ id, page }: { id: PageId; page: Page }) {
  const { t } = useTranslation('docs');
  const locale = useLocale();
  const part = PARTS[id];
  const sections = useMemo(
    () => (part ? [{ id: part.id, title: t(part.title) }, ...page.sections] : page.sections),
    [part, page, t],
  );
  useLayoutEffect(goOnReading, []);
  const at = PAGES.indexOf(id);
  const ends = [
    { name: 'previous', page: at > 0 ? PAGES[at - 1] : undefined },
    { name: 'next', page: PAGES.at(at + 1) },
  ] as const;
  return (
    <Frame id={id} sections={sections}>
      <p className="docs-chapter">{t(`chapters.${chapterOf(id)}`)}</p>
      <h1>{page.title}</h1>
      {/* eslint-disable @eslint-react/dom-no-dangerously-set-innerhtml -- made from our own files */}
      <div className="lead" dangerouslySetInnerHTML={{ __html: page.intro }} />
      {/* On a phone, where it is not beside the text. A click on a link is taken care of by the frame. */}
      <nav className="docs-contents" aria-label={t('contents')}>
        <ul>
          {sections.map(({ id: section, title }) => (
            <li key={section}>
              <a href={`#${encodeURIComponent(section)}`}>{title}</a>
            </li>
          ))}
        </ul>
      </nav>
      {part && <part.Part />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: page.body }} />
      {/* eslint-enable @eslint-react/dom-no-dangerously-set-innerhtml */}
      <Ask />
      <div className="docs-ends">
        {ends.map(
          ({ name, page: other }) =>
            other && (
              <Link key={name} className={name} to="/$locale/docs/{-$page}" params={{ locale, page: paramOf(other) }}>
                <span>{t(name)}</span>
                {t(`pages.${other}`)}
              </Link>
            ),
        )}
      </div>
    </Frame>
  );
}

export function MissingPage() {
  const { t } = useTranslation('docs');
  return (
    <Frame sections={NOTHING}>
      <h1>{t('missing')}</h1>
      <p>{t('missingHint')}</p>
    </Frame>
  );
}

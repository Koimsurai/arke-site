import { Link } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { wordsOf } from '@/changelog/parse';
import { Icon } from '@/components/Icon';
import { Marked } from '@/components/Rich';
import { useLocale } from '@/i18n/locale-context';
import { filtersOf } from './filters';
import { excerptOf, find, type Entry } from './find';
import { readEntries } from './load';
import { paramOf } from './pages';
import { GROUPS } from './shortcuts';
import './finder.css';

const SHOWN = 30;

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- a list of links that is steered from the box, which no element does */

/** The search over all pages, with every shortcut and filter of Arke in it as well. */
export function Finder({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('docs');
  const locale = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [texts, setTexts] = useState<Entry[]>([]);
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);

  useEffect(() => {
    let gone = false;
    void readEntries(locale).then((entries) => {
      if (!gone) setTexts(entries);
    });
    const dialog = dialogRef.current;
    const life = new AbortController();
    dialog?.showModal();
    // Beside the box is still the dialog itself; everything in the box is something else.
    dialog?.addEventListener('click', (event) => event.target === dialog && dialog.close(), { signal: life.signal });
    // Whoever goes back wants to see the page from before.
    addEventListener('popstate', () => dialog?.close(), { signal: life.signal });
    return () => {
      gone = true;
      life.abort();
    };
  }, [locale]);

  const entries = useMemo(
    () => [
      ...texts,
      ...GROUPS.flatMap(({ group, shortcuts }) =>
        shortcuts.map(({ id, keys }): Entry => ({
          page: 'keyboard',
          id: 'shortcuts',
          title: t(`shortcuts.${id}.full`),
          text: `${t(`shortcuts.${id}.short`)} ${t(`keyboard.groups.${group}`)}`,
          keys: keys[0],
        })),
      ),
      ...filtersOf(t).map(({ id, examples }): Entry => ({
        page: 'search',
        id: 'filters',
        title: examples[0],
        text: t(`search.kinds.${id}`),
      })),
    ],
    [texts, t],
  );
  const words = useMemo(() => wordsOf(text), [text]);
  // Before anything is typed, all pages.
  const found = useMemo(
    () => (words.length ? find(entries, words).slice(0, SHOWN) : texts.filter(({ id }) => !id)),
    [entries, texts, words],
  );

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at, found]);

  const steer = (event: KeyboardEvent) => {
    // Enter and the arrows also choose among characters while Chinese is typed.
    if (event.nativeEvent.isComposing || !found.length) return;
    if (event.key === 'ArrowDown') setAt((at + 1) % found.length);
    else if (event.key === 'ArrowUp') setAt((at + found.length - 1) % found.length);
    else if (event.key === 'Enter') listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
    else return;
    event.preventDefault();
  };

  return (
    <dialog className="docs-finder" ref={dialogRef} aria-label={t('find.open')} onClose={onClose}>
      <div>
        <label>
          <Icon name="search" />
          <input
            value={text}
            spellCheck={false}
            autoComplete="off"
            role="combobox"
            aria-expanded={found.length > 0}
            aria-controls="docs-found"
            aria-activedescendant={found.length ? `docs-found-${at}` : undefined}
            aria-label={t('find.open')}
            placeholder={t('find.placeholder')}
            onChange={(event) => {
              setText(event.target.value);
              setAt(0);
            }}
            onKeyDown={steer}
          />
          <button type="button" onClick={() => dialogRef.current?.close()}>
            <kbd>Esc</kbd>
            <span>{t('find.close')}</span>
          </button>
        </label>
        <div className="docs-found" id="docs-found" role="listbox" aria-label={t('find.results')} ref={listRef}>
          {found.map(({ page, id, title, text: passage, keys }, i) => (
            <Link
              // With the words, for browsers that translate the page (see Changelog.tsx).
              key={`${words.join(' ')}|${page}#${id} ${title}`}
              id={`docs-found-${i}`}
              role="option"
              aria-selected={i === at}
              tabIndex={-1}
              to="/$locale/docs/{-$page}"
              params={{ locale, page: paramOf(page) }}
              hash={id || undefined}
              onPointerMove={() => setAt(i)}
              onClick={() => dialogRef.current?.close()}
            >
              <b>
                <Marked text={title} words={words} />
              </b>
              {keys && (
                <kbd>
                  <Marked text={keys} words={words} />
                </kbd>
              )}
              {id && <span>{t(`pages.${page}`)}</span>}
              {!keys && (
                <p>
                  <Marked text={excerptOf({ title, text: passage }, words)} words={words} />
                </p>
              )}
            </Link>
          ))}
          {words.length > 0 && texts.length > 0 && !found.length && (
            <p className="docs-none">{t('find.nothing', { text })}</p>
          )}
        </div>
      </div>
    </dialog>
  );
}

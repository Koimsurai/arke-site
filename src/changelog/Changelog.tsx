import { useElementScrollRestoration, useHydrated } from '@tanstack/react-router';
import { memo, useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BowToc } from '@/components/BowToc';
import { Icon } from '@/components/Icon';
import { Rich } from '@/components/Rich';
import { SiteHeader } from '@/components/SiteHeader';
import { counted, formatCount, formatDay } from '@/home/format';
import { useLocale } from '@/i18n/locale-context';
import { goOnReading, isKept } from '@/lib/reading';
import { LINKS } from '@/lib/release';
import { stageNow } from '@/stage/current';
import { glideTo } from '@/stage/glide';
import { ChangeLines } from './lines';
import { isFound, wordsOf, type Change, type Group, type Outline, type Release } from './parse';
import { languageOf, releasesIn } from './releases';
import '@/components/article.css';
import './changelog.css';

/** How many fixes of a release are shown until someone wants all of them. */
const FIRST_FIXES = 8;

/** The anchor of a release, such as `#0.14.2`. */
const sectionOf = (version: string) => document.getElementById(version);

interface EntryProps {
  change: Change;
  words: readonly string[];
  late: boolean;
  /** Of its title: 3 where no heading is shown above the list. */
  level: 3 | 4;
}

function Entry({ change, words, late, level }: EntryProps) {
  return (
    <li className={late ? 'late' : undefined}>
      {change.title && (
        <h4 aria-level={level}>
          <Rich text={change.title} words={words} />
        </h4>
      )}
      <Rich text={change.text} words={words} />
      {change.issues.map((issue) => (
        <a key={issue} className="issue" href={`${LINKS.repository}/issues/${issue}`}>
          #{issue}
        </a>
      ))}
    </li>
  );
}

const Changes = memo(function Changes({ group, words }: { group: Group; words: readonly string[] }) {
  const { t } = useTranslation();
  const language = languageOf(useLocale());
  const [open, setOpen] = useState(false);
  const { kind, lead, changes } = group;
  const short = kind === 'fixes' && !open && !words.length && changes.length > FIRST_FIXES + 2;
  const shown = short ? changes.slice(0, FIRST_FIXES) : changes;
  return (
    <div className={`changes ${kind}`}>
      {kind === 'other' ? (
        <p lang={language}>{lead}</p>
      ) : (
        <h3>
          {t(`changelog.kinds.${kind}`)}
          {kind !== 'highlights' && <span>{changes.length}</span>}
        </h3>
      )}
      <ul lang={language}>
        {shown.map((change, i) => (
          <Entry
            // As a new entry for other words: a browser that translates the page puts its own text in the place of ours,
            // and React cannot take apart what is no longer there.
            key={`${words.join(' ')}|${change.title}${change.text}`}
            change={change}
            words={words}
            late={open && !words.length && i >= FIRST_FIXES}
            level={kind === 'highlights' || kind === 'other' ? 3 : 4}
          />
        ))}
      </ul>
      {short && (
        <button type="button" onClick={() => setOpen(true)}>
          {t('changelog.more', { total: changes.length - FIRST_FIXES })}
        </button>
      )}
    </div>
  );
});

/** Only the changes that were searched for. */
function search(releases: readonly Release[], words: readonly string[]): Map<string, Group[]> {
  return new Map(
    releases.map(({ version, groups }) => [
      version,
      groups
        .map((group) => ({ ...group, changes: group.changes.filter((change) => isFound(change, words)) }))
        .filter(({ changes }) => changes.length),
    ]),
  );
}

interface Props {
  outline: Outline[];
  /** The newest release with its texts; the others are loaded once the page is there. */
  latest: Release;
}

export function Changelog({ outline, latest }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();
  const skyRef = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => new ChangeLines(outline), [outline]);
  // From another page only what is in the view comes along: the more text there is, the longer the page stands still.
  const hydrated = useHydrated();
  const [releases, setReleases] = useState<Release[]>(() => [
    hydrated ? { ...latest, groups: latest.groups.slice(0, 1) } : latest,
  ]);
  const [text, setText] = useState('');
  const [pointed, setPointed] = useState(-1);
  const words = useDeferredValue(useMemo(() => wordsOf(text), [text]));
  const textRef = useRef<HTMLDivElement>(null);
  // Where someone who comes back or loads the page again was.
  const scrolled = useElementScrollRestoration({ getElement: () => window });
  const [before] = useState(scrolled?.scrollY ?? 0);
  const [goesOn] = useState(isKept);

  const versionOf = useMemo(() => outline.flatMap(({ version, kinds }) => kinds.map(() => version)), [outline]);
  const complete = releases.length === outline.length;
  const changes = useMemo(
    () => (complete ? releases.flatMap(({ groups }) => groups.flatMap((group) => group.changes)) : []),
    [complete, releases],
  );
  const byVersion = useMemo(
    () =>
      words.length
        ? search(releases, words)
        : new Map(releases.map(({ version, groups }): [string, Group[]] => [version, groups])),
    [releases, words],
  );
  const contents = useMemo(
    () =>
      outline
        .filter(({ version }) => !(words.length && complete) || byVersion.get(version)?.length)
        .map(({ version }) => ({ id: version, title: version, minor: !version.endsWith('.0') })),
    [outline, words, complete, byVersion],
  );
  const total = [...byVersion.values()].flat().reduce((sum, group) => sum + group.changes.length, 0);

  useEffect(() => {
    let gone = false;
    let frame = 0;
    // All at once they would make the page stumble, so they come after the bow, one in each frame. Someone who is
    // already further down, such as after a reload or in another language, is waiting for them.
    const isDown = before > 0 || goesOn;
    const bow = isDown ? undefined : stageNow()?.still();
    void Promise.all([releasesIn(locale), bow]).then(([all]) => {
      const add = (count: number) => {
        if (gone) return;
        setReleases(all.slice(0, count));
        if (count < all.length) frame = requestAnimationFrame(() => add(count + 1));
      };
      add(isDown || location.hash ? all.length : 1);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
    };
  }, [locale, before, goesOn]);

  // The place from before, or an older release that is linked to, is only there when everything above has its height.
  useLayoutEffect(() => {
    if (!complete) return;
    if (goesOn) goOnReading();
    else if (before) scrollTo({ top: before, behavior: 'instant' });
    else if (location.hash) sectionOf(location.hash.slice(1))?.scrollIntoView();
  }, [complete, before, goesOn]);

  // Every change is a line across the bow, which is the one of all pages.
  useEffect(() => {
    const [stage, sky] = [stageNow(), skyRef.current];
    if (!stage || !sky) return;
    stage.texture = lines;
    const life = new AbortController();
    const { signal } = life;
    const under = ({ clientX, clientY }: MouseEvent) => stage.at((shape) => lines.changeUnder(shape, clientX, clientY));
    const point = (change: number) => {
      if (!lines.point(change)) return;
      sky.style.cursor = change < 0 ? '' : 'pointer';
      setPointed(change);
      stage.wake();
    };
    sky.addEventListener('pointermove', (event) => point(under(event)), { signal });
    sky.addEventListener('pointerleave', () => point(-1), { signal });
    addEventListener('scroll', () => point(-1), { signal, passive: true });
    sky.addEventListener(
      'click',
      (event) => {
        const section = sectionOf(versionOf[under(event)] ?? '');
        if (!section || !textRef.current) return;
        point(-1);
        history.replaceState(history.state, '', `#${section.id}`);
        void glideTo(section, textRef.current);
      },
      { signal },
    );
    return () => life.abort();
  }, [lines, versionOf]);

  const place = useCallback((places: ReadonlyMap<string, number>) => lines.place(places), [lines]);

  useEffect(() => {
    const found =
      words.length && complete ? Uint8Array.from(changes, (change) => Number(isFound(change, words))) : null;
    lines.light(found);
    stageNow()?.wake();
  }, [lines, words, complete, changes]);

  const change = pointed >= 0 ? changes[pointed] : undefined;

  return (
    <main className="changelog">
      <SiteHeader />
      <div className="changelog-head">
        <div className="changelog-sky" ref={skyRef} />
        <div className="changelog-title">
          <h1>{t('nav.changelog')}</h1>
          <p className="changelog-facts">
            {t('changelog.facts', { releases: outline.length, changes: formatCount(versionOf.length, locale) })}
            {languageOf(locale) !== locale && <small>{t('changelog.untranslated')}</small>}
          </p>
          <label className="changelog-search">
            <Icon name="search" />
            <input
              type="search"
              value={text}
              spellCheck={false}
              autoComplete="off"
              placeholder={t('changelog.placeholder')}
              aria-label={t('changelog.search')}
              onChange={(event) => setText(event.target.value)}
            />
          </label>
          <output>{words.length > 0 && complete && t('changelog.found', counted(total, locale))}</output>
          <p key={pointed} className="changelog-pointed" aria-hidden="true">
            {pointed < 0 ? (
              t('changelog.hint')
            ) : (
              <>
                <b>{versionOf[pointed]}</b>
                {change && <Rich text={change.title ?? change.text} />}
              </>
            )}
          </p>
        </div>
      </div>

      <div className="article releases" ref={textRef}>
        {words.length > 0 && complete && !total && <p className="changelog-none">{t('changelog.nothing')}</p>}
        {outline.map(({ version, date }) => {
          const groups = byVersion.get(version);
          return (
            <section
              key={version}
              id={version}
              className={groups ? undefined : 'waiting'}
              hidden={words.length > 0 && complete && !groups?.length}
            >
              <header>
                <h2>
                  <a href={`#${version}`}>{version}</a>
                </h2>
                {date && <time dateTime={date}>{formatDay(date, locale)}</time>}
                <a href={`${LINKS.repository}/releases/tag/v${version}`}>{t('changelog.files')}</a>
              </header>
              {groups?.map((group) => (
                <Changes key={`${group.kind}${group.lead}`} group={group} words={words} />
              ))}
            </section>
          );
        })}
      </div>
      <BowToc label={t('changelog.versions')} items={contents} text={textRef} sky={skyRef} onPlaces={place} />
    </main>
  );
}

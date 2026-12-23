import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BowToc } from '@/components/BowToc';
import { Icon } from '@/components/Icon';
import { Rich } from '@/components/Rich';
import { SiteHeader } from '@/components/SiteHeader';
import { formatCount } from '@/home/format';
import { LINKS } from '@/lib/release';
import { bowOf, type ChangeBow } from './bow';
import { isFound, wordsOf, type Change, type Group, type Outline, type Release } from './parse';
import '@/components/article.css';
import './changelog.css';

/** How many fixes of a release are shown until someone wants all of them. */
const FIRST_FIXES = 8;

/** The anchor of a release, such as `#0.14.2`. */
const show = (version: string) => document.getElementById(version)?.scrollIntoView({ block: 'start' });

function Entry({ change, words }: { change: Change; words: readonly string[] }) {
  return (
    <li>
      {change.title && (
        <h4>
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

function Changes({ group, words }: { group: Group; words: readonly string[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { kind, lead, changes } = group;
  const short = kind === 'fixes' && !open && !words.length && changes.length > FIRST_FIXES + 2;
  const shown = short ? changes.slice(0, FIRST_FIXES) : changes;
  return (
    <div className={`changes ${kind}`}>
      {kind === 'other' ? (
        <p>{lead}</p>
      ) : (
        <h3>
          {t(`changelog.kinds.${kind}`)}
          {kind !== 'highlights' && <span>{changes.length}</span>}
        </h3>
      )}
      <ul>
        {shown.map((change) => (
          <Entry key={`${change.title}${change.text}`} change={change} words={words} />
        ))}
      </ul>
      {short && (
        <button type="button" onClick={() => setOpen(true)}>
          {t('changelog.more', { total: changes.length - FIRST_FIXES })}
        </button>
      )}
    </div>
  );
}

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
  const headRef = useRef<HTMLDivElement>(null);
  const bowRef = useRef<ChangeBow | null>(null);
  const [releases, setReleases] = useState<Release[]>([latest]);
  const [text, setText] = useState('');
  const [pointed, setPointed] = useState(-1);
  const words = useDeferredValue(useMemo(() => wordsOf(text), [text]));
  const textRef = useRef<HTMLDivElement>(null);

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
    void import('./releases').then(({ releases: all }) => {
      if (!gone) setReleases(all);
    });
    return () => {
      gone = true;
    };
  }, []);

  // A link to an older release can only be followed when the ones before it have their full height.
  useEffect(() => {
    if (complete && location.hash) show(decodeURIComponent(location.hash.slice(1)));
  }, [complete]);

  useEffect(() => {
    if (!headRef.current) return;
    const life = new AbortController();
    bowRef.current = bowOf(headRef.current, {
      outline,
      signal: life.signal,
      onPoint: setPointed,
      onPick: (change) => {
        history.replaceState(history.state, '', `#${versionOf[change]}`);
        show(versionOf[change]);
      },
    });
    return () => life.abort();
  }, [outline, versionOf]);

  useEffect(() => {
    const found =
      words.length && complete ? Uint8Array.from(changes, (change) => Number(isFound(change, words))) : null;
    bowRef.current?.light(found);
  }, [words, complete, changes]);

  const change = pointed >= 0 ? changes[pointed] : undefined;

  return (
    <main className="changelog">
      <SiteHeader />
      <div className="changelog-head" ref={headRef}>
        <canvas aria-hidden="true" />
        <div className="changelog-title">
          <h1>{t('nav.changelog')}</h1>
          <p className="changelog-facts">
            {t('changelog.facts', { releases: outline.length, changes: formatCount(versionOf.length) })}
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
          <output>{words.length > 0 && complete && t('changelog.found', { total: formatCount(total) })}</output>
          <p className="changelog-pointed" aria-hidden="true">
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
        {words.length > 0 && complete && !total && <p className="nothing">{t('changelog.nothing')}</p>}
        {outline.map(({ version, date }) => {
          const groups = byVersion.get(version);
          return (
            <section key={version} id={version} hidden={words.length > 0 && complete && !groups?.length}>
              <header>
                <h2>
                  <a href={`#${version}`}>{version}</a>
                </h2>
                {date && <time dateTime={date}>{date.split('-').map(Number).join('/')}</time>}
                <a href={`${LINKS.repository}/releases/tag/v${version}`}>{t('changelog.files')}</a>
              </header>
              {groups?.map((group) => (
                <Changes key={`${group.kind}${group.lead}`} group={group} words={words} />
              ))}
            </section>
          );
        })}
      </div>
      <BowToc label={t('changelog.versions')} items={contents} text={textRef} />
    </main>
  );
}

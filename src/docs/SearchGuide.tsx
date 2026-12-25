import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { Marked } from '@/components/Rich';
import { counted, formatSize, formatTime } from '@/home/format';
import { kindIcon } from '@/home/icons';
import { KINDS } from '@/home/library';
import { seededRandom } from '@/home/random';
import { breathe } from '@/home/wake';
import { useLocale } from '@/i18n/locale-context';
import { textsIn } from '@/i18n/texts';
import { Computer } from '@/search/computer';
import { parseQuery } from '@/search/query';
import { filtersOf } from './filters';

const FIRST = 'type:image size:>1mb dm:30d';
const SHOWN = 7;

/** The filters of Arke's search, with a made-up computer to try them on. */
export function SearchGuide() {
  const { t } = useTranslation('docs');
  const { t: common } = useTranslation();
  const locale = useLocale();
  const [text, setText] = useState(FIRST);
  const [computer, setComputer] = useState<Computer | null>(null);
  const query = useDeferredValue(text);

  useEffect(() => {
    let gone = false;
    const now = Date.now() - new Date().getTimezoneOffset() * 60_000;
    void Computer.create(seededRandom(20261224), textsIn(locale).names, now, breathe).then((made) => {
      if (!gone) setComputer(made);
    });
    return () => {
      gone = true;
    };
  }, [locale]);

  const asked = useMemo(() => computer && parseQuery(query, computer.now), [computer, query]);
  const found = useMemo(() => (computer && asked ? computer.find(asked) : null), [computer, asked]);

  return (
    <>
      <div className="try framed">
        <label>
          <Icon name="search" />
          <input
            value={text}
            spellCheck={false}
            autoComplete="off"
            aria-label={t('search.label')}
            onChange={(event) => setText(event.target.value)}
          />
          <output>{found && asked && !asked.empty && t('search.found', counted(found.length, locale))}</output>
        </label>
        <ul>
          {computer &&
            found &&
            Array.from(found.subarray(0, SHOWN), (i) => (
              // With the words, for browsers that translate the page (see Changelog.tsx).
              <li key={`${asked?.words.join(' ')}|${i}`}>
                {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- our own SVG files */}
                <span className="contents" dangerouslySetInnerHTML={{ __html: kindIcon(KINDS[computer.kinds[i]]) }} />
                <b>
                  <Marked text={computer.names[i]} words={asked?.words ?? []} />
                </b>
                <span>{computer.folders[i]}</span>
                <span>{formatTime(computer.times[i], locale)}</span>
                <span>{formatSize(computer.sizes[i], locale)}</span>
              </li>
            ))}
          {found?.length === 0 && <li className="none">{common('window.noMatch')}</li>}
        </ul>
        <p>{t('search.note')}</p>
      </div>

      <h2 id="filters">{t('search.filters')}</h2>
      <dl className="filters">
        {filtersOf(t).map(({ id, examples, live }) => (
          <div key={id}>
            <dt>
              {examples.map((example) =>
                live ? (
                  <button key={example} type="button" onClick={() => setText(example)}>
                    {example}
                  </button>
                ) : (
                  <code key={example}>{example}</code>
                ),
              )}
            </dt>
            <dd>{t(`search.kinds.${id}`)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

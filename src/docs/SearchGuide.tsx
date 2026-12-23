import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { Marked } from '@/components/Rich';
import { formatCount, formatSize, formatTime } from '@/home/format';
import { kindIcon } from '@/home/icons';
import { KINDS } from '@/home/library';
import { names } from '@/home/names/zh-TW';
import { seededRandom } from '@/home/random';
import { breathe } from '@/home/wake';
import { Computer } from '@/search/computer';
import { parseQuery } from '@/search/query';

/** What can be written in the box. The files here are made up and have no contents, so not all of it can be tried. */
const FILTERS = [
  { id: 'type', examples: ['type:image', 'type:document;archive'], live: true },
  { id: 'ext', examples: ['ext:pdf;docx', '*.png'], live: true },
  { id: 'size', examples: ['size:>10mb', 'size:1mb..10mb', 'size:large'], live: true },
  { id: 'dm', examples: ['dm:today', 'dm:7d', 'dm:2026-11', 'dm:>2026-01-01'], live: true },
  { id: 'path', examples: ['2025\\發票'], live: true },
  { id: 'folder', examples: ['file:', 'folder:'], live: false },
  { id: 'content', examples: ['content:"交貨日期"'], live: false },
] as const;

const FIRST = 'type:image size:>1mb dm:30d';
const SHOWN = 7;

/** The filters of Arke's search, with a made-up computer to try them on. */
export function SearchGuide() {
  const { t } = useTranslation('docs');
  const { t: common } = useTranslation();
  const [text, setText] = useState(FIRST);
  const [computer, setComputer] = useState<Computer | null>(null);
  const query = useDeferredValue(text);

  useEffect(() => {
    let gone = false;
    const now = Date.now() - new Date().getTimezoneOffset() * 60_000;
    void Computer.create(seededRandom(20261224), names, now, breathe).then((made) => {
      if (!gone) setComputer(made);
    });
    return () => {
      gone = true;
    };
  }, []);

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
          <output>{found && asked && !asked.empty && t('search.found', { total: formatCount(found.length) })}</output>
        </label>
        <ul>
          {computer &&
            found &&
            Array.from(found.subarray(0, SHOWN), (i) => (
              <li key={i}>
                {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- our own SVG files */}
                <span className="contents" dangerouslySetInnerHTML={{ __html: kindIcon(KINDS[computer.kinds[i]]) }} />
                <b>
                  <Marked text={computer.names[i]} words={asked?.words ?? []} />
                </b>
                <span>{computer.folders[i]}</span>
                <span>{formatTime(computer.times[i])}</span>
                <span>{formatSize(computer.sizes[i])}</span>
              </li>
            ))}
          {found?.length === 0 && <li className="none">{common('window.noMatch')}</li>}
        </ul>
        <p>{t('search.note')}</p>
      </div>

      <h2 id="filters">{t('search.filters')}</h2>
      <dl className="filters">
        {FILTERS.map(({ id, examples, live }) => (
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

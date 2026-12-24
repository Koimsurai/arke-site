import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/arke/logo.svg?url';
import { Icon } from '@/components/Icon';
import { counted, formatCount, formatSeconds } from '@/home/format';
import { eyePath } from '@/home/geometry';
import { folderIcon } from '@/home/icons';
import { useLocale } from '@/i18n/locale-context';
import { LINKS } from '@/lib/release';
import { Pour, type Phase } from './pour';
import { RACERS, TASKS, type Task } from './tasks';
import './speed.css';

/** The keys that start a task, as in both programs. */
const KEYS: Record<Task['id'], 'paste' | 'delete' | 'erase'> = {
  copy: 'paste',
  move: 'paste',
  extract: 'paste',
  erase: 'erase',
  recycleFolder: 'delete',
  recycleFiles: 'delete',
};

/** All bars in the table have the same scale, which ends with the longest time. */
const LONGEST = Math.max(...TASKS.map((task) => task.explorer));

/** A straight piece of the line from the first screen, opened up around the text. */
const FLAT = { width: 236, centreY: 100_022 };
const EYE = { angle: 0, radius: 100_000, half: 58, height: 19, tip: 56 };

function pressed(e: KeyboardEvent): 'paste' | 'delete' | 'erase' | null {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') return 'paste';
  if (e.key === 'Delete') return e.shiftKey ? 'erase' : 'delete';
  return null;
}

/** How far File Explorer is, with the number where the language wants it. pour.ts writes the number. */
function Percent() {
  const { t } = useTranslation();
  const [before, after] = t('speed.percent', { done: '|' }).split('|');
  return (
    <>
      {before}
      <span className="percent">0</span>
      {after}
    </>
  );
}

/** The second screen: the same files go into Arke and into File Explorer, side by side and in real time. */
export function Speed() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [chosen, setChosen] = useState<Task>(TASKS[0]);
  const [phase, setPhase] = useState<Phase>('ready');
  const sectionRef = useRef<HTMLElement>(null);
  const pourRef = useRef<Pour | null>(null);
  const keysRef = useRef(KEYS.copy);

  useEffect(() => {
    if (!sectionRef.current) return;
    const life = new AbortController();
    const texts = { items: (total: number) => t('window.items', counted(total, locale)), folder: t('speed.source') };
    const pour = new Pour(sectionRef.current, locale, texts, setPhase, life.signal);
    pourRef.current = pour;
    window.addEventListener(
      'keydown',
      (e) => {
        const keys = pressed(e);
        if (!pour.hasKeys || !keys) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (keys === keysRef.current) pour.press();
      },
      { capture: true, signal: life.signal },
    );
    return () => life.abort();
  }, [t, locale]);

  const nameOf = (task: Task) => t(`speed.tasks.${task.id}`, { total: formatCount(task.files, locale) });
  const choose = (task: Task) => {
    setChosen(task);
    keysRef.current = KEYS[task.id];
    pourRef.current?.choose(task);
    pourRef.current?.startOver();
  };
  const keys = KEYS[chosen.id];
  const from = t(chosen.asFolder ? 'speed.parent' : 'speed.source');
  const folder = chosen.removes ? from : t('speed.target');
  const total = formatCount(chosen.files, locale);

  return (
    <section className="speed" ref={sectionRef}>
      <canvas aria-hidden="true" />
      <h2>{nameOf(chosen)}</h2>
      <button
        type="button"
        className="go"
        onClick={() => (phase === 'ready' ? pourRef.current?.start() : pourRef.current?.startOver())}
      >
        <svg viewBox="0 0 236 44" aria-hidden="true">
          <path className="rim" d={eyePath(FLAT, EYE)} />
          <path className="fill" d={eyePath(FLAT, EYE, 3.4)} />
          {[5.3, 7.2, 9.1].map((inset) => (
            <path key={inset} className="engraved" d={eyePath(FLAT, EYE, inset, true)} />
          ))}
        </svg>
        <span>
          {phase === 'ready' ? t(`speed.${keys}`) : t('speed.again')}
          {phase === 'ready' && <kbd>{t(`speed.keys.${keys}`)}</kbd>}
        </span>
      </button>

      <div className="panes">
        {RACERS.map((racer) => (
          <div key={racer} className="pane empty" data-racer={racer}>
            <div className="score">
              <h3>{t(`speed.${racer}`)}</h3>
              <p className="clock">
                <span className="time">0.0</span>
                <small>{t('speed.seconds')}</small>
              </p>
              <p className="count">
                <span className="files">0</span> / {total}
              </p>
            </div>
            <div className="frame">
              <div className="bar">
                {racer === 'arke' ? (
                  <img src={logo} alt="" />
                ) : (
                  // oxlint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- our own SVG
                  <span className="contents" dangerouslySetInnerHTML={{ __html: folderIcon }} />
                )}
                <b>{folder}</b>
                <i />
                {['win-min', 'win-max', 'win-close'].map((name) => (
                  <Icon key={name} name={name} />
                ))}
              </div>
              <div className="heads">
                <span>{t('window.columns.name')}</span>
                <span>{t('window.columns.size')}</span>
              </div>
              <div className="list">
                <div className="rows" />
                <p>{t('window.empty')}</p>
              </div>
              <div className="foot" />
            </div>
            {racer === 'explorer' && (
              <div className="dialog" hidden>
                <div className="bar">
                  <span>
                    <Percent />
                  </span>
                  <i />
                  <button type="button" className="close" aria-label={t('speed.close')}>
                    <Icon name="win-close" />
                  </button>
                </div>
                <p>{t(`speed.doing.${chosen.id}`, { total, from, to: t('speed.target') })}</p>
                <p className="big">
                  <Percent />
                </p>
                <div className="progress" />
                <p className="more">{t('speed.more')}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="tasks">
        <div className="task head">
          <span>{t('speed.task')}</span>
          <span className="lanes" />
          <span>{t('speed.arke')}</span>
          <span>{t('speed.explorer')}</span>
        </div>
        {TASKS.map((task) => (
          <button
            key={task.id}
            type="button"
            className="task"
            data-task={task.id}
            aria-pressed={task === chosen}
            onClick={() => choose(task)}
          >
            <span>
              <svg viewBox="0 0 8 10" aria-hidden="true">
                <path d="M.5 .8v8.4L7.5 5z" />
              </svg>
              {nameOf(task)}
            </span>
            <span className="lanes" aria-hidden="true">
              {RACERS.map((racer) => (
                <i key={racer} data-lane={racer} style={{ width: `${(task[racer] / LONGEST) * 100}%` }} />
              ))}
            </span>
            {RACERS.map((racer) => (
              <span key={racer}>{t('speed.took', { time: formatSeconds(task[racer], locale) })}</span>
            ))}
          </button>
        ))}
      </div>
      <p className="note">
        {t('speed.note')} <a href={LINKS.benchmarks}>{t('speed.how')}</a>
      </p>
    </section>
  );
}

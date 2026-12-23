import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatCount } from '@/home/format';
import { LINKS } from '@/lib/release';
import { Race } from './race';
import { RACERS, TASKS, type Task } from './tasks';
import './speed.css';

/** The second screen: the same work in Arke and in File Explorer, side by side and in real time. */
export function Speed() {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<Task>(TASKS[0]);
  const sectionRef = useRef<HTMLElement>(null);
  const raceRef = useRef<Race | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const life = new AbortController();
    raceRef.current = new Race(sectionRef.current, life.signal);
    return () => life.abort();
  }, []);

  const nameOf = (task: Task) => t(`speed.tasks.${task.id}`, { total: formatCount(task.files) });
  const start = (task: Task) => {
    setChosen(task);
    raceRef.current?.start(task);
  };

  return (
    <section className="speed" ref={sectionRef}>
      <canvas aria-hidden="true" />
      <h2>{nameOf(chosen)}</h2>
      <div className="racers">
        {RACERS.map((racer) => (
          <div key={racer} className="racer" data-racer={racer}>
            <div className="disc" />
            <h3>{t(`speed.${racer}`)}</h3>
            <p className="clock">
              {/* As wide as the final time, so the clock stands still while it runs. */}
              <span className="time" style={{ width: `${chosen[racer].toFixed(1).length * 0.42}em` }}>
                0.0
              </span>
              <small>{t('speed.seconds')}</small>
            </p>
            <p className="count">
              <span className="files">0</span> / {formatCount(chosen.files)}
            </p>
          </div>
        ))}
      </div>

      <div className="tasks">
        <div className="task head">
          <span>{t('speed.task')}</span>
          <span>{t('speed.arke')}</span>
          <span>{t('speed.explorer')}</span>
        </div>
        {TASKS.map((task) => (
          <button
            key={task.id}
            type="button"
            className="task"
            aria-pressed={task === chosen}
            onClick={() => start(task)}
          >
            <span>{nameOf(task)}</span>
            {RACERS.map((racer) => (
              <span key={racer}>{t('speed.took', { time: task[racer].toFixed(1) })}</span>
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

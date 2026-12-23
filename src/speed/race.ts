import { find, listenUntil } from '@/home/dom';
import { formatCount } from '@/home/format';
import { seconds } from '@/home/sky';
import { Moons, type Moon } from './moons';
import { RACERS, TASKS, type Task } from './tasks';

/** Replays a task at its real speed: both clocks start together and nothing is sped up. */
export class Race {
  private task: Task = TASKS[0];
  private startedAt = Infinity;
  private frame = 0;
  private visible = false;
  private readonly moons: Moons | null;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly discs: readonly [HTMLElement, HTMLElement];
  private readonly clocks: { time: HTMLElement; files: HTMLElement; root: HTMLElement }[];

  constructor(
    private readonly section: HTMLElement,
    signal: AbortSignal,
  ) {
    const canvas = find<HTMLCanvasElement>(section, 'canvas');
    this.moons = Moons.create(canvas);
    section.classList.toggle('flat', !this.moons);
    const racers = RACERS.map((racer) => find(section, `[data-racer=${racer}]`));
    this.discs = [find(racers[0], '.disc'), find(racers[1], '.disc')];
    this.clocks = racers.map((root) => ({ root, time: find(root, '.time'), files: find(root, '.files') }));

    this.moons?.prepare(this.task.files);
    this.resize();
    const listen = listenUntil(signal);
    listen(window, 'resize', () => this.resize());
    // The first race starts by itself once both moons are in view.
    const seen = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.6 && this.startedAt === Infinity) this.start(this.task);
        this.schedule();
      },
      { threshold: [0, 0.6] },
    );
    seen.observe(section);
    signal.addEventListener('abort', () => {
      seen.disconnect();
      cancelAnimationFrame(this.frame);
    });
    this.show();
  }

  start(task: Task) {
    this.task = task;
    this.startedAt = seconds();
    this.moons?.prepare(task.files);
    this.schedule();
  }

  private resize() {
    this.moons?.resize(this.section.clientWidth, this.section.clientHeight);
    this.schedule();
  }

  private get elapsed(): number {
    if (this.reduced) return Infinity;
    return Math.max(0, seconds() - this.startedAt);
  }

  private schedule() {
    cancelAnimationFrame(this.frame);
    if (this.visible) this.frame = requestAnimationFrame(this.show);
  }

  private readonly show = () => {
    const { task, elapsed } = this;
    RACERS.forEach((racer, i) => {
      const { root, time, files } = this.clocks[i];
      const taken = Math.min(elapsed, task[racer]);
      time.textContent = taken.toFixed(1);
      files.textContent = formatCount(Math.floor((task.files * taken) / task[racer]));
      const lit = taken / task[racer];
      this.discs[i].style.setProperty('--lit', `${(task.removes ? 1 - lit : lit) * 100}%`);
      root.classList.toggle('done', taken === task[racer]);
    });
    this.moons?.draw(task, [this.moonAt(0), this.moonAt(1)], Math.min(elapsed, 1e4));
    if (!Moons.isDone(task, elapsed) && this.startedAt !== Infinity) this.schedule();
  };

  /** The page lays out two round boxes; the moons are drawn exactly there. */
  private moonAt(index: 0 | 1): Moon {
    const section = this.section.getBoundingClientRect();
    const { left, top, width } = this.discs[index].getBoundingClientRect();
    return { x: left - section.left + width / 2, y: top - section.top + width / 2, radius: width / 2 };
  }
}

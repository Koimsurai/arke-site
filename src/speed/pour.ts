import { find, listenUntil } from '@/home/dom';
import { formatCount, formatSize } from '@/home/format';
import type { Rect } from '@/home/geometry';
import { folderIcon, kindIcon } from '@/home/icons';
import { seededRandom } from '@/home/random';
import { seconds } from '@/home/sky';
import { makeFiles, NEIGHBOURS, shuffledTurns, visibleFiles, type PouredFile } from './files';
import { FLIGHT, Stream, type Pane } from './stream';
import { RACERS, TASKS, type Task } from './tasks';

/** What the parts that React draws need to know. */
export type Phase = 'ready' | 'running' | 'done';

const ROW = 26;

/** Stands for the folder in the list when a task deletes one; the numbers from 0 on are files. */
const FOLDER = -1;

/** The texts that change while a task runs. */
export interface PourTexts {
  items: (count: string) => string;
  folder: string;
}

interface Side {
  root: HTMLElement;
  frame: HTMLElement;
  list: HTMLElement;
  rows: HTMLElement;
  time: HTMLElement;
  count: HTMLElement;
  status: HTMLElement;
  selected: number | null;
  /** What the list shows now, so it is only written again when that changes. */
  shown: string;
}

/** Runs one task in two windows at the speed that was measured, and keeps lists, clocks and picture together. */
export class Pour {
  private task: Task = TASKS[0];
  private startedAt: number | null = null;
  private frame = 0;
  private visible = 0;
  private autoStart = 0;
  private files: PouredFile[] = [];
  private turns: Uint32Array = new Uint32Array(0);
  private dialogClosed = false;
  private readonly sides: Side[];
  private readonly stream: Stream | null;
  private readonly dialog: HTMLElement;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly section: HTMLElement,
    private readonly texts: PourTexts,
    private readonly onPhase: (phase: Phase) => void,
    signal: AbortSignal,
  ) {
    this.stream = Stream.create(find<HTMLCanvasElement>(section, 'canvas'));
    section.classList.toggle('flat', !this.stream);
    this.dialog = find(section, '.dialog');
    const listen = listenUntil(signal);
    this.sides = RACERS.map((racer) => {
      const root = find(section, `[data-racer=${racer}]`);
      const [frame, list, rows] = ['.frame', '.list', '.rows'].map((selector) => find(root, selector));
      const [time, count, status] = ['.time', '.files', '.foot'].map((selector) => find(root, selector));
      const side: Side = { root, frame, list, rows, time, count, status, selected: null, shown: '' };
      listen(list, 'scroll', () => this.schedule());
      listen(rows, 'click', (e) => {
        const row = (e.target as Element).closest<HTMLElement>('.poured');
        side.selected = row ? Number(row.dataset.file) : null;
        this.schedule();
      });
      return side;
    });
    listen(find(section, '.dialog .close'), 'click', () => {
      this.dialogClosed = true;
      this.schedule();
    });
    listen(window, 'resize', () => this.layout());

    const seen = new IntersectionObserver(
      ([entry]) => {
        // On a low screen the section never shows as a whole, so filling the view counts as well.
        const filled = entry.intersectionRect.height / (entry.rootBounds?.height ?? window.innerHeight);
        this.visible = Math.max(entry.intersectionRatio, filled);
        // The first time it starts by itself, as if someone had pressed the keys.
        if (this.visible >= 0.6 && !this.autoStart) this.autoStart = window.setTimeout(() => this.start(), 900);
        this.schedule();
      },
      { threshold: [0.0001, ...Array.from({ length: 21 }, (_, i) => i / 20)] },
    );
    seen.observe(section);
    signal.addEventListener('abort', () => {
      seen.disconnect();
      clearTimeout(this.autoStart);
      cancelAnimationFrame(this.frame);
    });
    this.choose(this.task);
  }

  /** While this screen fills most of the view, the keys are meant for it and not for the first screen. */
  get hasKeys(): boolean {
    return this.visible >= 0.6;
  }

  choose(task: Task) {
    this.task = task;
    // Whoever picks a task also starts it.
    if (this.autoStart) {
      clearTimeout(this.autoStart);
      this.autoStart = -1;
    }
    if (this.files.length !== task.files) {
      const random = seededRandom(20_034);
      this.files = makeFiles(task.files, random);
      this.turns = shuffledTurns(task.files, random);
    }
    this.reset();
    this.layout();
  }

  reset() {
    this.startedAt = null;
    for (const side of this.sides) {
      side.selected = this.task.asFolder ? FOLDER : null;
      side.list.scrollTop = 0;
    }
    this.onPhase('ready');
    this.schedule();
  }

  start() {
    clearTimeout(this.autoStart);
    this.autoStart = -1;
    if (this.startedAt !== null) return;
    this.dialogClosed = false;
    this.startedAt = seconds();
    this.onPhase('running');
    this.schedule();
  }

  private layout() {
    const tank = this.panes()[0].tank;
    this.stream?.prepare(this.task.files, this.section.clientWidth, this.section.clientHeight, tank);
    for (const side of this.sides) side.shown = '';
    this.schedule();
  }

  private rectOf(element: HTMLElement): Rect {
    const from = this.section.getBoundingClientRect();
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left - from.left, y: top - from.top, width, height };
  }

  private panes(): Pane[] {
    return this.sides.map(({ frame, list }) => ({ window: this.rectOf(frame), tank: this.rectOf(list) }));
  }

  /** What the falling files pass behind. */
  private textRects(): Rect[] {
    return [find(this.section, 'h2'), ...this.sides.map(({ root }) => find(root, '.score'))].map((e) => this.rectOf(e));
  }

  private schedule() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.show);
  }

  private readonly show = () => {
    const { task, startedAt } = this;
    let elapsed = 0;
    if (startedAt !== null) elapsed = this.reduced ? Infinity : seconds() - startedAt;
    this.sides.forEach((side, i) => this.showSide(side, Math.min(1, elapsed / task[RACERS[i]]), task[RACERS[i]]));
    this.showDialog(elapsed);
    if (this.visible > 0) {
      this.stream?.draw(task, this.panes(), this.textRects(), Math.min(elapsed, 1e4), seconds() % 1000);
    }
    if (startedAt === null) return;
    if (elapsed < Math.max(task.arke, task.explorer) + FLIGHT + 3) this.schedule();
    else this.onPhase('done');
  };

  private showSide(side: Side, done: number, duration: number) {
    const { task, files, turns } = this;
    const handled = Math.floor(task.files * done);
    let there = task.removes ? task.files - handled : handled;
    // A folder stays in the list until everything in it is gone.
    if (task.asFolder) there = NEIGHBOURS.length + (done < 1 ? 1 : 0);
    side.time.textContent = (done * duration).toFixed(1);
    side.count.textContent = formatCount(handled);
    side.status.textContent = this.texts.items(formatCount(there));
    side.root.classList.toggle('done', done === 1);
    side.root.classList.toggle('empty', there === 0);
    side.rows.style.height = `${there * ROW}px`;

    const top = Math.floor(side.list.scrollTop / ROW);
    const isThere = (turn: number) => (task.removes ? turn >= handled : turn < handled);
    // Without its style the list is as long as all its files; never write more rows than the view can show.
    const height = Math.min(side.list.clientHeight, window.innerHeight);
    const shown = task.asFolder
      ? [...(done < 1 ? [FOLDER] : []), ...NEIGHBOURS.keys()]
      : visibleFiles(turns, isThere, top, Math.ceil(height / ROW) + 1);
    const key = `${top}|${side.selected}|${shown.join()}`;
    if (key === side.shown) return;
    side.shown = key;
    side.rows.innerHTML = shown
      .map((id, i) => {
        const selected = id === side.selected ? ' selected' : '';
        const row = `<div class="poured${selected}" data-file="${id}" style="top:${(top + i) * ROW}px">`;
        if (id === FOLDER) return `${row}${folderIcon}<span>${this.texts.folder}</span><span></span></div>`;
        const { name, kind, size } = (task.asFolder ? NEIGHBOURS : files)[id];
        return `${row}${kindIcon(kind)}<span>${name}</span><span>${formatSize(size)}</span></div>`;
      })
      .join('');
  }

  /** File Explorer's progress window. It follows the visitor to the corner of the page while it is still busy. */
  private showDialog(elapsed: number) {
    const { dialog, task } = this;
    const done = Math.min(1, elapsed / task.explorer);
    const following = this.visible < 0.3;
    // In the corner it stays a moment at 100 %, or nobody would see that it finished.
    const open = this.startedAt !== null && !this.dialogClosed && elapsed < task.explorer + (following ? 3 : 0);
    dialog.hidden = !open || (this.reduced && done === 1);
    if (dialog.hidden) return;
    dialog.classList.toggle('following', following);
    const percent = String(Math.floor(done * 100));
    for (const element of dialog.querySelectorAll('.percent')) element.textContent = percent;
    dialog.style.setProperty('--done', `${done * 100}%`);
  }
}

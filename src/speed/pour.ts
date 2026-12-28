import { arrivalOf } from '@/home/arrival';
import { find, listenUntil, newest } from '@/home/dom';
import { formatCount, formatSeconds, formatSize } from '@/home/format';
import { gapBelow, type Rect } from '@/home/geometry';
import { folderIcon, kindIcon } from '@/home/icons';
import type { Kind } from '@/home/library';
import { Pacer } from '@/home/pacer';
import { seededRandom } from '@/home/random';
import { seconds } from '@/home/sky';
import { graphicsAwake } from '@/home/wake';
import { onWindowGone } from '@/home/window-gone';
import type { Locale } from '@/i18n/locales';
import { makeFiles, NEIGHBOURS, type PouredFile } from './files';
import { FLIGHT, Stream, type Pane } from './stream';
import { RACERS, TASKS, type Task } from './tasks';

/** What the parts that React draws need to know. */
export type Phase = 'ready' | 'running' | 'done';

const ROW = 26;

/** Stands for the folder in the list when a task deletes one; the numbers from 0 on are files. */
const FOLDER = -1;

/** The texts that change while a task runs. */
export interface PourTexts {
  items: (count: number) => string;
  kind: (kind: Kind) => string;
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
  /** Its bar in the row of the chosen task. */
  lane: HTMLElement | null;
  selected: number | null;
  /** What the list shows now, so it is only written again when that changes. */
  shown: string;
  /** When the first row came into an empty list; null while it is empty. */
  filledAt: number | null;
}

/** Parts of the flight: where the head of the stream waits under the first screen, and at a window. */
const HIDDEN = 0.16;
const ABOVE_WINDOW = 0.8;

const smooth = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Writing a text makes the browser lay it out again, even if it is the same one. */
function write(element: Element, text: string) {
  if (element.textContent !== text) element.textContent = text;
}

/** Runs one task in two windows at the speed that was measured, and keeps lists, clocks and picture together. */
export class Pour {
  private task: Task = TASKS[0];
  /** When the clocks start, which is when the first file lands. */
  private startedAt: number | null = null;
  private finished = false;
  private frame = 0;
  private drawnAt = 0;
  private visible = 0;
  private inView = false;
  /** Set when lists and clocks may be out of date. */
  private changed = true;
  /** How far the files get that are on their way to each window. It follows the scrolling until the task begins. */
  private readonly heads = [HIDDEN, HIDDEN];
  /** When a round of the waiting files began. A task begins together with one, so the stream goes on unchanged. */
  private epoch = 0;
  /** When the task was started, and how far each head was then: from there they go on to the windows without a stop. */
  private setOff = { at: 0, heads: [HIDDEN, HIDDEN] };
  /** Where this screen starts on the page. */
  private top = 0;
  private autoStart = 0;
  private files: PouredFile[] = [];
  private dialogClosed = false;
  private readonly sides: Side[];
  /** Comes a moment after the page, and never without a graphics card. */
  private stream: Stream | null = null;
  private readonly pacer = new Pacer();
  /** Where the windows and texts are; null after something changed its size. Asking on every frame is slow. */
  private places: { panes: Pane[]; texts: Rect[] } | null = null;
  private readonly dialog: HTMLElement;
  /** The window of the first screen covers where the stream begins, until someone deletes it. */
  private windowGone = false;
  /** 0 while it does, 1 when the stream begins in the open. */
  private uncovered = 0;
  /** Pixels between that window and this screen, and how much further up the stream begins without it. */
  private gap = 0;
  private above = 0;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly section: HTMLElement,
    private readonly locale: Locale,
    private readonly texts: PourTexts,
    private readonly onPhase: (phase: Phase) => void,
    signal: AbortSignal,
  ) {
    const canvas = find<HTMLCanvasElement>(section, 'canvas');
    void graphicsAwake().then(() => {
      if (signal.aborted) return;
      this.stream = Stream.create(canvas, signal);
      section.classList.toggle('flat', !this.stream);
      this.layout();
    });
    this.dialog = find(section, '.dialog');
    const listen = listenUntil(signal);
    this.sides = RACERS.map((racer) => {
      const root = find(section, `[data-racer=${racer}]`);
      const [frame, list, rows] = ['.frame', '.list', '.rows'].map((selector) => find(root, selector));
      const [time, count, status] = ['.time', '.files', '.foot'].map((selector) => find(root, selector));
      const parts = { root, frame, list, rows, time, count, status, lane: null };
      const side: Side = { ...parts, selected: null, shown: '', filledAt: null };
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
    onWindowGone(listen, (gone) => {
      this.windowGone = gone;
      this.layout();
    });

    const seen = new IntersectionObserver(
      newest((entry) => {
        // On a low screen the section never shows as a whole, so filling the view counts as well.
        const filled = entry.intersectionRect.height / (entry.rootBounds?.height ?? window.innerHeight);
        this.visible = Math.max(entry.intersectionRatio, filled);
        // The first time it starts by itself, as if someone had pressed the keys.
        if (this.visible >= 0.6 && !this.autoStart) this.autoStart = window.setTimeout(() => this.start(), 150);
      }),
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    // The picture begins under the window of the first screen. One that only touches the view counts as intersecting too.
    const drawn = new IntersectionObserver(
      newest((entry) => {
        this.inView = entry.intersectionRatio > 0;
        this.schedule();
      }),
      { threshold: [0, 0.0001] },
    );
    seen.observe(section);
    drawn.observe(canvas);
    const sizes = new ResizeObserver(() => {
      this.places = null;
    });
    for (const element of [section, ...section.querySelectorAll('h2, .score, .frame, .list')]) sizes.observe(element);
    signal.addEventListener('abort', () => {
      seen.disconnect();
      drawn.disconnect();
      sizes.disconnect();
      clearTimeout(this.autoStart);
      cancelAnimationFrame(this.frame);
    });
    this.choose(this.task);
  }

  /** While this screen fills most of the view, the keys are meant for it and not for the first screen. */
  get hasKeys(): boolean {
    return this.visible >= 0.6;
  }

  /** Shows both windows as they are before the task. Whoever picks a task also starts it. */
  choose(task: Task) {
    for (const { lane } of this.sides) lane?.style.removeProperty('--done');
    this.task = task;
    this.sides.forEach((side, i) => {
      side.lane = this.section.querySelector(`[data-task=${task.id}] [data-lane=${RACERS[i]}]`);
    });
    if (this.autoStart) {
      clearTimeout(this.autoStart);
      this.autoStart = -1;
    }
    if (this.files.length !== task.files) this.files = makeFiles(task.files, seededRandom(20_034));
    this.reset();
    this.layout();
  }

  private reset() {
    if (this.startedAt !== null) {
      // What is in the air stays there and becomes the files that wait.
      const elapsed = seconds() - this.startedAt;
      RACERS.forEach((racer, i) => {
        if (elapsed > 0 && elapsed < this.task[racer]) this.heads[i] = 1;
      });
    }
    this.startedAt = null;
    // With none in the air the next round begins right now, or a task would wait for the end of one that nobody sees.
    if (Math.max(...this.heads) === 0) this.epoch = seconds();
    for (const side of this.sides) {
      side.filledAt = null;
      side.selected = this.task.asFolder ? FOLDER : null;
      side.list.scrollTop = 0;
    }
    this.finished = false;
    this.onPhase('ready');
    this.schedule();
  }

  /** Starts the chosen task from the beginning, a moment later so that one sees what it starts with. */
  startOver() {
    this.reset();
    clearTimeout(this.autoStart);
    const heading = find(this.section, 'h2').getBoundingClientRect();
    const away = heading.top < 0;
    if (away) this.section.scrollIntoView({ behavior: this.reduced ? 'instant' : 'smooth' });
    this.autoStart = window.setTimeout(() => this.start(), away ? 700 : 250);
  }

  /** The keys of the task were pressed. They do nothing while it runs. */
  press() {
    if (this.finished) this.startOver();
    else this.start();
  }

  start() {
    clearTimeout(this.autoStart);
    this.autoStart = -1;
    if (this.startedAt !== null) return;
    this.dialogClosed = false;
    const now = seconds();
    // Files that leave go at once. Those that come from above still have to get here from where they are now.
    const missing = (1 - Math.min(...this.heads)) * FLIGHT;
    this.startedAt =
      this.task.removes || this.reduced ? now : this.epoch + Math.ceil((now - this.epoch + missing) / FLIGHT) * FLIGHT;
    this.epoch = this.startedAt;
    this.setOff = { at: now, heads: [...this.heads] };
    this.onPhase('running');
    this.schedule();
  }

  private layout() {
    this.places = null;
    this.top = this.section.getBoundingClientRect().top + scrollY;
    const { tank } = this.measured().panes[0];
    this.gap = gapBelow(this.section.clientWidth);
    this.above = window.innerHeight * 0.4;
    const reach = this.gap + (this.windowGone || this.uncovered ? this.above : 0);
    this.section.style.setProperty('--reach', `${reach}px`);
    this.stream?.prepare(this.task.files, this.section.clientWidth, this.section.clientHeight, reach, tank);
    for (const side of this.sides) side.shown = '';
    this.schedule();
  }

  private rectOf(element: HTMLElement): Rect {
    const from = this.section.getBoundingClientRect();
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left - from.left, y: top - from.top, width, height };
  }

  /** The two windows, and the texts that the falling files pass behind. */
  private measured() {
    this.places ??= {
      panes: this.sides.map(({ frame, list }) => ({ window: this.rectOf(frame), tank: this.rectOf(list) })),
      texts: [find(this.section, 'h2'), ...this.sides.map(({ root }) => find(root, '.score'))].map((e) =>
        this.rectOf(e),
      ),
    };
    return this.places;
  }

  private schedule() {
    this.changed = true;
    this.nextFrame();
  }

  private nextFrame() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.show);
  }

  private readonly show = (frame: number) => {
    const { task, startedAt, reduced, stream } = this;
    const now = seconds();
    let elapsed = -1e4;
    if (startedAt !== null) elapsed = reduced ? 1e4 : now - startedAt;
    const last = Math.max(task.arke, task.explorer);
    const running = startedAt !== null && elapsed < last + FLIGHT + 3;
    // Without a task the files only drift, which needs no more pictures than usual.
    if (!this.pacer.due(frame, running || this.changed)) {
      this.nextFrame();
      return;
    }
    if (running || this.changed) {
      this.changed = false;
      this.sides.forEach((side, i) => {
        const duration = task[RACERS[i]];
        this.showSide(side, Math.max(0, Math.min(1, elapsed / duration)), duration, now);
      });
      this.showDialog(elapsed);
    }
    if (this.inView && stream?.ready) {
      if (stream.sharpness.lower(now)) this.layout();
      const passed = reduced ? 1e4 : Math.min(0.1, now - this.drawnAt);
      this.moveHeads(elapsed, passed);
      this.uncover(passed);
      this.drawnAt = now;
      const clock = reduced ? 0 : now - this.epoch;
      const fade = smooth(this.uncovered) * this.above;
      const place = { heads: this.heads, rise: this.gap + fade, fade };
      const moment = { elapsed, clock, time: reduced ? 0 : now % 1000, ...place };
      const { panes, texts } = this.measured();
      stream.sharpness.measure(() => stream.draw(task, panes, texts, moment));
    }
    if (startedAt !== null && !running && !this.finished) {
      this.finished = true;
      this.onPhase('done');
    }
    // Time goes on while nobody looks; coming back draws again.
    if (this.inView && (running || (stream && !(reduced && stream.ready)))) this.nextFrame();
  };

  /** The beginning of the stream moves up when the window over it is deleted, and back under it afterwards. */
  private uncover(passed: number) {
    const goal = this.windowGone ? 1 : 0;
    if (this.uncovered === goal) return;
    const way = goal - this.uncovered;
    this.uncovered += Math.sign(way) * Math.min(Math.abs(way), passed / 1.2);
    if (this.uncovered === 0) this.layout();
  }

  private moveHeads(elapsed: number, passed: number) {
    const { task, heads, startedAt } = this;
    const scrolled = 1 - (this.top - scrollY) / window.innerHeight;
    // Without a window to hide under, the head stays out of sight until someone scrolls.
    const hidden = HIDDEN * (1 - smooth(this.uncovered));
    const waiting = hidden + (ABOVE_WINDOW - hidden) * smooth(scrolled / 0.8);
    RACERS.forEach((_, i) => {
      const running = startedAt !== null && elapsed >= 0;
      // Now they land, which is not a matter of the head any more, and no others follow. Deleted files go up where these
      // would come down.
      if (task.removes || running) {
        heads[i] = 0;
        return;
      }
      if (startedAt !== null) {
        const { at, heads: from } = this.setOff;
        heads[i] = from[i] + (1 - from[i]) * Math.max(0, 1 + elapsed / (startedAt - at)) ** 1.3;
        return;
      }
      const way = waiting - heads[i];
      // Never much faster than the files themselves.
      heads[i] += Math.min(way * (1 - Math.exp(-passed * 4)), (passed / FLIGHT) * 1.4);
    });
  }

  private showSide(side: Side, done: number, duration: number, now: number) {
    const { task, files } = this;
    const handled = Math.floor(task.files * done);
    let there = task.removes ? task.files - handled : handled;
    // A folder stays in the list until everything in it is gone.
    if (task.asFolder) there = NEIGHBOURS.length + (done < 1 ? 1 : 0);
    write(side.time, formatSeconds(done * duration, this.locale));
    write(side.count, formatCount(handled, this.locale));
    write(side.status, this.texts.items(there));
    side.lane?.style.setProperty('--done', String(done));
    side.root.classList.toggle('done', done === 1);
    side.root.classList.toggle('pouring', done > 0 && done < 1);
    side.root.classList.toggle('empty', there === 0);
    side.rows.style.height = `${there * ROW}px`;

    const top = Math.floor(side.list.scrollTop / ROW);
    // Without its style the list is as long as all its files; never write more rows than the view can show.
    const height = Math.min(this.measured().panes[0].tank.height, window.innerHeight);
    // Files come in the order of their names and go in the opposite one. In any other order names would keep pushing in
    // between the ones in view, which flickers.
    const rows = Math.max(0, Math.min(there - top, Math.ceil(height / ROW) + 1));
    const shown = task.asFolder
      ? [...(done < 1 ? [FOLDER] : []), ...NEIGHBOURS.keys()]
      : Array.from({ length: rows }, (_, i) => top + i);
    const key = `${top}|${side.selected}|${shown.join()}`;
    if (key === side.shown) return;
    side.shown = key;
    if (!there) side.filledAt = null;
    else side.filledAt ??= now;
    const age = this.reduced ? Infinity : (now - (side.filledAt ?? now)) * 1000;
    side.rows.innerHTML = shown
      .map((id, i) => {
        const selected = id === side.selected ? ' selected' : '';
        const row = `<div class="poured${selected}" data-file="${id}" style="top:${(top + i) * ROW}px${arrivalOf(i, age)}">`;
        const { texts, locale } = this;
        if (id === FOLDER) {
          return `${row}${folderIcon}<span>${texts.folder}</span><span>${texts.kind('folder')}</span><span></span></div>`;
        }
        const { name, kind, size } = (task.asFolder ? NEIGHBOURS : files)[id];
        return `${row}${kindIcon(kind)}<span>${name}</span><span>${texts.kind(kind)}</span><span>${formatSize(size, locale)}</span></div>`;
      })
      .join('');
  }

  /** File Explorer's progress window. */
  private showDialog(elapsed: number) {
    const { dialog, task } = this;
    const done = elapsed / task.explorer;
    dialog.hidden = this.dialogClosed || done < 0 || done >= 1;
    if (dialog.hidden) return;
    const percent = String(Math.floor(done * 100));
    for (const element of dialog.querySelectorAll('.percent')) write(element, percent);
    dialog.style.setProperty('--done', `${done * 100}%`);
  }
}

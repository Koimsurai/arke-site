import { arrivalOf } from '@/home/arrival';
import { find, listenUntil, newest } from '@/home/dom';
import { escapeHtml, formatSize, formatTime } from '@/home/format';
import type { Rect } from '@/home/geometry';
import { kindIcon } from '@/home/icons';
import { KINDS } from '@/home/library';
import { Pacer } from '@/home/pacer';
import { seededRandom } from '@/home/random';
import { seconds } from '@/home/sky';
import { breathe, graphicsAwake } from '@/home/wake';
import type { Locale } from '@/i18n/locales';
import { textsIn } from '@/i18n/texts';
import { Computer, COMPUTER_FILES } from './computer';
import { Field } from './field';
import { parseQuery } from './query';
import { courseFor, ribbonAlong } from './ribbon';

const ROW = 30;
/** Seconds the names on the bow take to change their light after a new result. */
const LIGHT_UP = 1.1;
/** How many lanes the names come closer in a second. A search changes their light but never this. */
const FLOW = 1.5;

const smooth = (t: number) => t * t * (3 - 2 * t);

export interface FinderTexts {
  /** Shown before anything was typed. */
  ready: (total: number) => string;
  matched: (count: number) => string;
  /** The word that types itself the first time. */
  greeting: string;
}

/** Puts <mark> around every part of the name that was looked for. */
export function markWords(name: string, words: readonly string[]): string {
  const lower = name.toLowerCase();
  const marked = new Uint8Array(name.length);
  for (const word of words) {
    for (let at = lower.indexOf(word); at >= 0; at = lower.indexOf(word, at + 1)) {
      marked.fill(1, at, at + word.length);
    }
  }
  let html = '';
  for (let from = 0, to = 0; from < name.length; from = to) {
    while (to < name.length && marked[to] === marked[from]) to++;
    const part = escapeHtml(name.slice(from, to));
    html += marked[from] ? `<mark>${part}</mark>` : part;
  }
  return html;
}

/** Searches the made-up computer on every key and keeps the list and the bow behind it together. */
export class Finder {
  private computer: Computer | null = null;
  private field: Field | null = null;
  private opened = false;
  private readonly pacer = new Pacer();
  private words: string[] = [];
  private asked = false;
  private results: Uint32Array = new Uint32Array(0);
  private selected = -1;
  private changedAt = -Infinity;
  /** When the first result came into an empty list; null while it is empty. */
  private filledAt: number | null = null;
  private askedLight = 0;
  private drawnAt = 0;
  private travel = 0;
  private window: Rect = { x: 0, y: 0, width: 0, height: 0 };
  private frame = 0;
  private visible = false;
  private typing: number[] = [];
  private greeted = false;
  private readonly input: HTMLInputElement;
  private readonly panel: HTMLElement;
  private readonly list: HTMLElement;
  private readonly rows: HTMLElement;
  private readonly status: HTMLElement;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly section: HTMLElement,
    private readonly locale: Locale,
    private readonly texts: FinderTexts,
    private readonly signal: AbortSignal,
  ) {
    this.input = find<HTMLInputElement>(section, 'input');
    [this.panel, this.list, this.rows, this.status] = [
      '.finder-window',
      '.finder-list',
      '.finder-rows',
      '.finder-status',
    ].map((selector) => find(section, selector));

    const listen = listenUntil(signal);
    listen<InputEvent>(this.input, 'input', (e) => {
      this.stopTyping();
      // While Chinese is being typed the box holds half words such as ㄈㄚ.
      if (!e.isComposing) this.search(this.input.value);
    });
    listen(this.input, 'compositionend', () => this.search(this.input.value));
    listen(this.input, 'focus', () => this.stopTyping());
    // From the box or the list: the keys work in both.
    listen<KeyboardEvent>(this.panel, 'keydown', (e) => this.key(e));
    listen(this.list, 'scroll', () => this.renderRows());
    const rowAt = (e: Event) => Number((e.target as Element).closest<HTMLElement>('.found')?.dataset.at ?? -1);
    listen(this.rows, 'click', (e) => {
      if (rowAt(e) >= 0) this.select(rowAt(e));
    });
    listen(window, 'resize', () => this.layout());

    // Making the computer takes a moment, so it happens while the visitor is still a screen away.
    const near = new IntersectionObserver(
      newest((entry) => entry.isIntersecting && void this.open()),
      { rootMargin: '100%' },
    );
    const seen = new IntersectionObserver(
      newest((entry) => {
        const filled = entry.intersectionRect.height / (entry.rootBounds?.height ?? window.innerHeight);
        if (Math.max(entry.intersectionRatio, filled) >= 0.6) this.greet();
      }),
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    // The picture starts on the screen before. One that only touches the view counts as intersecting too.
    const drawn = new IntersectionObserver(
      newest((entry) => {
        this.visible = entry.intersectionRatio > 0;
        this.schedule();
      }),
      { threshold: [0, 0.0001] },
    );
    near.observe(section);
    seen.observe(section);
    drawn.observe(find(section, 'canvas'));
    signal.addEventListener('abort', () => {
      near.disconnect();
      seen.disconnect();
      drawn.disconnect();
      this.stopTyping();
      cancelAnimationFrame(this.frame);
    });
  }

  /** Puts a query in the box, as if the visitor had typed it. */
  ask(text: string) {
    this.stopTyping();
    this.input.value = text;
    this.search(text);
  }

  private async open() {
    if (this.opened) return;
    this.opened = true;
    const random = seededRandom(20261224);
    // The generated dates are read as UTC, so shift the clock to show the visitor's own time.
    const now = Date.now() - new Date().getTimezoneOffset() * 60_000;
    const left = () => this.signal.aborted;
    const computer = await Computer.create(random, textsIn(this.locale).names, now, breathe);
    if (left()) return;
    this.computer = computer;
    // Someone may have typed before the computer was there.
    this.search(this.input.value);

    await graphicsAwake();
    if (left()) return;
    const { fontFamily } = getComputedStyle(this.section);
    const canvas = find<HTMLCanvasElement>(this.section, 'canvas');
    // The names that the first search finds are on the bow from the start, so none has to change in full view.
    const first = computer.find(parseQuery(this.texts.greeting, computer.now));
    const field = await Field.create(canvas, this.signal, computer, first, random, fontFamily, breathe);
    if (left()) return;
    this.field = field;
    this.section.classList.toggle('flat', !field);
    this.layout();
    field?.show(this.results, this.travel, 1);
  }

  /** The first time, a word types itself. */
  private greet() {
    if (this.greeted) return;
    this.greeted = true;
    void this.open();
    if (this.input.value || document.activeElement === this.input) return;
    const letters = Array.from(this.texts.greeting);
    // A word takes about as long in any language, with two Chinese characters or six letters.
    const pace = Math.min(420, 1000 / letters.length);
    this.typing = letters.map((_, i) =>
      window.setTimeout(
        () => {
          this.input.value = letters.slice(0, i + 1).join('');
          this.search(this.input.value);
        },
        this.reduced ? 0 : 1200 + i * pace,
      ),
    );
  }

  private stopTyping() {
    this.greeted = true;
    for (const timer of this.typing) clearTimeout(timer);
    this.typing = [];
  }

  private search(text: string) {
    if (!this.computer) return;
    const query = parseQuery(text, this.computer.now);
    this.words = query.words;
    this.asked = !query.empty;
    this.results = this.computer.find(query);
    this.selected = -1;
    const now = seconds();
    // The next key often comes before the light has changed, which then goes on from where it is.
    this.field?.show(this.results, this.travel, this.changeAt(now));
    this.changedAt = now;
    if (!this.asked || !this.results.length) this.filledAt = null;
    else this.filledAt ??= now;
    this.section.classList.toggle('asked', this.asked);
    this.section.classList.toggle('no-match', this.asked && !this.results.length);
    this.status.textContent = this.asked ? this.texts.matched(this.results.length) : this.texts.ready(COMPUTER_FILES);
    this.rows.style.height = `${this.results.length * ROW}px`;
    this.list.scrollTop = 0;
    this.renderRows();
  }

  private key(e: KeyboardEvent) {
    if (e.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && this.results.length) {
      e.preventDefault();
      this.select(Math.max(0, Math.min(this.results.length - 1, this.selected + step)));
    } else if (e.key === 'Escape' && this.input.value) {
      e.preventDefault();
      this.ask('');
    }
  }

  private select(at: number) {
    this.selected = at;
    const { scrollTop, clientHeight } = this.list;
    if (at * ROW < scrollTop) this.list.scrollTop = at * ROW;
    if ((at + 1) * ROW > scrollTop + clientHeight) this.list.scrollTop = (at + 1) * ROW - clientHeight;
    this.renderRows();
  }

  /** How far the light has changed since the last result, from 0 to 1. */
  private changeAt(now: number): number {
    return this.reduced ? 1 : smooth(Math.min(1, (now - this.changedAt) / LIGHT_UP));
  }

  private renderRows() {
    const { computer } = this;
    if (!computer) return;
    const now = seconds();
    const age = this.reduced ? Infinity : (now - (this.filledAt ?? now)) * 1000;
    const { scrollTop } = this.list;
    // Never more rows than fit on a screen, whatever a broken style makes of the list.
    const height = Math.min(this.list.clientHeight, window.innerHeight);
    const from = Math.floor(scrollTop / ROW);
    const to = Math.min(this.results.length, Math.ceil((scrollTop + height) / ROW));
    this.rows.innerHTML = Array.from(this.results.subarray(from, to), (file, i) => {
      const at = from + i;
      return `<div class="found${at === this.selected ? ' selected' : ''}" data-at="${at}" style="top:${at * ROW}px${arrivalOf(i, age)}"><span class="name">${kindIcon(KINDS[computer.kinds[file]])}<span>${markWords(computer.names[file], this.words)}</span></span><span class="where">${escapeHtml(computer.folders[file])}</span><span>${formatTime(computer.times[file], this.locale)}</span><span>${formatSize(computer.sizes[file], this.locale)}</span></div>`;
    }).join('');
    this.schedule();
  }

  private layout() {
    const { left, top, width, height } = this.section.getBoundingClientRect();
    const place = (element: Element): Rect => {
      const rect = element.getBoundingClientRect();
      return { x: rect.left - left, y: rect.top - top, width: rect.width, height: rect.height };
    };
    const panel = place(this.panel);
    const title = place(find(this.section, 'h2')).y;
    const source = place(find(document, '.speed .pane:last-child .frame'));
    const course = courseFor(width, height, panel, title, source);
    this.window = { ...panel, y: panel.y + course.reach };
    this.section.style.setProperty('--reach', `${course.reach}px`);
    this.field?.resize(width, height + course.reach, course.reach, ribbonAlong(course, width, height));
    this.renderRows();
  }

  private schedule() {
    if (!this.frame && this.visible && this.field) this.frame = requestAnimationFrame((time) => this.draw(time));
  }

  private draw(frame: number) {
    this.frame = 0;
    const { field } = this;
    if (!field || !this.visible) return;
    const now = seconds();
    if (!field.ready || !this.pacer.due(frame, this.reduced)) {
      this.schedule();
      return;
    }
    if (field.sharpness.lower(now)) this.layout();
    const elapsed = Math.min(0.1, now - this.drawnAt);
    this.drawnAt = now;
    const goal = this.asked ? 1 : 0;
    this.askedLight = this.reduced ? goal : this.askedLight + (goal - this.askedLight) * (1 - Math.exp(-elapsed * 2.2));
    const time = this.reduced ? 0 : now;
    if (!this.reduced) this.travel += elapsed * FLOW;
    const moment = { time, travel: this.travel, asked: this.askedLight, change: this.changeAt(now) };
    field.sharpness.measure(() => field.draw(this.window, moment));
    if (!this.reduced) this.schedule();
  }
}

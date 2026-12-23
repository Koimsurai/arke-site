import { find, listenUntil } from '@/home/dom';
import { escapeHtml, formatCount, formatSize, formatTime } from '@/home/format';
import type { Rect } from '@/home/geometry';
import { kindIcon } from '@/home/icons';
import { KINDS } from '@/home/library';
import { names } from '@/home/names/zh-TW';
import { seededRandom } from '@/home/random';
import { seconds } from '@/home/sky';
import { Computer, COMPUTER_FILES } from './computer';
import { alongBow, bowFor, Field, pointOn, type Bow } from './field';
import { parseQuery } from './query';

const ROW = 30;
/** Seconds a new result takes to light up from one end of the bow to the other. */
const LIGHT_UP = 0.7;
/** Pixels between the bow and the years above it. */
const YEAR_GAP = 15;
/** Half the width of a year. */
const YEAR_ROOM = 22;

export interface FinderTexts {
  /** Shown before anything was typed. */
  ready: (total: string) => string;
  matched: (count: string) => string;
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

/** Searches the made-up computer on every key and keeps the list and the bow above it together. */
export class Finder {
  private computer: Computer | null = null;
  private field: Field | null = null;
  private bow: Bow | null = null;
  private words: string[] = [];
  private asked = false;
  private results: Uint32Array = new Uint32Array(0);
  private selected = -1;
  private hovered = -1;
  private changedAt = -Infinity;
  private askedLight = 0;
  private drawnAt = 0;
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
  private readonly years: HTMLElement;
  private readonly dot: HTMLElement;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly section: HTMLElement,
    private readonly texts: FinderTexts,
    private readonly greeting: string,
    signal: AbortSignal,
  ) {
    this.input = find<HTMLInputElement>(section, 'input');
    [this.panel, this.list, this.rows, this.status, this.years, this.dot] = [
      '.finder-window',
      '.finder-list',
      '.finder-rows',
      '.finder-status',
      '.years',
      '.finder-dot',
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
    listen(this.rows, 'pointerover', (e) => this.hover(rowAt(e)));
    listen(this.rows, 'pointerleave', () => this.hover(-1));
    listen(window, 'resize', () => this.layout());

    // Making the computer takes a moment, so it happens while the visitor is still a screen away.
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && this.open(), { rootMargin: '100%' });
    const seen = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        const filled = entry.intersectionRect.height / (entry.rootBounds?.height ?? window.innerHeight);
        if (Math.max(entry.intersectionRatio, filled) >= 0.6) this.greet();
        this.schedule();
      },
      { threshold: [0.0001, ...Array.from({ length: 21 }, (_, i) => i / 20)] },
    );
    near.observe(section);
    seen.observe(section);
    signal.addEventListener('abort', () => {
      near.disconnect();
      seen.disconnect();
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

  private open() {
    if (this.computer) return;
    const random = seededRandom(20261224);
    // The generated dates are read as UTC, so shift the clock to show the visitor's own time.
    const now = Date.now() - new Date().getTimezoneOffset() * 60_000;
    this.computer = new Computer(random, names, now);
    this.field = Field.create(find<HTMLCanvasElement>(this.section, 'canvas'), this.computer, random);
    this.section.classList.toggle('flat', !this.field);
    this.layout();
    // Someone may have typed before the computer was there.
    this.search(this.input.value);
  }

  /** The first time, a word types itself. */
  private greet() {
    if (this.greeted) return;
    this.greeted = true;
    this.open();
    if (this.input.value || document.activeElement === this.input) return;
    const letters = Array.from(this.greeting);
    this.typing = letters.map((_, i) =>
      window.setTimeout(
        () => {
          this.input.value = letters.slice(0, i + 1).join('');
          this.search(this.input.value);
        },
        this.reduced ? 0 : 1200 + i * 420,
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
    this.selected = this.hovered = -1;
    this.changedAt = seconds();
    this.field?.show(this.results);
    this.section.classList.toggle('asked', this.asked);
    this.section.classList.toggle('no-match', this.asked && !this.results.length);
    this.status.textContent = this.asked
      ? this.texts.matched(formatCount(this.results.length))
      : this.texts.ready(formatCount(COMPUTER_FILES));
    this.rows.style.height = `${this.results.length * ROW}px`;
    this.list.scrollTop = 0;
    this.renderRows();
    this.placeDot();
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
    this.placeDot();
  }

  private hover(at: number) {
    this.hovered = at;
    this.placeDot();
  }

  /** The orange dot shows which file of the bow the row stands for, as on the first screen. */
  private placeDot() {
    const at = this.hovered >= 0 ? this.hovered : this.selected;
    const spot = at >= 0 && this.bow ? this.field?.spot(this.results[at], this.bow) : undefined;
    this.dot.classList.toggle('on', !!spot);
    if (spot) this.dot.style.translate = `${spot.x}px ${spot.y}px`;
  }

  private renderRows() {
    const { computer } = this;
    if (!computer) return;
    const { scrollTop } = this.list;
    // Never more rows than fit on a screen, whatever a broken style makes of the list.
    const height = Math.min(this.list.clientHeight, window.innerHeight);
    const from = Math.floor(scrollTop / ROW);
    const to = Math.min(this.results.length, Math.ceil((scrollTop + height) / ROW));
    this.rows.innerHTML = Array.from(this.results.subarray(from, to), (file, i) => {
      const at = from + i;
      return `<div class="found${at === this.selected ? ' selected' : ''}" data-at="${at}" style="top:${at * ROW}px"><span class="name">${kindIcon(KINDS[computer.kinds[file]])}<span>${markWords(computer.names[file], this.words)}</span></span><span class="where">${escapeHtml(computer.folders[file])}</span><span>${formatTime(computer.times[file])}</span><span>${formatSize(computer.sizes[file])}</span></div>`;
    }).join('');
    this.schedule();
  }

  private layout() {
    const outer = this.section.getBoundingClientRect();
    const panel = this.panel.getBoundingClientRect();
    this.window = {
      x: panel.left - outer.left,
      y: panel.top - outer.top,
      width: panel.width,
      height: panel.height,
    };
    const bow = bowFor(outer.width, find(this.section, 'h2').getBoundingClientRect().top - outer.top);
    this.bow = bow;
    this.field?.resize(outer.width, outer.height);
    this.years.innerHTML = (this.computer?.years ?? [])
      .map(({ year, from, to }) => {
        const [start, end] = [alongBow(from), alongBow(to)];
        const { x, y, angle } = pointOn(bow, (start + end) / 2, 1 + YEAR_GAP / bow.thickness);
        // Not where the piece of the bow is too short or the edge of the screen would cut the number.
        if (end - start < 0.08 || x < YEAR_ROOM || x > outer.width - YEAR_ROOM) return '';
        return `<li style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;rotate:${angle.toFixed(4)}rad">${year}</li>`;
      })
      .join('');
    this.renderRows();
    this.placeDot();
  }

  private schedule() {
    if (!this.frame && this.visible && this.field) this.frame = requestAnimationFrame(() => this.draw());
  }

  private draw() {
    this.frame = 0;
    if (!this.field || !this.bow || !this.visible) return;
    const now = seconds();
    const elapsed = Math.min(0.1, now - this.drawnAt);
    this.drawnAt = now;
    const goal = this.asked ? 1 : 0;
    this.askedLight = this.reduced ? goal : this.askedLight + (goal - this.askedLight) * (1 - Math.exp(-elapsed * 7));
    const change = this.reduced ? 1 : Math.min(1, (now - this.changedAt) / LIGHT_UP);
    const time = this.reduced ? 0 : now;
    this.field.draw(this.bow, this.window, this.askedLight, change, time);
    if (!this.reduced) this.schedule();
  }
}

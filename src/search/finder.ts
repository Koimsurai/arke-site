import { find, listenUntil } from '@/home/dom';
import { escapeHtml, formatCount, formatSize, formatTime } from '@/home/format';
import type { Rect } from '@/home/geometry';
import { kindIcon } from '@/home/icons';
import { KINDS } from '@/home/library';
import { names } from '@/home/names/zh-TW';
import { seededRandom } from '@/home/random';
import { seconds } from '@/home/sky';
import { Computer, COMPUTER_FILES } from './computer';
import { Field, type Disc, type Thread } from './field';
import { parseQuery } from './query';

const ROW = 30;
/** Seconds a new result takes to light up, and a line to reach its row. */
const LIGHT_UP = 0.55;
const REACH = 0.5;
/** Seconds between the lines of two rows. */
const STAGGER = 0.035;
/** Smaller discs carry their name below instead of in the middle. */
const ROOMY = 100;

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

/** Searches the made-up computer on every key and keeps the list and the picture behind it together. */
export class Finder {
  private computer: Computer | null = null;
  private field: Field | null = null;
  private words: string[] = [];
  private asked = false;
  private results: Uint32Array = new Uint32Array(0);
  private selected = -1;
  private changedAt = -Infinity;
  private askedLight = 0;
  private drawnAt = 0;
  /** When the line of a file started to grow. */
  private grownFrom = new Map<number, number>();
  private discs: Disc[] = [];
  private window: Rect = { x: 0, y: 0, width: 0, height: 0 };
  private listTop = 0;
  private frame = 0;
  private visible = false;
  private typing: number[] = [];
  private greeted = false;
  private readonly input: HTMLInputElement;
  private readonly panel: HTMLElement;
  private readonly list: HTMLElement;
  private readonly rows: HTMLElement;
  private readonly status: HTMLElement;
  private readonly labels: HTMLElement;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly section: HTMLElement,
    private readonly texts: FinderTexts,
    private readonly greeting: string,
    signal: AbortSignal,
  ) {
    this.input = find<HTMLInputElement>(section, 'input');
    [this.panel, this.list, this.rows, this.status, this.labels] = [
      '.finder-window',
      '.finder-list',
      '.finder-rows',
      '.finder-status',
      '.places',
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
    listen(this.rows, 'click', (e) => {
      const row = (e.target as Element).closest<HTMLElement>('.found');
      if (row) this.select(Number(row.dataset.at));
    });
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
        this.reduced ? 0 : 900 + i * 420,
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
    this.changedAt = seconds();
    this.grownFrom.clear();
    this.field?.show(this.results);
    this.section.classList.toggle('asked', this.asked);
    this.section.classList.toggle('no-match', this.asked && !this.results.length);
    this.status.textContent = this.asked
      ? this.texts.matched(formatCount(this.results.length))
      : this.texts.ready(formatCount(COMPUTER_FILES));
    this.rows.style.height = `${this.results.length * ROW}px`;
    this.list.scrollTop = 0;
    this.countPlaces();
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

  /** First and last row that can be seen, the last one not included. */
  private get span(): [number, number] {
    const { scrollTop } = this.list;
    // Never more rows than fit on a screen, whatever a broken style makes of the list.
    const height = Math.min(this.list.clientHeight, window.innerHeight);
    return [Math.floor(scrollTop / ROW), Math.min(this.results.length, Math.ceil((scrollTop + height) / ROW))];
  }

  private renderRows() {
    const { computer } = this;
    if (!computer) return;
    const [from, to] = this.span;
    this.rows.innerHTML = Array.from(this.results.subarray(from, to), (file, i) => {
      const at = from + i;
      return `<div class="found${at === this.selected ? ' selected' : ''}" data-at="${at}" style="top:${at * ROW}px"><span class="name">${kindIcon(KINDS[computer.kinds[file]])}<span>${markWords(computer.names[file], this.words)}</span></span><span class="where">${escapeHtml(computer.folders[file])}</span><span>${formatTime(computer.times[file])}</span><span>${formatSize(computer.sizes[file])}</span></div>`;
    }).join('');
    this.schedule();
  }

  private countPlaces() {
    const { computer } = this;
    if (!computer) return;
    const counts = computer.placeNames.map(() => 0);
    for (const file of this.results) counts[computer.places[file]]++;
    this.labels.innerHTML = computer.placeNames
      .map(
        (name, i) => `<li class="${counts[i] ? 'lit' : ''}">${escapeHtml(name)}<b>${formatCount(counts[i])}</b></li>`,
      )
      .join('');
    this.placeLabels();
  }

  private placeLabels() {
    this.discs.forEach(({ x, y, radius }, i) => {
      const label = this.labels.children[i];
      if (!(label instanceof HTMLElement)) return;
      label.style.left = `${x}px`;
      label.style.top = `${radius >= ROOMY ? y : y + radius * 0.52 + 12}px`;
    });
  }

  private layout() {
    const outer = this.section.getBoundingClientRect();
    const panel = this.panel.getBoundingClientRect();
    const list = this.list.getBoundingClientRect();
    this.window = {
      x: panel.left - outer.left,
      y: panel.top - outer.top,
      width: panel.width,
      height: panel.height,
    };
    this.listTop = list.top - outer.top;
    const top = (selector: string) => find(this.section, selector).getBoundingClientRect().top - outer.top;
    const below: [number, number] = [this.window.y + this.window.height, top('.examples button')];
    this.discs = this.field?.resize(outer.width, outer.height, this.window, { above: top('h2'), below }) ?? [];
    this.placeLabels();
    this.renderRows();
  }

  /** One line for each row that can be seen, from its file to the nearer edge of the window. */
  private threads(now: number): Thread[] {
    const { computer } = this;
    if (!computer) return [];
    const [from, to] = this.span;
    const { scrollTop, clientHeight } = this.list;
    return Array.from(this.results.subarray(from, to), (file, i) => {
      const y = (from + i + 0.5) * ROW - scrollTop;
      const start = this.grownFrom.get(file) ?? Math.max(now, this.changedAt + 0.12) + i * STAGGER;
      this.grownFrom.set(file, start);
      const left = this.discs[computer.places[file]].x < this.window.x + this.window.width / 2;
      const grown = this.reduced ? 1 : Math.max(0, Math.min(1, (now - start) / REACH));
      const chosen = this.selected < 0 ? 0.7 : from + i === this.selected ? 1.7 : 0.3;
      return {
        file,
        to: [this.window.x + (left ? 0 : this.window.width), this.listTop + y] as [number, number],
        grown: 1 - (1 - grown) ** 3,
        power: y > 0 && y < clientHeight ? chosen : 0,
      };
    }).filter(({ power }) => power > 0);
  }

  private schedule() {
    if (!this.frame && this.visible && this.field) this.frame = requestAnimationFrame(() => this.draw());
  }

  private draw() {
    this.frame = 0;
    if (!this.field || !this.visible) return;
    const now = seconds();
    const elapsed = Math.min(0.1, now - this.drawnAt);
    this.drawnAt = now;
    const goal = this.asked ? 1 : 0;
    this.askedLight = this.reduced ? goal : this.askedLight + (goal - this.askedLight) * (1 - Math.exp(-elapsed * 7));
    const change = this.reduced ? 1 : Math.min(1, (now - this.changedAt) / LIGHT_UP);
    const time = this.reduced ? 0 : now;
    this.field.draw(this.window, this.threads(now), this.results.length, this.askedLight, change, time);
    if (!this.reduced) this.schedule();
  }
}

import { find, followPointer, listenUntil, newest } from '@/home/dom';
import type { Rect } from '@/home/geometry';
import { canMerge, change, filesOf, lookedAt, START, tabOf, type Desk, type DeskAction, type FolderId } from './desk';

/** What is under the pointer while dragging: a tab, or files of one folder. */
export type Cargo = { tab: number } | { files: number[]; from: FolderId };

export interface Drag {
  cargo: Cargo;
  /** Where it would land: the right half, for a tab, or a folder. */
  over: 'split' | FolderId | null;
  copy: boolean;
}

/** What the lines under the window show. */
export type Trick = 'look' | 'split' | 'move';

interface Setup {
  section: HTMLElement;
  ghost: HTMLElement;
  signal: AbortSignal;
  onDesk: (desk: Desk) => void;
  onDrag: (drag: Drag | null) => void;
}

/** A press that moves further than this many pixels is a drag. */
const SLACK = 5;
/** Milliseconds a thing takes across the window when it is shown rather than done by hand. */
const GLIDE = 950;

class Stopped extends Error {}

/** The pointer and the keys on the fourth screen. It can also move things itself, to show how it goes. */
export class Hands {
  private desk = START;
  private show: AbortController | null = null;
  private shows = 0;
  private inView = false;
  private greeted = false;
  private readonly window: HTMLElement;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private readonly setup: Setup) {
    const { section, signal } = setup;
    this.window = find(section, '.desk-window');
    const listen = listenUntil(signal);
    listen<PointerEvent>(this.window, 'pointerdown', (e) => this.press(e));
    listen<MouseEvent>(this.window, 'dblclick', (e) => {
      if ((e.target as Element).closest('[data-file]')) this.act({ type: 'look', open: true });
    });
    // Whatever the visitor does ends the show.
    listen(section, 'pointerdown', () => this.stop(), { capture: true });
    listen<KeyboardEvent>(window, 'keydown', (e) => this.key(e), { capture: true });

    const seen = new IntersectionObserver(
      newest((entry) => {
        const filled = entry.intersectionRect.height / (entry.rootBounds?.height ?? window.innerHeight);
        this.inView = Math.max(entry.intersectionRatio, filled) >= 0.6;
        if (!this.inView || this.greeted) return;
        this.greeted = true;
        if (!this.reduced) void this.play(['split', 'move', 'look'], 700, true);
      }),
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    seen.observe(section);
    signal.addEventListener('abort', () => {
      seen.disconnect();
      this.stop();
    });
  }

  act(action: DeskAction) {
    this.desk = change(this.desk, action);
    const inside = !this.desk.look && find(this.setup.section, '.look').contains(document.activeElement);
    this.setup.onDesk(this.desk);
    // The keys go on where they were before Quick Look opened.
    if (inside) find(this.window, `[data-pane="${this.desk.pane}"] .desk-files`).focus({ preventScroll: true });
  }

  stop() {
    this.greeted = true;
    this.show?.abort();
    this.show = null;
  }

  /** Does these one after the other, as if by hand. When nobody asked for them they wait while nobody can see them. */
  async play(tricks: Trick[], delay = 0, unasked = false) {
    this.stop();
    const show = new AbortController();
    this.show = show;
    this.shows++;
    const turn = this.shows;
    try {
      await this.wait(delay, show.signal);
      for (const [i, trick] of tricks.entries()) {
        // oxlint-disable-next-line no-await-in-loop -- one after the other is the point
        if (i) await this.wait(650, show.signal);
        // oxlint-disable-next-line no-await-in-loop -- the same
        while (unasked && !this.inView) await this.wait(200, show.signal);
        // oxlint-disable-next-line no-await-in-loop -- the same
        await this[trick](show.signal);
      }
    } catch (error) {
      if (!(error instanceof Stopped)) throw error;
    } finally {
      // Another show may have begun since.
      if (turn === this.shows) this.setup.onDrag(null);
    }
  }

  // ---- Shown ----

  private async look(signal: AbortSignal) {
    const { files, selected } = this.desk;
    const { panes } = tabOf(this.desk);
    if (!selected.length) {
      // The fuller side has more to look through.
      const pane = panes.length > 1 && files[panes[1]].length > files[panes[0]].length ? 1 : 0;
      if (!files[panes[pane]].length) this.act({ type: 'reset' });
      else this.act({ type: 'select', pane, file: files[panes[pane]][0].id, how: 'only' });
      await this.wait(300, signal);
    }
    this.act({ type: 'look', open: true });
  }

  private async split(signal: AbortSignal) {
    this.act({ type: 'look', open: false });
    if (tabOf(this.desk).panes.length > 1) {
      this.act({ type: 'split' });
      await this.wait(450, signal);
    }
    const others = this.desk.tabs.filter((tab) => canMerge(this.desk, tab.id));
    const tab = others.find(({ panes }) => panes[0] === 'picks') ?? others.at(0);
    if (!tab) return;
    const half = this.placeOf(find(this.window, '.desk-main'));
    const to = { x: half.x + half.width * 0.75, y: half.y + half.height * 0.33 };
    await this.glide({ tab: tab.id }, await this.shown(`[data-tab="${tab.id}"]`, signal), to, 'split', signal);
    this.act({ type: 'merge', tab: tab.id });
  }

  private async move(signal: AbortSignal) {
    this.act({ type: 'look', open: false });
    if (new Set(tabOf(this.desk).panes).size < 2 || !tabOf(this.desk).panes.some((f) => this.desk.files[f].length)) {
      this.act({ type: 'reset' });
      await this.split(signal);
      await this.wait(450, signal);
    }
    const { panes } = tabOf(this.desk);
    const from = this.desk.files[panes[1]].length > this.desk.files[panes[0]].length ? 1 : 0;
    const [{ id }] = this.desk.files[panes[from]];
    this.act({ type: 'select', pane: from, file: id, how: 'only' });
    const target = this.placeOf(await this.shown(`[data-pane="${1 - from}"]`, signal));
    const to = { x: target.x + target.width / 2, y: target.y + target.height * 0.4 };
    const cargo = { files: [id], from: panes[from] };
    await this.glide(
      cargo,
      await this.shown(`[data-pane="${from}"] [data-file="${id}"]`, signal),
      to,
      panes[1 - from],
      signal,
    );
    this.act({ type: 'move', files: [id], to: panes[1 - from] });
  }

  /** An element that `act` may only just have brought: React puts it into the page a moment later. */
  private async shown(selector: string, signal: AbortSignal): Promise<Element> {
    for (;;) {
      const element = this.window.querySelector(selector);
      if (element) return element;
      // oxlint-disable-next-line no-await-in-loop -- frame by frame
      await new Promise(requestAnimationFrame);
      if (signal.aborted) throw new Stopped();
    }
  }

  private async glide(
    cargo: Cargo,
    element: Element,
    to: { x: number; y: number },
    over: Drag['over'],
    signal: AbortSignal,
  ) {
    if (this.reduced) return;
    const place = this.placeOf(element);
    const from = { x: place.x + place.width * 0.4, y: place.y + place.height * 0.5 };
    const began = performance.now();
    let landed = false;
    this.place(from.x, from.y, 'section');
    this.setup.onDrag({ cargo, over: null, copy: false });
    for (let t = 0; t < 1;) {
      // oxlint-disable-next-line no-await-in-loop -- frame by frame
      await new Promise(requestAnimationFrame);
      if (signal.aborted) throw new Stopped();
      t = Math.min(1, (performance.now() - began) / GLIDE);
      const eased = t * t * (3 - 2 * t);
      const lift = Math.sin(Math.PI * t) * 26;
      this.place(from.x + (to.x - from.x) * eased, from.y + (to.y - from.y) * eased - lift, 'section');
      if (!landed && t > 0.62) {
        landed = true;
        this.setup.onDrag({ cargo, over, copy: false });
      }
    }
    await this.wait(260, signal);
    this.setup.onDrag(null);
  }

  private wait(time: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      const stop = () => reject(new Stopped());
      if (signal.aborted) stop();
      signal.addEventListener('abort', stop, { once: true });
      setTimeout(resolve, this.reduced ? 0 : time);
    });
  }

  // ---- By hand ----

  private press(e: PointerEvent) {
    if (e.button !== 0) return;
    const target = e.target as Element;
    if (target.closest('button:not([data-tab]), a')) return;
    const tab = target.closest<HTMLElement>('[data-tab]');
    const file = target.closest<HTMLElement>('[data-file]');
    const pane = Number(target.closest<HTMLElement>('[data-pane]')?.dataset.pane ?? 0);
    if (tab) {
      const id = Number(tab.dataset.tab);
      const side = Number(target.closest<HTMLElement>('[data-half]')?.dataset.half ?? 0);
      const cargo = () => (canMerge(this.desk, id) ? { tab: id } : null);
      this.follow(e, cargo, () => this.act({ type: 'open', tab: id, pane: side }));
    } else if (file) {
      const id = Number(file.dataset.file);
      const toggle = e.ctrlKey || e.metaKey;
      const chosen = this.desk.pane === pane && this.desk.selected.includes(id);
      if (toggle || e.shiftKey) {
        this.act({ type: 'select', pane, file: id, how: toggle ? 'toggle' : 'range' });
        return;
      }
      if (!chosen) this.act({ type: 'select', pane, file: id, how: 'only' });
      // A finger scrolls the page instead.
      const cargo = () =>
        e.pointerType === 'touch' ? null : { files: this.desk.selected, from: tabOf(this.desk).panes[pane] };
      this.follow(e, cargo, () => this.act({ type: 'select', pane, file: id, how: 'only' }));
    } else if (target.closest('[data-pane]')) this.act({ type: 'clear', pane });
  }

  /** Waits for a click or a drag, and carries the cargo along until it is let go. */
  private follow(start: PointerEvent, take: () => Cargo | null, onClick: () => void) {
    const { ghost, onDrag, signal } = this.setup;
    const life = new AbortController();
    signal.addEventListener('abort', () => life.abort(), { signal: life.signal });
    const listen = listenUntil(life.signal);
    let drag: Drag | null = null;
    let still = true;
    const end = () => {
      life.abort();
      ghost.style.translate = '';
      onDrag(null);
    };
    followPointer<PointerEvent>(life.signal, 'pointermove', (e) => {
      if (still && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < SLACK) return;
      const cargo = still ? take() : drag?.cargo;
      still = false;
      if (!cargo) return;
      this.place(e.clientX, e.clientY, 'view');
      const next = { cargo, over: this.under(e, cargo), copy: e.ctrlKey };
      if (!drag || next.over !== drag.over || next.copy !== drag.copy) onDrag(next);
      drag = next;
    });
    listen<PointerEvent>(window, 'pointerup', (e) => {
      end();
      if (still) onClick();
      if (!drag?.over) return;
      const { cargo, over } = drag;
      if ('tab' in cargo) this.act({ type: 'merge', tab: cargo.tab });
      else if (over !== 'split') this.act({ type: 'move', files: cargo.files, to: over, copy: e.ctrlKey });
    });
    listen(window, 'pointercancel', end);
    listen<KeyboardEvent>(
      window,
      'keydown',
      (e) => {
        if (e.key !== 'Escape' || !drag) return;
        e.stopImmediatePropagation();
        end();
      },
      { capture: true },
    );
  }

  private under(e: PointerEvent, cargo: Cargo): Drag['over'] {
    const place = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-drop]')?.dataset.drop;
    if (!place) return null;
    if ('tab' in cargo) return place === 'split' ? 'split' : null;
    return place === 'split' || place === cargo.from ? null : (place as FolderId);
  }

  private placeOf(element: Element): Rect {
    const section = this.setup.section.getBoundingClientRect();
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left - section.left, y: top - section.top, width, height };
  }

  /** What a pointer carries stays with it in the view. What moves by itself belongs to the page and scrolls with it. */
  private place(x: number, y: number, within: 'view' | 'section') {
    const { style } = this.setup.ghost;
    style.position = within === 'view' ? 'fixed' : 'absolute';
    style.translate = `${x}px ${y}px`;
  }

  private key(e: KeyboardEvent) {
    const { activeElement } = document;
    const here = this.setup.section.contains(activeElement);
    // The arrows turn the photos as soon as one is open, without a click first.
    if (!here && !(this.desk.look && this.inView && activeElement === document.body)) return;
    this.stop();
    const onButton = activeElement?.matches('button, a') === true;
    const action = this.actionFor(e, onButton);
    if (!action) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    this.act(action);
  }

  private actionFor(e: KeyboardEvent, onButton: boolean): DeskAction | null {
    const { look } = this.desk;
    if (e.key === ' ' && (look || !onButton)) return { type: 'look', open: !look };
    if (e.key === 'Escape' && look) return { type: 'look', open: false };
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && !look) return { type: 'selectAll' };
    if (e.ctrlKey || e.metaKey || e.altKey || !filesOf(this.desk).length) return null;
    if (onButton && !look) return null;
    const row = look && lookedAt(this.desk) ? 1 : this.filesInRow();
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -row, ArrowDown: row }[e.key];
    return by ? { type: 'step', by } : null;
  }

  private filesInRow(): number {
    const files = [...this.window.querySelectorAll<HTMLElement>(`[data-pane="${this.desk.pane}"] [data-file]`)];
    return Math.max(1, files.filter((file) => file.offsetTop === files[0].offsetTop).length);
  }
}

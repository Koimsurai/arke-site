import type { Locale } from '@/i18n/locales';
import type { Disk, Place } from '../disk';
import type { State } from '../explorer';
import { FILE_COUNT, type Library } from '../library';
import type { PartId, SiteFile } from '../site-files';
import type { Workspace } from '../workspaces';
import { fill, manyOf, openedOn, pathOf, picturesOf } from './files';
import { addLetters, loadArke, pause, until, type Arke } from './load';

/** How often to look whether files have changed, in milliseconds. */
const LOOK = 120;
/** How many of the selected files light up on the rainbow. */
const MOST = 3000;
/** From the first list until icons, preview and selection are there. */
const SETTLE = 150;
const FADE = 260;

export interface Hands {
  /** Files of the page left its folder, came back or have another name. */
  onFiles: () => void;
  /** Files of the rainbow left it or came back. */
  onRainbow: (ids: number[], here: boolean) => void;
  onSelect: (place: Place | null, ids: number[]) => void;
  /** There is something to undo now, or nothing any more. */
  onChanges: () => void;
  onCaption: (button: string) => void;
}

/**
 * The real Arke, in the place of the light window. There is one for as long as the page is open: it cannot be started
 * twice, so it waits aside while the visitor reads another page.
 */
export class RealWindow {
  private static started = false;
  private static kept: RealWindow | null = null;

  private readonly host = document.createElement('div');
  /** The number each thing has on Arke's disk. */
  private readonly parts = new Map<PartId, number>();
  /** The number of each file of the rainbow, from the lowest number on. */
  private lowest = 0;
  private known = new Int32Array();
  private readonly here = new Uint8Array(FILE_COUNT).fill(1);
  private changes = -1;
  private hands: Hands | null = null;
  private disk: Disk | null = null;
  private looking = 0;
  /** How many more times to look for something to undo, and whether there was something. */
  private settling = 0;
  private could = false;
  private selected = '';

  private constructor(
    private readonly arke: Arke,
    readonly locale: Locale,
  ) {
    this.host.id = 'arke-window';
    // The menus of the browser would cover those of Arke.
    this.host.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /** The one from before the visitor went to another page. */
  static waiting(locale: Locale): RealWindow | null {
    return this.kept?.locale === locale ? this.kept : null;
  }

  /**
   * Loads Arke in the background, waits until nobody is in the middle of something, and takes over from there.
   * Null where the light window stays.
   */
  static async takeOver(options: {
    panel: HTMLElement;
    disk: Disk;
    library: Library;
    locale: Locale;
    state: () => State;
    nameOf: (workspace: Workspace) => string;
    /** Resolves at a good moment, or with false when there will be none. */
    moment: () => Promise<boolean>;
  }): Promise<RealWindow | null> {
    const { panel, disk, library, locale, nameOf } = options;
    const arke = await loadArke();
    if (!arke) return null;
    const [many, pictures] = [manyOf(library), await picturesOf(disk)];
    if (!(await options.moment()) || this.started) return null;
    this.started = true;
    const real = new RealWindow(arke, locale);
    const state = options.state();
    const { place, only } = state;
    const preview = !panel.matches('.slim, .no-preview');
    try {
      await addLetters(arke, locale);
      const ids = await fill(arke, { disk, state, nameOf, preview, many, pictures });
      real.number(disk, ids);
      panel.append(real.host);
      // Arke is still busy with the click when it tells about it.
      arke.arke_on_caption((button) => setTimeout(() => real.hands?.onCaption(button)));
      arke.arke_start('', locale, new Date().getTimezoneOffset() * -60, Math.min(navigator.hardwareConcurrency, 8));
      // First it shows the user's folder, then its workspaces. The start page is no folder.
      const folder = place === 'home' ? '' : openedOn(disk, place);
      const started = () => real.host.querySelector('canvas') !== null && arke.arke_selected(0) === folder;
      await until(() => started() || undefined);
      // The file that is selected stays that.
      if (only && place === 'site') arke.arke_reveal(`${pathOf(disk, 'site')}/${only.name}`);
      await pause(SETTLE);
      if (!document.hidden && !(await real.picture())) throw new Error('it draws nothing');
    } catch (error) {
      console.warn('Arke:', error);
      real.host.remove();
      return null;
    }
    // The visitor may have gone to another page in the meantime.
    if (!panel.isConnected) document.body.append(real.host);
    this.kept = real;
    return real;
  }

  /** A copy of what the window shows. The browser hands it out only in the frame in which Arke draws. */
  async picture(): Promise<HTMLCanvasElement | null> {
    const window = this.host.querySelector('canvas');
    const copy = document.createElement('canvas');
    const g = copy.getContext('2d', { willReadFrequently: true });
    if (!window || !g) return null;
    Object.assign(copy, { width: window.width, height: window.height });
    for (let i = 0; i < 10; i++) {
      this.arke.arke_redraw();
      await new Promise(requestAnimationFrame);
      g.drawImage(window, 0, 0);
      if (g.getImageData(copy.width >> 1, copy.height >> 1, 1, 1).data[3]) return copy;
    }
    return null;
  }

  /** Remembers which file is which, before anyone can change them. */
  private number(disk: Disk, ids: Uint32Array) {
    const entries = this.entries(pathOf(disk, 'site'));
    for (const file of disk.site) {
      const found = entries.find(([, name]) => name === file.name);
      if (found) this.parts.set(file.part, found[0]);
    }
    this.lowest = ids.reduce((a, b) => Math.min(a, b));
    this.known = new Int32Array(ids.reduce((a, b) => Math.max(a, b)) - this.lowest + 1).fill(-1);
    ids.forEach((id, at) => (this.known[id - this.lowest] = at));
  }

  private entries(folder: string): [id: number, name: string][] {
    const lines = this.arke.arke_list(folder).split('\n').filter(Boolean);
    return lines.map((line) => {
      const [id, , ...name] = line.split('\t');
      return [Number(id), name.join('\t')];
    });
  }

  /** Puts the window into the page. Without `fade` nobody has seen another one there. */
  show(panel: HTMLElement, disk: Disk, hands: Hands, signal: AbortSignal, fade: boolean) {
    Object.assign(this, { disk, hands });
    if (this.host.parentElement !== panel) panel.append(this.host);
    const light = [...panel.children].filter((child) => child !== this.host);
    for (const child of light) child.toggleAttribute('inert', true);
    const done = () => panel.classList.add('real');
    if (fade) {
      const frames = [{ opacity: 0 }, { opacity: 1 }];
      this.host.animate(frames, { duration: FADE, easing: 'ease-out' }).addEventListener('finish', done);
    } else done();
    this.host.classList.add('on');

    // A new page starts with everything in its place, so look at all of it again.
    this.here.fill(1);
    this.changes = -1;
    this.could = false;
    this.looking = window.setInterval(() => this.look(), LOOK);
    const soon = () => setTimeout(() => this.lookAtSelection(), LOOK);
    window.addEventListener('pointerup', soon, { signal });
    window.addEventListener('keyup', soon, { signal });
    signal.addEventListener('abort', () => {
      clearInterval(this.looking);
      this.hands = null;
      this.host.classList.remove('on');
      document.body.append(this.host);
    });
  }

  private look() {
    const changes = this.arke.arke_changes();
    if (changes !== this.changes) {
      this.changes = changes;
      this.settling = 10;
      if (this.compare()) this.hands?.onFiles();
    }
    // What can be undone is known a moment after the files have changed.
    if (!this.settling) return;
    this.settling--;
    const { canUndo } = this;
    if (canUndo === this.could) return;
    this.could = canUndo;
    this.hands?.onChanges();
  }

  /** Brings the files of the page to the state they have in Arke. True when there was a difference. */
  private compare(): boolean {
    const { disk, hands, arke } = this;
    if (!disk || !hands) return false;
    const names = new Map(this.entries(pathOf(disk, 'site')));
    let changed = false;
    for (const file of disk.site) {
      const name = names.get(this.parts.get(file.part) ?? -1);
      const place = name === undefined ? 'bin' : 'site';
      if (file.place === place && (name ?? file.name) === file.name) continue;
      Object.assign(file, { place, name: name ?? file.name });
      changed = true;
    }
    if (disk.site.some(({ part, place }) => part === 'rainbow' && place !== 'site')) return changed;

    const there = new Uint8Array(FILE_COUNT);
    for (const id of arke.arke_ids(pathOf(disk, 'rainbow'))) {
      const at = this.known[id - this.lowest] ?? -1;
      if (at >= 0) there[at] = 1;
    }
    const moved: [gone: number[], back: number[]] = [[], []];
    for (let id = 0; id < FILE_COUNT; id++) if (there[id] !== this.here[id]) moved[there[id]].push(id);
    this.here.set(there);
    moved.forEach((ids, back) => ids.length && hands.onRainbow(ids, back === 1));
    return changed;
  }

  private lookAtSelection() {
    const { disk, hands, arke } = this;
    if (!disk || !hands) return;
    const selected = arke.arke_selected(MOST);
    if (selected === this.selected) return;
    this.selected = selected;
    const [folder, ...lines] = selected.split('\n');
    const ids = lines.map(Number);
    if (folder === pathOf(disk, 'rainbow')) {
      const files = ids.map((id) => this.known[id - this.lowest] ?? -1);
      hands.onSelect(
        'rainbow',
        files.filter((id) => id >= 0),
      );
    } else if (folder === pathOf(disk, 'site')) {
      const files = disk.site.filter(({ part }) => ids.includes(this.parts.get(part) ?? -1));
      hands.onSelect(
        'site',
        files.map(({ id }) => id),
      );
    } else hands.onSelect(null, []);
  }

  // ---- What the page does to its files ----

  private pathOfFile(file: SiteFile): string {
    return this.disk ? `${pathOf(this.disk, 'site')}/${file.name}` : '';
  }

  reveal(file: SiteFile) {
    this.arke.arke_reveal(this.pathOfFile(file));
  }

  remove(file: SiteFile) {
    this.arke.arke_delete(this.pathOfFile(file));
  }

  undo() {
    this.arke.arke_undo();
  }

  get canUndo(): boolean {
    return this.arke.arke_can_undo();
  }

  /** Arke gets its keys through a field of its own. */
  private get keys(): HTMLElement | null {
    return document.querySelector('[data-arke-keys]');
  }

  get hasFocus(): boolean {
    return this.keys !== null && document.activeElement === this.keys;
  }

  focus() {
    this.keys?.focus({ preventScroll: true });
  }

  blur() {
    this.keys?.blur();
  }
}

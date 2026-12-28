import type { TFunction } from 'i18next';
import type { Locale } from '@/i18n/locales';
import { textsIn } from '@/i18n/texts';
import { loadEveryLetter } from '@/lib/fonts';
import { stageNow } from '@/stage/current';
import { Actions } from './actions';
import { Disk } from './disk';
import { find, followPointer, listenUntil, newest, type Listen } from './dom';
import { Explorer } from './explorer';
import { BOW_INNER, BOW_WIDTH, measure, type Geometry, type Rect } from './geometry';
import { FILE_COUNT, Library } from './library';
import { ContextMenu } from './menu';
import { Orbit } from './orbit';
import { Pacer } from './pacer';
import { Preview } from './preview';
import { seededRandom } from './random';
import { RealWindow } from './real/window';
import { Shards } from './shards';
import { isDaytime, labelOf, type PartId, type SiteFile } from './site-files';
import { Sky, seconds } from './sky';
import { IconImages, trace } from './trace';
import { graphicsAwake } from './wake';
import { tellWindowGone } from './window-gone';

/** Pixels the pointer moves before a press becomes a drag. */
const DRAG_START = 6;
const GRABBABLE: PartId[] = ['title', 'tagline', 'download', 'nav'];
/** Seconds without a click, a key or a turn of the wheel before the real Arke may take the place of the light one. */
const CALM = 1.2;

/** The files of the last visit, with the language of their names. */
let made: { locale: Locale; library: Library } | null = null;

/** Making up 100,000 files takes a while. Whoever comes back finds the same ones, all in place again. */
function libraryIn(locale: Locale): Library {
  if (made?.locale !== locale) {
    made = { locale, library: new Library(seededRandom(20261223), textsIn(locale).names) };
  }
  return made.library;
}

/** For someone who is about to come here from another page, so that it does not have to be done on the way. */
export const prepareHero = (locale: Locale): void => void setTimeout(() => libraryIn(locale));

/** The first screen: a folder whose files are the things on the page. Delete one and it is gone. */
class HeroScene {
  private readonly listen: Listen;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly files: SiteFile[];
  private readonly parts: Partial<Record<PartId, (HTMLElement | SVGElement)[]>>;
  private readonly library: Library;
  private readonly disk: Disk;
  private readonly explorer: Explorer;
  private readonly actions: Actions;
  /** The pane on the right, and the card that shows one file large. */
  private readonly preview: Preview;
  private readonly card: Preview;
  private readonly cardElement: HTMLElement;
  private readonly orbit: Orbit;
  /** Both come a moment after the page, and never without a graphics card. */
  private sky: Sky | null = null;
  private shards: Shards | null = null;
  /** The sky from before a change of the language, until the new one is there. */
  private oldSky = stageNow()?.takeSky() ?? null;
  private readonly pacer = new Pacer();
  private readonly icons = new IconImages();
  private readonly marker: HTMLElement;
  private readonly dot: HTMLElement;
  private readonly panel: HTMLElement;

  private geometry: Geometry;
  /** Deletes of several parts are spread out a little; undo cancels the ones still to come. */
  private pending: number[] = [];
  private dragged: [number, number] = [0, 0];
  /** Right after a delete the row under the pointer changes; don't mark that one. */
  private quietUntil = 0;
  private frame = 0;
  /** How far the window has grown, from 0 to 1 when it is maximized. */
  private grown = 0;
  private growing = 0;
  /** Keys belong to the first screen only while some of it can be seen. */
  private onScreen = true;
  /** The real Arke, on computers that can run it. */
  private real: RealWindow | null = null;
  /** When the light window was last used. */
  private used = 0;

  constructor(
    private readonly hero: HTMLElement,
    t: TFunction,
    private readonly locale: Locale,
    signal: AbortSignal,
  ) {
    if (this.oldSky) hero.prepend(this.oldSky);
    this.listen = listenUntil(signal);
    this.pacer.rest(signal);
    this.panel = find(hero, '#window');
    this.cardElement = find(hero, '#look');
    this.marker = find(hero, '#marker');
    this.dot = find(hero, '#bow-dot');
    this.parts = {
      title: [find(hero, '#title')],
      tagline: [find<SVGElement>(hero, '#tagline')],
      download: [find<SVGElement>(hero, '#download'), find<SVGElement>(hero, '#version')],
      nav: [find(hero, 'nav')],
      window: [this.panel],
    };

    this.library = libraryIn(locale);
    this.disk = new Disk(t, textsIn(locale).names, this.library, (ids, here) => {
      if (here) this.sky?.bringBack(ids);
      else {
        this.sky?.feed();
        this.sky?.drop(ids);
      }
    });
    this.files = this.disk.site;
    // A bow that comes along from another page is there first: building the sky would make it stumble.
    void Promise.all([graphicsAwake(), stageNow()?.still()]).then(() => {
      if (!signal.aborted) this.light(signal);
    });

    this.geometry = measure(hero.clientWidth, hero.clientHeight);
    this.orbit = new Orbit(
      hero,
      () => this.geometry,
      () => ({ download: !this.file('download').gone, undo: this.canUndo }),
      this.reduced,
    );
    this.explorer = new Explorer({
      window: this.panel,
      t,
      locale,
      disk: this.disk,
      listen: this.listen,
      onChange: () => this.selectionChanged(),
      onScroll: () => this.placeDot(),
      onWorkspaces: (button, above) => {
        const rows = this.explorer.workspaceRows().map(({ id, name, icon, tabs, now }) => {
          return { label: name, icon, keys: tabs, on: now, run: () => this.explorer.openWorkspace(id) };
        });
        menu.openBy(button, rows, above);
      },
      onGrab: (e) => this.actions.grab(e),
    });
    const menu = new ContextMenu({ hero, listen: this.listen, onLeave: () => this.explorer.pane.focus() });
    this.preview = new Preview(find(hero, '.preview'), t, locale, this.explorer, this.disk);
    this.card = new Preview(this.cardElement, t, locale, this.explorer, this.disk, true);
    this.actions = new Actions({
      window: this.panel,
      hero,
      t,
      listen: this.listen,
      disk: this.disk,
      explorer: this.explorer,
      menu,
      onMoved: () => this.filesMoved(),
      onNaming: (id, name) => this.naming(id, name),
      openPart: (id) => this.openPart(id),
      look: (details) => this.look(details),
    });

    this.wireWindow();
    this.wireKeyboard();
    this.wireUndo();
    for (const part of GRABBABLE) this.wireDragging(part);

    this.layout();
    this.explorer.start();
    this.listen(window, 'resize', () => this.layout());
    // The Chinese font comes in many small pieces, so measure the text again whenever some arrive.
    this.listen(document.fonts, 'loadingdone', () => {
      this.orbit.layout();
      this.preview.show();
    });

    const icons = window.setInterval(() => this.icons.prepare(hero), 1200);
    const dot = window.setTimeout(() => this.placeDot(), 4500);
    // Nothing is drawn while the first screen is scrolled out of sight.
    // Sections that only touch count as intersecting too, hence the second threshold: it reports that last pixel.
    const visible = new IntersectionObserver(
      newest((entry) => {
        cancelAnimationFrame(this.frame);
        this.onScreen = entry.intersectionRatio > 0;
        if (this.onScreen) this.frame = requestAnimationFrame(this.draw);
        // Further down the page the keys scroll again.
        else if (this.real?.hasFocus) this.real.blur();
      }),
      { threshold: [0, 0.0001] },
    );
    visible.observe(hero);
    signal.addEventListener('abort', () => {
      clearInterval(icons);
      clearTimeout(dot);
      this.pending.forEach(clearTimeout);
      visible.disconnect();
      this.orbit.stop();
      cancelAnimationFrame(this.frame);
      cancelAnimationFrame(this.growing);
      const stage = stageNow();
      if (stage) stage.photograph = stage.skyAge = null;
    });
    void this.bringReal(locale, signal);
  }

  // ---- The real Arke ----

  /** The light window is there at once and works everywhere. Behind it the real one is loaded where it runs well. */
  private async bringReal(locale: Locale, signal: AbortSignal) {
    const { panel, disk, library, explorer, listen } = this;
    const before = RealWindow.waiting(locale);
    if (before) {
      this.use(before, signal, false);
      return;
    }
    for (const type of ['pointerdown', 'keydown', 'wheel', 'input']) {
      listen(panel, type, () => (this.used = seconds()), { capture: true, passive: true });
    }
    // Who never moves a mouse is a robot, or reads with the keys or a screen reader: a window made of text is better.
    await new Promise<void>((resolve) => {
      listen<PointerEvent>(window, 'pointermove', (e) => {
        if (e.pointerType === 'mouse' && this.sky?.ready) resolve();
      });
    });
    const real = await RealWindow.takeOver({
      panel,
      disk,
      library,
      locale,
      state: () => explorer.state,
      nameOf: explorer.nameOf,
      moment: () => this.calm(signal),
    });
    if (real && !signal.aborted) this.use(real, signal, true);
  }

  /** Waits until nobody is in the middle of something, or has files deleted that the real Arke knows nothing of. */
  private async calm(signal: AbortSignal): Promise<boolean> {
    const { disk, explorer, hero, cardElement } = this;
    const busy = () =>
      document.hidden ||
      disk.canUndo ||
      explorer.pane.editing !== null ||
      explorer.pane.query !== '' ||
      !cardElement.hidden ||
      !find(hero, '#menu').hidden ||
      !find(hero, '#ghost').hidden ||
      hero.matches('.dragging') ||
      seconds() - this.used < CALM;
    while (!signal.aborted && busy()) await new Promise((resolve) => setTimeout(resolve, 200));
    return !signal.aborted;
  }

  private use(real: RealWindow, signal: AbortSignal, fade: boolean) {
    const { panel, disk } = this;
    const { activeElement } = document;
    const focused = activeElement === document.body || panel.contains(activeElement);
    this.real = real;
    real.show(
      panel,
      disk,
      {
        onFiles: () => this.filesMoved(),
        onRainbow: (ids, here) => {
          disk.follow(ids, here);
          this.settle();
        },
        onSelect: (place, ids) => {
          this.sky?.highlight(new Set(place === 'rainbow' ? ids : []));
          this.mark(this.files.find(({ id }) => place === 'site' && id === ids[0]) ?? null);
        },
        onChanges: () => this.settle(),
        onCaption: (button) => this.caption(button),
      },
      signal,
      fade,
    );
    this.placeDot();
    if (focused && this.onScreen) real.focus();
  }

  private get canUndo(): boolean {
    return this.real ? this.real.canUndo : this.disk.canUndo;
  }

  private undo() {
    if (this.real) this.real.undo();
    else this.actions.undo();
  }

  /** Brings in the picture behind the page. */
  private light(signal: AbortSignal) {
    const canvas = find<HTMLCanvasElement>(this.hero, '#sky');
    this.sky = Sky.create(canvas, signal, this.library, seededRandom(20261224), this.reduced);
    this.shards = this.sky && new Shards(this.sky.gl, this.reduced);
    this.hero.classList.toggle('flat', !this.sky);
    this.sky?.resize(this.geometry);
    const stage = stageNow();
    if (stage && (stage.arriving || this.oldSky)) this.sky?.skipIntro(stage.clock);
    if (!this.sky) stage?.skyShown();
    // The page may have been used in the meantime.
    this.selectionChanged();
    this.settle();
  }

  private readonly draw = (time: number) => {
    this.frame = requestAnimationFrame(this.draw);
    const { sky, shards } = this;
    if (!sky?.ready || !this.pacer.due(time, sky.busy || shards?.busy)) return;
    if (sky.lower()) this.layout();
    const stage = stageNow();
    sky.bowThere = 1 - (stage?.standsIn ?? 0);
    sky.draw();
    if (stage?.arriving || this.oldSky) this.skyArrives();
    if (stage && !stage.photograph) {
      stage.photograph = () => this.photograph(sky);
      stage.skyAge = () => sky.age;
    }
    const whole = shards?.draw(this.geometry, sky.ratio, !this.file('window').gone) ?? [];
    for (const part of whole) this.showPart(part, true);
  };

  /** Over what was there before: the bow of another page, or the sky of another language. */
  private skyArrives() {
    const { oldSky } = this;
    this.oldSky = null;
    stageNow()?.skyShown();
    const frames = [{ opacity: 0 }, { opacity: 1 }];
    const duration = this.reduced ? 0 : 450;
    const arrival = find(this.hero, '#sky').animate(frames, { duration, easing: 'ease-out' });
    arrival.addEventListener('finish', () => oldSky?.remove());
  }

  private photograph(sky: Sky): HTMLCanvasElement {
    const { canvas } = sky.gl;
    const picture = document.createElement('canvas');
    picture.width = canvas.width;
    picture.height = canvas.height;
    picture.className = 'old-sky';
    // What is on the screen can only be copied right after it was drawn.
    sky.draw();
    picture.getContext('2d')?.drawImage(canvas, 0, 0);
    return picture;
  }

  private layout() {
    this.geometry = measure(this.hero.clientWidth, this.hero.clientHeight);
    this.placeWindow();
    this.sky?.resize(this.geometry);
    this.orbit.layout();
    this.explorer.renderRows();
  }

  /** The window between its own place and all the room below the menu of the page. */
  private placeWindow() {
    const { width, height } = this.geometry;
    const { window: own } = measure(width, height);
    const between = (from: number, to: number) => Math.round(from + (to - from) * this.grown);
    const place = {
      x: between(own.x, 12),
      y: between(own.y, 68),
      width: between(own.width, width - 24),
      height: between(own.height, height - 80),
    };
    this.geometry.window = place;
    Object.assign(this.panel.style, {
      left: `${place.x}px`,
      top: `${place.y}px`,
      width: `${place.width}px`,
      height: `${place.height}px`,
    });
    this.panel.classList.toggle('slim', place.width < 1040);
    this.panel.classList.toggle('large', this.grown > 0);
  }

  private maximize(large: boolean) {
    cancelAnimationFrame(this.growing);
    const [from, since, duration] = [this.grown, performance.now(), this.reduced ? 1 : 240];
    const step = () => {
      const done = Math.min(1, (performance.now() - since) / duration);
      this.grown = from + ((large ? 1 : 0) - from) * (1 - (1 - done) ** 3);
      this.placeWindow();
      this.explorer.renderRows();
      if (done < 1) this.growing = requestAnimationFrame(step);
    };
    step();
  }

  /** The three buttons at the top right. A window that is closed can be brought back like everything else. */
  private caption(button: string | undefined) {
    if (button === 'max' || (button === 'min' && this.grown)) this.maximize(!this.grown);
    else {
      cancelAnimationFrame(this.growing);
      this.grown = 0;
      this.placeWindow();
      this.remove('window');
    }
  }

  /** Deletes the file of a part of the page. */
  private remove(part: PartId) {
    const file = this.file(part);
    // It tells what became of it (`use`).
    if (this.real) this.real.remove(file);
    else {
      this.disk.remove([file.id]);
      this.filesMoved();
    }
  }

  private file(part: PartId): SiteFile {
    const file = this.files.find((f) => f.part === part);
    if (!file) throw new Error(`no file for ${part}`);
    return file;
  }

  private selectionChanged() {
    this.preview.show();
    this.actions.update();
    if (!this.cardElement.hidden) {
      if (this.explorer.only) this.card.show();
      else this.look(null);
    }
    const { place, selection } = this.explorer;
    this.sky?.highlight(place === 'rainbow' ? selection : new Set());
  }

  /** Opens the card with the selected file, and closes it if that is open already or with null. */
  private look(details: boolean | null) {
    const { cardElement: card, explorer } = this;
    const open = details !== null && card.hidden && explorer.only !== undefined;
    card.hidden = !open;
    card.classList.toggle('details', !!details);
    if (open) this.card.show();
    else explorer.pane.focus();
  }

  /** The state of the page that follows from which files are left and what they are called. */
  private settle() {
    const night = this.file('night');
    if (this.sky) this.sky.dawn.goal = night.gone || isDaytime(labelOf(night)) ? 1 : 0;
    const bare = (['title', 'tagline', 'download'] as const).every((part) => this.file(part).gone);
    this.hero.classList.toggle('bare', bare);
    this.hero.classList.toggle('can-undo', this.canUndo);
    this.orbit.layout();
  }

  // ---- Delete, rename, undo ----

  /** Opens a file of the page: the download goes to its page, and the others show where they are. */
  private openPart(id: number): boolean {
    const file = this.files.find((f) => f.id === id);
    if (!file || file.gone) return false;
    if (file.part === 'download') window.open(find(this.hero, '#download').getAttribute('href') ?? '');
    else {
      this.mark(file);
      setTimeout(() => this.mark(null), 1100);
    }
    return true;
  }

  /** The page is what is in its folder: whatever left it goes, one thing after the other, and the rest comes back. */
  private filesMoved() {
    this.mark(null);
    this.quietUntil = seconds() + 0.9;
    this.pending.forEach(clearTimeout);
    this.pending = [];
    for (const file of this.files) {
      if (file.gone && file.place === 'site') this.enter(file);
      if (!file.gone) this.showName(file);
    }
    const left = this.files.filter((file) => !file.gone && file.place !== 'site');
    left.forEach((file, i) => {
      const leave = () => {
        this.leave(file);
        this.settle();
      };
      if (i) this.pending.push(window.setTimeout(leave, i * (left.length > 3 ? 230 : 90)));
      else leave();
    });
    this.explorer.refresh();
    this.settle();
  }

  private leave(file: SiteFile) {
    const { part } = file;
    this.sky?.feed();
    if (part === 'window' && this.real) void this.shatterReal(this.real);
    else if (this.parts[part]) this.shatter(part);
    if (part === 'window') {
      this.sky?.glass.jump(0);
      tellWindowGone(true);
    }
    if (part === 'rainbow') this.sky?.dropAll();
    file.gone = true;
  }

  private enter(file: SiteFile) {
    const { part } = file;
    file.gone = false;
    if (this.parts[part] && !this.shards?.gather(part)) this.showPart(part, true);
    if (part === 'rainbow') this.sky?.bringAllBack();
    if (part === 'window') {
      tellWindowGone(false);
      // The glass comes back when the dots have almost landed.
      setTimeout(
        () => {
          if (!file.gone) this.sky?.glass.jump(1);
        },
        this.reduced ? 0 : 1200,
      );
    }
  }

  private shatter(part: PartId, picture?: HTMLCanvasElement | null) {
    const panel = part === 'window';
    const bounds = this.boundsOf(part);
    const elements = this.parts[part] ?? [];
    const { hero, dragged, icons } = this;
    const step = panel ? 1 : 0.5;
    this.shards?.shatter(part, trace({ hero, elements, bounds, step, dragged, panel, picture, icons }));
    this.showPart(part, false);
  }

  /** The window of the real Arke is a picture, which takes a moment to get. */
  private async shatterReal(real: RealWindow) {
    const picture = await real.picture();
    if (!this.file('window').gone) return;
    this.shatter('window', picture);
    real.blur();
  }

  private showPart(part: PartId, shown: boolean) {
    for (const element of this.parts[part] ?? []) element.style.visibility = shown ? '' : 'hidden';
    if (shown && part === 'window') (this.real ?? this.explorer.pane).focus();
  }

  /** Writes a file's name on the page. */
  private showName({ part, ...file }: SiteFile) {
    const places: Partial<Record<PartId, string>> = {
      title: '#title',
      tagline: '#tagline tspan',
      download: '#download tspan',
    };
    const place = places[part];
    if (!place) return;
    const element = find(this.hero, place);
    const label = labelOf(file);
    if (element.textContent === label) return;
    element.textContent = label;
    loadEveryLetter(this.locale);
  }

  /** A file gets another name: the page shows it while it is typed. */
  private naming(id: number, name: string | null) {
    const file = this.files.find((f) => f.id === id);
    if (!file || file.gone) return;
    const kept = file.name;
    if (name !== null) file.name = name;
    this.showName(file);
    this.settle();
    this.mark(name === null ? null : file);
    this.preview.show();
    // It is only a name once the typing ends.
    file.name = kept;
  }

  // ---- Files and the things on the page point at each other ----

  private boundsOf(part: PartId): Rect {
    const hero = this.hero.getBoundingClientRect();
    const boxes = (this.parts[part] ?? []).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    const x = Math.min(...boxes.map((r) => r.left));
    const y = Math.min(...boxes.map((r) => r.top));
    return {
      x: x - hero.left,
      y: y - hero.top,
      width: Math.max(...boxes.map((r) => r.right)) - x,
      height: Math.max(...boxes.map((r) => r.bottom)) - y,
    };
  }

  /** Frames what a file is on the page. */
  private mark(file: SiteFile | null) {
    if (this.sky) this.sky.bowLight.goal = file?.part === 'rainbow' ? 1 : 0;
    const visible = file && !file.gone && this.parts[file.part] && file.part !== 'window';
    this.marker.classList.toggle('on', !!visible);
    if (!visible) return;
    const { x, y, width, height } = this.boundsOf(file.part);
    const space = 9;
    const left = Math.max(4, x - space);
    const top = Math.max(4, y - space);
    Object.assign(this.marker.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${Math.min(this.geometry.width - 4, x + width + space) - left}px`,
      height: `${y + height + space - top}px`,
    });
  }

  private hoverRow(part: PartId | null) {
    const { pane } = this.explorer;
    const file = part && this.file(part);
    for (const element of pane.rowElements()) {
      element.classList.toggle('hover', !!file && pane.at(Number(element.dataset.row)).id === file.id);
    }
  }

  /** The orange dot on the bow: where the list is scrolled to. */
  private placeDot() {
    const { geometry: g, sky } = this;
    const { pane } = this.explorer;
    const { list } = pane;
    const shows =
      sky && !this.real && pane.place === 'rainbow' && pane.length && pane.look.key === 'time' && !pane.query;
    const room = list.scrollHeight - list.clientHeight;
    const row = Math.round((room > 0 ? list.scrollTop / room : 0) * (pane.length - 1));
    const id = shows ? pane.at(row).id : FILE_COUNT;
    this.dot.classList.toggle('on', id < FILE_COUNT && (this.reduced || (sky?.age ?? 0) > 3.4));
    if (!sky || id >= FILE_COUNT) return;
    const angle = (sky.placeOf(id) - 0.5) * 2 * (g.span - 0.022);
    const radius = (BOW_INNER + BOW_WIDTH + 0.75) * g.degree;
    this.dot.style.transform = `translate(${g.width / 2 + Math.sin(angle) * radius}px,${g.centreY - Math.cos(angle) * radius}px)`;
  }

  // ---- Input ----

  private wireWindow() {
    const { listen, explorer, panel } = this;
    const toggles = panel.querySelectorAll<HTMLElement>('.preview-toggle');
    for (const toggle of toggles) {
      listen(toggle, 'click', () => {
        const closed = panel.classList.toggle('no-preview');
        for (const each of toggles) each.classList.toggle('on', !closed);
        explorer.renderRows();
      });
    }
    listen(find(panel, '#side-toggle'), 'click', () => {
      panel.classList.toggle('no-side');
      explorer.renderRows();
    });
    listen<MouseEvent>(find(panel, '.title-bar'), 'click', (e) => {
      const button = (e.target as Element).closest<HTMLElement>('[data-caption]');
      if (button) this.caption(button.dataset.caption);
    });
    listen<MouseEvent>(find(panel, '.title-bar'), 'dblclick', (e) => {
      if (!(e.target as Element).closest('button, label')) this.caption('max');
    });
    listen<MouseEvent>(panel, 'mouseover', (e) => {
      const { pane } = explorer;
      if (this.real || pane.editing !== null || seconds() < this.quietUntil) return;
      const id = explorer.paneAt(e.target as Element)?.under(e)?.id;
      this.mark(this.files.find((file) => file.id === id) ?? null);
    });
    listen(panel, 'mouseleave', () => {
      if (explorer.pane.editing === null) this.mark(null);
    });
    listen<MouseEvent>(this.cardElement, 'click', (e) => {
      const target = e.target as Element;
      // On the dark around the card, or its button.
      if (target === this.cardElement || target.closest('button')) this.look(null);
    });
  }

  private wireKeyboard() {
    this.listen<KeyboardEvent>(window, 'keydown', (e) => {
      const target = e.target as Element;
      if (target.tagName === 'INPUT' || !this.onScreen) return;
      const { explorer, actions, real, cardElement: card } = this;
      if (real) {
        if (real.hasFocus) return;
        const other = e.ctrlKey || e.metaKey || e.altKey;
        // Its window may be what was deleted, so this one has to work without.
        if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          real.undo();
        } else if (target === document.body && !other && !this.file('window').gone) real.focus();
        return;
      }
      if (!card.hidden && (e.key === 'Escape' || e.key === ' ')) {
        e.preventDefault();
        this.look(null);
        return;
      }
      const onButton = target.closest('a,button,[role=button]') !== null;
      if (onButton && (e.key === 'Enter' || e.key === ' ')) return;
      if (actions.key(e, this.panel.contains(target))) e.preventDefault();
      else if (e.key === 'Enter' && explorer.only) actions.open(explorer.only);
    });
  }

  private wireUndo() {
    const button = find(this.hero, '#undo');
    this.listen(button, 'click', () => this.undo());
    this.listen<KeyboardEvent>(button, 'keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      this.undo();
    });
  }

  /** Drag something from the page past the planet's rim and it is deleted; let go earlier and it springs back. */
  private wireDragging(part: PartId) {
    for (const element of this.parts[part] ?? []) {
      this.listen(element, 'dragstart', (e) => e.preventDefault());
      this.listen(element, 'pointerenter', () => this.hoverRow(part));
      this.listen(element, 'pointerleave', () => this.hoverRow(null));
      this.listen<PointerEvent>(element, 'pointerdown', (e) => {
        const tapsLink = e.pointerType === 'touch' && part === 'download';
        if (e.button === 0 && !tapsLink && !this.file(part).gone) this.drag(part, e);
      });
    }
  }

  private drag(part: PartId, start: PointerEvent) {
    const { explorer, hero } = this;
    const elements = this.parts[part] ?? [];
    const drag = new AbortController();
    const scrolled = scrollY;
    let moving = false;
    if (this.real) this.real.reveal(this.file(part));
    else {
      explorer.goToSite();
      explorer.pane.reveal([this.file(part).id]);
    }

    const lift = (x: number, y: number) => {
      this.dragged = [x, y];
      for (const element of elements) element.style.translate = x || y ? `${x}px ${y}px` : '';
    };
    const finish = (released: boolean) => {
      drag.abort();
      hero.classList.remove('dragging');
      if (this.sky) this.sky.rimLight.goal = 0;
      if (moving) swallowClick(released);
    };
    const move = (e: PointerEvent) => {
      const x = e.clientX - start.clientX;
      const y = e.clientY - start.clientY + scrollY - scrolled;
      if (!moving) {
        if (Math.hypot(x, y) < DRAG_START) return;
        moving = true;
        this.mark(null);
        hero.classList.add('dragging');
        for (const element of elements) element.classList.add('lifted');
        if (this.sky) this.sky.rimLight.goal = 1;
      }
      lift(x, y);
      const box = hero.getBoundingClientRect();
      const g = this.geometry;
      const distance = Math.hypot(e.clientX - box.left - g.width / 2, e.clientY - box.top - g.centreY);
      if (distance >= g.rim + 6) return;
      finish(false);
      this.remove(part);
      for (const element of elements) element.classList.remove('lifted');
      lift(0, 0);
    };
    const release = () => {
      finish(true);
      if (!moving) return;
      for (const element of elements) {
        element.classList.remove('lifted');
        element.classList.add('springing');
        setTimeout(() => element.classList.remove('springing'), 420);
      }
      lift(0, 0);
    };
    followPointer(drag.signal, 'pointermove', move);
    window.addEventListener('pointerup', release, { signal: drag.signal });
    window.addEventListener('pointercancel', release, { signal: drag.signal });
  }
}

/** The click that ends a drag must not follow the link that was dragged. */
function swallowClick(released: boolean) {
  const eat = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const stop = () => setTimeout(() => window.removeEventListener('click', eat, true), 60);
  window.addEventListener('click', eat, true);
  if (released) stop();
  else window.addEventListener('pointerup', stop, { once: true });
}

/** Brings the markup of Hero.tsx to life. Returns the clean-up. */
export function startHero(hero: HTMLElement, t: TFunction, locale: Locale): () => void {
  const life = new AbortController();
  new HeroScene(hero, t, locale, life.signal);
  return () => life.abort();
}

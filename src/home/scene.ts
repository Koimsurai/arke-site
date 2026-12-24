import type { TFunction } from 'i18next';
import type { Locale } from '@/i18n/locales';
import { textsIn } from '@/i18n/texts';
import { stageNow } from '@/stage/current';
import { find, listenUntil, type Listen } from './dom';
import { Explorer } from './explorer';
import { BOW_INNER, BOW_WIDTH, measure, type Geometry, type Rect } from './geometry';
import { Library } from './library';
import { ContextMenu, type Command } from './menu';
import { Orbit } from './orbit';
import { Pacer } from './pacer';
import { Preview } from './preview';
import { seededRandom, type Random } from './random';
import { Shards } from './shards';
import { isDaytime, labelOf, siteFiles, type PartId, type SiteFile } from './site-files';
import { Sky, seconds } from './sky';
import { IconImages, trace } from './trace';
import { graphicsAwake } from './wake';
import { tellWindowGone } from './window-gone';

/** Pixels the pointer moves before a press becomes a drag. */
const DRAG_START = 6;
const GRABBABLE: PartId[] = ['title', 'tagline', 'download', 'nav'];

type Step =
  | { kind: 'parts'; files: SiteFile[] }
  | { kind: 'library'; ids: number[] }
  | { kind: 'rename'; file: SiteFile; name: string };

/** The files of the last visit, with the language of their names. */
let made: { locale: Locale; library: Library } | null = null;

/** The first screen: a folder whose files are the things on the page. Delete one and it is gone. */
class HeroScene {
  private readonly listen: Listen;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly files: SiteFile[];
  private readonly parts: Partial<Record<PartId, (HTMLElement | SVGElement)[]>>;
  private readonly library: Library;
  private readonly explorer: Explorer;
  private readonly preview: Preview;
  private readonly menu: ContextMenu;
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
  private readonly history: Step[] = [];
  /** Deletes of several parts are spread out a little; undo cancels the ones still to come. */
  private pending: number[] = [];
  private dragged: [number, number] = [0, 0];
  /** Right after a delete the row under the pointer changes; don't mark that one. */
  private quietUntil = 0;
  private frame = 0;
  /** Keys belong to the first screen only while some of it can be seen. */
  private onScreen = true;

  constructor(
    private readonly hero: HTMLElement,
    t: TFunction,
    locale: Locale,
    signal: AbortSignal,
  ) {
    if (this.oldSky) hero.prepend(this.oldSky);
    this.listen = listenUntil(signal);
    this.files = siteFiles(t);
    this.panel = find(hero, '#window');
    this.marker = find(hero, '#marker');
    this.dot = find(hero, '#bow-dot');
    this.parts = {
      title: [find(hero, '#title')],
      tagline: [find<SVGElement>(hero, '#tagline')],
      download: [find<SVGElement>(hero, '#download'), find<SVGElement>(hero, '#version')],
      nav: [find(hero, 'nav')],
      window: [this.panel],
    };

    const random = seededRandom(20261223);
    // Making up 100,000 files takes a while. Whoever comes back finds the same ones, all in place again.
    const { names } = textsIn(locale);
    if (made?.locale !== locale) made = { locale, library: new Library(random, names) };
    this.library = made.library;
    this.library.removed.fill(0);
    // A bow that comes along from another page is there first: building the sky would make it stumble.
    void Promise.all([graphicsAwake(), stageNow()?.still()]).then(() => {
      if (!signal.aborted) this.light(random);
    });

    this.geometry = measure(hero.clientWidth, hero.clientHeight);
    this.orbit = new Orbit(
      hero,
      () => this.geometry,
      () => ({ download: !this.file('download').gone, undo: this.history.length > 0 }),
      this.reduced,
    );
    this.explorer = new Explorer({
      window: this.panel,
      t,
      locale,
      library: this.library,
      book: names,
      files: this.files,
      listen: this.listen,
      onChange: () => this.selectionChanged(),
      onScroll: () => this.placeDot(),
      onWorkspaces: (button, above) => this.menu.openWorkspaces(button, above, this.explorer.workspaceRows()),
    });
    this.preview = new Preview(this.panel, t, locale, this.explorer, this.files);
    this.menu = new ContextMenu({
      hero,
      t,
      listen: this.listen,
      run: (command) => this.run(command),
      openWorkspace: (id) => this.explorer.openWorkspace(id),
      onEscape: () => this.explorer.focus(),
    });

    this.wireWindow();
    this.wireKeyboard();
    this.wireUndo();
    for (const part of GRABBABLE) this.wireDragging(part);

    this.layout();
    this.explorer.renderChrome();
    this.explorer.refresh();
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
      ([entry]) => {
        cancelAnimationFrame(this.frame);
        this.onScreen = entry.intersectionRatio > 0;
        if (this.onScreen) this.frame = requestAnimationFrame(this.draw);
      },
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
      const stage = stageNow();
      if (stage) stage.photograph = null;
    });
  }

  /** Brings in the picture behind the page. */
  private light(random: Random) {
    this.sky = Sky.create(find<HTMLCanvasElement>(this.hero, '#sky'), this.library, random, this.reduced);
    this.shards = this.sky && new Shards(this.sky.gl, this.reduced);
    this.hero.classList.toggle('flat', !this.sky);
    this.sky?.resize(this.geometry);
    const stage = stageNow();
    if (stage?.arriving || this.oldSky) this.sky?.skipIntro();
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
    if (stage && !stage.photograph) stage.photograph = () => this.photograph(sky);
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
    const { x, y, width, height } = this.geometry.window;
    Object.assign(this.panel.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
    this.panel.classList.toggle('slim', width < 1040);
    this.sky?.resize(this.geometry);
    this.orbit.layout();
    this.explorer.renderRows();
  }

  private file(part: PartId): SiteFile {
    const file = this.files.find((f) => f.part === part);
    if (!file) throw new Error(`no file for ${part}`);
    return file;
  }

  private selectedFile(): SiteFile | undefined {
    const { place, only } = this.explorer;
    return place === 'site' && only ? this.files[only.id] : undefined;
  }

  /** Only the page itself and the rainbow can be changed; the other folders are there to look at. */
  private get canChange(): boolean {
    return this.explorer.place === 'site' || this.explorer.place === 'rainbow';
  }

  private selectionChanged() {
    this.preview.show();
    const { place, selection } = this.explorer;
    find<HTMLButtonElement>(this.panel, '#rename').disabled = !this.selectedFile();
    find<HTMLButtonElement>(this.panel, '#delete').disabled = !selection.size || !this.canChange;
    this.sky?.highlight(place === 'rainbow' ? selection : new Set());
  }

  /** The state of the page that follows from which files are left and what they are called. */
  private settle() {
    const night = this.file('night');
    if (this.sky) this.sky.dawn.goal = night.gone || isDaytime(labelOf(night)) ? 1 : 0;
    const bare = (['title', 'tagline', 'download'] as const).every((part) => this.file(part).gone);
    this.hero.classList.toggle('bare', bare);
    this.hero.classList.toggle('can-undo', this.history.length > 0);
    this.orbit.layout();
  }

  // ---- Delete, rename, undo ----

  private run(command: Command) {
    if (command === 'rename') this.rename(this.selectedFile());
    else if (command === 'delete') this.remove();
    else if (command === 'open') this.open(this.selectedFile());
    else if (command === 'selectAll') this.explorer.selectAll();
    else this.undo();
  }

  /** Folders open, the download goes to its page, anything else shows where it is on the page. */
  private open(file: SiteFile | undefined) {
    if (!file) return;
    if (file.part === 'rainbow') this.explorer.go('rainbow');
    else if (file.part === 'download') window.open(find(this.hero, '#download').getAttribute('href') ?? '');
    else {
      this.mark(file);
      setTimeout(() => this.mark(null), 1100);
    }
  }

  private remove() {
    const { explorer } = this;
    if (!explorer.selection.size || !this.canChange) return;
    this.mark(null);
    this.quietUntil = seconds() + 0.9;
    if (explorer.place === 'site') this.removeParts();
    else {
      const ids = [...explorer.selection];
      for (const id of ids) this.library.removed[id] = 1;
      this.history.push({ kind: 'library', ids });
      explorer.select([]);
      this.sky?.feed();
      this.sky?.drop(ids);
      explorer.refresh(true);
    }
    this.settle();
  }

  private removeParts() {
    const { explorer } = this;
    const files = this.files.filter((f) => explorer.selection.has(f.id) && !f.gone);
    const first = Math.min(...files.map((f) => explorer.rowOf(f.id)));
    // Like Arke, select the file that moves up into the empty place.
    const rest: SiteFile[] = [];
    for (let row = 0; row < explorer.length; row++) {
      const file = this.files[explorer.at(row).id];
      if (!files.includes(file)) rest.push(file);
    }
    explorer.anchor = Math.max(0, Math.min(first, rest.length - 1));
    explorer.select(rest.length ? [rest[explorer.anchor].id] : []);
    this.history.push({ kind: 'parts', files });
    files.forEach((file, i) => {
      const leave = () => {
        this.leave(file);
        explorer.refresh(true);
        explorer.renderChrome();
        this.settle();
      };
      if (i) this.pending.push(window.setTimeout(leave, i * (files.length > 3 ? 230 : 90)));
      else leave();
    });
  }

  private undo() {
    const step = this.history.pop();
    if (!step) return;
    const { explorer } = this;
    this.pending.forEach(clearTimeout);
    this.pending = [];
    if (step.kind === 'parts') {
      for (const file of step.files) if (file.gone) this.enter(file);
      if (explorer.place === 'site') explorer.select(step.files.length === 1 ? [step.files[0].id] : []);
    } else if (step.kind === 'library') {
      for (const id of step.ids) this.library.removed[id] = 0;
      this.sky?.bringBack(step.ids);
    } else {
      step.file.name = step.name;
      this.showName(step.file);
    }
    explorer.refresh(true);
    explorer.renderChrome();
    this.settle();
  }

  private leave(file: SiteFile) {
    const { part } = file;
    this.sky?.feed();
    if (this.parts[part]) this.shatter(part);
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

  private shatter(part: PartId) {
    const panel = part === 'window';
    const bounds = this.boundsOf(part);
    const elements = this.parts[part] ?? [];
    const { hero, dragged, icons } = this;
    this.shards?.shatter(part, trace({ hero, elements, bounds, step: panel ? 1 : 0.5, dragged, panel, icons }));
    this.showPart(part, false);
  }

  private showPart(part: PartId, shown: boolean) {
    for (const element of this.parts[part] ?? []) element.style.visibility = shown ? '' : 'hidden';
    if (shown && part === 'window') this.explorer.focus();
  }

  /** Writes a file's name on the page. */
  private showName(file: SiteFile) {
    const label = labelOf(file);
    if (file.part === 'title') find(this.hero, '#title').textContent = label;
    if (file.part === 'tagline') find(this.hero, '#tagline tspan').textContent = label;
    if (file.part === 'download') find(this.hero, '#download tspan').textContent = label;
    if (file.part === 'rainbow') this.explorer.renderChrome();
    this.settle();
  }

  private rename(file: SiteFile | undefined) {
    const { explorer } = this;
    if (!file || file.gone) return;
    explorer.editing = file;
    explorer.select([file.id]);
    explorer.renderRows();
    this.selectionChanged();
    const input = explorer.rows.querySelector('input');
    if (!input) return;
    const old = file.name;
    input.focus({ preventScroll: true });
    // Like Arke, leave the extension out.
    input.setSelectionRange(0, labelOf(file).length);
    this.mark(file);

    const finish = (keep: boolean) => {
      if (explorer.editing !== file) return;
      explorer.editing = null;
      const name = input.value.trim();
      file.name = keep && labelOf({ name, kind: file.kind }) ? name : old;
      if (file.name !== old) this.history.push({ kind: 'rename', file, name: old });
      this.showName(file);
      explorer.refresh(true);
      this.mark(null);
      explorer.focus();
    };
    input.addEventListener('input', () => {
      file.name = input.value;
      this.showName(file);
      this.mark(file);
      this.preview.show();
    });
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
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
    const { explorer } = this;
    for (const element of explorer.rowElements()) {
      const id = explorer.at(Number(element.dataset.row)).id;
      element.classList.toggle('hover', explorer.place === 'site' && part !== null && this.files[id].part === part);
    }
  }

  /** The orange dot on the bow: where the list is scrolled to. */
  private placeDot() {
    const { explorer, geometry: g, sky } = this;
    const { list } = explorer;
    // Leave room for the scroll bar so the headers line up with the cells.
    const lastCell = explorer.rows.querySelector('.row > :last-child');
    const columns = find(this.panel, '#columns');
    if (lastCell) {
      const room = columns.getBoundingClientRect().right - lastCell.getBoundingClientRect().right;
      columns.style.paddingRight = `${room}px`;
    }
    const shows =
      sky && explorer.place === 'rainbow' && explorer.length && explorer.sortKey === 'time' && !explorer.searching;
    this.dot.classList.toggle('on', !!shows && (this.reduced || sky.age > 3.4));
    if (!shows) return;
    const room = list.scrollHeight - list.clientHeight;
    const row = Math.round((room > 0 ? list.scrollTop / room : 0) * (explorer.length - 1));
    const angle = (sky.placeOf(explorer.at(row).id) - 0.5) * 2 * (g.span - 0.022);
    const radius = (BOW_INNER + BOW_WIDTH + 0.75) * g.degree;
    this.dot.style.transform = `translate(${g.width / 2 + Math.sin(angle) * radius}px,${g.centreY - Math.cos(angle) * radius}px)`;
  }

  // ---- Input ----

  private wireWindow() {
    const { listen, explorer, panel } = this;
    listen(find(panel, '#rename'), 'click', () => this.rename(this.selectedFile()));
    listen(find(panel, '#delete'), 'click', () => this.remove());
    const toggle = find(panel, '#preview-toggle');
    listen(toggle, 'click', () => {
      const closed = panel.classList.toggle('no-preview');
      toggle.classList.toggle('on', !closed);
      explorer.renderRows();
    });
    listen<MouseEvent>(explorer.rows, 'dblclick', () => {
      if (!explorer.editing) this.open(this.selectedFile());
    });
    listen<MouseEvent>(explorer.rows, 'mouseover', (e) => {
      if (explorer.place !== 'site' || explorer.editing || seconds() < this.quietUntil) return;
      const row = (e.target as Element).closest<HTMLElement>('.row');
      this.mark(row ? this.files[explorer.at(Number(row.dataset.row)).id] : null);
    });
    listen(explorer.list, 'mouseleave', () => {
      if (!explorer.editing) this.mark(null);
    });
    listen<MouseEvent>(explorer.list, 'contextmenu', (e) => {
      e.preventDefault();
      if (explorer.editing) return;
      const row = (e.target as Element).closest<HTMLElement>('.row');
      if (row) this.menu.openForFiles(e, !!this.selectedFile(), this.canChange);
      else {
        explorer.clearSelection();
        this.menu.openForFolder(e, this.history.length > 0);
      }
    });
  }

  private wireKeyboard() {
    this.listen<KeyboardEvent>(window, 'keydown', (e) => {
      const target = e.target as Element;
      if (target.tagName === 'INPUT' || !this.onScreen) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        this.undo();
      } else if (e.key === 'F2' && this.selectedFile()) {
        e.preventDefault();
        this.rename(this.selectedFile());
      } else if (e.key === 'Delete') this.remove();
      else if (e.key === 'Enter' && !target.closest('a,button,[role=button]')) this.open(this.selectedFile());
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
    let moving = false;
    explorer.goToSite();
    explorer.selectRow(explorer.rowOf(this.file(part).id));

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
      const y = e.clientY - start.clientY;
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
      this.remove();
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
    window.addEventListener('pointermove', move, { signal: drag.signal });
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

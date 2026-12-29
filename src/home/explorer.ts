import type { TFunction } from 'i18next';
import type { Locale } from '@/i18n/locales';
import { FAVORITES, type Disk, type Entry, type Place } from './disk';
import { find, type Listen } from './dom';
import { counted, escapeHtml } from './format';
import { lineIcon } from './icons';
import { iconOf, Pane, type Look, type Taste } from './pane';
import { makeWorkspaces, sideOn, tabOn, type Side, type Tab, type Workspace, type WorkspaceId } from './workspaces';

interface Setup {
  window: HTMLElement;
  t: TFunction;
  locale: Locale;
  disk: Disk;
  listen: Listen;
  /** The selection, the folder or the list changed. */
  onChange: () => void;
  onScroll: () => void;
  /** The list of all workspaces is asked for at `button`, above or below it. */
  onWorkspaces: (button: HTMLElement, above: boolean) => void;
  onGrab: (e: MouseEvent) => void;
}

/** A row in the list of workspaces. */
export interface WorkspaceRow {
  id: WorkspaceId;
  name: string;
  icon: string;
  tabs: string;
  now: boolean;
}

/** What the visitor has open. */
export interface State {
  all: readonly Workspace[];
  now: Workspace;
  /** The folder that has the keys, and the file in it if exactly one is selected. */
  place: Place;
  only: Entry | undefined;
  lookOf: (place: Place) => Look;
}

/** Folders that start with big icons. */
const PHOTOS: readonly Place[] = ['trip', 'family'];

const tile = ({ icon, color }: Workspace) =>
  `<span class="workspace" style="background:${color}">${lineIcon(icon)}</span>`;

/** The buttons of the sidebar are written anew; this is how to find the one that had the focus again. */
const FOCUSABLE = ['place', 'tab', 'workspace'];

/** The small Arke in the page: workspaces, tabs, one or two folders side by side, and the way between them. */
export class Explorer {
  readonly taste: Taste = { extensions: true, foldersFirst: false };
  private readonly workspaces = makeWorkspaces();
  private here: Workspace = this.workspaces[0];
  private readonly panes: Pane[];
  private readonly search: HTMLInputElement;
  private readonly looks = new Map<Place, Look>();

  constructor(private readonly setup: Setup) {
    const { window: root, listen, disk, t, locale } = setup;
    this.search = find<HTMLInputElement>(root, '#search');
    this.panes = [...root.querySelectorAll<HTMLElement>('.main')].map((element, at) => {
      return new Pane({
        root: element,
        t,
        locale,
        disk,
        listen,
        taste: this.taste,
        lookOf: (place) => this.lookOf(place),
        onChange: () => at === this.tab.active && setup.onChange(),
        onScroll: () => at === this.tab.active && setup.onScroll(),
        onFocus: () => this.focusSide(at),
        onGo: (place, select) => {
          this.go(place);
          if (select !== undefined) this.pane.reveal([select]);
        },
        onGrab: setup.onGrab,
      });
    });
    this.side.selected = [disk.site[0].id];

    listen(find(root, '#back'), 'click', () => this.travel(-1));
    listen(find(root, '#forward'), 'click', () => this.travel(1));
    listen(find(root, '#refresh'), 'click', () => this.refresh());
    this.wireSidebar(find(root, '.side'));
    // While Chinese is being typed the box holds half words such as ㄈㄚ.
    listen<InputEvent>(this.search, 'input', (e) => e.isComposing || this.look());
    listen(this.search, 'compositionend', () => this.look());
  }

  /** Shows what the box asks for. */
  private look() {
    this.pane.query = this.search.value.trim().toLowerCase();
    this.pane.select([]);
    this.pane.refresh();
  }

  /** Draws the window for the first time. */
  start() {
    this.enter();
  }

  /** Clicks do what they do in Arke; with the middle button or Ctrl a favourite opens in a tab of its own. */
  private wireSidebar(side: HTMLElement) {
    const { listen } = this.setup;
    const buttonOf = (e: Event) => (e.target as Element).closest<HTMLElement>('button');
    listen<MouseEvent>(side, 'click', (e) => {
      const button = buttonOf(e);
      const { place, tab, close, workspace } = button?.dataset ?? {};
      if (place && (e.ctrlKey || e.metaKey)) this.openBeside(place as Place, e.shiftKey);
      else if (place) this.go(place as Place);
      else if (tab) this.show(this.here, Number(tab), this.halfOf(e));
      else if (close) this.close(Number(close));
      else if (button?.id === 'workspace') this.setup.onWorkspaces(button, false);
      else if (button?.id === 'new-tab') this.openBeside('home', true);
      else if (button && workspace === this.here.id) this.setup.onWorkspaces(button, true);
      else if (workspace) this.openWorkspace(workspace as WorkspaceId);
    });
    listen<MouseEvent>(side, 'auxclick', (e) => {
      const { place, tab } = buttonOf(e)?.dataset ?? {};
      if (e.button !== 1) return;
      if (place) this.openBeside(place as Place, e.shiftKey);
      if (tab) this.close(Number(tab));
    });
    // Otherwise the middle button starts to scroll the page.
    listen<MouseEvent>(side, 'mousedown', (e) => {
      if (e.button === 1) e.preventDefault();
    });
  }

  private halfOf(e: Event): number | undefined {
    const half = (e.target as Element).closest<HTMLElement>('[data-half]')?.dataset.half;
    return half === undefined ? undefined : Number(half);
  }

  private lookOf(place: Place): Look {
    const view = PHOTOS.includes(place) ? 'icons' : 'details';
    const look = this.looks.get(place) ?? { key: 'time', descending: true, view };
    this.looks.set(place, look);
    return look;
  }

  private get tab(): Tab {
    return this.here.tabs[this.here.active];
  }

  private get side(): Side {
    return this.tab.sides[this.tab.active];
  }

  /** The side that has the keys. */
  get pane(): Pane {
    return this.panes[this.tab.active];
  }

  /** The other side of a split. */
  get otherPane(): Pane | undefined {
    return this.isSplit ? this.panes[1 - this.tab.active] : undefined;
  }

  get isSplit(): boolean {
    return this.tab.sides.length > 1;
  }

  get place(): Place {
    return this.pane.place;
  }

  get selection(): Set<number> {
    return this.pane.selection;
  }

  get only(): Entry | undefined {
    return this.pane.only;
  }

  get title(): string {
    return this.setup.disk.titleOf(this.place);
  }

  /** The pane an element is in. */
  paneAt(element: Element): Pane | undefined {
    return this.panes.find(({ root }) => root.contains(element));
  }

  // ---- From one folder to another ----

  /** Goes to a folder in the tab that is shown. */
  go(place: Place) {
    const { side } = this;
    if (place === side.place || !this.setup.disk.exists(place)) return;
    this.pane.leave();
    side.before.push(side.place);
    side.after.length = 0;
    this.enterPlace(place);
  }

  goUp() {
    const up = this.setup.disk.parentOf(this.place);
    if (up) this.go(up);
  }

  travel(step: -1 | 1) {
    const { side } = this;
    const { disk } = this.setup;
    const [from, to] = step < 0 ? [side.before, side.after] : [side.after, side.before];
    let place = from.pop();
    while (place && (!disk.exists(place) || place === side.place)) place = from.pop();
    if (!place) return;
    to.push(side.place);
    this.enterPlace(place);
  }

  private enterPlace(place: Place) {
    Object.assign(this.side, { place, selected: [], anchor: 0, scroll: 0 });
    this.enter();
  }

  /** Shows the page as a folder, in the tab that already has it if there is one. */
  goToSite() {
    if (this.place === 'site') return;
    const at = this.here.tabs.findIndex(({ sides }) => sides.some(({ place }) => place === 'site'));
    if (at < 0) this.go('site');
    else
      this.show(
        this.here,
        at,
        this.here.tabs[at].sides.findIndex(({ place }) => place === 'site'),
      );
  }

  openWorkspace(id: WorkspaceId) {
    const next = this.workspaces.find((workspace) => workspace.id === id);
    if (next) this.show(next, next.active);
  }

  /** All tabs as they are now, for the real Arke to go on with. */
  get state(): State {
    const lookOf = (place: Place) => this.lookOf(place);
    return { all: this.workspaces, now: this.here, place: this.place, only: this.only, lookOf };
  }

  readonly nameOf = ({ id }: Workspace): string => this.setup.t(`window.workspaces.${id}`);

  workspaceRows(): WorkspaceRow[] {
    const { t } = this.setup;
    return this.workspaces.map((workspace) => ({
      id: workspace.id,
      name: this.nameOf(workspace),
      icon: tile(workspace),
      tabs: t('window.tabs', counted(this.tabsOf(workspace).length, this.setup.locale)),
      now: workspace === this.here,
    }));
  }

  /** A folder can be deleted while a tab or a way back still leads to it. */
  private tabsOf(workspace: Workspace): Tab[] {
    return workspace.tabs.filter(({ sides }) => sides.some(({ place }) => this.setup.disk.exists(place)));
  }

  openBeside(place: Place, show: boolean) {
    const at = this.here.active + 1;
    this.here.tabs.splice(at, 0, tabOn(place));
    if (show) this.show(this.here, at);
    else this.renderChrome();
  }

  /** The last tab stays: closing it would close Arke. */
  private close(index: number) {
    const { here } = this;
    const tab = here.tabs[index];
    const shown = this.tabsOf(here);
    if (shown.length < 2) return;
    const at = shown.indexOf(tab);
    const next = tab === this.tab ? (shown[at + 1] ?? shown[at - 1]) : this.tab;
    if (next !== this.tab) this.show(here, here.tabs.indexOf(next));
    here.tabs.splice(here.tabs.indexOf(tab), 1);
    here.active = here.tabs.indexOf(next);
    this.renderChrome();
  }

  /** Changes the tab or the workspace. What is shown now will be there again on the way back. */
  private show(workspace: Workspace, active: number, half?: number) {
    if (workspace === this.here && active === this.here.active) {
      if (half !== undefined) this.focusSide(half);
      return;
    }
    this.leave();
    this.here = workspace;
    workspace.active = active;
    if (half !== undefined) this.tab.active = half;
    this.enter();
  }

  private leave() {
    this.tab.sides.forEach((_, at) => this.panes[at].leave());
  }

  // ---- Two sides ----

  /** Divides the tab, with `place` on the new side, or leaves only the side that has the keys. */
  split(place = this.place) {
    this.leave();
    const { tab } = this;
    if (tab.sides.length > 1) tab.sides.splice(1 - tab.active, 1);
    else tab.sides.push(sideOn(place));
    tab.active = tab.sides.length - 1;
    this.enter();
  }

  openInSplit(place: Place) {
    if (this.isSplit) {
      this.focusSide(1 - this.tab.active);
      this.go(place);
    } else this.split(place);
  }

  private focusSide(at: number) {
    if (at === this.tab.active || !this.tab.sides[at]) return;
    this.tab.active = at;
    this.renderChrome();
    this.setup.onChange();
  }

  // ---- Drawing ----

  /** Reads and draws the folders of the tab that is shown now. */
  private enter() {
    const { disk, window: root } = this.setup;
    const gone = this.tab.sides.filter(({ place }) => !disk.exists(place));
    if (gone.length === this.tab.sides.length) {
      // The folder was deleted while another tab was shown.
      const other = this.here.tabs.findIndex((tab) => this.tabsOf(this.here).includes(tab));
      if (other >= 0) this.here.active = other;
      else this.side.place = 'site';
    } else for (const side of gone) side.place = 'site';
    root.classList.toggle('split', this.isSplit);
    this.panes[1].root.hidden = !this.isSplit;
    this.tab.sides.forEach((side, at) => this.panes[at].open(side));
    this.renderChrome();
    this.setup.onChange();
  }

  /** Draws everything again after files have moved. */
  refresh() {
    const { disk } = this.setup;
    if (this.tab.sides.some(({ place }) => !disk.exists(place))) {
      this.leave();
      this.enter();
      return;
    }
    this.tab.sides.forEach((_, at) => this.panes[at].refresh(true));
    this.renderChrome();
  }

  renderRows() {
    this.tab.sides.forEach((_, at) => this.panes[at].renderRows());
  }

  renderChrome() {
    const { window: root, t, disk } = this.setup;
    const { focused } = this;
    const name = (place: Place) => `<span>${escapeHtml(disk.titleOf(place))}</span>`;
    find(root, '#favorites').innerHTML = FAVORITES.map(
      (place) =>
        `<button data-place="${place}"${this.lit(place === this.place)}>${iconOf(place, 20)}${name(place)}</button>`,
    ).join('');
    for (const button of root.querySelectorAll<HTMLElement>('.side .nav-row[data-place], .side .tool[data-place]')) {
      button.classList.toggle('on', button.dataset.place === this.place);
    }
    const tabs = this.tabsOf(this.here);
    find(root, '#tabs').innerHTML = tabs
      .map((tab) => {
        const at = this.here.tabs.indexOf(tab);
        const sides = tab.sides.map(
          ({ place }, half) =>
            `<span class="half${tab.sides.length > 1 && tab === this.tab && half === tab.active ? ' on' : ''}" data-half="${half}">${iconOf(place)}${name(place)}</span>`,
        );
        const close =
          tabs.length > 1
            ? `<button data-close="${at}" class="close" aria-label="${t('window.closeTab')}">${lineIcon('close')}</button>`
            : '';
        return `<div class="tab"><button data-tab="${at}"${this.lit(tab === this.tab, 'nav-row')}>${sides.join('')}</button>${close}</div>`;
      })
      .join('');
    const rows = this.workspaceRows();
    find(root, '#workspace').innerHTML = rows
      .filter(({ now }) => now)
      .map((row) => `${row.icon}<span>${row.name}</span>`)
      .join('');
    find(root, '#workspaces').innerHTML = rows
      .map((row) => `<button data-workspace="${row.id}"${this.lit(row.now)} title="${row.name}">${row.icon}</button>`)
      .join('');
    if (focused) root.querySelector<HTMLElement>(focused)?.focus({ preventScroll: true });
    this.search.value = this.pane.query;
    this.search.placeholder =
      this.place === 'home' ? t('arke:filter.computer_placeholder') : t('window.searchIn', { folder: this.title });
    this.panes.forEach((pane) => pane.root.classList.toggle('active', this.isSplit && pane === this.pane));
    const leads = (places: Place[]) => places.some((place) => disk.exists(place));
    find<HTMLButtonElement>(root, '#back').disabled = !leads(this.side.before);
    find<HTMLButtonElement>(root, '#forward').disabled = !leads(this.side.after);
  }

  private lit(on: boolean, className = ''): string {
    return ` class="${className}${on ? ' on' : ''}" aria-pressed="${on}"`;
  }

  /** The button of the sidebar that has the focus, as a selector. */
  private get focused(): string | null {
    const { activeElement } = document;
    if (!(activeElement instanceof HTMLElement) || !this.setup.window.contains(activeElement)) return null;
    const key = FOCUSABLE.find((name) => activeElement.dataset[name]);
    return key ? `[data-${key}="${activeElement.dataset[key]}"]` : null;
  }

  // ---- Dragging files ----

  /** The folder that files would go to when they are let go over this element. */
  dropAt(element: Element | null): { place: Place | 'shelf'; element: HTMLElement } | null {
    const { disk } = this.setup;
    const over = element?.closest<HTMLElement>('[data-place], [data-tab], [data-go], [data-do], .row, .list');
    if (!over || !this.setup.window.contains(over)) return null;
    const { place, tab, go, do: button, row } = over.dataset;
    if (button === 'shelf') return { place: button, element: over };
    const pane = this.paneAt(over);
    let to = (place ?? go) as Place | undefined;
    if (tab) to = this.here.tabs[Number(tab)].sides[0].place;
    if (row && pane) {
      const opens = disk.item(pane.at(Number(row)).id)?.opens;
      if (!opens || this.selection.has(pane.at(Number(row)).id)) return this.dropAt(over.closest('.list'));
      to = opens;
    }
    to ??= pane?.place;
    if (!to || to === 'home' || to === 'network' || to === this.place) return null;
    return { place: to, element: over };
  }
}

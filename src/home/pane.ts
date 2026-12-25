import type { TFunction } from 'i18next';
import { PHOTOS } from '@/desk/desk';
import { photoUrl, thumbnailUrl } from '@/desk/photos';
import type { Locale } from '@/i18n/locales';
import { FAVORITES, isFolder, type Disk, type Entry, type Item, type Place } from './disk';
import { find, type Listen } from './dom';
import { counted, escapeHtml, formatSize, formatTime } from './format';
import { folderIcon, kindIcon, largeKindIcon, lineIcon, placeIcon, type PlaceArt } from './icons';
import { KINDS, type SortKey } from './library';
import { labelOf } from './site-files';
import { sideOn, type Side } from './workspaces';

export const VIEWS = ['details', 'list', 'icons', 'photos'] as const;
export type View = (typeof VIEWS)[number];

/** How a folder is shown. Every folder keeps its own. */
export interface Look {
  key: SortKey;
  descending: boolean;
  view: View;
}

/** What the settings change, for all folders. */
export interface Taste {
  extensions: boolean;
  foldersFirst: boolean;
}

/** How wide a cell is at least, and how high. Details have one cell in a row. */
const CELLS: Record<View, { width: number; height: number }> = {
  details: { width: Infinity, height: 32 },
  list: { width: 230, height: 32 },
  icons: { width: 116, height: 118 },
  photos: { width: 176, height: 134 },
};
export const COLUMNS: SortKey[] = ['name', 'time', 'kind', 'size'];
const SORT_ARROW =
  '<svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1.5 6 4.5 3l3 3"/></svg>';

const ART: Partial<Record<Place, PlaceArt>> = {
  home: 'home',
  drive: 'drive',
  user: 'user',
  desktop: 'desktop',
  downloads: 'download',
  documents: 'documents',
};
const LINES: Partial<Record<Place, string>> = { bin: 'trash', network: 'globe' };

export function iconOf(place: Place, px = 16): string {
  const art = ART[place];
  if (art) return placeIcon(art, px);
  const line = LINES[place];
  return line ? lineIcon(line) : folderIcon;
}

/** The made-up photos show the ones from further down the page. */
export function pictureOf({ kind, id }: Entry, large = false): string | undefined {
  const photo = PHOTOS[id % PHOTOS.length];
  if (KINDS[kind] !== 'photo') return undefined;
  return large ? photoUrl(photo) : thumbnailUrl(photo);
}

interface Setup {
  root: HTMLElement;
  t: TFunction;
  locale: Locale;
  disk: Disk;
  taste: Taste;
  listen: Listen;
  lookOf: (place: Place) => Look;
  /** The selection, the folder or the list changed. */
  onChange: () => void;
  onScroll: () => void;
  /** This side was pressed, so the keys belong to it from now on. */
  onFocus: () => void;
  /** Goes to a folder from the path or from the page called Home. */
  onGo: (place: Place, select?: number) => void;
  /** Some of the selected files were pressed: they may be dragged. */
  onGrab: (e: MouseEvent) => void;
}

/** One folder of the window: its path, list, status and selection. */
export class Pane {
  side: Side = sideOn('site');
  readonly root: HTMLElement;
  readonly list: HTMLElement;
  readonly rows: HTMLElement;
  readonly selection = new Set<number>();
  /** The row Shift selections start from. */
  private anchor = 0;
  /** The row keyboard moves start from: the other end of such a selection. */
  private cursor = 0;
  /** The file whose name is being typed. */
  editing: number | null = null;
  query = '';
  private ids: Int32Array = new Int32Array(0);
  private perRow = 1;

  constructor(private readonly setup: Setup) {
    const { root, listen } = setup;
    this.root = root;
    this.list = find(root, '.list');
    this.rows = find(root, '.rows');
    listen<MouseEvent>(find(root, '.columns'), 'click', (e) => {
      const key = (e.target as Element).closest('button')?.dataset.key;
      if (key) this.sortBy(key as SortKey);
    });
    listen<MouseEvent>(root, 'click', (e) => {
      const { go, reveal } = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset ?? {};
      if (go) setup.onGo(go as Place, reveal ? Number(reveal) : undefined);
    });
    listen<MouseEvent>(root, 'mousedown', () => setup.onFocus());
    listen(this.list, 'focusin', () => setup.onFocus());
    listen(this.list, 'scroll', () => this.renderRows(), { passive: true });
    listen<MouseEvent>(this.list, 'mousedown', (e) => this.press(e));
    listen<KeyboardEvent>(this.list, 'keydown', (e) => this.key(e));
  }

  get place(): Place {
    return this.side.place;
  }

  /** Home shows its cards until someone searches from there. */
  private get isPage(): boolean {
    return this.place === 'home' && !this.query;
  }

  get length(): number {
    return this.ids.length;
  }

  get look(): Look {
    return this.setup.lookOf(this.place);
  }

  at(row: number): Entry {
    return this.setup.disk.entry(this.ids[row]);
  }

  /** The selected entry when exactly one is selected. */
  get only(): Entry | undefined {
    if (this.selection.size !== 1) return undefined;
    const [id] = this.selection;
    return this.setup.disk.entry(id);
  }

  get selectedSize(): number {
    let total = 0;
    for (const id of this.selection) total += this.setup.disk.entry(id).size;
    return total;
  }

  rowOf(id: number): number {
    return this.ids.indexOf(id);
  }

  // ---- Selecting ----

  select(ids: Iterable<number>) {
    this.selection.clear();
    for (const id of ids) this.selection.add(id);
  }

  private startAt(row: number) {
    this.anchor = row;
    this.cursor = row;
  }

  /** Selects everything from where the selection started to this row. */
  private selectTo(row: number) {
    this.cursor = row;
    this.select(this.ids.subarray(Math.min(this.anchor, row), Math.max(this.anchor, row) + 1));
  }

  selectRow(row: number) {
    this.select([this.ids[row]]);
    this.startAt(row);
    this.tint();
    this.showStatus();
  }

  selectAll() {
    this.select(this.ids);
    this.renderRows();
    this.showStatus();
  }

  clearSelection() {
    this.selection.clear();
    this.tint();
    this.showStatus();
  }

  /** Selects these files and scrolls to the first of them. */
  reveal(ids: readonly number[]) {
    this.select(ids);
    const row = ids.length ? this.rowOf(ids[0]) : -1;
    if (row >= 0) {
      this.startAt(row);
      this.scrollTo(row);
    }
    this.renderRows();
    this.showStatus();
  }

  private scrollTo(row: number) {
    const { list } = this;
    const { height } = CELLS[this.look.view];
    const top = Math.floor(row / this.perRow) * height;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + height > list.scrollTop + list.clientHeight) list.scrollTop = top + height - list.clientHeight;
  }

  // ---- Another folder ----

  /** Shows another side, as it was left. */
  open(side: Side) {
    this.side = side;
    this.query = '';
    const { selected, scroll } = side;
    this.select([]);
    this.refresh();
    this.select(selected.filter((id) => this.setup.disk.placeOf(id) === side.place));
    this.startAt(Math.max(0, Math.min(side.anchor, this.length - 1)));
    this.list.scrollTop = scroll;
    this.renderRows();
    this.showStatus();
  }

  /** Remembers what one sees now for the way back. */
  leave() {
    Object.assign(this.side, { selected: [...this.selection], anchor: this.anchor, scroll: this.list.scrollTop });
  }

  /** Reads the folder again and draws it. */
  refresh(keepScroll = false) {
    const { disk, taste } = this.setup;
    const { key, descending } = this.look;
    this.ids = disk.list(this.place, { key, descending, query: this.query, foldersFirst: taste.foldersFirst });
    // Files may have left that were selected.
    for (const id of this.selection) {
      const place = disk.placeOf(id);
      // Home finds files that are somewhere else.
      const stays = this.place === 'home' ? place !== null && place !== 'bin' : place === this.place;
      if (!stays) this.selection.delete(id);
    }
    if (!keepScroll) this.list.scrollTop = 0;
    this.renderPath();
    this.renderColumns();
    this.renderRows();
    this.showStatus();
  }

  focus() {
    this.list.focus({ preventScroll: true });
  }

  // ---- Drawing ----

  private renderPath() {
    const { disk, root } = this.setup;
    const way = disk.wayTo(this.place);
    const names = way.map((place, i) => {
      const name = escapeHtml(disk.titleOf(place));
      const last = i === way.length - 1;
      return `<span class="crumb">${lineIcon('chevron-right')}${last ? `<b>${name}</b>` : `<button data-go="${place}">${name}</button>`}</span>`;
    });
    find(root, '.path').innerHTML = this.query
      ? `<span class="crumb"><b>${escapeHtml(this.setup.t('arke:search.results_in', { place: disk.titleOf(this.place) }))}</b></span>`
      : names.join('');
    find<HTMLButtonElement>(root, '.up').disabled = way.length < 2;
  }

  private renderColumns() {
    const { root, t } = this.setup;
    const { key: sorted, descending, view } = this.look;
    const inBin = this.place === 'bin';
    const columns = find(root, '.columns');
    columns.hidden = view !== 'details' || this.isPage || this.place === 'network';
    columns.innerHTML = COLUMNS.map((key) => {
      const label = inBin && key === 'time' ? t('arke:recycle.col_from') : t(`window.columns.${key}`);
      return `<button data-key="${key}" class="${key === sorted ? 'on' : ''}${descending ? ' descending' : ''}">${label}${SORT_ARROW}</button>`;
    }).join('');
  }

  renderRows() {
    const { list, rows, setup } = this;
    const { view } = this.look;
    list.dataset.view = view;
    if (this.isPage) {
      rows.style.height = '';
      rows.innerHTML = this.homeHtml();
      return;
    }
    const cell = CELLS[view];
    const width = list.clientWidth - 12;
    this.perRow = Math.max(1, Math.floor(width / cell.width));
    const { perRow } = this;
    const shown = Math.ceil(list.clientHeight / cell.height);
    const first = Math.max(0, Math.floor(list.scrollTop / cell.height) - 3) * perRow;
    const last = Math.min(this.length, first + (shown + 7) * perRow);
    const html = (from: number, to: number) => {
      let text = '';
      for (let row = from; row < to; row++) text += this.cellHtml(row, view, cell.height, 100 / perRow);
      return text;
    };
    rows.style.height = `${Math.ceil(this.length / perRow) * cell.height}px`;
    // Taking the input away would end the renaming, so that row stays when the window changes its size meanwhile,
    // as it does when a phone shows its keyboard.
    const edited = this.editing !== null && rows.querySelector('input')?.closest<HTMLElement>('.row');
    if (edited) {
      const at = Number(edited.dataset.row);
      for (const row of rows.querySelectorAll('.row')) if (row !== edited) row.remove();
      edited.insertAdjacentHTML('beforebegin', html(first, Math.min(last, at)));
      edited.insertAdjacentHTML('afterend', html(Math.max(first, at + 1), last));
    } else if (this.length) rows.innerHTML = html(first, last);
    else rows.innerHTML = `<div class="nothing">${this.emptyText()}</div>`;
    this.alignColumns();
    setup.onScroll();
  }

  private emptyText(): string {
    const { t } = this.setup;
    if (this.query) return t('window.noMatch');
    if (this.place === 'bin') return t('arke:recycle.empty');
    return t(this.place === 'network' ? 'arke:sidebar.network_hint' : 'window.empty');
  }

  /** Leaves room for the scroll bar, so that the headers line up with the cells. */
  private alignColumns() {
    const lastCell = this.rows.querySelector('.row > .cell:last-child');
    const columns = find(this.root, '.columns');
    if (!lastCell || columns.hidden) return;
    const room = columns.getBoundingClientRect().right - lastCell.getBoundingClientRect().right;
    if (room > 0) columns.style.paddingRight = `${room}px`;
  }

  private cellHtml(row: number, view: View, height: number, width: number): string {
    const { t, locale, disk } = this.setup;
    const entry = this.at(row);
    const kind = KINDS[entry.kind];
    const name =
      this.editing === entry.id
        ? `<input value="${escapeHtml(entry.name)}" spellcheck="false" aria-label="${t('window.newName')}">`
        : `<span>${this.nameHtml(entry)}</span>`;
    const cut = disk.clip?.cut && disk.clip.ids.includes(entry.id) ? ' cut' : '';
    const place = Math.floor(row / this.perRow) * height;
    const across = view === 'details' ? '' : `;left:${(row % this.perRow) * width}%;width:${width}%`;
    const start = `<div class="row${this.selection.has(entry.id) ? ' selected' : ''}${cut}" data-row="${row}" style="top:${place}px${across}">`;
    if (view !== 'details') {
      const picture = view === 'list' ? undefined : pictureOf(entry);
      const large = picture ? `<img src="${picture}" alt="" draggable="false">` : largeKindIcon(kind);
      return `${start}${view === 'list' ? kindIcon(kind) : `<div class="art">${large}</div>`}${name}</div>`;
    }
    const size = isFolder(entry)
      ? t('window.folderSize', counted(disk.count((entry as Item).opens ?? 'home'), locale))
      : formatSize(entry.size, locale);
    const second =
      this.place === 'bin'
        ? escapeHtml(disk.titleOf(disk.item(entry.id)?.from ?? 'rainbow'))
        : formatTime(entry.time, locale);
    return `${start}<div class="name">${kindIcon(kind)}${name}</div><div class="cell">${second}</div><div class="cell">${t(`kinds.${kind}`)}</div><div class="cell">${size}</div></div>`;
  }

  /** The name with the part that matches the search highlighted. */
  private nameHtml(entry: Entry): string {
    const name = this.setup.taste.extensions ? entry.name : labelOf(entry);
    const at = this.query ? name.toLowerCase().indexOf(this.query) : -1;
    if (at < 0) return escapeHtml(name);
    const end = at + this.query.length;
    return `${escapeHtml(name.slice(0, at))}<mark>${escapeHtml(name.slice(at, end))}</mark>${escapeHtml(name.slice(end))}`;
  }

  /** The page called Home: favourites, the drive, and the files used last. */
  private homeHtml(): string {
    const { t, disk, locale } = this.setup;
    const heading = (icon: string, text: string) => `<h3>${lineIcon(icon)}${text}</h3>`;
    const cards = [...FAVORITES, 'site' as const].map(
      (place) =>
        `<button data-go="${place}">${iconOf(place, 24)}<span>${escapeHtml(disk.titleOf(place))}</span></button>`,
    );
    const space = t('arke:home.space', { free: '296 GB', total: '477 GB' });
    const recent = FAVORITES.flatMap((place) =>
      [...disk.list(place, { key: 'time', descending: true, query: '', foldersFirst: false })]
        .slice(0, 2)
        .map((id) => ({ place, ...disk.entry(id) })),
    )
      .sort((a, b) => b.time - a.time)
      .map(
        ({ place, id, name, kind, time }) =>
          `<button data-go="${place}" data-reveal="${id}">${kindIcon(KINDS[kind])}<span>${escapeHtml(name)}</span><em>${escapeHtml(disk.titleOf(place))}</em><em>${formatTime(time, locale)}</em></button>`,
      );
    return `<div class="home">${heading('pin', t('arke:sidebar.favorites'))}<div class="cards">${cards.join('')}</div>${heading('drive', t('arke:home.drives'))}<div class="cards"><button class="space" data-go="drive">${iconOf('drive', 26)}<span>${t('arke:drive.local')}<i></i><em>${space}</em></span></button></div>${heading('clock', t('arke:home.recent'))}<div class="recent">${recent.join('')}</div></div>`;
  }

  private showStatus() {
    const { root, t, locale } = this.setup;
    let status = this.isPage ? '' : t('window.items', counted(this.length, locale));
    if (this.selection.size) {
      status += `　　${t('window.selected', counted(this.selection.size, locale))}　${formatSize(this.selectedSize, locale)}`;
    }
    find(root, '.status').textContent = status;
    this.setup.onChange();
  }

  /** Changes the row colours only: redrawing the rows would swallow the second click of a double click. */
  private tint() {
    for (const element of this.rowElements()) {
      element.classList.toggle('selected', this.selection.has(this.ids[Number(element.dataset.row)]));
    }
  }

  rowElements(): NodeListOf<HTMLElement> {
    return this.rows.querySelectorAll<HTMLElement>('.row');
  }

  /** The file under the pointer. */
  under(e: Event): Entry | undefined {
    const row = (e.target as Element).closest<HTMLElement>('.row');
    return row && this.rows.contains(row) ? this.at(Number(row.dataset.row)) : undefined;
  }

  // ---- Input ----

  sortBy(key: SortKey, descending?: boolean) {
    const { look } = this;
    look.descending = descending ?? (key === look.key ? !look.descending : key === 'time' || key === 'size');
    look.key = key;
    this.refresh();
  }

  show(view: View) {
    this.look.view = view;
    this.refresh();
  }

  private press(e: MouseEvent) {
    const target = e.target as Element;
    if (target.closest('input, button')) return;
    const element = target.closest<HTMLElement>('.row');
    if (!element) {
      const onScrollBar = target === this.list && e.offsetX >= this.list.clientWidth;
      if (e.button === 0 && this.selection.size && !onScrollBar) this.clearSelection();
      return;
    }
    const row = Number(element.dataset.row);
    const id = this.ids[row];
    const chosen = this.selection.has(id);
    if (e.button === 2 && chosen) return;
    if (e.shiftKey) this.selectTo(row);
    else if (e.ctrlKey || e.metaKey) {
      if (!this.selection.delete(id)) this.selection.add(id);
      this.startAt(row);
    } else {
      // Several selected files stay so while they may be dragged; a click alone selects this one, see `settle`.
      if (!chosen) this.select([id]);
      this.startAt(row);
      if (e.button === 0) this.setup.onGrab(e);
    }
    this.tint();
    this.showStatus();
  }

  /** The press was a click and not the start of a drag. */
  settle() {
    if (this.selection.size > 1 && this.anchor < this.length) this.selectRow(this.anchor);
  }

  private key(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      this.selectAll();
      return;
    }
    const steps: Record<string, number | undefined> = {
      ArrowDown: this.perRow,
      ArrowUp: -this.perRow,
      ArrowRight: this.perRow > 1 ? 1 : undefined,
      ArrowLeft: this.perRow > 1 ? -1 : undefined,
      Home: -this.length,
      End: this.length,
    };
    const step = steps[e.key];
    if (!step || !this.length || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const row = Math.max(0, Math.min(this.length - 1, this.cursor + step));
    if (!e.shiftKey) this.startAt(row);
    this.selectTo(row);
    this.scrollTo(row);
    this.renderRows();
    this.showStatus();
  }
}

import type { TFunction } from 'i18next';
import type { Locale } from '@/i18n/locales';
import { find, type Listen } from './dom';
import { counted, escapeHtml, formatSize, formatTime } from './format';
import { folderIcon, kindIcon, placeIcon } from './icons';
import { FILE_COUNT, KINDS, NEWEST, kindIndex, kindOfName, type Library, type SortKey } from './library';
import type { NameBook } from './names';
import type { SiteFile } from './site-files';

export type Place = 'site' | 'rainbow' | keyof NameBook['folders'];

export interface Entry {
  id: number;
  name: string;
  kind: number;
  time: number;
  size: number;
}

const ROW_HEIGHT = 30;
const COLUMNS: SortKey[] = ['name', 'time', 'kind', 'size'];
const SORT_ARROW =
  '<svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1.5 6 4.5 3l3 3"/></svg>';

interface Setup {
  window: HTMLElement;
  t: TFunction;
  locale: Locale;
  library: Library;
  book: NameBook;
  files: SiteFile[];
  listen: Listen;
  /** The selection, the folder or the list changed. */
  onChange: () => void;
  onScroll: () => void;
}

/** The file list of the small Arke in the page: folders, search, sorting and selection. */
export class Explorer {
  place: Place = 'site';
  readonly selection = new Set<number>();
  /** The row keyboard moves and Shift selections start from. */
  anchor = 0;
  /** The file whose name is being typed. */
  editing: SiteFile | null = null;
  sortKey: SortKey = 'time';

  readonly list: HTMLElement;
  readonly rows: HTMLElement;
  private readonly search: HTMLInputElement;
  private descending = true;
  private query = '';
  private small: Entry[] = [];
  private view: Int32Array = new Int32Array(0);
  private readonly before: Place[] = [];
  private readonly after: Place[] = [];
  private readonly sorts = new Map<Place, [SortKey, boolean]>();

  constructor(private readonly setup: Setup) {
    const { window: root, listen } = setup;
    this.list = find(root, '#list');
    this.rows = find(root, '#rows');
    this.search = find<HTMLInputElement>(root, '#search');
    this.selection.add(0);

    listen(find(root, '#back'), 'click', () => this.travel(this.before, this.after));
    listen(find(root, '#forward'), 'click', () => this.travel(this.after, this.before));
    listen(find(root, '#up'), 'click', () => this.go('site'));
    listen<MouseEvent>(root, 'click', (e) => {
      const target = (e.target as Element).closest<HTMLElement>('[data-place]');
      if (target) this.go(target.dataset.place as Place);
    });
    listen<MouseEvent>(find(root, '#columns'), 'click', (e) => {
      const button = (e.target as Element).closest('button');
      if (button) this.sortBy(button.dataset.key as SortKey);
    });
    listen(this.search, 'input', () => {
      this.query = this.search.value.trim().toLowerCase();
      this.selection.clear();
      this.refresh();
    });
    listen(this.list, 'scroll', () => this.renderRows(), { passive: true });
    listen<MouseEvent>(this.list, 'mousedown', (e) => this.press(e));
    listen<KeyboardEvent>(this.list, 'keydown', (e) => this.key(e));
  }

  get length(): number {
    return this.place === 'rainbow' ? this.view.length : this.small.length;
  }

  get searching(): boolean {
    return this.query !== '';
  }

  /** The folder's name as shown in the sidebar and the path bar. */
  get title(): string {
    return this.titleOf(this.place);
  }

  at(row: number): Entry {
    return this.place === 'rainbow' ? this.libraryEntry(this.view[row]) : this.small[row];
  }

  /** The selected entry when exactly one is selected. */
  get only(): Entry | undefined {
    if (this.selection.size !== 1) return undefined;
    const [id] = this.selection;
    return this.place === 'rainbow' ? this.libraryEntry(id) : this.small.find((entry) => entry.id === id);
  }

  get selectedSize(): number {
    let total = 0;
    if (this.place === 'rainbow') for (const id of this.selection) total += this.setup.library.sizes[id];
    else for (const entry of this.small) if (this.selection.has(entry.id)) total += entry.size;
    return total;
  }

  go(place: Place) {
    if (place === this.place) return;
    this.before.push(this.place);
    this.after.length = 0;
    this.open(place);
  }

  select(ids: Iterable<number>) {
    this.selection.clear();
    for (const id of ids) this.selection.add(id);
  }

  selectRow(row: number) {
    this.select([this.at(row).id]);
    this.anchor = row;
    this.tint();
    this.showStatus();
  }

  selectAll() {
    this.selection.clear();
    for (let row = 0; row < this.length; row++) this.selection.add(this.at(row).id);
    this.renderRows();
    this.showStatus();
  }

  clearSelection() {
    this.selection.clear();
    this.tint();
    this.showStatus();
  }

  rowOf(id: number): number {
    return this.small.findIndex((entry) => entry.id === id);
  }

  /** Reads the folder again and draws the list. */
  refresh(keepScroll = false) {
    this.read();
    if (!keepScroll) this.list.scrollTop = 0;
    this.renderColumns();
    this.renderRows();
    this.showStatus();
  }

  focus() {
    this.list.focus({ preventScroll: true });
  }

  renderChrome() {
    const { window: root, t, files } = this.setup;
    const tab = (place: Place, icon: string, className: string) =>
      `<button data-place="${place}" class="${className}${place === this.place ? ' on' : ''}">${icon}<span>${escapeHtml(this.titleOf(place))}</span></button>`;
    find(root, '#favorites').innerHTML =
      tab('desktop', placeIcon('desktop'), '') +
      tab('downloads', placeIcon('download'), '') +
      tab('documents', placeIcon('documents'), '');
    const rainbow = files.some((f) => f.part === 'rainbow' && !f.gone);
    find(root, '#tabs').innerHTML = (['site', ...(rainbow ? ['rainbow'] : []), 'design'] as Place[])
      .map((place) => tab(place, folderIcon, 'nav-row'))
      .join('');
    const here = `<b>${escapeHtml(this.title)}</b>`;
    find(root, '#path').innerHTML =
      this.place === 'rainbow' ? `<span>${escapeHtml(this.titleOf('site'))}</span><span>›</span>${here}` : here;
    this.search.placeholder = t('window.searchIn', { folder: this.title });
    find<HTMLButtonElement>(root, '#back').disabled = !this.before.length;
    find<HTMLButtonElement>(root, '#forward').disabled = !this.after.length;
    find<HTMLButtonElement>(root, '#up').disabled = this.place === 'site';
  }

  renderRows() {
    const { t } = this.setup;
    const first = Math.max(0, Math.floor(this.list.scrollTop / ROW_HEIGHT) - 4);
    const last = Math.min(this.length, first + Math.floor(this.list.clientHeight / ROW_HEIGHT) + 10);
    const html = (from: number, to: number) => {
      let rows = '';
      for (let row = from; row < to; row++) rows += this.rowHtml(row);
      return rows;
    };
    this.rows.style.height = `${this.length * ROW_HEIGHT}px`;
    // Taking the input away would end the renaming, so that row stays when the window changes its size meanwhile,
    // as it does when a phone shows its keyboard.
    const edited = this.editing && this.rows.querySelector('input')?.closest<HTMLElement>('.row');
    if (edited) {
      const at = Number(edited.dataset.row);
      for (const row of this.rows.querySelectorAll('.row')) if (row !== edited) row.remove();
      edited.insertAdjacentHTML('beforebegin', html(first, Math.min(last, at)));
      edited.insertAdjacentHTML('afterend', html(Math.max(first, at + 1), last));
    } else if (this.length) this.rows.innerHTML = html(first, last);
    else this.rows.innerHTML = `<div class="nothing">${t(this.searching ? 'window.noMatch' : 'window.empty')}</div>`;
    this.setup.onScroll();
  }

  private rowHtml(row: number): string {
    const { t, locale } = this.setup;
    const entry = this.at(row);
    const kind = KINDS[entry.kind];
    const name =
      this.editing === entry
        ? `<input value="${escapeHtml(entry.name)}" spellcheck="false" aria-label="${t('window.newName')}">`
        : `<span>${this.marked(entry.name)}</span>`;
    const size =
      kind === 'folder' ? t('window.folderSize', counted(FILE_COUNT, locale)) : formatSize(entry.size, locale);
    return `<div class="row${this.selection.has(entry.id) ? ' selected' : ''}" data-row="${row}" style="top:${row * ROW_HEIGHT}px"><div class="name">${kindIcon(kind)}${name}</div><div class="cell">${formatTime(entry.time, locale)}</div><div class="cell">${t(`kinds.${kind}`)}</div><div class="cell">${size}</div></div>`;
  }

  /** The name with the part that matches the search highlighted. */
  private marked(name: string): string {
    const at = this.query ? name.toLowerCase().indexOf(this.query) : -1;
    if (at < 0) return escapeHtml(name);
    const end = at + this.query.length;
    return `${escapeHtml(name.slice(0, at))}<mark>${escapeHtml(name.slice(at, end))}</mark>${escapeHtml(name.slice(end))}`;
  }

  private renderColumns() {
    const { window: root, t } = this.setup;
    find(root, '#columns').innerHTML = COLUMNS.map(
      (key) =>
        `<button data-key="${key}" class="${key === this.sortKey ? 'on' : ''}${this.descending ? ' descending' : ''}">${t(`window.columns.${key}`)}${SORT_ARROW}</button>`,
    ).join('');
  }

  private showStatus() {
    const { window: root, t, locale } = this.setup;
    let status = t('window.items', counted(this.length, locale));
    if (this.selection.size) {
      status += `　　${t('window.selected', counted(this.selection.size, locale))}　${formatSize(this.selectedSize, locale)}`;
    }
    find(root, '#status').textContent = status;
    this.setup.onChange();
  }

  /** Changes the row colours only: redrawing the rows would swallow the second click of a double click. */
  private tint() {
    for (const element of this.rowElements()) {
      element.classList.toggle('selected', this.selection.has(this.at(Number(element.dataset.row)).id));
    }
  }

  rowElements(): NodeListOf<HTMLElement> {
    return this.rows.querySelectorAll<HTMLElement>('.row');
  }

  private read() {
    const { library, files, book } = this.setup;
    if (this.place === 'rainbow') {
      this.view = library.view(this.sortKey, this.descending, this.query);
      return;
    }
    const all: Entry[] =
      this.place === 'site'
        ? files.filter((f) => !f.gone)
        : book.folders[this.place].files.map((name, id) => ({
            id,
            name,
            kind: kindIndex(kindOfName(name)),
            time: NEWEST - (id * 7 + 3) * 36e5 * 3,
            size: 18e3 * (id * id * 31 + 5),
          }));
    const key = this.sortKey;
    const sign = this.descending ? -1 : 1;
    this.small = all
      .filter((entry) => entry.name.toLowerCase().includes(this.query))
      .sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
  }

  private libraryEntry(id: number): Entry {
    const { names, kinds, times, sizes } = this.setup.library;
    return { id, name: names[id], kind: kinds[id], time: times[id], size: sizes[id] };
  }

  private titleOf(place: Place): string {
    const { t, files, book } = this.setup;
    if (place === 'site') return t('site.folder');
    if (place === 'rainbow') return files.find((f) => f.part === 'rainbow')?.name ?? '';
    return book.folders[place].title;
  }

  private travel(from: Place[], to: Place[]) {
    const place = from.pop();
    if (!place) return;
    to.push(this.place);
    this.open(place);
  }

  private open(place: Place) {
    this.sorts.set(this.place, [this.sortKey, this.descending]);
    [this.sortKey, this.descending] = this.sorts.get(place) ?? ['time', true];
    this.place = place;
    this.query = '';
    this.search.value = '';
    this.selection.clear();
    this.anchor = 0;
    this.renderChrome();
    this.refresh();
  }

  private sortBy(key: SortKey) {
    this.descending = key === this.sortKey ? !this.descending : key === 'time' || key === 'size';
    this.sortKey = key;
    this.refresh();
  }

  private press(e: MouseEvent) {
    const target = e.target as Element;
    if (target.tagName === 'INPUT') return;
    const element = target.closest<HTMLElement>('.row');
    if (!element) {
      const onScrollBar = target === this.list && e.offsetX >= this.list.clientWidth;
      if (e.button === 0 && this.selection.size && !onScrollBar) this.clearSelection();
      return;
    }
    const row = Number(element.dataset.row);
    const { id } = this.at(row);
    if (e.button === 2 && this.selection.has(id)) return;
    if (e.shiftKey) {
      this.selection.clear();
      for (let r = Math.min(this.anchor, row); r <= Math.max(this.anchor, row); r++) this.selection.add(this.at(r).id);
    } else if (e.ctrlKey || e.metaKey) {
      if (!this.selection.delete(id)) this.selection.add(id);
      this.anchor = row;
    } else {
      this.select([id]);
      this.anchor = row;
    }
    this.tint();
    this.showStatus();
  }

  private key(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault();
      this.selectAll();
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && this.length) {
      e.preventDefault();
      const row = this.anchor + (e.key === 'ArrowDown' ? 1 : -1);
      this.anchor = Math.max(0, Math.min(this.length - 1, row));
      this.select([this.at(this.anchor).id]);
      const top = this.anchor * ROW_HEIGHT;
      const { list } = this;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + ROW_HEIGHT > list.scrollTop + list.clientHeight) {
        list.scrollTop = top + ROW_HEIGHT - list.clientHeight;
      }
      this.renderRows();
      this.showStatus();
    }
  }
}

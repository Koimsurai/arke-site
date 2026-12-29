import type { TFunction } from 'i18next';
import type { Disk, Entry, Item, Place } from './disk';
import { find, followPointer, type Listen } from './dom';
import type { Explorer } from './explorer';
import { kindIcon } from './icons';
import { KINDS, type SortKey } from './library';
import type { ContextMenu, MenuEntry, MenuItem } from './menu';
import { COLUMNS, iconOf, VIEWS, type View } from './pane';
import { labelOf } from './site-files';

interface Setup {
  window: HTMLElement;
  hero: HTMLElement;
  t: TFunction;
  listen: Listen;
  disk: Disk;
  explorer: Explorer;
  menu: ContextMenu;
  /** Files have moved, or have another name. */
  onMoved: () => void;
  /** A name while it is typed, and null when that ends. */
  onNaming: (id: number, name: string | null) => void;
  /** A file of the page was opened. Returns false for any other file. */
  openPart: (id: number) => boolean;
  /** Shows the selected file large; `details` with everything there is to know about it. */
  look: (details: boolean) => void;
}

const VIEW_ICONS: Record<View, string> = {
  details: 'view-list',
  list: 'view-flow',
  icons: 'view-grid',
  photos: 'view-photos',
};
/** Pixels the pointer moves before a press becomes a drag. */
const DRAG_START = 5;

/** Everything one can do with files, from the buttons, the keys, the menus and by dragging. */
export class Actions {
  private readonly ghost: HTMLElement;

  constructor(private readonly setup: Setup) {
    const { window: root, hero, listen } = setup;
    this.ghost = find(hero, '#ghost');
    listen<MouseEvent>(root, 'click', (e) => {
      const button = (e.target as Element).closest<HTMLElement>('[data-do]');
      if (button) this.press(button);
    });
    listen<MouseEvent>(root, 'contextmenu', (e) => this.contextMenu(e));
    listen<MouseEvent>(root, 'dblclick', (e) => {
      const { pane } = setup.explorer;
      const entry = pane.editing === null ? pane.under(e) : undefined;
      if (entry) this.open(entry);
    });
  }

  private get chosen(): number[] {
    return [...this.setup.explorer.selection];
  }

  /** The selected files that can be moved, renamed and deleted. */
  private get free(): number[] {
    return this.chosen.filter((id) => this.setup.disk.isFree(id));
  }

  /** Whether files can be put into the folder that is shown. */
  private get isFolder(): boolean {
    return !['home', 'network', 'bin'].includes(this.setup.explorer.place);
  }

  /** Greys out the buttons that have nothing to do. */
  update() {
    const { window: root, disk, explorer } = this.setup;
    const [chosen, free] = [this.chosen.length, this.free.length];
    const can: Record<string, boolean> = {
      cut: free > 0,
      copy: chosen > 0,
      paste: disk.clip !== null && this.isFolder,
      rename: chosen === 1 && free === 1 && this.isFolder,
      delete: free > 0,
    };
    for (const button of root.querySelectorAll<HTMLButtonElement>('.main [data-do]')) {
      const { do: name = '' } = button.dataset;
      if (name in can) button.disabled = !explorer.pane.root.contains(button) || !can[name];
      if (name === 'split') button.classList.toggle('on', explorer.isSplit);
    }
    for (const { root: side, place } of [explorer.pane, explorer.otherPane].filter((pane) => pane !== undefined)) {
      find(side, '.bin-bar').hidden = place !== 'bin' || disk.count('bin') === 0;
    }
    find(root, '#shelf').classList.toggle('holds', disk.shelf.size > 0);
  }

  private press(button: HTMLElement) {
    const { menu } = this.setup;
    const lists: Partial<Record<string, () => MenuEntry[]>> = {
      sort: () => this.sortItems(),
      view: () => this.viewItems(),
      shelf: () => this.shelfItems(),
      settings: () => this.settingsItems(),
    };
    const { do: name = '' } = button.dataset;
    const entries = lists[name]?.();
    if (entries) menu.openBy(button, entries, name === 'shelf' || name === 'settings');
    else this.run(name);
  }

  run(name: string) {
    const { disk, explorer } = this.setup;
    const { place } = explorer;
    const actions: Record<string, () => void> = {
      up: () => explorer.goUp(),
      cut: () => this.keep(true),
      copy: () => this.keep(false),
      paste: () => this.paste(place),
      rename: () => this.rename(),
      delete: () => this.remove(),
      split: () => explorer.split(),
      undo: () => this.undo(),
      open: () => explorer.only && this.open(explorer.only),
      restore: () => this.move(() => disk.restore(this.chosen)),
      'restore-all': () => this.move(() => disk.restore(this.everything('bin'))),
      'empty-bin': () => this.move(() => disk.purge(this.everything('bin'))),
      folder: () => this.make(disk.makeFolder(place)),
      text: () => this.make(disk.makeText(place)),
    };
    actions[name]?.();
  }

  private everything(place: Place): number[] {
    return [...this.setup.disk.list(place, { key: 'name', descending: false, query: '', foldersFirst: false })];
  }

  // ---- What the buttons, keys and menus do ----

  /** Folders open, the files of the page show where they are on it, and anything else opens large. */
  open(entry: Entry) {
    const { disk, explorer, openPart, look } = this.setup;
    const { opens, place } = (disk.item(entry.id) ?? {}) as Partial<Item>;
    if (place === 'bin') look(true);
    else if (opens) explorer.go(opens);
    else if (!openPart(entry.id)) look(false);
  }

  private move(change: () => void) {
    change();
    this.setup.onMoved();
  }

  /** Does something and selects the files that come out of it. */
  private bring(change: () => number[]) {
    const ids = change();
    this.setup.onMoved();
    if (ids.length) this.setup.explorer.pane.reveal(ids);
  }

  private keep(cut: boolean) {
    const { disk, explorer } = this.setup;
    const ids = cut ? this.free : this.chosen;
    if (!ids.length) return;
    disk.clip = { ids, cut };
    explorer.renderRows();
    this.update();
  }

  private paste(to: Place) {
    const { disk } = this.setup;
    const { clip } = disk;
    if (!clip || !this.isFolder) return;
    const ids = clip.ids.filter((id) => disk.placeOf(id) !== null);
    if (clip.cut) disk.clip = null;
    const paste = () => (clip.cut ? disk.move(ids, to) : disk.copy(ids, to));
    if (to === this.setup.explorer.place) this.bring(paste);
    else this.move(paste);
  }

  remove(forGood = false) {
    const { disk, explorer } = this.setup;
    const { free } = this;
    if (!free.length) return;
    const { pane } = explorer;
    // Like Arke, select the file that moves up into the empty place.
    const first = free.length > 100 ? 0 : Math.min(...free.map((id) => pane.rowOf(id)));
    this.move(() => (forGood ? disk.purge(free) : disk.remove(free)));
    if (pane.length) pane.selectRow(Math.min(first, pane.length - 1));
  }

  undo() {
    const { disk, explorer } = this.setup;
    if (!disk.canUndo) return;
    const back = disk.undo();
    this.bring(() => back.filter(({ place }) => place === explorer.place).map(({ id }) => id));
  }

  private make(id: number) {
    this.bring(() => [id]);
    this.rename();
  }

  /** Lets the visitor type a new name. The page shows it while it is typed. */
  rename() {
    const id = this.free.at(0);
    const { disk, explorer, onNaming } = this.setup;
    const { pane } = explorer;
    if (id === undefined || !this.isFolder || pane.rowOf(id) < 0) return;
    pane.editing = id;
    pane.reveal([id]);
    const input = pane.rows.querySelector('input');
    if (!input) return;
    const { kind, name: old } = disk.entry(id);
    input.focus({ preventScroll: true });
    // Like Arke, leave the extension out.
    input.setSelectionRange(0, labelOf({ name: input.value, kind }).length);
    onNaming(id, old);
    const finish = (keep: boolean) => {
      if (pane.editing !== id) return;
      pane.editing = null;
      const name = input.value.trim();
      onNaming(id, null);
      const renamed = keep && name !== old && labelOf({ name, kind }) ? disk.rename(id, name) : undefined;
      this.bring(() => [renamed?.id ?? id]);
      pane.focus();
    };
    input.addEventListener('input', () => onNaming(id, input.value));
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      // Enter and Esc also choose among characters while Chinese is typed.
      if (e.isComposing) return;
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  }

  private copyPath() {
    const { disk, explorer } = this.setup;
    const names = this.chosen.map((id) => disk.pathOf(explorer.place, disk.entry(id).name));
    const text = (names.length ? names : [disk.pathOf(explorer.place)]).join('\n');
    // A browser may refuse it, and then there is nothing to be done.
    navigator.clipboard.writeText(text).catch(() => undefined);
  }

  // ---- Keys ----

  /** Returns whether the key meant something. `inside`: the window has the focus, and not something else on the page. */
  key(e: KeyboardEvent, inside: boolean): boolean {
    const { explorer, look } = this.setup;
    const ctrl = e.ctrlKey || e.metaKey;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (ctrl && key === 'z') this.undo();
    else if (key === 'F2' && this.free.length === 1) this.rename();
    else if (key === 'Delete') this.remove(e.shiftKey);
    else if (!inside) return false;
    else if (ctrl && !e.shiftKey && 'xcv'.includes(key)) this.run({ x: 'cut', c: 'copy', v: 'paste' }[key] ?? '');
    else if (ctrl && e.shiftKey && key === 'n' && this.isFolder) this.run('folder');
    else if (ctrl && e.shiftKey && key === 'a') this.shelve();
    else if (key === 'Enter' && e.altKey) look(true);
    else if (e.altKey && key === 'ArrowLeft') explorer.travel(-1);
    else if (e.altKey && key === 'ArrowRight') explorer.travel(1);
    else if ((e.altKey && key === 'ArrowUp') || key === 'Backspace') explorer.goUp();
    else if (key === ' ' && explorer.only) look(false);
    else return false;
    return true;
  }

  // ---- Menus ----

  private contextMenu(e: MouseEvent) {
    const { explorer, menu } = this.setup;
    const target = e.target as Element;
    if (target.closest('input')) return;
    e.preventDefault();
    if (!target.closest('.list') || explorer.pane.editing !== null) return;
    const onFile = explorer.pane.under(e) !== undefined;
    if (!onFile) explorer.pane.clearSelection();
    if (explorer.place === 'home' || explorer.place === 'network') return;
    menu.openAt(e.clientX, e.clientY, onFile ? this.fileItems() : this.folderItems());
  }

  private item(label: string, icon: string, run: () => void, more: Partial<MenuItem> = {}): MenuItem {
    return { label: this.setup.t(`arke:${label}`), icon, run, ...more };
  }

  /** An item that opens a menu of its own. */
  private more(label: string, icon: string, items: MenuEntry[]): MenuItem {
    return { label: this.setup.t(`arke:${label}`), icon, items };
  }

  private fileItems(): MenuEntry[] {
    const { disk, explorer, look } = this.setup;
    const { place, only } = explorer;
    const [ids, free] = [this.chosen, this.free];
    const properties = this.item('menu.properties', 'info', () => look(true), { keys: 'Alt+Enter', disabled: !only });
    const noun = free.length ? {} : { disabled: true };
    if (place === 'bin') {
      const purge = () => this.remove();
      return [
        this.item('recycle.restore', 'restore', () => this.run('restore')),
        this.item('recycle.purge', 'trash', purge, { keys: 'Delete' }),
        'line',
        properties,
      ];
    }
    const opens = only && disk.item(only.id)?.opens;
    const entries: MenuEntry[] = [
      {
        icons: [
          this.item('menu.cut', 'cut', () => this.keep(true), noun),
          this.item('menu.copy', 'copy', () => this.keep(false)),
          this.item('menu.rename', 'rename', () => this.rename(), { disabled: ids.length > 1 || !free.length }),
          this.item('menu.delete', 'trash', () => this.remove(), noun),
        ],
      },
      'line',
      this.item('menu.open', 'open', () => only && this.open(only), { keys: 'Enter', disabled: !only }),
    ];
    if (opens) {
      entries.push(
        this.item('menu.open_in_new_tab', 'tab-new', () => explorer.openBeside(opens, false)),
        this.item('menu.open_in_split', 'split', () => explorer.openInSplit(opens)),
      );
      if (disk.clip) entries.push(this.item('menu.paste_into', 'paste', () => this.paste(opens)));
    } else if (only) {
      entries.push(this.item('cmd.quick_look', 'preview', () => look(false)));
    }
    if (only && KINDS[only.kind] === 'archive') {
      const extract = () => this.bring(() => [disk.extract(only.id, place)]);
      entries.push(this.item('menu.extract_here', 'zip', extract));
    }
    const name = disk.archiveName(ids, place);
    entries.push(
      {
        ...this.item('menu.compress', 'zip', () => this.bring(() => [disk.compress(ids, place)])),
        label: this.setup.t('arke:menu.compress', { name }),
      },
      'line',
      this.item('menu.move_to_new_folder', 'folder-plus', () => this.make(disk.gather(free, place)), noun),
      this.item('menu.add_to_shelf', 'shelf', () => this.shelve(), { keys: 'Ctrl+Shift+A' }),
      this.item('menu.copy_path', 'copy-path', () => this.copyPath()),
      properties,
    );
    return entries;
  }

  private folderItems(): MenuEntry[] {
    const { disk, explorer } = this.setup;
    const looks: MenuEntry[] = [
      this.more('menu.view', 'view-list', this.viewItems()),
      this.more('settings.sort_by', 'sort', this.sortItems()),
      this.item('menu.refresh', 'refresh', () => explorer.refresh()),
    ];
    const undo = this.item('menu.undo', 'undo', () => this.undo(), { keys: 'Ctrl+Z', disabled: !disk.canUndo });
    if (explorer.place === 'bin') {
      const empty = { disabled: disk.count('bin') === 0 };
      return [
        this.item('recycle.restore_all', 'restore', () => this.run('restore-all'), empty),
        this.item('recycle.empty_bin', 'trash', () => this.run('empty-bin'), empty),
        undo,
        'line',
        ...looks,
      ];
    }
    return [
      this.more('menu.new', 'plus', [
        this.item('menu.new_sub_folder', iconOf('site'), () => this.run('folder'), { keys: 'Ctrl+Shift+N' }),
        this.item('menu.new_text_file', kindIcon('text'), () => this.run('text')),
      ]),
      this.item('menu.paste', 'paste', () => this.run('paste'), { keys: 'Ctrl+V', disabled: !disk.clip }),
      undo,
      'line',
      ...looks,
      'line',
      this.item('menu.select_all', '', () => explorer.pane.selectAll(), { keys: 'Ctrl+A' }),
      this.item('menu.copy_path', 'copy-path', () => this.copyPath()),
      this.item('ctx.split_on', 'split', () => explorer.split(), { on: explorer.isSplit }),
    ];
  }

  private sortItems(): MenuEntry[] {
    const { explorer, t } = this.setup;
    const { pane } = explorer;
    const { key: sorted, descending } = pane.look;
    const by = (key: SortKey): MenuItem => ({
      label: t(`window.columns.${key}`),
      on: key === sorted,
      run: () => pane.sortBy(key, key === sorted ? descending : key === 'time' || key === 'size'),
    });
    return [
      ...COLUMNS.map(by),
      'line',
      this.item('settings.ascending', '', () => pane.sortBy(sorted, false), { on: !descending }),
      this.item('settings.descending', '', () => pane.sortBy(sorted, true), { on: descending }),
      'line',
      ...this.folderOrder(),
    ];
  }

  private folderOrder(): MenuItem[] {
    const { explorer } = this.setup;
    const choose = (first: boolean) => () => {
      explorer.taste.foldersFirst = first;
      explorer.refresh();
    };
    const { foldersFirst } = explorer.taste;
    return [
      this.item('settings.folders_always_first', '', choose(true), { on: foldersFirst }),
      this.item('settings.folders_mixed', '', choose(false), { on: !foldersFirst }),
    ];
  }

  private viewItems(): MenuEntry[] {
    const { pane } = this.setup.explorer;
    return VIEWS.map((view) =>
      this.item(`ctx.view_${view}`, VIEW_ICONS[view], () => pane.show(view), { on: view === pane.look.view }),
    );
  }

  private settingsItems(): MenuEntry[] {
    const { explorer, t } = this.setup;
    const { taste } = explorer;
    return [
      { note: t('arke:settings.title') },
      this.item(
        'settings.show_extensions',
        '',
        () => {
          taste.extensions = !taste.extensions;
          explorer.refresh();
        },
        { on: taste.extensions },
      ),
      this.more('settings.folders', '', this.folderOrder()),
      this.more('settings.sort_by', 'sort', this.sortItems()),
      this.more('menu.view', 'view-list', this.viewItems()),
    ];
  }

  // ---- The shelf ----

  private shelve(ids = this.chosen) {
    const { disk } = this.setup;
    for (const id of ids) disk.shelf.add(id);
    this.update();
  }

  private shelfItems(): MenuEntry[] {
    const { disk, explorer, t } = this.setup;
    const { shelf } = disk;
    for (const id of shelf) if (disk.placeOf(id) === null) shelf.delete(id);
    const title = { note: t('arke:shelf.title') };
    if (!shelf.size) return [title, { note: t('arke:shelf.empty') }];
    const files = [...shelf].slice(0, 8).map((id): MenuItem => {
      const { name, kind } = disk.entry(id);
      const remove = () => {
        shelf.delete(id);
        this.update();
      };
      return {
        label: name,
        icon: kindIcon(KINDS[kind]),
        run: () => this.reveal(id),
        extra: { label: t('arke:shelf.remove'), run: remove },
      };
    });
    const bring = (cut: boolean) => () => {
      const ids = [...shelf];
      if (cut) shelf.clear();
      this.bring(() => (cut ? disk.move(ids, explorer.place) : disk.copy(ids, explorer.place)));
    };
    const here = { disabled: !this.isFolder };
    const clear = () => {
      shelf.clear();
      this.update();
    };
    return [
      title,
      ...files,
      ...(shelf.size > files.length ? [{ note: `+ ${shelf.size - files.length}` }] : []),
      'line',
      this.item('shelf.copy_here', 'copy', bring(false), here),
      this.item('shelf.move_here', 'paste', bring(true), here),
      this.item('shelf.clear', 'close', clear),
    ];
  }

  /** Goes to where a file is. */
  private reveal(id: number) {
    const { disk, explorer } = this.setup;
    const place = disk.placeOf(id);
    if (!place) return;
    explorer.go(place);
    explorer.pane.reveal([id]);
  }

  // ---- Dragging ----

  /** Follows the pointer after files were pressed, and moves them to the folder they are let go on. */
  grab(start: MouseEvent) {
    const { explorer, disk, t, hero } = this.setup;
    const { ghost } = this;
    const { pane } = explorer;
    const life = new AbortController();
    const { signal } = life;
    let moving = false;
    let target: ReturnType<Explorer['dropAt']> = null;
    const point = (next: typeof target) => {
      if (next?.element === target?.element) return;
      target?.element.classList.remove('drop');
      next?.element.classList.add('drop');
      target = next;
    };
    const end = () => {
      life.abort();
      point(null);
      ghost.hidden = true;
      hero.classList.remove('dragging');
    };
    const follow = (e: MouseEvent) => {
      const ids = this.chosen;
      // They can be deleted with the keys while they are held.
      if (!ids.length) {
        end();
        return;
      }
      if (!moving) {
        if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < DRAG_START) return;
        moving = true;
        hero.classList.add('dragging');
        ghost.hidden = false;
      }
      point(explorer.dropAt(document.elementFromPoint(e.clientX, e.clientY)));
      const { name, kind } = disk.entry(ids[0]);
      const verb = e.ctrlKey ? 'desk.copyTo' : 'desk.moveTo';
      const to = target?.place;
      const says =
        to === 'shelf' ? t('arke:menu.add_to_shelf') : to ? t(verb, { name: disk.titleOf(to) }) : t('desk.noTarget');
      ghost.innerHTML = `<div>${kindIcon(KINDS[kind])}<span></span>${ids.length > 1 ? `<em>${ids.length}</em>` : ''}</div><p></p>`;
      find(ghost, 'span').textContent = name;
      find(ghost, 'p').textContent = says;
      const { left, top } = hero.getBoundingClientRect();
      ghost.style.translate = `${e.clientX - left + 12}px ${e.clientY - top + 10}px`;
    };
    const drop = (e: MouseEvent) => {
      const to = target?.place;
      end();
      if (!moving) pane.settle();
      if (!to || !moving) return;
      if (to === 'shelf') this.shelve();
      else if (to === 'bin') this.remove();
      else this.move(() => (e.ctrlKey ? disk.copy(this.chosen, to) : disk.move(this.free, to)));
    };
    followPointer(signal, 'mousemove', follow);
    window.addEventListener('mouseup', drop, { signal });
    window.addEventListener('blur', end, { signal });
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape') return;
        e.stopImmediatePropagation();
        end();
      },
      { capture: true, signal },
    );
  }
}

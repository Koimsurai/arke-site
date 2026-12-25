import type { TFunction } from 'i18next';
import { localNow } from './format';
import { byKey, FILE_COUNT, kindIndex, KINDS, kindOfName, NEWEST, type Library, type SortKey } from './library';
import type { NameBook } from './names';
import { labelOf, siteFiles, type SiteFile } from './site-files';

/** A folder, or one of the pages that Arke shows in the place of one. Folders made by the visitor have a number. */
export type Place =
  | 'home'
  | 'network'
  | 'bin'
  | 'drive'
  | 'user'
  | 'site'
  | 'rainbow'
  | keyof NameBook['folders']
  | `new${number}`;

/** What a row shows. The numbers below `FILE_COUNT` are the files of the rainbow, all others are items. */
export interface Entry {
  readonly id: number;
  name: string;
  kind: number;
  time: number;
  size: number;
}

export interface Item extends Entry {
  /** The folder it is in, or null while it does not exist. */
  place: Place | null;
  /** Where it was before it went to the Recycle Bin. */
  from: Place | null;
  /** The folder this item is. */
  readonly opens?: Place;
  /** Folders that Windows or the page needs, which cannot be moved, renamed or deleted. */
  readonly fixed?: boolean;
  /** What an archive made here has in it. */
  readonly packed?: readonly Entry[];
}

export interface Listing {
  key: SortKey;
  descending: boolean;
  query: string;
  foldersFirst: boolean;
}

/** Where a file of the rainbow is: in its folder, in the Recycle Bin, or moved away for good. */
const HERE = 0;
const BINNED = 1;
const AWAY = 2;
const PLACES = ['rainbow', 'bin', null] as const;

type State = Pick<Item, 'name' | 'place' | 'from'>;
interface Step {
  items: { item: Item; before: State; after: State }[];
  library: { ids: number[]; before: number; after: number }[];
}

/** A file, or a folder with everything in it. */
interface Tree {
  entry: Entry;
  inside?: Tree[];
}

const FOLDER = kindIndex('folder');
/** The favourites, which are always there. */
export const FAVORITES = ['desktop', 'downloads', 'documents'] as const;
const MORE = ['design', 'trip', 'family', 'recipes'] as const;
/** The name of the folder that the page is. */
const SITE = 'arke.page';

const stateOf = ({ name, place, from }: Item): State => ({ name, place, from });
const extensionOf = (name: string) => /\.[^.]*$/.exec(name)?.[0] ?? '';

/** All folders and files of the window, and what has been done to them. */
export class Disk {
  readonly site: SiteFile[];
  /** What was cut or copied. */
  clip: { ids: number[]; cut: boolean } | null = null;
  readonly shelf = new Set<number>();
  private readonly items = new Map<number, Item>();
  private readonly folders = new Map<Place, Item>();
  private readonly steps: Step[] = [];
  /** How many files of the rainbow are in each of the three states. */
  private readonly counts = [FILE_COUNT, 0, 0];
  private next = FILE_COUNT;

  constructor(
    private readonly t: TFunction,
    book: NameBook,
    private readonly library: Library,
    /** Files of the rainbow left it or came back. */
    private readonly onRainbow: (ids: number[], here: boolean) => void,
  ) {
    library.removed.fill(HERE);
    this.site = siteFiles(t, this.next);
    for (const file of this.site) this.add(file);
    this.next += this.site.length;
    const folder = (name: string, place: Place, opens: Place, fixed: boolean, age: number) =>
      this.add(this.make(name, place, { opens, fixed, time: NEWEST - age * 9e7 }));
    folder(t('arke:place.profile'), 'drive', 'user', true, 1);
    folder(SITE, 'user', 'site', true, 0);
    [...FAVORITES, ...MORE].forEach((place, i) => {
      folder(book.folders[place].title, 'user', place, i < FAVORITES.length, i + 1);
      book.folders[place].files.forEach((name, at) => {
        const [time, size] = [NEWEST - (at * 7 + 3) * 36e5 * 3, 18e3 * (at * at * 31 + 5)];
        this.add(this.make(name, place, { time, size }));
      });
    });
  }

  private add(item: Item) {
    this.items.set(item.id, item);
    if (item.opens) this.folders.set(item.opens, item);
  }

  private make(name: string, place: Place | null, more: Partial<Item>): Item {
    const kind = more.opens ? FOLDER : kindIndex(kindOfName(name));
    return { id: this.next++, name, kind, time: localNow(), size: 0, from: null, ...more, place };
  }

  // ---- What there is ----

  entry(id: number): Entry {
    const item = this.items.get(id);
    if (item) return item;
    const { names, kinds, times, sizes } = this.library;
    return { id, name: names[id], kind: kinds[id], time: times[id], size: sizes[id] };
  }

  item(id: number): Item | undefined {
    return this.items.get(id);
  }

  /** What is in a folder that is known to be one. */
  insideOf(id: number): Place {
    const place = this.items.get(id)?.opens;
    if (!place) throw new Error(`${id} is not a folder`);
    return place;
  }

  placeOf(id: number): Place | null {
    const item = this.items.get(id);
    return item ? item.place : PLACES[this.library.removed[id]];
  }

  /** Whether this file can be cut, renamed and deleted. */
  isFree(id: number): boolean {
    return !this.items.get(id)?.fixed;
  }

  count(place: Place): number {
    let count = 0;
    for (const item of this.items.values()) if (item.place === place) count++;
    if (place === 'rainbow') count += this.counts[HERE];
    if (place === 'bin') count += this.counts[BINNED];
    return count;
  }

  /** Everything that can be found somewhere, except for the files of the rainbow. */
  all(): Item[] {
    return [...this.items.values()].filter((item) => this.isThere(item));
  }

  private isThere({ place }: Item): boolean {
    return place !== null && place !== 'bin' && this.exists(place);
  }

  /** Files of the rainbow left it or came back in the real Arke. */
  follow(ids: number[], here: boolean) {
    this.shift(ids, here ? BINNED : HERE, here ? HERE : BINNED);
  }

  /** A folder is there as long as it and all folders around it are. */
  exists(place: Place): boolean {
    const folder = this.folders.get(place);
    if (!folder) return !place.startsWith('new');
    return folder.place !== null && folder.place !== 'bin' && this.exists(folder.place);
  }

  parentOf(place: Place): Place | null {
    return this.folders.get(place)?.place ?? null;
  }

  /** From the drive down to this folder. */
  wayTo(place: Place): Place[] {
    const parent = this.parentOf(place);
    return parent ? [...this.wayTo(parent), place] : [place];
  }

  titleOf(place: Place): string {
    const pages: Partial<Record<Place, string>> = {
      home: 'arke:home.title',
      network: 'arke:sidebar.network',
      bin: 'arke:recycle.title',
      drive: 'arke:drive.local',
    };
    const page = pages[place];
    return page ? this.t(page) : (this.folders.get(place)?.name ?? '');
  }

  /** The path as Windows writes it. */
  pathOf(place: Place, name = ''): string {
    const [, ...names] = this.wayTo(place).map((at) => this.titleOf(at));
    return ['C:', ...(name ? [...names, name] : names)].join('\\');
  }

  /** The numbers of what a folder shows, in this order. */
  list(place: Place, { key, descending, query, foldersFirst }: Listing): Int32Array {
    const sign = descending ? -1 : 1;
    const compare = (a: Entry, b: Entry) => {
      const folders = foldersFirst ? Number(b.kind === FOLDER) - Number(a.kind === FOLDER) : 0;
      return folders || sign * byKey[key](a, b);
    };
    // From Home one searches all folders.
    const isIn = (item: Item) => (place === 'home' ? query !== '' && this.isThere(item) : item.place === place);
    const items = [...this.items.values()]
      .filter((item) => item.name.toLowerCase().includes(query) && isIn(item))
      .sort(compare);
    const ids = Int32Array.from(items, ({ id }) => id);
    if (place !== 'rainbow' && place !== 'bin') return ids;
    const files = this.library.view(key, descending, query, place === 'bin' ? BINNED : HERE);
    if (!ids.length || !files.length) return ids.length ? ids : files;
    const all = new Int32Array(files.length + ids.length);
    let next = 0;
    for (let i = 0, at = 0; at < all.length; at++) {
      const first = next < items.length && (i === files.length || compare(items[next], this.entry(files[i])) <= 0);
      all[at] = first ? ids[next++] : files[i++];
    }
    return all;
  }

  // ---- What can be done ----

  get canUndo(): boolean {
    return this.steps.length > 0;
  }

  /** Moves everything back that the last step moved. Returns the items it changed. */
  undo(): Item[] {
    const step = this.steps.pop();
    if (!step) return [];
    for (const { item, before } of step.items) Object.assign(item, before);
    for (const { ids, before, after } of step.library.toReversed()) this.shift(ids, after, before);
    return step.items.map(({ item }) => item);
  }

  move(ids: readonly number[], to: Place): number[] {
    const inside = new Set(this.wayTo(to));
    const free = ids.filter((id) => {
      const opens = this.items.get(id)?.opens;
      return this.isFree(id) && this.placeOf(id) !== to && !(opens && inside.has(opens));
    });
    const names = this.namesIn(to);
    return this.change(free, (item) => ({ name: freeName(item.name, names), place: to, from: null }));
  }

  /** Copies files and folders with everything in them. */
  copy(ids: readonly number[], to: Place): number[] {
    const step: Step = { items: [], library: [] };
    const names = this.namesIn(to);
    // All is read before anything is put anywhere: a folder can be copied into one of its own.
    const trees = ids.map((id) => this.treeOf(this.entry(id)));
    const made = trees.map((tree) => this.duplicate(tree, to, names, step));
    this.steps.push(step);
    return made;
  }

  private treeOf(entry: Entry): Tree {
    const { opens } = entry as Item;
    if (!opens) return { entry };
    const inside = this.list(opens, { key: 'name', descending: false, query: '', foldersFirst: false });
    return { entry, inside: Array.from(inside, (id) => this.treeOf(this.entry(id))) };
  }

  private duplicate({ entry, inside }: Tree, to: Place, names: Set<string>, step: Step): number {
    const { kind, time, size, packed } = entry as Item;
    const place = inside && (`new${this.next}` as const);
    const id = this.create(freeName(entry.name, names), to, { kind, time, size, packed, opens: place }, step);
    if (inside && place) for (const child of inside) this.duplicate(child, place, new Set(), step);
    return id;
  }

  /** Into the Recycle Bin, or for good what is there already. */
  remove(ids: readonly number[]) {
    const [binned, others] = [true, false].map((wanted) =>
      ids.filter((id) => (this.placeOf(id) === 'bin') === wanted && this.isFree(id)),
    );
    if (others.length) this.change(others, (item) => ({ name: item.name, place: 'bin', from: item.place }));
    if (binned.length) this.purge(binned);
  }

  purge(ids: readonly number[]) {
    this.change(ids, (item) => ({ name: item.name, place: null, from: item.from }));
  }

  restore(ids: readonly number[]) {
    const step: Step = { items: [], library: [] };
    const files = ids.filter((id) => id < FILE_COUNT);
    if (files.length) this.shift(files, BINNED, HERE, step);
    for (const id of ids) {
      const item = this.items.get(id);
      if (!item) continue;
      const to = item.from && this.exists(item.from) ? item.from : 'desktop';
      this.put(item, { name: freeName(item.name, this.namesIn(to)), place: to, from: null }, step);
    }
    this.steps.push(step);
  }

  rename(id: number, name: string): Item | undefined {
    const names = this.namesIn(this.placeOf(id) ?? 'rainbow');
    // Its own name may be written in another way.
    names.delete(this.entry(id).name.toLowerCase());
    const free = freeName(name, names);
    // The files of the rainbow are only columns of numbers; one with a name of its own becomes an item.
    const [at] = this.change([id], (item) => ({ name: free, place: item.place ?? 'rainbow', from: null }));
    return this.items.get(at);
  }

  makeFolder(place: Place): number {
    return this.single(this.t('arke:ops.new_folder_name'), place, { opens: `new${this.next}` });
  }

  makeText(place: Place): number {
    return this.single(`${this.t('arke:ops.new_text_file_name')}.txt`, place, {});
  }

  /** Puts the files into a folder of their own, right where they are. */
  gather(ids: readonly number[], place: Place): number {
    const folder = this.makeFolder(place);
    // Both are one step.
    const made = this.steps.pop();
    if (this.move(ids, this.insideOf(folder)).length) this.steps.at(-1)?.items.push(...(made?.items ?? []));
    else if (made) this.steps.push(made);
    return folder;
  }

  compress(ids: readonly number[], place: Place): number {
    const packed = ids.map((id) => ({ ...this.entry(id) }));
    const size = Math.round(packed.reduce((sum, entry) => sum + entry.size, 0) * 0.72) + 22;
    return this.single(this.archiveName(ids, place), place, { packed, size });
  }

  archiveName(ids: readonly number[], place: Place): string {
    return `${ids.length === 1 ? labelOf(this.entry(ids[0])) : this.titleOf(place)}.zip`;
  }

  /** Several files come out in a folder, as in Arke. */
  extract(id: number, place: Place): number {
    const step: Step = { items: [], library: [] };
    const { name, size, time, packed } = this.entry(id) as Item;
    const label = labelOf({ name, kind: kindIndex('archive') });
    const photo = (i: number) => ({
      id: -1,
      name: `${label} ${i}.jpg`,
      kind: kindIndex('photo'),
      time,
      size: size / 3,
    });
    const files = (packed ?? [1, 2, 3].map(photo)).map((entry) => this.treeOf(entry));
    if (files.length === 1) this.duplicate(files[0], place, this.namesIn(place), step);
    else {
      const opens = `new${this.next}` as const;
      this.create(freeName(label, this.namesIn(place)), place, { opens }, step);
      for (const file of files) this.duplicate(file, opens, new Set(), step);
    }
    this.steps.push(step);
    return step.items[0].item.id;
  }

  // ---- Steps ----

  private namesIn(place: Place): Set<string> {
    const names = new Set<string>();
    for (const item of this.items.values()) if (item.place === place) names.add(item.name.toLowerCase());
    return names;
  }

  private single(name: string, place: Place, more: Partial<Item>): number {
    const step: Step = { items: [], library: [] };
    const id = this.create(freeName(name, this.namesIn(place)), place, more, step);
    this.steps.push(step);
    return id;
  }

  private create(name: string, place: Place, more: Partial<Item>, step: Step): number {
    const item = this.make(name, null, more);
    this.add(item);
    this.put(item, { name, place, from: null }, step);
    return item.id;
  }

  private put(item: Item, after: State, step: Step) {
    step.items.push({ item, before: stateOf(item), after });
    Object.assign(item, after);
  }

  /** Puts files elsewhere, or gives them another name, as one step. Returns their numbers, some of which are new. */
  private change(ids: readonly number[], to: (item: State) => State): number[] {
    if (!ids.length) return [];
    const step: Step = { items: [], library: [] };
    const files = ids.filter((id) => id < FILE_COUNT);
    const binned = files.filter((id) => this.library.removed[id] === BINNED);
    const here = files.filter((id) => this.library.removed[id] === HERE);
    const goal = files.length ? to({ name: '', place: here.length ? 'rainbow' : 'bin', from: null }).place : null;
    if (binned.length) this.shift(binned, BINNED, AWAY, step);
    if (here.length) this.shift(here, HERE, goal === 'bin' ? BINNED : AWAY, step);
    const changed = ids.map((id) => {
      const item = this.items.get(id);
      if (item) {
        this.put(item, to(item), step);
        return id;
      }
      if (goal === 'bin' || !goal) return id;
      const { name, kind, time, size } = this.entry(id);
      const after = to({ name, place: 'rainbow', from: null });
      return this.create(after.name, after.place ?? 'rainbow', { kind, time, size }, step);
    });
    this.steps.push(step);
    return changed;
  }

  /** Changes where files of the rainbow are. */
  private shift(ids: number[], before: number, after: number, step?: Step) {
    for (const id of ids) this.library.removed[id] = after;
    this.counts[before] -= ids.length;
    this.counts[after] += ids.length;
    step?.library.push({ ids, before, after });
    if (before === HERE) this.onRainbow(ids, false);
    if (after === HERE) this.onRainbow(ids, true);
  }
}

/** "Plan.pdf", or "Plan (2).pdf" if there is one already. The name is taken from then on. */
function freeName(name: string, taken: Set<string>): string {
  const extension = extensionOf(name);
  const label = extension ? name.slice(0, -extension.length) : name;
  let free = name;
  for (let i = 2; taken.has(free.toLowerCase()); i++) free = `${label} (${i})${extension}`;
  taken.add(free.toLowerCase());
  return free;
}

export const isFolder = ({ kind }: Entry): boolean => KINDS[kind] === 'folder';

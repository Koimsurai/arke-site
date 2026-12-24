import type { Disk, Item, Place } from '../disk';
import type { State } from '../explorer';
import type { Workspace } from '../workspaces';
import { FILE_COUNT, KINDS, type Library, type SortKey } from '../library';
import { pictureOf } from '../pane';
import { labelOf } from '../site-files';
import { until, type Arke } from './load';

const HOME = '/Users/you';
const CONFIG = '/.arke/config/arke/';
/** Folders that Windows has, under the names they have on the disk. Arke shows them in the visitor's language. */
const KNOWN: Partial<Record<Place, string>> = {
  drive: '/',
  user: HOME,
  desktop: `${HOME}/Desktop`,
  downloads: `${HOME}/Downloads`,
  documents: `${HOME}/Documents`,
};

const MINUTE = 60_000;
const utcOffset = () => -new Date().getTimezoneOffset() * MINUTE;
const safe = (name: string) => name.replaceAll('/', '-');

/** Where a folder of the light window is in the real Arke. */
export function pathOf(disk: Disk, place: Place): string {
  return KNOWN[place] ?? `${pathOf(disk, disk.parentOf(place) ?? 'user')}/${safe(disk.titleOf(place))}`;
}

/** What a tab that shows `place` has open there. Not everything in the light window is a folder. */
export const openedOn = (disk: Disk, place: Place) =>
  pathOf(disk, KNOWN[place] || disk.parentOf(place) ? place : 'user');

/** The files of the rainbow in the form Arke takes them. No two in a folder can have the same name there. */
export function manyOf(library: Library) {
  const taken = new Map<string, number>();
  const names = library.names.map((name) => {
    const key = name.toLowerCase();
    const count = (taken.get(key) ?? 0) + 1;
    taken.set(key, count);
    if (count === 1) return safe(name);
    const dot = name.lastIndexOf('.');
    return safe(`${name.slice(0, dot)} (${count})${name.slice(dot)}`);
  });
  const offset = utcOffset();
  return {
    names: names.join('\n'),
    sizes: library.sizes.slice(0, FILE_COUNT),
    times: library.times.map((t) => t - offset),
  };
}

/** The pictures of the photos, by file. The ones further down the page are used. */
export async function picturesOf(disk: Disk): Promise<Map<number, Uint8Array>> {
  const urls = new Map<string, Promise<Uint8Array>>();
  const pictures = new Map<number, Uint8Array>();
  await Promise.all(
    disk.all().map(async (item) => {
      const url = pictureOf(item, true);
      if (!url) return;
      const loading = urls.get(url) ?? fetch(url).then(async (answer) => new Uint8Array(await answer.arrayBuffer()));
      urls.set(url, loading);
      pictures.set(item.id, await loading);
    }),
  );
  return pictures;
}

const settings = (work: string, preview: boolean) => ({
  onboarding_done: true,
  onboarding_offered: true,
  start_menu_offered: true,
  whats_new_seen: '0.15.0',
  layout_tip_seen: true,
  theme: 'dark',
  preview_pane: preview,
  start_workspace: work,
  // As the light window has them.
  sort_by: 'modified',
  sort_descending: true,
  folders: 'mixed',
  // The window must not go away with its last tab.
  last_tab: 'home',
  new_tab: 'home',
});

function workspacesOf(disk: Disk, workspaces: readonly Workspace[], nameOf: (workspace: Workspace) => string) {
  const list = workspaces.map((workspace) => ({
    name: nameOf(workspace),
    auto: true,
    active: workspace.active,
    icon: { glyph: workspace.icon === 'kf-home' ? 'home' : workspace.icon },
    color: workspace.color,
    tabs: workspace.tabs.map(({ sides, active }) => ({
      panes: sides.map(({ place }) => openedOn(disk, place)),
      active_pane: active,
      ratio: 0.5,
      home: sides[active].place === 'home',
    })),
  }));
  return { version: 2, workspaces: list };
}

const SORTS: Record<SortKey, string> = { name: 'name', time: 'modified', kind: 'type', size: 'size' };

/** How every folder is shown. The views have the same names in both. */
function viewsOf(disk: Disk, folders: readonly Item[], lookOf: State['lookOf']) {
  const looks = folders.flatMap(({ opens }) => (opens ? [{ path: pathOf(disk, opens), ...lookOf(opens) }] : []));
  return {
    version: 1,
    folders: looks.map(({ path, view, key, descending }) => ({ path, view, sort_by: SORTS[key], descending })),
  };
}

interface Contents {
  disk: Disk;
  state: State;
  nameOf: (workspace: Workspace) => string;
  /** Whether there is room for the preview. */
  preview: boolean;
  many: ReturnType<typeof manyOf>;
  pictures: ReadonlyMap<number, Uint8Array>;
}

/** Puts everything that is in the light window into the real one. Returns the numbers of the files of the rainbow. */
export async function fill(arke: Arke, contents: Contents): Promise<Uint32Array> {
  const { disk, state, nameOf, preview, many, pictures } = contents;
  const [folders, files] = [disk.all().filter(({ opens }) => opens), disk.all().filter(({ opens }) => !opens)];
  const encoder = new TextEncoder();
  const write = (name: string, value: object) =>
    arke.arke_file(CONFIG + name, encoder.encode(JSON.stringify(value)), 0, 0);
  write('settings.json', settings(nameOf(state.now), preview));
  write('workspaces.json', workspacesOf(disk, state.all, nameOf));
  write('folder_views.json', viewsOf(disk, folders, state.lookOf));

  const now = Date.now() + utcOffset();
  const ageOf = (item: Item) => Math.max(0, (now - item.time) / MINUTE);
  for (const place of ['desktop', 'downloads', 'documents'] as const) arke.arke_folder(pathOf(disk, place), 0);
  for (const item of files) {
    if (!item.place) continue;
    const text = KINDS[item.kind] === 'text' ? encoder.encode(labelOf(item)) : undefined;
    const path = `${pathOf(disk, item.place)}/${safe(item.name)}`;
    const bytes = pictures.get(item.id) ?? text ?? new Uint8Array();
    arke.arke_file(path, bytes, text ? 0 : item.size, ageOf(item));
  }
  arke.arke_many(pathOf(disk, 'rainbow'), many.names, many.sizes, many.times);
  const ids = await until(() => arke.arke_many_ids());
  // Whatever is put into a folder changes its date, so first all of them have to be there.
  for (const round of [0, 1]) {
    for (const item of folders) if (item.opens) arke.arke_folder(pathOf(disk, item.opens), round && ageOf(item));
  }
  return ids;
}

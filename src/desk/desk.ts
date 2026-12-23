/** Every photo, in the order of its folder. */
export const PHOTOS = ['lake', 'meadow', 'mountains', 'dunes', 'sea', 'night'] as const;
export type PhotoId = (typeof PHOTOS)[number];
export type FolderId = 'photos' | 'picks' | 'wallpaper';

export interface DeskFile {
  /** Stays the same when the file moves. */
  id: number;
  photo: PhotoId;
}

export interface Tab {
  id: number;
  /** One folder, or two side by side. */
  panes: FolderId[];
  /** Two tabs were dragged together, so closing the split gives both back. */
  merged?: boolean;
}

/** Everything the window on the fourth screen shows. It behaves like Arke 0.14: see workspace/panes.rs there. */
export interface Desk {
  files: Record<FolderId, DeskFile[]>;
  tabs: Tab[];
  /** The tab that is open, and which of its sides the keys go to. */
  active: number;
  pane: number;
  /** The selected files of that side. */
  selected: number[];
  /** Quick Look is open and shows the last selected file. */
  look: boolean;
}

export type DeskAction =
  | { type: 'open'; tab: number; pane?: number }
  | { type: 'merge'; tab: number }
  | { type: 'split' }
  | { type: 'focus'; pane: number }
  | { type: 'select'; pane: number; file: number; how: 'only' | 'toggle' | 'range' }
  | { type: 'clear'; pane: number }
  | { type: 'selectAll' }
  | { type: 'step'; by: number }
  | { type: 'move'; files: number[]; to: FolderId; copy?: boolean }
  | { type: 'look'; open: boolean }
  | { type: 'reset' };

export const START: Desk = {
  files: {
    photos: PHOTOS.map((photo, id) => ({ id, photo })),
    picks: [],
    wallpaper: [
      { id: 10, photo: 'dunes' },
      { id: 11, photo: 'night' },
    ],
  },
  tabs: [
    { id: 1, panes: ['photos'] },
    { id: 2, panes: ['picks'] },
    { id: 3, panes: ['wallpaper'] },
  ],
  active: 1,
  pane: 0,
  selected: [0],
  look: false,
};

export const tabOf = (desk: Desk): Tab => desk.tabs.find((tab) => tab.id === desk.active) ?? desk.tabs[0];

/** The files on the side that has the keys. */
export const filesOf = (desk: Desk): DeskFile[] => desk.files[tabOf(desk).panes[desk.pane]];

/** The file Quick Look shows. */
export const lookedAt = (desk: Desk): DeskFile | undefined =>
  filesOf(desk).find((file) => file.id === desk.selected.at(-1));

/** Arke makes a split out of two ordinary tabs only. */
export const canMerge = (desk: Desk, tab: number): boolean =>
  tab !== desk.active && tabOf(desk).panes.length === 1 && desk.tabs.find((t) => t.id === tab)?.panes.length === 1;

export function change(desk: Desk, action: DeskAction): Desk {
  switch (action.type) {
    case 'open': {
      const { tab, pane = 0 } = action;
      if (tab === desk.active) return focus(desk, pane);
      return { ...desk, active: tab, pane, selected: [], look: false };
    }
    case 'merge': {
      if (!canMerge(desk, action.tab)) return desk;
      const [moved] = desk.tabs.filter((tab) => tab.id === action.tab);
      const tabs = desk.tabs
        .filter((tab) => tab !== moved)
        .map((tab) => (tab.id === desk.active ? { ...tab, panes: [...tab.panes, ...moved.panes], merged: true } : tab));
      return { ...desk, tabs, pane: 1, selected: [], look: false };
    }
    case 'split': {
      const tab = tabOf(desk);
      if (tab.panes.length === 1) {
        const tabs = desk.tabs.map((t) => (t === tab ? { ...t, panes: [t.panes[0], t.panes[0]] } : t));
        return { ...desk, tabs, pane: 1, selected: [] };
      }
      const [left, right] = tab.panes;
      const id = Math.max(...desk.tabs.map((t) => t.id)) + 1;
      const parts = tab.merged
        ? [
            { id: tab.id, panes: [left] },
            { id, panes: [right] },
          ]
        : [{ id: tab.id, panes: [tab.panes[desk.pane]] }];
      return { ...desk, tabs: desk.tabs.flatMap((t) => (t === tab ? parts : [t])), pane: 0, selected: [] };
    }
    case 'focus':
      return focus(desk, action.pane);
    case 'select': {
      const at = focus(desk, action.pane);
      const { file, how } = action;
      if (how === 'toggle') {
        const rest = at.selected.filter((id) => id !== file);
        return { ...at, selected: rest.length < at.selected.length ? rest : [...rest, file] };
      }
      const ids = filesOf(at).map(({ id }) => id);
      const from = ids.indexOf(at.selected[0]);
      if (how === 'only' || from < 0) return { ...at, selected: [file] };
      const to = ids.indexOf(file);
      const range = ids.slice(Math.min(from, to), Math.max(from, to) + 1);
      return { ...at, selected: to < from ? range.toReversed() : range };
    }
    case 'clear':
      return { ...focus(desk, action.pane), selected: [] };
    case 'selectAll':
      return { ...desk, selected: filesOf(desk).map(({ id }) => id) };
    case 'step': {
      const files = filesOf(desk);
      const from = files.findIndex(({ id }) => id === desk.selected.at(-1));
      const to = from < 0 ? 0 : from + action.by;
      // Past either end nothing happens; the last row may be shorter than the others.
      return files[to] ? { ...desk, selected: [files[to].id] } : desk;
    }
    case 'move':
      return move(desk, action.files, action.to, action.copy ?? false);
    case 'look':
      return { ...desk, look: action.open && lookedAt(desk) !== undefined };
    case 'reset':
      return START;
  }
}

function focus(desk: Desk, pane: number): Desk {
  return pane === desk.pane ? desk : { ...desk, pane, selected: [], look: false };
}

function move(desk: Desk, ids: number[], to: FolderId, copy: boolean): Desk {
  const folders = Object.keys(desk.files) as FolderId[];
  const moved = folders
    .filter((folder) => folder !== to)
    .flatMap((f) => desk.files[f].filter((x) => ids.includes(x.id)));
  if (!moved.length) return desk;
  const next = Math.max(...folders.flatMap((folder) => desk.files[folder].map(({ id }) => id))) + 1;
  const arrived = copy ? moved.map((file, i) => ({ ...file, id: next + i })) : moved;
  const files = { ...desk.files };
  if (!copy) for (const folder of folders) files[folder] = files[folder].filter((file) => !moved.includes(file));
  files[to] = [...files[to], ...arrived];
  return { ...desk, files, look: false, selected: copy ? desk.selected : [] };
}

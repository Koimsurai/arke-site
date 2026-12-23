/** Held together with a key. Written the way Arke writes them: Ctrl before Shift before Alt. */
export type Modifier = 'Ctrl' | 'Shift' | 'Alt';

export const MODIFIERS: readonly Modifier[] = ['Ctrl', 'Shift', 'Alt'];

/**
 * The default shortcuts of the file list, in groups: Arke's docs/keyboard.md has the same ones. The texts are in
 * docs.json under the name of each: a short one for the key and a full one for the list.
 */
const SHORTCUTS = {
  files: {
    open: ['Enter'],
    openTab: ['Ctrl+Enter'],
    location: ['Shift+Enter'],
    look: ['Space'],
    rename: ['F2'],
    copy: ['Ctrl+C'],
    cut: ['Ctrl+X'],
    paste: ['Ctrl+V'],
    recycle: ['Delete', 'Ctrl+D'],
    erase: ['Shift+Delete'],
    undo: ['Ctrl+Z'],
    redo: ['Ctrl+Y', 'Ctrl+Shift+Z'],
    newFolder: ['Ctrl+Shift+N'],
    copyPath: ['Ctrl+Shift+C'],
    shelf: ['Ctrl+Shift+A'],
    properties: ['Alt+Enter'],
    menu: ['Shift+F10', 'Menu'],
  },
  select: {
    all: ['Ctrl+A'],
    toggle: ['Ctrl+Space'],
    extend: ['Shift+Up', 'Shift+Down', 'Shift+Left', 'Shift+Right', 'Shift+Home', 'Shift+End'],
    cursor: ['Ctrl+Up', 'Ctrl+Down'],
    first: ['Home'],
    last: ['End'],
    clear: ['Esc'],
  },
  go: {
    up: ['Backspace', 'Alt+Up'],
    back: ['Alt+Left'],
    forward: ['Alt+Right'],
    refresh: ['F5', 'Ctrl+R'],
    path: ['Ctrl+L', 'Alt+D'],
    goTo: ['Ctrl+T'],
    commands: ['Ctrl+Shift+P'],
    region: ['F6'],
    settings: ['Ctrl+,'],
  },
  search: {
    filter: ['Ctrl+F'],
    subfolders: ['Ctrl+Shift+F'],
    computer: ['Ctrl+K'],
    mode: ['Alt+S'],
  },
  tabs: {
    window: ['Ctrl+N'],
    close: ['Ctrl+W', 'Ctrl+F4'],
    reopen: ['Ctrl+Shift+T'],
    next: ['Ctrl+Tab', 'Ctrl+PageDown'],
    previous: ['Ctrl+Shift+Tab', 'Ctrl+PageUp'],
    number: ['Ctrl+1', 'Ctrl+2', 'Ctrl+3', 'Ctrl+4', 'Ctrl+5', 'Ctrl+6', 'Ctrl+7', 'Ctrl+8'],
    lastTab: ['Ctrl+9'],
  },
  view: {
    details: ['Ctrl+Shift+6'],
    list: ['Ctrl+Shift+5'],
    icons: ['Ctrl+Shift+1', 'Ctrl+Shift+2', 'Ctrl+Shift+3', 'Ctrl+Shift+4'],
    photos: ['Ctrl+Shift+9'],
    larger: ['Ctrl+='],
    smaller: ['Ctrl+-'],
    normal: ['Ctrl+0'],
    hidden: ['Ctrl+H'],
    sidebar: ['Ctrl+B'],
  },
  split: {
    copyOver: ['Alt+C'],
    moveOver: ['Alt+M'],
    sync: ['Ctrl+Shift+S'],
    compare: ['Ctrl+Shift+D'],
  },
} as const satisfies Record<string, Record<string, readonly string[]>>;

export type GroupId = keyof typeof SHORTCUTS;
type ShortcutId = { [G in GroupId]: keyof (typeof SHORTCUTS)[G] }[GroupId];

const entriesOf = <K extends string, V>(from: Partial<Record<K, V>>) => Object.entries(from) as [K, V][];

/** The groups with their shortcuts, for the list below the keyboard. */
export const GROUPS = entriesOf<GroupId, Partial<Record<ShortcutId, readonly string[]>>>(SHORTCUTS).map(
  ([group, shortcuts]) => ({
    group,
    shortcuts: entriesOf<ShortcutId, readonly string[]>(shortcuts).map(([id, keys]) => ({ id, keys })),
  }),
);

/** Which shortcut a combination such as `Ctrl+Shift+P` is. */
export const SHORTCUT_OF = new Map<string, ShortcutId>(
  GROUPS.flatMap(({ shortcuts }) => shortcuts.flatMap(({ id, keys }) => keys.map((key) => [key, id] as const))),
);

export const comboOf = (held: ReadonlySet<Modifier>, key: string): string =>
  [...MODIFIERS.filter((modifier) => held.has(modifier)), key].join('+');

export interface Key {
  /** Its name in a combination. */
  id: string;
  /** The `code` of its keyboard events. */
  code: string;
  /** Width, where an ordinary key is 1. */
  width: number;
  /** What is printed on it, if not its name. */
  cap?: string;
}

const key = (id: string, code: string, width = 1, cap?: string): Key => ({ id, code, width, cap });
const letters = (row: string) => Array.from(row, (letter) => key(letter, `Key${letter}`));

/** A small keyboard, 16 keys wide. */
export const ROWS: readonly (readonly Key[])[] = [
  [
    key('Esc', 'Escape', 1.5),
    ...Array.from({ length: 12 }, (_, i) => key(`F${i + 1}`, `F${i + 1}`)),
    key('Delete', 'Delete', 1.5, 'Del'),
    key('Home', 'Home'),
  ],
  [
    key('`', 'Backquote'),
    ...Array.from('1234567890', (digit) => key(digit, `Digit${digit}`)),
    key('-', 'Minus'),
    key('=', 'Equal'),
    key('Backspace', 'Backspace', 2, '⌫'),
    key('End', 'End'),
  ],
  [
    key('Tab', 'Tab', 1.5),
    ...letters('QWERTYUIOP'),
    key('[', 'BracketLeft'),
    key(']', 'BracketRight'),
    key('\\', 'Backslash', 1.5),
    key('PageUp', 'PageUp', 1, 'PgUp'),
  ],
  [
    key('Caps', 'CapsLock', 1.75),
    ...letters('ASDFGHJKL'),
    key(';', 'Semicolon'),
    key("'", 'Quote'),
    key('Enter', 'Enter', 2.25),
    key('PageDown', 'PageDown', 1, 'PgDn'),
  ],
  [
    key('Shift', 'ShiftLeft', 2.25),
    ...letters('ZXCVBNM'),
    key(',', 'Comma'),
    key('.', 'Period'),
    key('/', 'Slash'),
    key('Shift', 'ShiftRight', 1.75),
    key('Up', 'ArrowUp', 1, '↑'),
    key('Menu', 'ContextMenu', 1, '☰'),
  ],
  [
    key('Ctrl', 'ControlLeft', 1.25),
    key('Win', 'MetaLeft', 1.25),
    key('Alt', 'AltLeft', 1.25),
    key('Space', 'Space', 6.25, ''),
    key('Alt', 'AltRight', 1.5),
    key('Ctrl', 'ControlRight', 1.5),
    key('Left', 'ArrowLeft', 1, '←'),
    key('Down', 'ArrowDown', 1, '↓'),
    key('Right', 'ArrowRight', 1, '→'),
  ],
];

export const KEY_OF_CODE = new Map(ROWS.flat().map(({ id, code }) => [code, id]));

export const isModifier = (id: string): id is Modifier => MODIFIERS.some((modifier) => modifier === id);

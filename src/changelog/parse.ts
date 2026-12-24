/** `other` is text without a heading, which only the first release has. */
type Kind = 'highlights' | 'features' | 'fixes' | 'other';

export interface Change {
  /** Highlights have a title. */
  title?: string;
  /** Markdown, but only `**` and backticks. A line break starts a new line. */
  text: string;
  issues: number[];
}

export interface Group {
  kind: Kind;
  /** A sentence above the list. */
  lead?: string;
  changes: Change[];
}

export interface Release {
  version: string;
  /** Year-month-day; the first release has none. */
  date: string | null;
  groups: Group[];
}

/** What the page needs to know about a release before its texts are there. */
export interface Outline {
  version: string;
  date: string | null;
  /** The kind of each change, in the order of the page. */
  kinds: Kind[];
}

/** The headings in Arke's changelogs, as `cargo xtask version` writes them. */
const HEADINGS = new Map<string, Kind>([
  ['Highlights', 'highlights'],
  ['Features', 'features'],
  ['Fixes', 'fixes'],
  ['重點', 'highlights'],
  ['新功能', 'features'],
  ['修正', 'fixes'],
  ['重点', 'highlights'],
  ['修复', 'fixes'],
]);

const ISSUES = /(?:\s*\(#\d+(?:[,\s]+#\d+)*\))+$/;

function readChange(line: string): Change {
  const plain = line.replace(/<!--.*?-->/g, '').trim();
  const issues = [...(ISSUES.exec(plain)?.[0] ?? '').matchAll(/\d+/g)].map(([number]) => Number(number));
  return { text: plain.replace(ISSUES, ''), issues };
}

function splitTitle({ text, issues }: Change): Change {
  const [, title, rest] = /^\*\*(.+?)\*\*[：:]?\s*(.*)$/s.exec(text) ?? [];
  return title ? { title: title.replace(/[。.]$/, ''), text: rest, issues } : { text, issues };
}

/** In the oldest English release the lines were wrapped: one that ends in the middle of a sentence goes on. */
const isWrapped = (line: string) => /[a-z,]$/i.test(line);

/** Reads a changelog of Arke, newest release first. */
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  let group: Group | undefined;
  const lines = markdown.split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    const previous = lines[i - 1];
    const release = releases.at(-1);
    if (line.startsWith('## ')) {
      const [, version, date = null] = /^## (\S+)(?: \((.+)\))?$/.exec(line) ?? [];
      if (!version) throw new Error(`not a release: ${line}`);
      releases.push({ version, date, groups: [] });
      group = undefined;
    } else if (!release || !line.trim()) {
      continue;
    } else if (line.startsWith('### ')) {
      const kind = HEADINGS.get(line.slice(4).trim());
      if (!kind) throw new Error(`unknown heading in ${release.version}: ${line}`);
      group = { kind, changes: [] };
      release.groups.push(group);
    } else if (line.startsWith('- ')) {
      if (!group) throw new Error(`a change without a group in ${release.version}: ${line}`);
      const change = readChange(line.slice(2));
      group.changes.push(group.kind === 'highlights' || group.kind === 'other' ? splitTitle(change) : change);
    } else if (line.startsWith('  ') && group?.changes.length) {
      const last = group.changes[group.changes.length - 1];
      const more = readChange(line);
      last.text += `${isWrapped(previous) ? ' ' : '\n'}${more.text}`;
      last.issues = [...new Set([...last.issues, ...more.issues])];
    } else if (group?.lead && !group.changes.length && isWrapped(previous)) {
      group.lead += ` ${line.trim()}`;
    } else {
      group = { kind: 'other', lead: line.trim(), changes: [] };
      release.groups.push(group);
    }
  }
  return releases.map(withoutRepeats);
}

/** The changelog lists each highlight a second time among the features, without its title. */
function withoutRepeats(release: Release): Release {
  const shown = new Set(
    release.groups
      .filter(({ kind }) => kind === 'highlights')
      .flatMap(({ changes }) => changes.map(({ text }) => text)),
  );
  const groups = release.groups
    .map((group) =>
      group.kind === 'highlights' ? group : { ...group, changes: group.changes.filter(({ text }) => !shown.has(text)) },
    )
    .filter((group) => group.changes.length);
  return { ...release, groups };
}

export const outlineOf = ({ version, date, groups }: Release): Outline => ({
  version,
  date,
  kinds: groups.flatMap(({ kind, changes }) => changes.map(() => kind)),
});

/** The words of a search: a change is found when it has all of them. `#515` looks for an issue. */
export const wordsOf = (search: string): string[] => search.toLowerCase().split(/\s+/).filter(Boolean);

export const isFound = (change: Change, words: readonly string[]): boolean => {
  const text = `${change.title ?? ''}\n${change.text}`.toLowerCase();
  return words.every((word) =>
    /^#\d+$/.test(word) ? change.issues.includes(Number(word.slice(1))) : text.includes(word),
  );
};

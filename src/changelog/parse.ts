/** `other` is text without a heading, which only the first release has. */
type Kind = 'highlights' | 'changed' | 'features' | 'fixes' | 'other';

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
  ['What works differently now', 'changed'],
  ['用起來不一樣的地方', 'changed'],
  ['用起来不一样的地方', 'changed'],
]);

/** Since 0.15 the rest of a release is sorted by the parts of Arke, under one of these headings. */
const BY_PART = new Set(['Find the problem you had', '找你遇到的問題', '找你遇到的问题']);

/** What each line there begins with. */
const TAGS = new Map<string, Kind>([
  ['Changed', 'changed'],
  ['New', 'features'],
  ['Fixed', 'fixes'],
  ['改變', 'changed'],
  ['新增', 'features'],
  ['修正', 'fixes'],
  ['改变', 'changed'],
  ['修复', 'fixes'],
]);

/** How the groups follow each other when the changes were sorted by the parts of Arke. */
const ORDER: readonly Kind[] = ['highlights', 'changed', 'features', 'fixes'];

const ISSUES = /(?:\s*\(#\d+(?:[,\s]+#\d+)*\))+$/;
/** Since 0.15 the numbers are in a comment. */
const HIDDEN_ISSUES = /<!-- issues: ([\d, ]+) -->/;

function readChange(line: string): Change {
  const plain = line.replace(/<!--.*?-->/g, '').trim();
  const numbers = HIDDEN_ISSUES.exec(line)?.[1] ?? ISSUES.exec(plain)?.[0] ?? '';
  return { text: plain.replace(ISSUES, ''), issues: Array.from(numbers.matchAll(/\d+/g), Number) };
}

/** `New` and the like at the start of a line. Others in backticks are part of the text. */
function splitTag(line: string): { kind?: Kind; text: string } {
  const [, tag = '', text = ''] = /^`([^`]+)` (.*)$/.exec(line) ?? [];
  const kind = TAGS.get(tag);
  return kind ? { kind, text } : { text: line };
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
  let byPart = false;
  const lines = markdown.split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    const previous = lines[i - 1];
    const release = releases.at(-1);
    if (line.startsWith('## ')) {
      const [, version, date = null] = /^## (\S+)(?: \((.+)\))?$/.exec(line) ?? [];
      if (!version) throw new Error(`not a release: ${line}`);
      releases.push({ version, date, groups: [] });
      group = undefined;
      byPart = false;
    } else if (!release || !line.trim()) {
      continue;
    } else if (BY_PART.has(line.slice(4).trim())) {
      byPart = true;
      group = undefined;
    } else if (byPart && !/^(- | {2}|#)/.test(line)) {
      // The names of the parts, which fold open on GitHub.
      continue;
    } else if (byPart && line.startsWith('- ')) {
      const { kind, text } = splitTag(line.slice(2));
      if (!kind) throw new Error(`a change of an unknown kind in ${release.version}: ${line}`);
      group = release.groups.find((other) => other.kind === kind);
      if (!group) release.groups.push((group = { kind, changes: [] }));
      group.changes.push(readChange(text));
    } else if (line.startsWith('### ')) {
      const kind = HEADINGS.get(line.slice(4).trim());
      if (!kind) throw new Error(`unknown heading in ${release.version}: ${line}`);
      group = { kind, changes: [] };
      release.groups.push(group);
    } else if (line.startsWith('- ')) {
      if (!group) throw new Error(`a change without a group in ${release.version}: ${line}`);
      const change = readChange(splitTag(line.slice(2)).text);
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
  const shown = new Map(
    release.groups
      .filter(({ kind }) => kind === 'highlights')
      .flatMap(({ changes }) => changes.map((change) => [change.text, change])),
  );
  const isRepeat = ({ text, issues }: Change) => {
    const highlight = shown.get(text);
    // Since 0.15 only the second one has the issues.
    if (highlight) highlight.issues = [...new Set([...highlight.issues, ...issues])];
    return highlight !== undefined;
  };
  const groups = release.groups
    .map((group) =>
      group.kind === 'highlights' ? group : { ...group, changes: group.changes.filter((change) => !isRepeat(change)) },
    )
    .filter((group) => group.changes.length)
    .sort((a, b) => (a.kind === 'other' || b.kind === 'other' ? 0 : ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)));
  return { ...release, groups };
}

export const outlineOf = ({ version, date, groups }: Release): Outline => ({
  version,
  date,
  kinds: groups.flatMap(({ kind, changes }) => changes.map(() => kind)),
});

/**
 * The words of a search: a change is found when it has all of them. `#515` looks for an issue. While Chinese is being
 * typed there are half words such as ㄈㄚˋ, which no text has.
 */
export const wordsOf = (search: string): string[] =>
  search
    .toLowerCase()
    .replace(/[\u3105-\u312fˊˇˋ˙]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

export const isFound = (change: Change, words: readonly string[]): boolean => {
  const text = `${change.title ?? ''}\n${change.text}`.toLowerCase();
  return words.every((word) =>
    /^#\d+$/.test(word) ? change.issues.includes(Number(word.slice(1))) : text.includes(word),
  );
};

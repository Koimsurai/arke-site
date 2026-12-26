import { expect, test } from 'vite-plus/test';
import { LOCALES } from '@/i18n/locales';
import { RELEASE } from '@/lib/release';
import { arcOf, changeAt } from './arc';
import { isFound, outlineOf, parseChangelog, wordsOf } from './parse';
import { releasesIn } from './releases';

test('a release is read with its groups, titles and issues', () => {
  const [release] = parseChangelog(
    [
      '# 更新紀錄',
      '',
      '## 1.2.0 (2026-12-18)',
      '',
      '### 重點',
      '',
      '- **壓縮檔**：按兩下就能進入。 (#515) <!-- media: archives -->',
      '',
      '### 新功能',
      '',
      '- 搜尋時標示 `符合` 的部分 (#1133 #1331)',
      '  第二行 (#7, #1133)',
      '- 按兩下就能進入。 (#515)',
    ].join('\n'),
  );
  expect(release).toEqual({
    version: '1.2.0',
    date: '2026-12-18',
    groups: [
      { kind: 'highlights', changes: [{ title: '壓縮檔', text: '按兩下就能進入。', issues: [515] }] },
      { kind: 'features', changes: [{ text: '搜尋時標示 `符合` 的部分\n第二行', issues: [1133, 1331, 7] }] },
    ],
  });
});

test('changes sorted by the parts of Arke are put together by what they are', () => {
  const [release] = parseChangelog(
    [
      '## 1.3.0 (2026-12-24)',
      '',
      '### Highlights',
      '',
      '- **Tags**: Files can have tags. <!-- media: tags --> <!-- step: Drag a tag | Onto a file. -->',
      '',
      '### What works differently now',
      '',
      '- `Changed` "New folder" is now below "Open" <!-- issues: 2350 -->',
      '',
      '### Find the problem you had',
      '',
      'Open a part below, or press Ctrl+F.',
      '',
      '<details><summary><b>Sidebar</b> 1 new, 1 fixed</summary>',
      '',
      '- `Fixed` The tree stays open',
      '- `New` Drives can be hidden <!-- issues: 1262, 7 -->',
      '',
      '</details>',
      '',
      '<details><summary><b>Files</b> 2 new</summary>',
      '',
      '- `New` Files can have tags. <!-- issues: 12 -->',
      '- `New` `Shift` pastes',
      '',
      '</details>',
    ].join('\n'),
  );
  expect(release.groups).toEqual([
    { kind: 'highlights', changes: [{ title: 'Tags', text: 'Files can have tags.', issues: [12] }] },
    { kind: 'changed', changes: [{ text: '"New folder" is now below "Open"', issues: [2350] }] },
    {
      kind: 'features',
      changes: [
        { text: 'Drives can be hidden', issues: [1262, 7] },
        { text: '`Shift` pastes', issues: [] },
      ],
    },
    { kind: 'fixes', changes: [{ text: 'The tree stays open', issues: [] }] },
  ]);
});

test('a heading nobody knows is a part of Arke, so each release can have new ones', () => {
  const [release] = parseChangelog(
    '## 1.3.1 (2026-12-26)\n\n### Sidebar and Home\n\n- `Fixed` The tree\n  stays open\n\n### Touch\n\n- `New` A gesture\n- `Fixed` A tap\n',
  );
  expect(release.groups).toEqual([
    { kind: 'features', changes: [{ text: 'A gesture', issues: [] }] },
    {
      kind: 'fixes',
      changes: [
        { text: 'The tree stays open', issues: [] },
        { text: 'A tap', issues: [] },
      ],
    },
  ]);
});

test('a change of a kind nobody knows is an error, not a silent gap', () => {
  expect(() => parseChangelog('## 1.0.0 (2026-01-01)\n\n### 其他\n\n- `其他` 改名\n')).toThrow('其他');
  expect(() => parseChangelog('## 1.0.0 (2026-01-01)\n\n### 其他\n\n- 改名\n')).toThrow('改名');
});

test('wrapped lines are one text', () => {
  const [{ groups }] = parseChangelog(
    '## 0.1.0\n\nFirst release.\n\n- **Never freezes.** Listing and sorting run\n  off the UI thread.\n\nNot widely\nused yet:\n\n- SFTP\n',
  );
  expect(groups).toEqual([
    {
      kind: 'other',
      lead: 'First release.',
      changes: [{ title: 'Never freezes', text: 'Listing and sorting run off the UI thread.', issues: [] }],
    },
    { kind: 'other', lead: 'Not widely used yet:', changes: [{ text: 'SFTP', issues: [] }] },
  ]);
});

test.each(LOCALES)('the changelog in %s belongs to the release that can be downloaded', async (locale) => {
  const releases = await releasesIn(locale);
  expect(releases[0].version).toBe(RELEASE.version);
  expect(releases.at(-1)?.version).toBe('0.1.0');
  expect(releases.every(({ groups }) => groups.length > 0)).toBe(true);
  // The lines on the bow are the same in every language.
  expect(releases.map(outlineOf)).toEqual((await releasesIn('zh-TW')).map(outlineOf));
  const texts = releases.flatMap(({ groups }) => groups.flatMap(({ changes }) => changes.map(({ text }) => text)));
  expect(texts.length).toBeGreaterThan(1200);
  expect(texts.filter((text) => /<!--|\(#\d+\)$/.test(text))).toEqual([]);
});

test('a search wants every word, in any case, and knows issue numbers', () => {
  const change = { title: 'FTP 伺服器', text: '把伺服器加為網路位置', issues: [1169] };
  expect(isFound(change, wordsOf('ftp 網路'))).toBe(true);
  expect(isFound(change, wordsOf('ftp 縮圖'))).toBe(false);
  expect(isFound(change, wordsOf('#1169'))).toBe(true);
  expect(isFound(change, wordsOf('#116'))).toBe(false);
  // The next word is still being typed.
  expect(wordsOf('網路ㄨㄟˋ')).toEqual(['網路']);
});

test('every change has its own place on the bow, the first release on the left', async () => {
  const outline = (await releasesIn('zh-TW')).map(outlineOf);
  const arc = arcOf(outline, 1.4);
  const total = outline.reduce((sum, { kinds }) => sum + kinds.length, 0);
  expect(arc.angles).toHaveLength(total);
  expect(arc.releases[0].to).toBeCloseTo(1.4);
  expect(arc.releases.at(-1)?.from).toBeCloseTo(-1.4);
  for (const at of [0, 5, 300, total - 1]) expect(changeAt(arc, arc.angles[at])).toBe(at);
  expect(changeAt(arc, 1.6)).toBe(-1);
  // After a search only what was found can be pointed at.
  const found = new Uint8Array(total);
  found[300] = 1;
  expect(changeAt(arc, arc.angles[302], found)).toBe(300);
  expect(changeAt(arc, arc.angles[5], found)).toBe(-1);
});

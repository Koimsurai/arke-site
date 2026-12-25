import type { TFunction } from 'i18next';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import arke from '@/locales/en/arke.json';
import common from '@/locales/en/common.json';
import { names } from '@/locales/en/names';
import { Disk, type Listing, type Place } from './disk';
import { FILE_COUNT, Library } from './library';
import { seededRandom } from './random';

const texts: Record<string, unknown> = { arke, common };
/** Just enough of i18next for the names of folders. */
const t = ((key: string) => {
  const [space, path] = key.includes(':') ? key.split(':') : ['common', key];
  return path.split('.').reduce((at, name) => (at as Record<string, unknown>)[name], texts[space]);
}) as unknown as TFunction;

const library = new Library(seededRandom(20261223), names);
const byName: Listing = { key: 'name', descending: false, query: '', foldersFirst: false };
const onRainbow = vi.fn();
let disk: Disk;

const namesIn = (place: Place) => [...disk.list(place, byName)].map((id) => disk.entry(id).name);
const first = (place: Place) => disk.list(place, byName)[0];

beforeEach(() => {
  onRainbow.mockClear();
  disk = new Disk(t, names, library, onRainbow);
});

describe('disk', () => {
  it('moves files, and back again', () => {
    const before = namesIn('documents');
    const id = first('documents');
    disk.move([id], 'desktop');
    expect(disk.placeOf(id)).toBe('desktop');
    expect(namesIn('documents')).toHaveLength(before.length - 1);
    disk.undo();
    expect(namesIn('documents')).toEqual(before);
    expect(disk.canUndo).toBe(false);
  });

  it('gives a copy a name of its own', () => {
    const id = first('documents');
    const [copy] = disk.copy([id], 'documents');
    expect(disk.entry(copy).name).toMatch(/ \(2\)\.\w+$/);
    disk.undo();
    expect(disk.placeOf(copy)).toBeNull();
  });

  it('copies folders with what is in them, but never into themselves', () => {
    const site = [...disk.list('user', byName)].filter((id) => disk.entry(id).name === 'arke.page');
    const [copy] = disk.copy(site, 'desktop');
    const inside = disk.insideOf(copy);
    expect(namesIn(inside)).toEqual(namesIn('site'));
    disk.move([copy], inside);
    expect(disk.placeOf(copy)).toBe('desktop');
  });

  it('copies a folder into one of its own as it was before', () => {
    const outer = disk.makeFolder('desktop');
    const inner = disk.makeFolder(disk.insideOf(outer));
    const [copy] = disk.copy([outer], disk.insideOf(inner));
    const [again] = disk.list(disk.insideOf(copy), byName);
    expect(disk.count(disk.insideOf(again))).toBe(0);
    disk.undo();
    expect(disk.count(disk.insideOf(inner))).toBe(0);
  });

  it('gives a renamed file a name of its own', () => {
    const [one, other] = disk.list('documents', byName);
    const { name } = disk.entry(one);
    expect(disk.rename(other, name)?.name).toMatch(/ \(2\)\.\w+$/);
    expect(disk.rename(one, name.toUpperCase())?.name).toBe(name.toUpperCase());
  });

  it('finds files from Home until they are deleted', () => {
    const id = first('documents');
    const search = { ...byName, query: disk.entry(id).name.toLowerCase() };
    expect([...disk.list('home', search)]).toContain(id);
    disk.remove([id]);
    expect([...disk.list('home', search)]).not.toContain(id);
  });

  it('keeps deleted files in the Recycle Bin', () => {
    const id = first('downloads');
    disk.remove([id]);
    expect([...disk.list('bin', byName)]).toEqual([id]);
    disk.restore([id]);
    expect(disk.placeOf(id)).toBe('downloads');
    disk.undo();
    disk.remove([id]);
    expect(disk.placeOf(id)).toBeNull();
    disk.undo();
    expect(disk.placeOf(id)).toBe('bin');
  });

  it('counts the files of the rainbow wherever they go', () => {
    disk.remove([1, 2, 3]);
    expect(onRainbow).toHaveBeenLastCalledWith([1, 2, 3], false);
    expect([disk.count('rainbow'), disk.count('bin')]).toEqual([FILE_COUNT - 3, 3]);
    expect(disk.list('bin', byName)).toHaveLength(3);
    disk.undo();
    expect(onRainbow).toHaveBeenLastCalledWith([1, 2, 3], true);
    const [moved] = disk.move([4], 'desktop');
    expect(moved).toBeGreaterThanOrEqual(FILE_COUNT);
    expect(disk.entry(moved).name).toBe(library.names[4]);
    expect(disk.count('rainbow')).toBe(FILE_COUNT - 1);
    disk.undo();
    expect(disk.count('rainbow')).toBe(FILE_COUNT);
  });

  it('packs files and unpacks them again', () => {
    const ids = [...disk.list('documents', byName)].slice(0, 2);
    const archive = disk.compress(ids, 'documents');
    const folder = disk.extract(archive, 'desktop');
    expect(namesIn(disk.insideOf(folder))).toEqual(ids.map((id) => disk.entry(id).name));
  });

  it('gathers files in a new folder as one step', () => {
    const ids = [...disk.list('documents', byName)].slice(0, 2);
    const before = namesIn('documents');
    const folder = disk.gather(ids, 'documents');
    expect(disk.count(disk.insideOf(folder))).toBe(2);
    disk.undo();
    expect(namesIn('documents')).toEqual(before);
    expect(disk.canUndo).toBe(false);
  });

  it('knows that what is in a deleted folder is gone too', () => {
    const folder = disk.makeFolder('desktop');
    const inside = disk.insideOf(disk.makeFolder(disk.insideOf(folder)));
    expect(disk.pathOf(inside)).toMatch(/^C:\\.+\\New folder\\New folder$/);
    disk.remove([folder]);
    expect(disk.exists(inside)).toBe(false);
  });

  it('leaves the folders of Windows alone', () => {
    const [desktop] = [...disk.list('user', byName)].filter((id) => disk.item(id)?.opens === 'desktop');
    disk.move([desktop], 'documents');
    disk.remove([desktop]);
    expect(disk.placeOf(desktop)).toBe('user');
  });
});

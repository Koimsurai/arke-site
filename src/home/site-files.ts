import type { TFunction } from 'i18next';
import type { Item } from './disk';
import { kindIndex, type Kind } from './library';

/** The page is a folder: each of these files is one thing you can see on it. */
export type PartId = 'title' | 'tagline' | 'download' | 'nav' | 'rainbow' | 'night' | 'window';

export interface SiteFile extends Item {
  part: PartId;
  /** Its part of the page is not shown. scene.ts sets this once the file has left the folder. */
  gone: boolean;
}

const MB = 1048576;

/** The files get the numbers from `first` on. */
export function siteFiles(t: TFunction, first: number): SiteFile[] {
  const bytesOf = (text: string) => new TextEncoder().encode(text).length;
  const files: [PartId, string, Kind, number][] = [
    ['title', `${t('hero.title')}.txt`, 'text', bytesOf(t('hero.title'))],
    ['tagline', `${t('hero.tagline')}.txt`, 'text', bytesOf(t('hero.tagline'))],
    ['download', `${t('hero.download')}.exe`, 'installer', 21.4 * MB],
    ['nav', `${t('site.nav')}.url`, 'link', 212],
    ['rainbow', t('site.rainbow'), 'folder', 0],
    ['night', `${t('site.night')}.theme`, 'config', 731],
    ['window', 'Arke.exe', 'app', 67.5 * MB],
  ];
  return files.map(([part, name, kind, size], i) => ({
    part,
    id: first + i,
    name,
    kind: kindIndex(kind),
    time: Date.UTC(2026, 11, 23, 11, 40 - i * 3),
    size,
    place: 'site',
    from: null,
    opens: part === 'rainbow' ? 'rainbow' : undefined,
    gone: false,
  }));
}

const FOLDER = kindIndex('folder');

/** What the page shows for a file: its name without the extension. */
export const labelOf = (file: { name: string; kind: number }): string =>
  file.kind === FOLDER ? file.name : file.name.replace(/\.[^.]*$/, '');

const DAYTIME =
  /[日晨晝昼朝]|白天|낮|아침|day|dawn|morning|tag|morgen|jour|matt?in|giorno|d[ií]a|ma(?:ñana|nhã)|dzień|ranek|день|утро|ранок|ngày|sáng|วัน|เช้า/i;

/** Naming the night after daytime makes the sun come up. */
export const isDaytime = (label: string): boolean => DAYTIME.test(label);

import type { TFunction } from 'i18next';
import { kindIndex, type Kind } from './library';

/** The page is a folder: each of these files is one thing you can see on it. */
export type PartId = 'title' | 'tagline' | 'download' | 'nav' | 'rainbow' | 'night' | 'window';

export interface SiteFile {
  part: PartId;
  /** Position in the folder; also its id in a selection. */
  id: number;
  name: string;
  kind: number;
  time: number;
  size: number;
  gone: boolean;
}

const MB = 1048576;

export function siteFiles(t: TFunction): SiteFile[] {
  const files: [PartId, string, Kind, number][] = [
    ['title', `${t('hero.title')}.txt`, 'text', 9],
    ['tagline', `${t('hero.tagline')}.txt`, 'text', 36],
    ['download', `${t('hero.download')}.exe`, 'installer', 17.2 * MB],
    ['nav', `${t('site.nav')}.url`, 'link', 212],
    ['rainbow', t('site.rainbow'), 'folder', 0],
    ['night', `${t('site.night')}.theme`, 'config', 731],
    ['window', 'Arke.exe', 'app', 61 * MB],
  ];
  return files.map(([part, name, kind, size], id) => ({
    part,
    id,
    name,
    kind: kindIndex(kind),
    time: Date.UTC(2026, 11, 23, 11, 40 - id * 3),
    size,
    gone: false,
  }));
}

const FOLDER = kindIndex('folder');

/** What the page shows for a file: its name without the extension. */
export const labelOf = (file: { name: string; kind: number }): string =>
  file.kind === FOLDER ? file.name : file.name.replace(/\.[^.]*$/, '');

const DAYTIME = /[日晨晝昼朝]|白天|낮|아침|day|dawn|morning|tag|morgen|jour|matin|d[ií]a|ma(?:ñana|nhã)|день|утро/i;

/** Naming the night after daytime makes the sun come up. */
export const isDaytime = (label: string): boolean => DAYTIME.test(label);

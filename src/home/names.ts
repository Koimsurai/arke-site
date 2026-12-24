import type { Kind } from './library';
import type { Random } from './random';

interface FileDate {
  year: number;
  month: string;
  day: string;
}

/** What made-up files are called in a language. The books are in src/locales. */
export interface NameBook {
  /** One maker per kind of file, in the order of `SPREAD` in library.ts. */
  makers: ((random: Random, date: FileDate) => string)[];
  folders: Record<
    'desktop' | 'downloads' | 'documents' | 'design' | 'trip' | 'family' | 'recipes',
    { title: string; files: string[] }
  >;
  /** Where the files of the made-up computer on the search screen are, the biggest place first. */
  places: {
    share: number;
    /** A kind that is listed twice is twice as common there. */
    kinds: Kind[];
    folder: (random: Random, date: FileDate, name: string) => string;
  }[];
}

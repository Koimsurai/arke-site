import { KINDS } from '@/home/library';
import type { NameBook } from '@/home/names/zh-TW';
import { nudge, pick, type Random } from '@/home/random';
import type { Query, Subject } from './query';

export const COMPUTER_FILES = 100_000;
/** How many files are made in one go. */
const SLICE = 10_000;

const YEAR = 365 * 864e5;
/** The oldest file, in years. */
const OLDEST = 5.2;

/** Typical size of each of the seven kinds (natural log). */
const TYPICAL_SIZE = [12.2, 17, 8.6, 10.4, 15.6, 10.6, 14.8];

const two = (n: number) => String(n).padStart(2, '0');

/** A made-up computer: files with names, dates and sizes, each in a folder of one of its places. */
export class Computer {
  readonly names: string[] = [];
  readonly folders: string[] = [];
  readonly kinds = new Uint8Array(COMPUTER_FILES);
  readonly times = new Float64Array(COMPUTER_FILES);
  readonly sizes = new Float64Array(COMPUTER_FILES);
  private readonly lower: string[] = [];
  private newestFirst: Uint32Array = new Uint32Array(0);

  private constructor(readonly now: number) {}

  /** This takes a tenth of a second and more, so it calls `pause` every now and then. */
  static async create(random: Random, book: NameBook, now: number, pause: () => Promise<void>): Promise<Computer> {
    const computer = new Computer(now);
    for (let from = 0; from < COMPUTER_FILES; from += SLICE) {
      computer.fill(random, book, from, from + SLICE);
      // oxlint-disable-next-line no-await-in-loop -- one after the other is the point
      await pause();
    }
    const { times } = computer;
    computer.newestFirst = Uint32Array.from(times.keys()).sort((a, b) => times[b] - times[a]);
    return computer;
  }

  private fill(random: Random, { makers, places }: NameBook, from: number, to: number) {
    const { now } = this;
    const bags = places.map(({ kinds }) => kinds.map((kind) => KINDS.indexOf(kind)));
    const total = places.reduce((sum, place) => sum + place.share, 0);
    for (let i = from; i < to; i++) {
      let share = random() * total;
      let place = 0;
      while (place < places.length - 1 && (share -= places[place].share) > 0) place++;
      const kind = pick(random, bags[place]);
      const time = now - OLDEST * YEAR * random() ** 1.25;
      const at = new Date(time);
      const date = { year: at.getUTCFullYear(), month: two(at.getUTCMonth() + 1), day: two(at.getUTCDate()) };
      this.kinds[i] = kind;
      this.times[i] = time;
      this.sizes[i] = Math.floor(Math.exp(TYPICAL_SIZE[kind] + nudge(random, 2.1)));
      this.names[i] = makers[kind](random, date);
      this.lower[i] = this.names[i].toLowerCase();
      this.folders[i] = places[place].folder(random, date, this.names[i]);
    }
  }

  /** The files a query finds. Names that start with the first word come first, then the newest. */
  find(query: Query): Uint32Array {
    if (query.empty) return new Uint32Array(0);
    const first: number[] = [];
    const rest: number[] = [];
    const [word] = query.words;
    // One object for all files: making 100,000 of them on each key would be slow.
    const file: Subject = { name: '', folder: '', kind: 'pdf', size: 0, time: 0 };
    for (const i of this.newestFirst) {
      file.name = this.lower[i];
      file.folder = this.folders[i];
      file.kind = KINDS[this.kinds[i]];
      file.size = this.sizes[i];
      file.time = this.times[i];
      if (!query.matches(file)) continue;
      (word && file.name.startsWith(word) ? first : rest).push(i);
    }
    return Uint32Array.from([...first, ...rest]);
  }
}

import { KINDS } from '@/home/library';
import { whole, type Random } from '@/home/random';
import { COMPUTER_FILES, type Computer } from './computer';

/** The first seven kinds make up the bow, red to violet. */
export const COLOURS = KINDS.indexOf('photo') + 1;
/** Lines of names for each kind. */
export const LANES_EACH = 4;
export const LANES = COLOURS * LANES_EACH;
/** Pixels of the picture all names are written on. */
export const LANE_HEIGHT = 48;
export const LANE_LENGTH = 8192;
/** Names start and end on multiples of this, so a lane can be lit in pieces of this size. */
export const PIECE = 8;
/** Between two names. */
const GAP = 56;
/** If a search found that many, at least this part of the names of a kind are ones it found: up close, and beyond. */
const SHOWN = [0.65, 0.3];

export interface Cell {
  lane: number;
  x: number;
  /** With the gap after the name. */
  width: number;
  file: number;
  lit: boolean;
}

/** The names on the bow: real ones from the computer, some of which change for what was found. */
export class Lanes {
  readonly cells: Cell[] = [];
  private readonly byKind: Cell[][] = [];

  constructor(
    private readonly computer: Computer,
    random: Random,
    private readonly measure: (name: string) => number,
  ) {
    const files = Array.from({ length: COLOURS }, (): number[] => []);
    for (let i = 0; i < COMPUTER_FILES; i++) files[computer.kinds[i]].push(i);
    for (let lane = 0; lane < LANES; lane++) {
      const from = files[Math.floor(lane / LANES_EACH)];
      const cells: Cell[] = [];
      for (let x = 0; ;) {
        const file = from[whole(random, from.length)];
        const width = Math.ceil((measure(computer.names[file]) + GAP) / PIECE) * PIECE;
        if (x + width > LANE_LENGTH) break;
        cells.push({ lane, x, width, file, lit: false });
        x += width;
      }
      // What is left over goes between the names, as the end of a lane meets its start.
      const left = LANE_LENGTH - cells[cells.length - 1].x - cells[cells.length - 1].width;
      const each = Math.floor(left / PIECE / cells.length) * PIECE;
      cells.forEach((cell, i) => {
        cell.x += each * i;
        cell.width += each;
      });
      this.cells.push(...cells);
    }
    for (let kind = 0; kind < COLOURS; kind++) {
      const own = this.cells.filter(({ lane }) => Math.floor(lane / LANES_EACH) === kind);
      // In a mixed order, so new names turn up all over the lanes.
      this.byKind.push(
        own.toSorted((a, b) => ((a.x * 7919 + a.lane * 104729) % 8191) - ((b.x * 7919 + b.lane * 104729) % 8191)),
      );
    }
  }

  /**
   * Lights the names that were found. Returns the cells that got another name to have enough of them, which matters
   * most for the ones that are `close`.
   */
  show(found: Uint32Array, close: (cell: Cell) => boolean): Cell[] {
    const { computer, cells, byKind } = this;
    const hit = new Uint8Array(COMPUTER_FILES);
    for (const file of found) hit[file] = 1;
    const written = new Set<number>();
    for (const cell of cells) {
      cell.lit = hit[cell.file] === 1;
      written.add(cell.file);
    }
    const changed: Cell[] = [];
    // The cells of each kind that should get a name that was found, the close ones first.
    const wanting = byKind.map((own) =>
      [own.filter(close), own.filter((cell) => !close(cell))].flatMap((cells, i) => {
        const lit = cells.filter((cell) => cell.lit).length;
        return cells.filter((cell) => !cell.lit).slice(0, Math.max(0, Math.ceil(cells.length * SHOWN[i]) - lit));
      }),
    );
    for (const file of found) {
      if (!wanting.some((cells) => cells.length)) break;
      const cells = wanting[computer.kinds[file]];
      if (!cells.length || written.has(file)) continue;
      const needs = this.measure(computer.names[file]) + GAP / 2;
      const at = cells.findIndex(({ width }) => width >= needs);
      if (at < 0) continue;
      const [cell] = cells.splice(at, 1);
      cell.file = file;
      cell.lit = true;
      changed.push(cell);
    }
    return changed;
  }
}

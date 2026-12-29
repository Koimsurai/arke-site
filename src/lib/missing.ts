/**
 * Functions that browsers from 2022 and before do not have yet, for the ones that show the styles of the site.
 * client.tsx has to import this before anything that uses them.
 */
const LATER: Record<string, (this: unknown[], ...given: never[]) => unknown> = {
  at(place: number) {
    return this[place < 0 ? this.length + place : place];
  },
  findLastIndex(fits: (item: unknown, i: number, all: unknown[]) => unknown) {
    let i = this.length - 1;
    while (i >= 0 && !fits(this[i], i, this)) i--;
    return i;
  },
  toReversed() {
    // oxlint-disable-next-line unicorn/no-array-reverse -- of a copy, and the better one is what is missing
    return [...this].reverse();
  },
  toSorted(order?: (a: unknown, b: unknown) => number) {
    // oxlint-disable-next-line unicorn/no-array-sort -- the same
    return [...this].sort(order);
  },
};

export function addMissing(to: object = Array.prototype): void {
  for (const [name, value] of Object.entries(LATER)) {
    // As the browser's own ones, they do not show up when someone goes through an array with `in`.
    if (!(name in to)) Object.defineProperty(to, name, { value, configurable: true, writable: true });
  }
}

addMissing();

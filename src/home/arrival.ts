/** Milliseconds a row takes to appear, and how much later each next one starts. */
const LENGTH = 420;
const STEP = 45;

/**
 * Style for a row that comes in softly, one after the other from the top. `age` is how many milliseconds ago the first
 * one started: a list that is written again in between goes on where it was. See `arrive` in index.css.
 */
export function arrivalOf(place: number, age: number): string {
  const wait = Math.round(place * STEP - age);
  return wait > -LENGTH ? `;animation:arrive ${LENGTH}ms ${wait}ms ease-out backwards` : '';
}

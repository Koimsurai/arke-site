import type { Outline } from './parse';

/** Empty space between two releases, in changes. */
const GAP = 3;

interface Stretch {
  from: number;
  to: number;
  /** The number of its first change; its others follow. */
  first: number;
  count: number;
}

/** Where every change is on the bow. Angles are clockwise from straight up. */
export interface Arc {
  /** In the order of the outline, so the newest release comes first. */
  releases: Stretch[];
  /** One per change, in the order of the page. */
  angles: Float32Array;
}

/** Spreads the changes over the bow from `-span` to `span`: the first release on the left, the newest on the right. */
export function arcOf(outline: readonly Outline[], span: number): Arc {
  const total = outline.reduce((sum, { kinds }) => sum + kinds.length, 0);
  const step = (2 * span) / (total + GAP * (outline.length - 1));
  const angles = new Float32Array(total);
  let to = span;
  let first = 0;
  const releases = outline.map(({ kinds }) => {
    const from = to - kinds.length * step;
    // The biggest news of a release comes first on the page and first in time, so on the left.
    for (let i = 0; i < kinds.length; i++) angles[first + i] = from + (i + 0.5) * step;
    const stretch = { from, to, first, count: kinds.length };
    first += kinds.length;
    to = from - GAP * step;
    return stretch;
  });
  return { releases, angles };
}

/** How far from a line one can still be to mean it. */
const NEAR = 0.03;

/**
 * The number of the change at an angle, or -1 beyond the ends. Between two releases it is the nearer one, and after a
 * search the nearest of those that were found.
 */
export function changeAt({ releases, angles }: Arc, angle: number, found?: Uint8Array | null): number {
  let best = -1;
  let nearest = NEAR;
  if (found) {
    for (const [i, at] of angles.entries()) {
      const away = Math.abs(at - angle);
      if (!found[i] || away >= nearest) continue;
      nearest = away;
      best = i;
    }
    return best;
  }
  for (const { from, to, first, count } of releases) {
    const away = Math.max(from - angle, angle - to, 0);
    if (away >= nearest) continue;
    nearest = away;
    best = first + Math.min(count - 1, Math.max(0, Math.floor(((angle - from) / (to - from)) * count)));
  }
  return best;
}

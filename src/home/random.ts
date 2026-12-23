export type Random = () => number;

/** A seeded generator (mulberry32): every visitor gets the same files and the same sky. */
export function seededRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T>(random: Random, from: readonly T[]): T => from[Math.floor(random() * from.length)];

/** A bell-shaped amount around zero. */
export const nudge = (random: Random, width: number): number => (random() + random() + random() - 1.5) * width;

export const whole = (random: Random, below: number): number => Math.floor(random() * below);

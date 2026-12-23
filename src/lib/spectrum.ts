/** The colours of the bow from red to violet: those of `spec` in home/shaders.ts, for everything that is not a shader. */
export const SPECTRUM = [
  [230, 71, 55],
  [241, 127, 52],
  [225, 181, 79],
  [111, 176, 108],
  [62, 162, 174],
  [76, 112, 222],
  [141, 87, 196],
] as const;

/** One of its colours: 0 is red, 1 violet. */
export function spectrumAt(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * (SPECTRUM.length - 1);
  const i = Math.min(SPECTRUM.length - 2, Math.floor(x));
  const mix = (channel: 0 | 1 | 2) =>
    Math.round(SPECTRUM[i][channel] + (SPECTRUM[i + 1][channel] - SPECTRUM[i][channel]) * (x - i));
  return `rgb(${mix(0)} ${mix(1)} ${mix(2)})`;
}

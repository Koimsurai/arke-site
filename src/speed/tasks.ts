/**
 * Measured in December 2026 with Arke 0.14 and File Explorer on the same PC, with Microsoft Defender as the only
 * antivirus. How: docs/benchmarks.md in the Arke repository, "With Microsoft Defender alone".
 * `asFolder`: the files go as one folder, so the windows show that folder and not what is in it.
 */
export const TASKS = [
  { id: 'copy', files: 20_034, arke: 7.1, explorer: 41.6, removes: false, asFolder: false },
  { id: 'move', files: 20_000, arke: 7.0, explorer: 19.9, removes: false, asFolder: false },
  { id: 'extract', files: 10_293, arke: 20.8, explorer: 27.7, removes: false, asFolder: false },
  { id: 'erase', files: 20_034, arke: 1.1, explorer: 9.1, removes: true, asFolder: true },
  { id: 'recycleFolder', files: 20_034, arke: 0.1, explorer: 1.5, removes: true, asFolder: true },
  { id: 'recycleFiles', files: 20_000, arke: 26.7, explorer: 43.6, removes: true, asFolder: false },
] as const;

export type Task = (typeof TASKS)[number];

export const RACERS = ['arke', 'explorer'] as const;

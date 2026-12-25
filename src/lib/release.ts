/** The release the download button describes. Update it with each Arke release, and run `pnpm sync:changelog`. */
export const RELEASE = { version: '0.15.0', size: '21 MB' };

/** On GitHub, rounded down and written the way GitHub does. Written here, so no visitor's browser has to ask GitHub. */
export const STARS = '26k';

/** Where the site is. Search engines and link previews want whole addresses. */
export const SITE = 'https://arke.page';

export const LINKS = {
  repository: 'https://github.com/Koimsurai/Arke',
  benchmarks: 'https://github.com/Koimsurai/Arke/blob/main/docs/benchmarks.md#with-microsoft-defender-alone',
  download: 'https://github.com/Koimsurai/Arke/releases/latest',
  discussions: 'https://github.com/Koimsurai/Arke/discussions',
  fakes: 'https://github.com/Koimsurai/Arke/issues/1034',
  license: 'https://github.com/Koimsurai/Arke/blob/main/LICENSE',
};

const LATEST = 'https://github.com/Koimsurai/Arke/releases/latest/download';

export const DOWNLOADS = {
  setup: `${LATEST}/arke-setup.exe`,
  portable: `${LATEST}/arke.exe`,
  setupArm: `${LATEST}/arke-arm64-setup.exe`,
  portableArm: `${LATEST}/arke-arm64.exe`,
  linux: `${LATEST}/install.sh`,
};

/** The release the download button describes. Update it together with each Arke release. */
export const RELEASE = { version: '0.14.2', size: '17 MB' };

export const LINKS = {
  repository: 'https://github.com/Koimsurai/Arke',
  docs: 'https://github.com/Koimsurai/Arke/tree/main/docs',
  benchmarks: 'https://github.com/Koimsurai/Arke/blob/main/docs/benchmarks.md#with-microsoft-defender-alone',
  syntax: 'https://github.com/Koimsurai/Arke/blob/main/docs/search.md',
  changelog: 'https://github.com/Koimsurai/Arke/releases',
  download: 'https://github.com/Koimsurai/Arke/releases/latest',
  fakes: 'https://github.com/Koimsurai/Arke/issues/1034',
  license: 'https://github.com/Koimsurai/Arke/blob/main/LICENSE',
};

const LATEST = 'https://github.com/Koimsurai/Arke/releases/latest/download';

export const DOWNLOADS = {
  setup: `${LATEST}/arke-setup.exe`,
  portable: `${LATEST}/arke.exe`,
  setupArm: `${LATEST}/arke-arm64-setup.exe`,
  portableArm: `${LATEST}/arke-arm64.exe`,
};

import markdown from '@/locales/zh-TW/changelog.md?raw';
import { parseChangelog } from './parse';

/** Every release with all its texts. That is a lot, so the page loads this module when it is needed. */
export const releases = parseChangelog(markdown);

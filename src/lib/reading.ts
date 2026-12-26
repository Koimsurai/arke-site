import type { MouseEvent } from 'react';
import { NEAR_TOP } from '@/stage/marks';

/** What is being read: a section of the text, by its number, and how much of it has gone by. */
interface Reading {
  /** The page that goes on from there. */
  pathname: string;
  section: number;
  share: number;
}

let kept: Reading | null = null;

/** Where the sections that are shown begin, and at last where the text ends, from the top of the view. */
function edges(): { section: number; top: number }[] {
  const text = document.querySelector('.article');
  if (!text) return [];
  const sections = [...text.querySelectorAll(':scope > section, h2[id]')]
    .map((element, section) => ({ element, section }))
    // A search hides releases.
    .filter(({ element }) => element.getClientRects().length)
    .map(({ element, section }) => ({ section, top: element.getBoundingClientRect().top }));
  return [...sections, { section: -1, top: text.getBoundingClientRect().bottom }];
}

/** Remembers what is read for the same page in another language, where everything has another height. */
export function keepReading(pathname: string): void {
  const all = edges();
  const at = all.slice(0, -1).findLastIndex(({ top }) => top <= NEAR_TOP);
  kept = null;
  if (at < 0) return;
  const { section, top } = all[at];
  kept = { pathname, section, share: Math.min(1, (NEAR_TOP - top) / (all[at + 1].top - top)) };
}

/** Whether this page goes on where it was left in another language. */
export const isKept = (): boolean => kept !== null && kept.pathname === location.pathname;

/** Goes there. The whole text has to be on the page. */
export function goOnReading(): void {
  if (!kept || !isKept()) return;
  const { section, share } = kept;
  kept = null;
  const all = edges();
  const at = all.findIndex((edge) => edge.section === section);
  if (at < 0) return;
  const { top } = all[at];
  scrollBy({ top: top + share * (all[at + 1].top - top) - NEAR_TOP, behavior: 'instant' });
}

/** For links to the page one may be on already: they lead to its top then, as on any other site. */
export function toTop(event: MouseEvent<HTMLAnchorElement>): void {
  if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  if (event.currentTarget.href !== location.href) return;
  // The router would open the page again and go back to where it was scrolled to.
  event.preventDefault();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
}

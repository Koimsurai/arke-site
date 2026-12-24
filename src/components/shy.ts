import { isGliding } from '@/stage/glide';

/** How far one scrolls down before the header goes, and up before it comes back. A finger is never quite still. */
const DOWN = 6;
const UP = 14;

/**
 * Takes the header away while one scrolls down, and brings it back as soon as one scrolls up. It is marked with
 * `data-away`, and with `data-over` when it comes back over the page instead of standing at its top.
 */
export function shy(header: HTMLElement, { hiddenAtTop, signal }: { hiddenAtTop: boolean; signal: AbortSignal }): void {
  /** The farthest one has come since the header went or came. */
  let mark = scrollY;

  const set = (away: boolean, y: number) => {
    mark = y;
    if (!away) header.toggleAttribute('data-over', y > 0);
    header.toggleAttribute('data-away', away);
  };
  const look = () => {
    // Some browsers let the page be pulled beyond both of its ends.
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    const away = header.hasAttribute('data-away');
    if (y < 1) set(hiddenAtTop, 0);
    else if (header.querySelector('[aria-expanded="true"]')) mark = y;
    // The page goes somewhere by itself: nobody is looking for the header.
    else if (isGliding()) set(true, y);
    else if (away) {
      mark = Math.max(mark, y);
      if (y < mark - UP) set(false, y);
    } else {
      mark = Math.min(mark, y);
      if (y > mark + DOWN) set(true, y);
    }
  };
  addEventListener('scroll', look, { signal, passive: true });
}

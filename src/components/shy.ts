import { isGliding } from '@/stage/glide';

/** How far one scrolls down before the header goes, and up before it comes back. A finger is never quite still. */
const DOWN = 6;
const UP = 14;

/** How high the header is. */
const HEIGHT = 64;

/** How far down the first page is completely dark behind the header. On a phone the title comes up between the links. */
const darkFrom = () => (innerWidth < 900 ? 72 : 160);

/**
 * Takes the header away while one scrolls down, and brings it back as soon as one scrolls up. It is marked with
 * `data-away`, and with `data-over` when it comes back over the page instead of standing at its top.
 *
 * On the first page (`home`) the same links lie in the sky, in the same place. On the way up the dark behind the header
 * fades with the scrolling (`--over`), and at the top the links in the sky take over (`data-away="sky"`).
 */
export function shy(header: HTMLElement, { home, signal }: { home: boolean; signal: AbortSignal }): void {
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
    if (home) {
      header.style.setProperty('--over', Math.min(1, y / darkFrom()).toFixed(3));
      if (y >= HEIGHT && header.dataset.away === 'sky') header.dataset.away = '';
    }
    const away = header.hasAttribute('data-away');
    if (y < 1) {
      set(home, 0);
      if (home) header.dataset.away = 'sky';
    }
    // Close to the top there would be two of every link: whichever is there stays.
    else if (home && y < HEIGHT) mark = y;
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

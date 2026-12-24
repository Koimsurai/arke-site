import { mix } from './shape';
import { stageNow } from './current';

/** Up to this many screens away one can watch the page go by. */
const NEAR = 1.6;
/** Screens at both ends of a longer way. What is between them is skipped while the text is dark. */
const RUN = 0.45;
const OUT = 190;
const IN = 520;

const easeBoth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const easeIn = (t: number) => t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

let stop: AbortController | null = null;

/** Whether the page is on its way to a section. */
export const isGliding = (): boolean => !!stop && !stop.signal.aborted;

/**
 * Takes the visitor to a section. A near one glides into view. For a far one the text goes out while the page starts
 * to move and comes back while it slows down, as nobody can read what is in between.
 */
export async function glideTo(section: HTMLElement, text: HTMLElement): Promise<void> {
  stop?.abort();
  const life = new AbortController();
  stop = life;
  const { signal } = life;
  // Whoever takes hold of the page has it.
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    addEventListener(type, () => life.abort(), { signal, passive: true });
  }

  const goal = () => {
    const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const end = document.documentElement.scrollHeight - innerHeight;
    return Math.min(end, Math.max(0, section.getBoundingClientRect().top + scrollY - margin));
  };
  const run = (from: number, to: () => number, duration: number, ease: (t: number) => number) =>
    new Promise<void>((resolve) => {
      let start = 0;
      let placed = NaN;
      const step = (now: number) => {
        // The bar at the side moves the page without any of the events above.
        if (Math.abs(scrollY - placed) > 2) life.abort();
        if (signal.aborted) {
          resolve();
          return;
        }
        start ||= now;
        const t = Math.min(1, (now - start) / duration);
        scrollTo({ top: mix(from, to(), ease(t)), behavior: 'instant' });
        placed = scrollY;
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });

  const way = goal() - scrollY;
  const screens = Math.abs(way) / innerHeight;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) scrollTo({ top: goal(), behavior: 'instant' });
  else if (screens <= NEAR) await run(scrollY, goal, 380 + 330 * screens, easeBoth);
  else {
    const lead = Math.sign(way) * RUN * innerHeight;
    const from = scrollY;
    const out = text.animate({ opacity: 0 }, { duration: OUT, easing: 'ease-in', fill: 'forwards' });
    await run(from, () => from + lead * 0.6, OUT, easeIn);
    if (!signal.aborted) {
      stageNow()?.go();
      const back = text.animate({ opacity: [0, 1] }, { duration: IN * 0.8, easing: 'ease-out' });
      out.cancel();
      await run(goal() - lead, goal, IN, easeOut);
      back.finish();
    }
    out.cancel();
  }
  life.abort();
}

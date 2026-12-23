import { stopsOf } from '@/stage/marks';

interface Options {
  /**
   * Around everything: the name of the section one is in gets the class `on`, wherever it is listed. It also says
   * whether the page is scrolled.
   */
  root: HTMLElement;
  /** The list of the sections. It gets the place of that name, for the line beside it. */
  list: HTMLElement;
  text: HTMLElement;
  signal: AbortSignal;
}

/** Marks the section one is reading in the table of contents. */
export function follow({ root, list, text, signal }: Options): void {
  const names = [...list.querySelectorAll<HTMLElement>('[data-id]')];
  let stops: number[] = [];
  let current = -1;

  const mark = () => {
    root.toggleAttribute('data-scrolled', scrollY > 1);
    // What comes before the first section is short, and that section is in view then.
    const index = Math.max(
      0,
      stops.findLastIndex((stop) => stop <= scrollY + 1),
    );
    if (index === current || !names.length) return;
    current = index;
    const { dataset, offsetTop, offsetHeight } = names[index];
    list.style.setProperty('--at', `${offsetTop}px`);
    list.style.setProperty('--tall', `${offsetHeight}px`);
    for (const name of root.querySelectorAll<HTMLElement>('[data-id]')) {
      name.classList.toggle('on', name.dataset.id === dataset.id);
    }
  };
  const measure = () => {
    const tops = names.map(({ dataset }) => {
      const section = document.getElementById(dataset.id ?? '');
      return section ? section.getBoundingClientRect().top + scrollY : 0;
    });
    stops = stopsOf(tops, Math.max(1, document.documentElement.scrollHeight - innerHeight));
    current = -1;
    mark();
  };

  const sizes = new ResizeObserver(measure);
  sizes.observe(text);
  addEventListener('resize', measure, { signal });
  addEventListener('scroll', mark, { signal, passive: true });
  signal.addEventListener('abort', () => sizes.disconnect());
  measure();
}

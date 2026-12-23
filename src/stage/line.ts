import { between, stopsOf } from './marks';
import { lineShape, type Shape } from './shape';
import type { Scene, Stage } from './stage';

interface Options {
  stage: Stage;
  /**
   * Around everything: the name of the section one is in gets the class `on`, wherever it is listed. It also says
   * whether the page is scrolled.
   */
  root: HTMLElement;
  /** The list of the sections. The bow is the line on its left, as long as there is room for the list. */
  list: HTMLElement;
  /** What it lies under otherwise, over the whole width: the first of these that can be seen. */
  bars: readonly HTMLElement[];
  text: HTMLElement;
  signal: AbortSignal;
}

/** From the line to the names. */
const BESIDE = 17;

/** The bow in the documentation, where one looks things up: no more than a thin line that shows how far one is. */
export class Line implements Scene {
  private ids: string[] = [];
  private stops: number[] = [];
  private places: number[] = [];
  private end = 1;
  private current = -1;

  constructor(private readonly options: Options) {
    const { text, signal } = options;
    const sizes = new ResizeObserver(() => this.measure());
    sizes.observe(text);
    addEventListener('resize', () => this.measure(), { signal });
    signal.addEventListener('abort', () => sizes.disconnect());
    this.measure();
  }

  private measure() {
    const { list, stage } = this.options;
    const names = [...list.querySelectorAll<HTMLElement>('[data-id]')];
    const box = list.getBoundingClientRect();
    this.end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    this.ids = names.map(({ dataset }) => dataset.id ?? '');
    const tops = this.ids.map((id) => {
      const section = document.getElementById(id);
      return section ? section.getBoundingClientRect().top + scrollY : 0;
    });
    this.stops = stopsOf(tops, this.end);
    this.places = names.map((name) => {
      const { top, height } = name.getBoundingClientRect();
      return box.height ? (top + height / 2 - box.top) / box.height : 0;
    });
    this.current = -1;
    stage.wake();
  }

  shape(): Shape {
    const { list, bars, stage } = this.options;
    const { left, top, height } = list.getBoundingClientRect();
    if (height) return lineShape(left - BESIDE, top, height, true);
    const under = bars.map((bar) => bar.getBoundingClientRect()).find((bar) => bar.height > 0);
    return lineShape(0, under?.bottom ?? 0, stage.width, false);
  }

  read(): number {
    if (!this.places.length || !this.options.list.clientHeight) return Math.min(1, scrollY / this.end);
    return between([0, ...this.stops, this.end + 1], [this.places[0], ...this.places, 1], scrollY + 1);
  }

  draw(): boolean {
    this.options.root.toggleAttribute('data-scrolled', scrollY > 1);
    // What comes before the first section is short, and that section is in view then.
    const index = Math.max(
      0,
      this.stops.findLastIndex((stop) => stop <= scrollY + 1),
    );
    if (index !== this.current) {
      this.current = index;
      const id = this.ids[index];
      for (const name of this.options.root.querySelectorAll<HTMLElement>('[data-id]')) {
        name.classList.toggle('on', name.dataset.id === id);
      }
    }
    return true;
  }
}

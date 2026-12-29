import { find, listenUntil, newest } from '@/home/dom';
import type { Rect } from '@/home/geometry';
import { Pacer } from '@/home/pacer';
import { seconds } from '@/home/sky';
import { graphicsAwake } from '@/home/wake';
import { courseThrough, type Eye } from './course';
import { Strands, type Moment } from './strands';

/** The button at the end of the bow, as large as download.css makes it. */
export const EYE: Omit<Eye, 'x' | 'y'> = { half: 86, height: 31, tip: 92 };

interface Setup {
  section: HTMLElement;
  /** What the bow is hidden behind, if anything. */
  window?: HTMLElement;
  signal: AbortSignal;
  /** What it looks like now. `points` is its way, in case that matters. */
  moment: (now: number, points: Float32Array) => Omit<Moment, 'time'>;
}

/** Where an element is on the page. */
function onPage(element: Element): Rect {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left, y: top + scrollY, width, height };
}

let course: Float32Array = new Float32Array(0);

/** The way of the bow on the first page as it was last laid out. */
export const currentCourse = (): Float32Array => course;

/** The bow behind one of the last two screens. Both measure the same way, so the two pictures fit together. */
export class Backdrop {
  private strands: Strands | null = null;
  private points: Float32Array = new Float32Array(0);
  private readonly canvas: HTMLCanvasElement;
  private readonly pacer = new Pacer();
  private frame = 0;
  private visible = false;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private readonly setup: Setup) {
    const { section, signal } = setup;
    this.canvas = find<HTMLCanvasElement>(section, 'canvas');
    void graphicsAwake().then(() => {
      if (signal.aborted) return;
      this.strands = Strands.create(this.canvas, signal);
      section.classList.toggle('flat', !this.strands);
      this.layout();
    });
    this.pacer.rest(signal);
    listenUntil(signal)(window, 'resize', () => this.layout());
    const drawn = new IntersectionObserver(
      newest((entry) => {
        this.visible = entry.intersectionRatio > 0;
        this.redraw();
      }),
      { threshold: [0, 0.0001] },
    );
    drawn.observe(this.canvas);
    // Anything above that changes its height moves the bow too.
    const sizes = new ResizeObserver(() => this.layout());
    for (const element of [section, document.body, find(document, '[data-photo-frame]')]) sizes.observe(element);
    // The title above the button gets its height from its font.
    void document.fonts.ready.then(() => signal.aborted || this.layout());
    signal.addEventListener('abort', () => {
      drawn.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(this.frame);
    });
  }

  /** Something has changed. */
  redraw() {
    this.pacer.wake();
    this.next();
  }

  /** Asks for a new picture. Without motion there is only one when something changed. */
  private next() {
    if (!this.frame && this.visible && this.strands) this.frame = requestAnimationFrame((time) => this.draw(time));
  }

  private layout() {
    const { section, window: panel } = this.setup;
    const [end, photo] = ['[data-bow-end]', '[data-photo-frame]'].map((place) => document.querySelector(place));
    // They are the first to go when the visitor leaves for another page.
    if (!this.strands || !end || !photo) return;
    const { width, height } = this.canvas.getBoundingClientRect();
    const button = onPage(end);
    // On phones the button is a little smaller.
    const scale = button.width / 2 / (EYE.half + EYE.tip);
    const eye = {
      x: button.x + button.width / 2,
      y: button.y + button.height / 2,
      half: EYE.half * scale,
      height: EYE.height * scale,
      tip: EYE.tip * scale,
    };
    this.points = courseThrough(onPage(photo), eye, width);
    course = this.points;
    const { y: top } = onPage(section);
    const behind = panel ? onPage(panel) : { x: 0, y: top, width: 0, height: 0 };
    this.strands.resize(width, height, { points: this.points, top, window: { ...behind, y: behind.y - top } });
    this.redraw();
  }

  private draw(frame: number) {
    this.frame = 0;
    const { strands } = this;
    if (!strands || !this.visible) return;
    if (!strands.ready || !this.pacer.due(frame, this.reduced)) {
      this.next();
      return;
    }
    const now = seconds();
    if (strands.sharpness.lower(now)) this.layout();
    const moment = { ...this.setup.moment(now, this.points), time: this.reduced ? 0 : now };
    strands.sharpness.measure(() => strands.draw(moment));
    if (!this.reduced) this.next();
  }
}

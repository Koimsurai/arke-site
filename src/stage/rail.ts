import { aside } from './journey';
import { between, covers, NEAR_TOP, spread, stopsOf } from './marks';
import { archShape, clamp, isNarrow, mix, pointOn, railShape, smooth, type Shape } from './shape';
import type { Moment, Scene, Stage } from './stage';

/** Space above the bow in the box it stands in: the version numbers, and some of its light. */
const ABOVE = 98;
/** The part of a screen that is scrolled while it comes in from the side. */
const COMING = 0.26;
/** From the bow to the names. */
const BESIDE = 18;

interface Mark {
  id: string;
  name: HTMLElement;
  minor: boolean;
  /** Its place on the bow now, and where it goes. */
  at: number;
  goal: number;
  light: number;
}

interface Options {
  stage: Stage;
  root: HTMLElement;
  text: HTMLElement;
  /** Where the bow stands before the text begins. */
  sky: HTMLElement;
  /** Tells where every section begins on the bow. */
  onPlaces?: (places: ReadonlyMap<string, number>) => void;
  signal: AbortSignal;
}

/** The bow as a table of contents: how far down it one is, is how far one has read. */
export class Rail implements Scene {
  private marks: Mark[] = [];
  private stops: number[] = [];
  /** On the page, in pixels. */
  private start = 0;
  private end = 0;
  private right = 0;
  private arch = { centre: 0, ground: 0, radius: 1 };
  private crowded = false;
  private current = -2;
  private hovered = false;
  private hover = 0;
  /** How much of the names and marks is there yet. */
  private named = 0;

  constructor(private readonly options: Options) {
    const { root, text, signal, stage } = options;
    const sizes = new ResizeObserver(() => this.measure());
    sizes.observe(text);
    addEventListener('resize', () => this.measure(), { signal });
    const point = (over: boolean) => () => {
      this.hovered = over;
      stage.wake();
    };
    const nav = root.querySelector('nav');
    nav?.addEventListener('pointerover', point(true), { signal });
    nav?.addEventListener('pointerout', point(false), { signal });
    signal.addEventListener('abort', () => sizes.disconnect());
    this.rename();
  }

  /** The names have changed. Those that stay move to their new places. */
  rename() {
    const known = new Map(this.marks.map((mark) => [mark.id, mark]));
    this.marks = [...this.options.root.querySelectorAll<HTMLElement>('[data-id]')].map((name) => {
      const id = name.dataset.id ?? '';
      const { at, light } = known.get(id) ?? { at: -1, light: 0 };
      return { id, name, minor: 'minor' in name.dataset, at, goal: 0, light };
    });
    this.measure();
  }

  private measure() {
    const { text, sky, stage, root, onPlaces } = this.options;
    // Nothing has a size any more when the visitor leaves for another page, and the bow would jump into the corner.
    if (!sky.isConnected) return;
    const { width, height } = stage;
    const box = text.getBoundingClientRect();
    this.right = box.right;
    this.start = box.top + scrollY;
    this.end = document.documentElement.scrollHeight - innerHeight;
    const over = sky.getBoundingClientRect();
    this.arch = {
      centre: over.left + over.width / 2,
      ground: over.bottom + scrollY,
      radius: Math.max(1, over.height - ABOVE),
    };
    const tops = this.marks.map(({ id }) => {
      const section = document.getElementById(id);
      return section ? section.getBoundingClientRect().top + scrollY : this.start;
    });
    this.stops = stopsOf(tops, this.end);
    const { at, crowded } = spread(
      tops.map((top) => (top - this.start) / Math.max(1, box.height)),
      this.marks.map(({ minor }) => minor),
      railShape(this.right, width, height).length,
    );
    this.crowded = crowded;
    this.marks.forEach((mark, i) => {
      mark.goal = at[i];
      if (mark.at < 0) mark.at = at[i];
    });
    onPlaces?.(new Map(this.marks.map(({ id, goal }) => [id, goal])));
    root.classList.toggle('narrow', isNarrow(width));
    this.current = -2;
    stage.wake();
  }

  shape(): Shape {
    const { width, height } = this.options.stage;
    const { centre, ground, radius } = this.arch;
    // Over the title it goes away with the page. Then it comes in from the side, along with the text it belongs to.
    if (scrollY < ground) return archShape(centre, ground - scrollY, radius);
    const come = clamp((scrollY - ground) / (height * COMING));
    return aside(railShape(this.right, width, height), (1 - come) ** 2, width);
  }

  read(): number {
    const places = [0, ...this.marks.map(({ goal }) => goal), 1];
    // Positions on a scaled screen are not whole numbers.
    return between([Math.max(0, this.start - NEAR_TOP), ...this.stops, this.end], places, scrollY + 1);
  }

  draw({ context, shape, step, read, grown, light }: Moment): boolean {
    const { root, stage } = this.options;
    const index = this.stops.findLastIndex((stop) => stop <= scrollY + 1);
    if (index !== this.current) this.turnTo(index);
    const beside = shape.roll * light;
    // On its way out of a text it does not show what the next page has to say there.
    const here = this.shape().roll;
    const named = Math.abs(here - this.named) < 0.01 ? here : mix(this.named, here, 1 - Math.exp(-step * 6));
    this.named = named;
    const narrow = isNarrow(stage.width);
    root.classList.toggle('beside', beside > 0.5);

    const follow = 1 - Math.exp(-step * 10);
    const rests = Math.abs(this.hover - Number(this.hovered)) < 0.01;
    let settled = rests && named === here;
    this.hover = rests ? Number(this.hovered) : mix(this.hover, Number(this.hovered), follow);
    this.marks.forEach((mark, i) => {
      if (Math.abs(mark.goal - mark.at) < 0.0003) mark.at = mark.goal;
      else {
        mark.at = mix(mark.at, mark.goal, follow);
        settled = false;
      }
      const goal = mark.name.classList.contains('unnamed') ? 0 : i === index ? 1 : this.dim(mark, read, shape);
      if (Math.abs(goal - mark.light) < 0.004) mark.light = goal;
      else {
        mark.light = mix(mark.light, goal, follow);
        settled = false;
      }
      this.place(mark, shape, narrow, beside * named * smooth(mark.at, mark.at + 0.15, grown * 1.2));
    });
    if (beside > 0) this.ticks(context, shape, index, read, grown, beside);
    return settled;
  }

  /** Names far from where one is reading step back, unless one looks for something. */
  private dim({ at }: Mark, read: number, { length }: Shape): number {
    return mix(mix(0.72, 0.38, smooth(50, 300, Math.abs(at - read) * length)), 0.86, this.hover);
  }

  private place({ name, at, light }: Mark, shape: Shape, narrow: boolean, beside: number) {
    const { style } = name;
    if (narrow) {
      style.transform = style.maxWidth = style.opacity = '';
      return;
    }
    const { x, y } = pointOn(shape, at, -BESIDE);
    style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translateY(-50%)`;
    style.maxWidth = `${Math.max(80, this.options.stage.width - x - 16).toFixed(0)}px`;
    style.opacity = (light * beside).toFixed(3);
  }

  private turnTo(index: number) {
    this.current = index;
    const { length } = railShape(this.right, this.options.stage.width, this.options.stage.height);
    const here = this.marks.at(Math.max(0, index));
    this.marks.forEach((mark, i) => {
      mark.name.classList.toggle('on', i === index);
      // Without room, a small one is only named while it is read, in place of the names it would cover.
      const hidden = mark.minor || (here?.minor === true && covers(mark.goal, here.goal, length));
      mark.name.classList.toggle('unnamed', this.crowded && i !== index && hidden);
    });
  }

  private ticks(
    context: CanvasRenderingContext2D,
    shape: Shape,
    index: number,
    read: number,
    grown: number,
    beside: number,
  ) {
    const narrow = isNarrow(this.options.stage.width);
    context.lineWidth = 1;
    context.strokeStyle = 'rgb(241 239 233)';
    this.marks.forEach(({ at, minor }, i) => {
      if (at > grown) return;
      const inner = pointOn(shape, at, minor ? -4 : -8);
      const outer = pointOn(shape, at, narrow ? 0 : 3);
      context.globalAlpha = beside * this.named * (i === index ? 1 : mix(0.7, 0.34, smooth(-0.01, 0.01, at - read)));
      context.beginPath();
      context.moveTo(inner.x, inner.y);
      context.lineTo(outer.x, outer.y);
      context.stroke();
    });

    // The small light is where one is.
    const { x, y } = pointOn(shape, clamp(Math.min(read, grown)));
    const glow = context.createRadialGradient(x, y, 0, x, y, 13);
    glow.addColorStop(0, 'rgb(255 246 228 / 0.6)');
    glow.addColorStop(1, 'rgb(255 246 228 / 0)');
    context.globalAlpha = beside;
    context.fillStyle = glow;
    context.fillRect(x - 13, y - 13, 26, 26);
    context.fillStyle = '#fffaf0';
    context.beginPath();
    context.arc(x, y, 2.4, 0, 2 * Math.PI);
    context.fill();
    context.globalAlpha = 1;
  }
}

import { Pacer } from '@/home/pacer';
import { seededRandom } from '@/home/random';
import { SPECTRUM, spectrumAt } from '@/lib/spectrum';
import { Journey } from './journey';
import { angleAt, circleOf, clamp, mix, pointOn, skyShape, smooth, type Circle, type Shape } from './shape';
import { drawSilk } from './silk';

/** Seconds the bow takes to appear on the first page that has it. */
const GROWTH = 1.5;
/** Seconds the bow of the first page takes to appear, see home/sky.ts. */
const SKY_INTRO = 3.3;
/** Seconds after scrolling in which every frame counts. */
const LIVELY = 0.4;
/** Frames that go by before the first picture. */
const WARM = 3;

export interface Moment {
  context: CanvasRenderingContext2D;
  shape: Shape;
  circle: Circle;
  /** Seconds. */
  now: number;
  step: number;
  /** How much of the bow is there yet. */
  grown: number;
  /** How far the text is read, as a place along the bow. It glides after the page. */
  read: number;
  /** How strong it is to be drawn. */
  light: number;
}

/** What a page wants from the bow. */
export interface Scene {
  /** Null where there is none. */
  shape: () => Shape | null;
  read: () => number;
  /** Draws what belongs to it on the bow. True when nothing moves any more. */
  draw: (moment: Moment) => boolean;
}

/** Another way to draw the band than with strands. */
export interface Texture {
  draw: (moment: Moment) => boolean;
}

/** Every strand starts and ends somewhere else, and is brighter in some places. */
const random = seededRandom(27);
const STRANDS = Array.from({ length: 13 }, () => {
  const from = -0.04 - 0.24 * random();
  const to = 1.04 + 0.24 * random();
  const pieces: { from: number; to: number; light: number }[] = [];
  for (let at = from; at < to;) {
    const next = Math.min(to, at + 0.06 + 0.24 * random());
    pieces.push({ from: at, to: next, light: 0.35 + 0.65 * random() });
    at = next;
  }
  return pieces;
});

/** For pages without a bow. */
const NOWHERE: Scene = { shape: () => null, read: () => 0, draw: () => true };

/**
 * The one bow of all pages but the first. Every page says where it wants it, and it goes there from wherever it is, be
 * it the sky of the first page, over the changelog or beside a text: see journey.ts.
 */
export class Stage {
  /** The lines across the bow, once the changelog has brought them. */
  texture: Texture | null = null;
  private readonly context: CanvasRenderingContext2D | null;
  private readonly pacer = new Pacer();
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private scene: Scene | null = null;
  /** What was drawn last, or where the first page has its own. Null when it is out of the view. */
  private shown: Shape | null = null;
  /** Whether there was a picture before, so that the next one has to follow from it. */
  private begun = false;
  private journey: Journey | null = null;
  /** Who wants to know when it has arrived. */
  private readonly waiting: (() => void)[] = [];
  private born = 0;
  private read = 0;
  private light = 1;
  private last = 0;
  private livelyUntil = 0;
  private frame = 0;
  private warm = 0;
  /** On the first page the bow is only there until the real one is. */
  private home = false;
  private skyThere = false;
  /** Takes a picture of the sky. The first page brings this along while it has one. */
  photograph: (() => HTMLCanvasElement) | null = null;
  private picture: HTMLCanvasElement | null = null;
  /** Seconds since the bow of the first page appeared. The first page brings this along while it has one. */
  skyAge: (() => number) | null = null;
  /** When that was, for the bow here: the light goes on wandering over it from where it was. */
  private wound = performance.now() / 1000 - SKY_INTRO;
  /** Of the canvas. Asking it again after every change to the page is slow. */
  width = 0;
  height = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    signal: AbortSignal,
  ) {
    const context = canvas.getContext('2d');
    // Browsers from before 2022 cannot paint it, and get their pages without a bow.
    this.context = context && 'createConicGradient' in context ? context : null;
    this.pacer.rest(signal);
    addEventListener(
      'scroll',
      () => {
        this.livelyUntil = performance.now() / 1000 + LIVELY;
        this.wake();
      },
      { signal, passive: true },
    );
    // The observer only comes after the first frame, which would lose the warm-up.
    this.resize();
    const sizes = new ResizeObserver(() => this.resize());
    sizes.observe(canvas);
    // Before the pages hear of it, which ask for the size.
    addEventListener('resize', () => this.resize(), { signal });
    signal.addEventListener('abort', () => {
      sizes.disconnect();
      cancelAnimationFrame(this.frame);
    });
  }

  /** Seconds since the bow of the first page appeared, or would have. */
  get clock(): number {
    return performance.now() / 1000 - this.wound;
  }

  /** A page takes over the bow. */
  enter(scene: Scene) {
    this.home = false;
    this.canvas.classList.remove('home');
    this.scene = scene;
    this.go();
  }

  /** A page without a bow. */
  leave() {
    this.enter(NOWHERE);
  }

  /** The first page draws a bow of its own. This one waits in the same place. */
  enterHome() {
    this.home = true;
    this.skyThere = false;
    this.canvas.classList.add('home');
    this.scene = {
      shape: () => skyShape(this.width, this.height, scrollY),
      read: () => 0,
      draw: () => true,
    };
    // With a picture of the sky nobody has to stand in for it.
    if (this.begun && !this.picture) {
      this.go();
      return;
    }
    this.journey = null;
    this.light = 0;
    this.skyThere = true;
    // Whoever goes on from here has seen it grow.
    this.born = -GROWTH;
    // Nothing to see, but the warm-up is done before anyone goes on.
    this.wake();
  }

  /** Whether the first page has to begin with a bow that is already there. */
  get arriving(): boolean {
    return this.home && !this.skyThere;
  }

  /** How much of the bow of the first page is still missing, as this one is there in its place. */
  get standsIn(): number {
    return this.home ? smooth(0, 1, this.light) : 0;
  }

  /** The first page has its own bow now. */
  skyShown() {
    this.skyThere = true;
    this.wake();
  }

  /** Resolves once the bow is where it belongs, which is the time for work that takes longer than a frame. */
  still(): Promise<void> {
    return new Promise((resolve) => {
      if (this.journey) this.waiting.push(resolve);
      else resolve();
    });
  }

  /** Before a page goes: `stays` when the first page only changes its language, which its sky should not notice. */
  keepSky(stays: boolean) {
    this.picture = stays && this.skyThere ? (this.photograph?.() ?? null) : null;
  }

  /** The sky as it was in the other language. */
  takeSky(): HTMLCanvasElement | null {
    const { picture } = this;
    this.picture = null;
    return picture;
  }

  /** Before a page goes: remembers where the bow of the first page is right now. */
  hold(shape: () => Shape) {
    if (!this.home || !this.skyThere) return;
    this.shown = shape();
    this.begun = true;
    this.wound = performance.now() / 1000 - Math.max(SKY_INTRO, this.skyAge?.() ?? 0);
  }

  /** From where it is to where it belongs now. To be called when the page jumps, so that it does not jump along. */
  go() {
    if (this.begun && !this.reduced) this.journey = new Journey(this.shown);
    this.wake();
  }

  /** Looks something up on the bow as it is right now. */
  at(find: (shape: Shape) => number): number {
    return this.shown?.roll === 0 ? find(this.shown) : -1;
  }

  /** Asks for a new picture. */
  wake() {
    if (!this.frame && this.scene) this.frame = requestAnimationFrame((time) => this.draw(time / 1000));
  }

  private resize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const [width, height] = [Math.round(this.width * ratio), Math.round(this.height * ratio)];
    // Even the same size again would throw away what was just painted.
    if (width === this.canvas.width && height === this.canvas.height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.wake();
  }

  private draw(now: number) {
    this.frame = 0;
    const { context, scene, reduced } = this;
    if (!context || !scene) return;
    if (!this.pacer.due(now * 1000, reduced || !!this.journey || now < this.livelyUntil)) {
      this.wake();
      return;
    }
    const step = Math.min(0.05, Math.max(0, now - this.last));
    this.last = now;
    if (this.warm < WARM) {
      if (this.warm++ === 0) this.warmUp(context);
      this.wake();
      return;
    }

    // Drawing the new page takes a moment. A step is short, so that does not eat the beginning of the movement.
    const place = scene.shape();
    const { shape, done } = this.journey?.go(step, place, this.width) ?? { shape: place, done: true };
    if (done) {
      this.journey = null;
      for (const go of this.waiting.splice(0)) go();
    }
    this.shown = shape;
    this.begun = true;

    const goal = scene.read();
    this.read = reduced || Math.abs(goal - this.read) < 0.0004 ? goal : mix(this.read, goal, 1 - Math.exp(-step * 12));
    const lit = this.home && this.skyThere && done ? 0 : 1;
    this.light = reduced ? lit : clamp(this.light + Math.sign(lit - this.light) * (step / (lit ? 0.3 : 0.7)), 0, 1);

    context.clearRect(0, 0, this.width, this.height);
    if (this.home && this.light === 0) return;
    if (!shape) {
      // It comes into the view as a whole then.
      this.born = -GROWTH;
      if (!done) this.wake();
      return;
    }
    this.born ||= now;
    const grown = reduced ? 1 : 1 - (1 - clamp((now - this.born) / GROWTH)) ** 3;
    const moment = {
      context,
      shape,
      circle: circleOf(shape),
      now,
      step: reduced ? Infinity : step,
      grown,
      read: this.read,
      light: smooth(0, 1, this.light),
    };
    this.glow(moment);
    // Beside a text the lines are too far apart to be a bow by themselves.
    const band = { ...moment, light: moment.light * (1 - shape.lines * (1 - 0.6 * shape.roll)) };
    if (shape.roll) this.strands(band);
    else this.silk(band);
    const calm = shape.lines > 0 && this.texture ? this.texture.draw(moment) : true;
    this.fade(moment);
    const settled = scene.draw(moment);
    const still = done && grown === 1 && goal === this.read && this.light === lit && settled && calm;
    if (!still && !reduced) this.wake();
  }

  /**
   * The graphics driver has to learn every way of painting when it is first used, and for that the page stands still
   * for a tenth of a second each. So all of them are used once before anything moves, and wiped away in the same frame.
   */
  private warmUp(context: CanvasRenderingContext2D) {
    // What is not see-through at all is painted in another way.
    for (const strength of [1, 0.5]) this.paintAll(context, strength);
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'destination-in';
    context.fillStyle = 'rgb(0 0 0 / 0.004)';
    context.fillRect(0, 0, this.width, this.height);
    context.globalCompositeOperation = 'source-over';
  }

  private paintAll(context: CanvasRenderingContext2D, strength: number) {
    const shape = skyShape(this.width, this.height);
    const circle = circleOf(shape);
    const moment = { context, shape, circle, now: 0, step: 0, grown: strength, read: 0.5, light: strength };
    this.glow(moment);
    this.strands(moment);
    this.silk(moment);

    // The lines across the bow and their numbers, see changelog/lines.ts.
    const across = context.createRadialGradient(
      circle.x,
      circle.y,
      circle.radius,
      circle.x,
      circle.y,
      2 * circle.radius,
    );
    for (let i = 0; i <= 12; i++) across.addColorStop(i / 12, spectrumAt(i / 12));
    context.globalAlpha = strength;
    context.strokeStyle = across;
    context.lineWidth = 0.7;
    // A single one is painted in another way than a few, and so are many.
    for (const count of [1, 5, 1000]) {
      const lines = new Path2D();
      for (let i = 0; i < count; i++) {
        const place = (i + 0.3) / count;
        const [from, to] = [pointOn(shape, place), pointOn(shape, place, shape.wide)];
        lines.moveTo(from.x, from.y);
        lines.lineTo(to.x, to.y);
      }
      context.stroke(lines);
    }

    // The light where one reads, see rail.ts. It is hardly ever right on the pixels.
    const { x, y } = pointOn(shape, 0.47);
    const light = context.createRadialGradient(x, y, 0, x, y, 13);
    light.addColorStop(0, 'rgb(255 246 228 / 0.6)');
    light.addColorStop(1, 'rgb(255 246 228 / 0)');
    context.fillStyle = light;
    context.fillRect(x - 13, y - 13, 26, 26);
    context.fillStyle = '#fffaf0';
    context.beginPath();
    context.arc(x, y, 2.4, 0, 2 * Math.PI);
    context.fill();
    context.save();
    context.translate(x, y);
    context.rotate(0.5);
    for (const size of [15, 58, 72]) {
      context.font = `400 ${size}px "Instrument Serif", serif`;
      context.fillText('0.123456789', 0, 0);
    }
    context.restore();
    this.fade(moment);
  }

  /** The soft light around the band. */
  private glow({ context, shape, circle, light, grown }: Moment) {
    const { wide, roll } = shape;
    const reach = wide * 0.9;
    const low = Math.max(0, circle.radius - reach);
    const high = circle.radius + wide + reach;
    const paint = context.createRadialGradient(circle.x, circle.y, low, circle.x, circle.y, high);
    const strength = 0.13 * mix(1, 0.45, roll) * light;
    for (let i = 0; i <= 24; i++) {
      const r = low + ((high - low) * i) / 24 - circle.radius;
      const beside = clamp(Math.max(-r, r - wide) / reach);
      const [red, green, blue] = SPECTRUM[Math.round(clamp(r / wide) * (SPECTRUM.length - 1))];
      paint.addColorStop(i / 24, `rgb(${red} ${green} ${blue} / ${(strength * (1 - beside) ** 2.4).toFixed(4)})`);
    }
    context.globalAlpha = grown;
    context.strokeStyle = paint;
    context.lineWidth = high - low;
    context.beginPath();
    context.arc(
      circle.x,
      circle.y,
      (low + high) / 2,
      angleAt(shape, 1.3) - Math.PI / 2,
      angleAt(shape, -0.3) - Math.PI / 2,
    );
    context.stroke();
  }

  /** In the sky it looks like the one of the first page. */
  private silk({ context, shape, circle, light, grown }: Moment) {
    if (light * grown === 0) return;
    const sky = skyShape(this.width, this.height);
    context.globalAlpha = light * grown;
    drawSilk(context, shape, circle, sky.length * sky.bend, this.reduced ? 0 : this.clock);
  }

  private strands({ context, shape, circle, light, read, grown }: Moment) {
    const pitch = shape.wide / (STRANDS.length - 1);
    const unread = mix(0.95, 0.38, shape.roll);
    const stroke = (radius: number, from: number, to: number) => {
      if (to <= from) return;
      context.beginPath();
      const [start, end] = [angleAt(shape, to), angleAt(shape, from)];
      context.arc(circle.x, circle.y, radius, start - Math.PI / 2, end - Math.PI / 2);
      context.stroke();
    };
    context.lineWidth = clamp(pitch * 0.42, 0.7, 3);
    STRANDS.forEach((pieces, i) => {
      // Red is inside, as in the bow of the first page, which is a second rainbow.
      context.strokeStyle = spectrumAt(i / (STRANDS.length - 1));
      for (const piece of pieces) {
        const to = Math.min(piece.from + (piece.to - piece.from) * grown, 1.3 * grown);
        context.globalAlpha = 0.95 * piece.light * light;
        stroke(circle.radius + i * pitch, piece.from, Math.min(to, read));
        context.globalAlpha = unread * piece.light * light;
        stroke(circle.radius + i * pitch, Math.max(piece.from, read), to);
      }
    });
  }

  /** Both ends go out softly. The one over the changelog ends in the haze over the ground, as real ones do. */
  private fade({ context, shape, circle }: Moment) {
    const sky = shape.lines * (1 - shape.roll);
    const reach = mix(0.28, 0.02, sky);
    const soft = mix(0.26, 0.07, sky);
    const first = angleAt(shape, 1 + reach);
    const turn = angleAt(shape, -reach) - first;
    if (turn <= 0 || turn >= 2 * Math.PI) return;
    // The gradient goes around once, starting at the lower end.
    const full = turn / (2 * Math.PI);
    const part = (full * soft) / (1 + 2 * reach);
    const paint = context.createConicGradient(first - Math.PI / 2, circle.x, circle.y);
    paint.addColorStop(0, 'rgb(0 0 0 / 0)');
    paint.addColorStop(part, '#000');
    paint.addColorStop(full - part, '#000');
    paint.addColorStop(full, 'rgb(0 0 0 / 0)');
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'destination-in';
    context.fillStyle = paint;
    context.fillRect(0, 0, this.width, this.height);
    context.globalCompositeOperation = 'source-over';
  }
}

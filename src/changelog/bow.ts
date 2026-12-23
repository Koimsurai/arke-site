import { find, listenUntil } from '@/home/dom';
import { Pacer } from '@/home/pacer';
import { seededRandom } from '@/home/random';
import { SPECTRUM, spectrumAt } from '@/lib/spectrum';
import { arcOf, changeAt, type Arc } from './arc';
import type { Outline } from './parse';

/** Half the angle of the bow. Its size is --arch in changelog.css. */
const SPAN = 1.43;
/** Space above the bow: the version numbers and some of its light, which reaches behind the top of the page. */
const ABOVE = 98;
/** How far from the bow the pointer still counts as on it. */
const NEAR = 32;
/** Seconds until the bow is complete. */
const GROWTH = 1.7;
/** Lines are drawn together with others of nearly the same light. */
const SHADES = 14;
const SHADOW = 0.05;

interface Setup {
  outline: readonly Outline[];
  signal: AbortSignal;
  /** The number of the change under the pointer, or -1. */
  onPoint: (change: number) => void;
  onPick: (change: number) => void;
}

/** A line of the bow: one change. */
interface Line {
  /** Where it starts and ends in the band: 0 is the inner edge, 1 the outer. */
  from: number;
  to: number;
  light: number;
  /** How bright it is right now. */
  now: number;
}

/** The bow over the changelog. Every line across it is one change, so its texture is the history of Arke. */
export class ChangeBow {
  private readonly context: CanvasRenderingContext2D;
  private readonly arc: Arc;
  private readonly lines: Line[] = [];
  private readonly releaseOf: Uint16Array;
  /** For each change whether the search found it; null without a search. */
  private found: Uint8Array | null = null;
  private pointed = -1;
  private readonly pacer = new Pacer();
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private size = { width: 0, centreX: 0, centreY: 0, outer: 0, inner: 0, ratio: 1 };
  private paint: CanvasGradient | null = null;
  private glow: CanvasGradient | null = null;
  private born = 0;
  private last = 0;
  private frame = 0;
  private visible = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly setup: Setup,
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no 2d context');
    this.context = context;
    const { outline, signal } = setup;
    this.arc = arcOf(outline, SPAN);
    this.releaseOf = Uint16Array.from(outline.flatMap(({ kinds }, release) => kinds.map(() => release)));
    const random = seededRandom(7);
    for (const kind of outline.flatMap(({ kinds }) => kinds)) {
      // News goes all the way across, a fix over a part of it. Together they fill the band evenly.
      const length = kind === 'fixes' ? 0.34 + 0.5 * random() : 1;
      const from = (1 - length) * random();
      this.lines.push({ from, to: from + length, light: 0.45 + 0.55 * random() ** 1.6, now: 0 });
    }

    const listen = listenUntil(signal);
    listen<PointerEvent>(canvas, 'pointermove', (event) => this.point(this.changeUnder(event)));
    listen(canvas, 'pointerleave', () => this.point(-1));
    listen<MouseEvent>(canvas, 'click', (event) => {
      const change = this.changeUnder(event);
      if (change >= 0) setup.onPick(change);
    });
    const sizes = new ResizeObserver(() => this.layout());
    sizes.observe(canvas);
    const views = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.redraw();
    });
    views.observe(canvas);
    void document.fonts.ready.then(() => signal.aborted || this.redraw());
    signal.addEventListener('abort', () => {
      sizes.disconnect();
      views.disconnect();
      cancelAnimationFrame(this.frame);
    });
  }

  /** Lights the changes a search found, or all of them again. */
  light(found: Uint8Array | null) {
    this.found = found;
    this.redraw();
  }

  private point(change: number) {
    if (change === this.pointed) return;
    this.pointed = change;
    this.canvas.style.cursor = change < 0 ? '' : 'pointer';
    this.setup.onPoint(change);
    this.redraw();
  }

  private changeUnder({ clientX, clientY }: MouseEvent): number {
    const { left, top } = this.canvas.getBoundingClientRect();
    const { centreX, centreY, inner, outer } = this.size;
    const [x, y] = [clientX - left - centreX, clientY - top - centreY];
    const away = Math.hypot(x, y);
    return away < inner - NEAR / 2 || away > outer + NEAR ? -1 : changeAt(this.arc, Math.atan2(x, -y));
  }

  private layout() {
    const { canvas, context } = this;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const outer = height - ABOVE;
    const inner = outer * 0.8;
    const [centreX, centreY] = [width / 2, height];
    this.size = { width, centreX, centreY, outer, inner, ratio };
    this.paint = context.createRadialGradient(centreX, centreY, inner, centreX, centreY, outer);
    for (let i = 0; i <= 12; i++) this.paint.addColorStop(i / 12, spectrumAt(1 - i / 12));
    // Soft light around the band, as the other bows of this site have.
    const reach = (outer - inner) * 0.9;
    const [low, high] = [inner - reach, outer + reach];
    this.glow = context.createRadialGradient(centreX, centreY, low, centreX, centreY, high);
    for (let i = 0; i <= 24; i++) {
      const r = low + ((high - low) * i) / 24;
      const q = Math.min(1, Math.max(0, (outer - r) / (outer - inner)));
      const beside = Math.min(1, Math.max(0, inner - r, r - outer) / reach);
      const [red, green, blue] = SPECTRUM[Math.round(q * (SPECTRUM.length - 1))];
      this.glow.addColorStop(i / 24, `rgb(${red} ${green} ${blue} / ${(0.13 * (1 - beside) ** 2.4).toFixed(4)})`);
    }
    this.redraw();
  }

  private redraw() {
    if (!this.frame && this.visible) this.frame = requestAnimationFrame((time) => this.draw(time));
  }

  /** How bright a line should be: the light that wanders over the bow, unless something is looked for. */
  private aim(index: number, now: number): number {
    const { found, pointed, lines, releaseOf, arc } = this;
    if (index === pointed) return 1.6;
    const own = lines[index].light;
    if (pointed >= 0) return releaseOf[index] === releaseOf[pointed] ? 0.62 + 0.38 * own : SHADOW + 0.13 * own;
    if (found) return found[index] ? 1.3 : SHADOW;
    const angle = arc.angles[index];
    const wave = Math.sin(angle * 3.1 - now * 0.42) + Math.sin(angle * 7.3 + now * 0.29 + 2) * 0.6;
    return own * (0.84 + 0.26 * wave);
  }

  private draw(time: number) {
    this.frame = 0;
    if (!this.visible || !this.paint || !this.glow) return;
    if (!this.pacer.due(time, this.reduced)) {
      this.redraw();
      return;
    }
    const now = time / 1000;
    this.born ||= now;
    const { context, lines, arc, size } = this;
    const { centreX, centreY, inner, outer, ratio, width } = size;
    const age = this.reduced ? 1 : Math.min(1, (now - this.born) / GROWTH);
    const grown = -SPAN + 2 * SPAN * (1 - (1 - age) ** 2.6);
    const follow = this.reduced ? 1 : 1 - Math.exp(-Math.min(0.1, now - this.last) * 11);
    this.last = now;

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, centreY);
    context.globalAlpha = 1;
    context.fillStyle = this.glow;
    context.beginPath();
    context.moveTo(centreX, centreY);
    context.arc(centreX, centreY, outer * 1.3, -Math.PI, age < 1 ? grown - Math.PI / 2 : 0);
    context.fill();

    // Lines closer than this would run into one another, so on small screens only some are drawn.
    const every = Math.max(1, Math.round((0.9 * lines.length) / (2 * SPAN * outer)));
    const band = outer - inner;
    const shades = Array.from({ length: SHADES + 1 }, () => new Path2D());
    let settled = true;
    for (let i = 0; i < lines.length; i++) {
      const angle = arc.angles[i];
      const line = lines[i];
      const aim = angle <= grown ? this.aim(i, now) : 0;
      line.now += (aim - line.now) * follow;
      settled &&= Math.abs(aim - line.now) < 0.01;
      // Something that was looked for is always drawn.
      if (line.now < 0.02 || (i % every && aim < 1.2)) continue;
      const found = aim > 1.2;
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      const from = inner + band * (found ? 0 : line.from);
      const to = inner + band * (found ? 1.06 : line.to);
      const shade = shades[Math.min(SHADES, Math.round((line.now / 1.3) * SHADES))];
      shade.moveTo(centreX + sin * from, centreY - cos * from);
      shade.lineTo(centreX + sin * to, centreY - cos * to);
    }
    context.strokeStyle = this.paint;
    const pitch = (2 * SPAN * inner) / lines.length;
    for (const [i, shade] of shades.entries()) {
      const light = (i / SHADES) * 1.3;
      context.globalAlpha = Math.min(1, light);
      context.lineWidth = Math.max(0.55, Math.min(1.1, pitch * 0.62)) * (light > 1.1 ? 1.8 : 1);
      context.stroke(shade);
    }
    this.number(grown);
    if (!this.reduced || !settled) this.redraw();
  }

  /** The first release of every series, outside the bow where it begins. */
  private number(grown: number) {
    const { context, arc, size, setup } = this;
    context.fillStyle = 'rgb(236 234 226)';
    context.font = `400 ${size.width < 700 ? 11 : 15}px "Instrument Serif", serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let beside = Infinity;
    for (const [i, { version }] of setup.outline.entries()) {
      const series = /^(\d+\.\d+)\.0$/.exec(version)?.[1];
      const { from } = arc.releases[i];
      if (!series || from > grown) continue;
      // The first ones are close together: only as many as there is room for.
      if ((beside - from) * size.outer < 28) continue;
      beside = from;
      const away = size.outer + 17;
      const here = this.pointed >= 0 && this.releaseOf[this.pointed] === i;
      context.globalAlpha = (here ? 1 : 0.5) * Math.min(1, (grown - from) * 6);
      context.save();
      context.translate(size.centreX + Math.sin(from) * away, size.centreY - Math.cos(from) * away);
      context.rotate(from);
      context.fillText(series, 0, 0);
      context.restore();
    }
  }
}

export const bowOf = (root: HTMLElement, setup: Setup): ChangeBow =>
  new ChangeBow(find<HTMLCanvasElement>(root, 'canvas'), setup);

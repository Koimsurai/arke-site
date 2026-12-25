import { seededRandom } from '@/home/random';
import { spectrumAt } from '@/lib/spectrum';
import { angleAt, ARCH_SPAN, circleOf, clamp, mix, smooth, type Shape } from '@/stage/shape';
import type { Moment, Texture } from '@/stage/stage';
import { arcOf, changeAt, type Arc } from './arc';
import type { Outline } from './parse';

/** How far from the bow the pointer still counts as on it. */
const NEAR = 32;
/** Lines are drawn together with others of nearly the same light. */
const SHADES = 14;
const SHADOW = 0.05;

/** A line of the bow: one change. */
interface Line {
  release: number;
  /** Clockwise from straight up, while the bow is over the changelog. */
  angle: number;
  /** Where it starts and ends in the band: 0 is the inner edge, 1 the outer. */
  from: number;
  to: number;
  light: number;
  /** Without room for all lines, those with the lowest rank are left. */
  rank: number;
  /** How bright it is right now. */
  now: number;
}

/** Every line across the bow is one change, so its texture is the history of Arke. */
export class ChangeLines implements Texture {
  private readonly arc: Arc;
  private readonly lines: Line[];
  /** For each change whether the search found it; null without a search. */
  private found: Uint8Array | null = null;
  private pointed = -1;
  /** Where every release begins on the bow beside the text, and where that goes. */
  private readonly starts: number[];
  private readonly goals: number[];

  constructor(private readonly outline: readonly Outline[]) {
    this.arc = arcOf(outline, ARCH_SPAN);
    const random = seededRandom(7);
    this.lines = outline
      .flatMap(({ kinds }, release) => kinds.map((kind) => ({ kind, release })))
      .map(({ kind, release }, i) => {
        // News goes all the way across, a fix over a part of it. Together they fill the band evenly.
        const length = kind === 'fixes' ? 0.34 + 0.5 * random() : 1;
        const from = (1 - length) * random();
        const light = 0.45 + 0.55 * random() ** 1.6;
        // Steps of the golden ratio leave no gaps, however many are taken.
        const rank = (i * 0.618034) % 1;
        return { release, angle: this.arc.angles[i], from, to: from + length, light, rank, now: 0 };
      });
    this.goals = outline.map((_, i) => i / outline.length);
    this.starts = [];
  }

  /** Lights the changes a search found, or all of them again. */
  light(found: Uint8Array | null) {
    this.found = found;
  }

  /** Marks one change, or none with -1. True when that is another one than before. */
  point(change: number): boolean {
    const other = change !== this.pointed;
    this.pointed = change;
    return other;
  }

  /** Where the releases begin beside the text. One that a search has hidden takes no room. */
  place(places: ReadonlyMap<string, number>) {
    let next = 1;
    for (let i = this.outline.length - 1; i >= 0; i--) {
      next = places.get(this.outline[i].version) ?? next;
      this.goals[i] = next;
    }
    if (!this.starts.length) this.starts.push(...this.goals);
  }

  changeUnder(shape: Shape, x: number, y: number): number {
    const circle = circleOf(shape);
    const away = Math.hypot(x - circle.x, y - circle.y) - circle.radius;
    if (away < -NEAR / 2 || away > shape.wide + NEAR) return -1;
    return changeAt(this.arc, Math.atan2(x - circle.x, circle.y - y), this.found);
  }

  /** Where a line is: over the changelog by its number, beside the text by where its release is. */
  private placeOf({ release, angle }: Line, roll: number): number {
    const over = 0.5 - angle / (2 * ARCH_SPAN);
    if (roll === 0) return over;
    const { from, to } = this.arc.releases[release];
    const start = this.starts[release] ?? 0;
    const end = this.starts[release + 1] ?? Math.max(1.02, start + 0.01);
    return mix(over, mix(start, end, (to - angle) / (to - from)), roll);
  }

  /** How bright a line should be: the light that wanders over the bow, unless something is looked for. */
  private aim(line: Line, i: number, now: number): number {
    const { found, pointed, lines } = this;
    if (i === pointed) return 1.6;
    if (pointed >= 0)
      return lines[pointed].release === line.release ? 0.62 + 0.38 * line.light : SHADOW + 0.13 * line.light;
    if (found) return found[i] ? 1.3 : SHADOW;
    const wave = Math.sin(line.angle * 3.1 - now * 0.42) + Math.sin(line.angle * 7.3 + now * 0.29 + 2) * 0.6;
    return line.light * (0.84 + 0.26 * wave);
  }

  /** Beside the text it shows what is read, and most of all the release that is on the page. */
  private aimBeside(line: Line, i: number, here: number): number {
    if (this.found) return this.found[i] ? 1.3 : SHADOW;
    if (line.release === here) return 0.75 + 0.45 * line.light;
    return line.release < here ? 0.3 + 0.4 * line.light : 0.14 + 0.24 * line.light;
  }

  draw({ context, shape, circle, now, step, grown, read, light }: Moment): boolean {
    const { lines, starts, goals } = this;
    const { roll, wide, length } = shape;
    const follow = 1 - Math.exp(-step * 10);
    let settled = true;
    goals.forEach((goal, i) => {
      const at = starts[i] ?? goal;
      const there = Math.abs(goal - at) < 0.0003;
      starts[i] = there ? goal : mix(at, goal, follow);
      settled &&= there;
    });
    const here = starts.findLastIndex((start) => start <= read + 0.0005);

    // Lines closer than this would run into one another.
    const room = (1.2 * length) / lines.length;
    const shades = Array.from({ length: SHADES + 1 }, () => new Path2D());
    for (const [i, line] of lines.entries()) {
      const place = this.placeOf(line, roll);
      const there = roll < 0.5 ? place >= 1 - grown * 1.02 : place <= grown * 1.02;
      const aim = there ? mix(this.aim(line, i, now), this.aimBeside(line, i, here), roll) : 0;
      line.now = mix(line.now, aim, follow);
      if (Math.abs(aim - line.now) < 0.01) line.now = aim;
      else settled = false;
      // Something that was looked for is always drawn.
      const wanted = aim > 1.2 && (i === this.pointed || this.found !== null);
      const bright = line.now * (wanted ? 1 : clamp((room - line.rank) * 8));
      if (bright < 0.02) continue;
      const angle = angleAt(shape, place);
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      const from = circle.radius + wide * (wanted ? 0 : line.from);
      const to = circle.radius + wide * (wanted ? 1.06 : line.to);
      const shade = shades[Math.min(SHADES, Math.round((bright / 1.3) * SHADES))];
      shade.moveTo(circle.x + sin * from, circle.y - cos * from);
      shade.lineTo(circle.x + sin * to, circle.y - cos * to);
    }
    const paint = context.createRadialGradient(
      circle.x,
      circle.y,
      circle.radius,
      circle.x,
      circle.y,
      circle.radius + wide,
    );
    for (let i = 0; i <= 12; i++) paint.addColorStop(i / 12, spectrumAt(i / 12));
    context.strokeStyle = paint;
    const width = clamp((length / lines.length) * 0.62, 0.55, 1.1);
    shades.forEach((shade, i) => {
      const bright = (i / SHADES) * 1.3;
      context.globalAlpha = Math.min(1, bright) * light * shape.lines;
      context.lineWidth = width * (bright > 1.1 && roll < 0.5 ? 1.8 : 1);
      context.stroke(shade);
    });
    const numbers = 1 - smooth(0, 0.25, roll);
    if (numbers > 0) this.number(context, shape, circle, grown, numbers * light * shape.lines);
    context.globalAlpha = 1;
    // In the sky the light goes on wandering.
    return settled && (roll === 1 || shape.lines === 0);
  }

  /** The first release of every series, outside the bow where it begins. */
  private number(
    context: CanvasRenderingContext2D,
    shape: Shape,
    circle: { x: number; y: number; radius: number },
    grown: number,
    light: number,
  ) {
    const outer = circle.radius + shape.wide;
    context.fillStyle = 'rgb(236 234 226)';
    context.font = `400 ${outer < 340 ? 11 : 15}px "Instrument Serif", serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let beside = Infinity;
    for (const [i, { version }] of this.outline.entries()) {
      const series = /^(\d+\.\d+)\.0$/.exec(version)?.[1];
      const { from } = this.arc.releases[i];
      const place = 0.5 - from / (2 * ARCH_SPAN);
      const there = clamp((grown - (1 - place)) * 8);
      if (!series || !there) continue;
      const angle = angleAt(shape, place);
      // The first ones are close together: only as many as there is room for.
      if ((beside - angle) * outer < 28) continue;
      beside = angle;
      const here = this.pointed >= 0 && this.lines[this.pointed].release === i;
      context.globalAlpha = (here ? 1 : 0.5) * there * light;
      context.save();
      context.translate(circle.x + Math.sin(angle) * (outer + 17), circle.y - Math.cos(angle) * (outer + 17));
      context.rotate(angle);
      context.fillText(series, 0, 0);
      context.restore();
    }
  }
}

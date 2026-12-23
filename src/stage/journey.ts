import { clamp, mixShapes, pointOn, type Shape } from './shape';

/** Seconds to change into a bow much like it, to leave the view, and to come into it. */
const CHANGE = 1.05;
const LEAVE = 0.42;
const COME = 0.8;
/** Seconds in which the texts of the page before go out, see stage.css. */
const WAIT = 0.18;

const easeIn = (t: number) => t ** 3;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeBoth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Whether one can turn into the other in a way that looks like a bow all along. */
const alike = (a: Shape, b: Shape) => a.roll === b.roll && Math.abs(a.turn - b.turn) < 0.5;

/** How far it is out of the view by the nearest edge: up for a bow in the sky, right for one beside a text. */
function wayOut(shape: Shape, width: number): { x: number; y: number } {
  const around = 1.9 * shape.wide;
  if (shape.roll) return { x: Math.max(0, width - shape.x + around), y: 0 };
  // Those with lines end where they end, the others go on for a while, see Stage.fade.
  const beyond = shape.lines ? 0.02 : 0.28;
  let low = -around;
  for (let i = 0; i <= 40; i++) {
    const { x, y } = pointOn(shape, -beyond + ((1 + 2 * beyond) * i) / 40);
    if (x > -around && x < width + around) low = Math.max(low, y);
  }
  return { x: 0, y: -(low + around) };
}

/** The bow on its way out: with 1 it is just out of the view. */
export function aside(shape: Shape, part: number, width: number): Shape {
  const { x, y } = wayOut(shape, width);
  return { ...shape, x: shape.x + x * part, y: shape.y + y * part };
}

/**
 * From one place of the bow to the next. Only what looks alike changes into one another. Otherwise it leaves by the
 * nearest edge and comes in again where it belongs, so it never sweeps over a text.
 */
export class Journey {
  private since = 0;

  /** Null is out of the view. */
  constructor(private readonly from: Shape | null) {}

  /** One step further, and the bow there. The place it goes to may move in the meantime. */
  go(step: number, to: Shape | null, width: number): { shape: Shape | null; done: boolean } {
    this.since += step;
    const { since } = this;
    const out = this.from && wayOut(this.from, width);
    const from = out && (out.x > 0 || out.y < 0) ? this.from : null;
    if (from && to && alike(from, to)) {
      const t = Math.min(1, since / CHANGE);
      return { shape: mixShapes(from, to, easeBoth(t)), done: t === 1 };
    }
    if (from && since < LEAVE) return { shape: aside(from, easeIn(since / LEAVE), width), done: false };
    if (!to) return { shape: null, done: true };
    const t = clamp((since - (from ? LEAVE : WAIT)) / COME);
    return { shape: aside(to, 1 - easeOut(t), width), done: t === 1 };
  }
}

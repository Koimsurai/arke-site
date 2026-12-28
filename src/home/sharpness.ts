import type { GL } from './gl';

/**
 * Milliseconds the graphics card may spend on one picture. Two can be in view, and the browser needs some as well: with
 * 12 for both of them, the graphics of an ordinary processor showed only every second or third step of the scrolling.
 */
const BUDGET = 5;
/** What to aim for when a picture took longer. */
const AIM = 4.5;
/** How many pictures to look at before deciding. */
const SAMPLES = 90;
/** Enough when they take more than twice as long as they may: until then the page can hardly be scrolled. */
const FEW = 20;
/** Without a way to ask the card: the average seconds between two pictures that count as slow. */
const SLOW = 0.026;

interface Timer {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
}

/** The new resolution for a picture that took this long, but at least 1. The time grows with the number of pixels. */
export function ratioFor(ratio: number, took: number): number {
  if (took <= BUDGET) return ratio;
  return Math.max(Math.min(ratio, 1), Math.floor(ratio * Math.sqrt(AIM / took) * 4) / 4);
}

/** What the graphics card could manage for each picture, so that nobody has to wait for it again on the way back. */
const known = new Map<string, number>();

/** Device pixels per CSS pixel of one canvas; fewer when the graphics card is too slow for it. */
export class Sharpness {
  ratio: number;
  private readonly timer: Timer | null;
  /** Measurements whose result is still to come. */
  private readonly waiting: WebGLQuery[] = [];
  private times: number[] = [];
  private last = 0;

  constructor(
    private readonly gl: GL,
    /** Which picture this is. */
    private readonly name: string,
    ratio: number,
  ) {
    this.ratio = Math.min(ratio, known.get(name) ?? ratio);
    this.timer = gl.getExtension('EXT_disjoint_timer_query_webgl2') as Timer | null;
  }

  /** Draws, and lets the graphics card take the time. */
  measure(draw: () => void) {
    const { gl, timer, waiting } = this;
    const query = timer && waiting.length < 4 ? gl.createQuery() : null;
    if (!timer || !query) {
      draw();
      return;
    }
    gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
    draw();
    gl.endQuery(timer.TIME_ELAPSED_EXT);
    waiting.push(query);
  }

  /** Call this before drawing. True when `ratio` went down and the canvas needs its new size. */
  lower(now: number): boolean {
    const took = this.timer ? this.cardTime(this.timer) : this.frameTime(now);
    if (took === null) return false;
    const ratio = ratioFor(this.ratio, took);
    if (ratio === this.ratio) return false;
    this.ratio = ratio;
    known.set(this.name, ratio);
    return true;
  }

  private cardTime(timer: Timer): number | null {
    const { gl, waiting, times } = this;
    while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) {
      const [query] = waiting.splice(0, 1);
      // Something else, such as a change of its clock speed, can spoil a measurement.
      if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) {
        times.push((gl.getQueryParameter(query, gl.QUERY_RESULT) as number) / 1e6);
      }
      gl.deleteQuery(query);
    }
    return this.typical(2 * BUDGET);
  }

  /** The time between pictures says less: the browser may have other reasons to show fewer. */
  private frameTime(now: number): number | null {
    const passed = now - this.last;
    this.last = now;
    // A long pause means the page was in the background.
    if (passed < 0.25) this.times.push(passed);
    const typical = this.typical(2 * SLOW);
    return typical === null || typical < SLOW ? null : BUDGET * 1.5;
  }

  /** Null until it is clear, which is sooner when it is above `far`. */
  private typical(far: number): number | null {
    const { times } = this;
    if (times.length < FEW) return null;
    const middle = times.toSorted((a, b) => a - b)[times.length >> 1];
    if (times.length < SAMPLES && middle <= far) return null;
    this.times = [];
    return middle;
  }
}

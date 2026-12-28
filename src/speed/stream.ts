import type { Rect } from '@/home/geometry';
import { attribute, drawInView, glOf, Program, type GL } from '@/home/gl';
import { seededRandom } from '@/home/random';
import { FULLSCREEN } from '@/home/shaders';
import { Sharpness } from '@/home/sharpness';
import { BACK, BACK_UNIFORMS, FILE_FRAGMENT, FILE_UNIFORMS, FILE_VERTEX } from './shaders';
import type { Task } from './tasks';

/** Seconds from the top of the screen to a file's place in the window. It lands on time; it only starts earlier. */
export const FLIGHT = 1.7;
/** How far the turn of a file can be from its place in the order: see `heap` below. */
const UNEVEN = 0.075;

export interface Pane {
  window: Rect;
  /** The part of the window that fills up. */
  tank: Rect;
}

interface Moment {
  elapsed: number;
  clock: number;
  time: number;
  heads: readonly number[];
  /** How far above the screen the files come into view, and over which length they get brighter there. */
  rise: number;
  fade: number;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** The picture behind the two windows: every file is a stroke that falls into its window and stays there. */
export class Stream {
  private readonly back: Program<(typeof BACK_UNIFORMS)[number]>;
  private readonly file: Program<(typeof FILE_UNIFORMS)[number]>;
  private readonly empty: WebGLVertexArrayObject;
  private readonly strokes: WebGLVertexArrayObject;
  private buffer: WebGLBuffer | null = null;
  private count = 0;
  private reach = 0;
  private stroke: [number, number] = [1, 1];
  readonly sharpness: Sharpness;

  static create(canvas: HTMLCanvasElement, signal: AbortSignal): Stream | null {
    const gl = glOf(canvas, signal, true);
    return gl && new Stream(canvas, gl);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: GL,
  ) {
    this.sharpness = new Sharpness(gl, 'stream', Math.min(2, Math.max(1.5, devicePixelRatio)));
    this.back = new Program(gl, FULLSCREEN, BACK, BACK_UNIFORMS);
    this.file = new Program(gl, FILE_VERTEX, FILE_FRAGMENT, FILE_UNIFORMS);
    this.empty = gl.createVertexArray();
    this.strokes = gl.createVertexArray();
  }

  /** False until the browser has compiled everything. */
  get ready(): boolean {
    return this.back.ready && this.file.ready;
  }

  /**
   * Lays the files out in rows that fill a window of this size from the bottom up, exactly one stroke each. The canvas
   * begins `reach` pixels above the screen.
   */
  prepare(files: number, width: number, height: number, reach: number, tank: Rect) {
    const { gl, canvas } = this;
    const { ratio } = this.sharpness;
    this.reach = reach;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round((height + reach) * ratio);
    const random = seededRandom(7);
    const rows = Math.max(1, Math.round(Math.sqrt((files * tank.height * 0.7) / tank.width)));
    const data = new Float32Array(files * 4);
    for (let i = 0; i < files; i++) {
      const row = Math.floor((i * rows) / files);
      const first = Math.ceil((row * files) / rows);
      const inRow = Math.ceil(((row + 1) * files) / rows) - first;
      const x = (i - first + 0.5) / inRow;
      const y = 1 - (row + 0.5) / rows;
      // The surface is uneven and leans, as if poured.
      const heap = 0.035 * Math.sin(x * 5 + row * 0.02) + 0.02 * Math.sin(x * 13 + 1) + 0.035 * (random() - 0.5);
      // Nobody goes before the start or after the end, but those who would must not all go at the same moment either.
      let turn = 1 - y + heap;
      if (turn < 0) turn = random() * 0.05;
      if (turn > 1) turn = 1 - random() * 0.05;
      data.set([x, y, turn, random()], i * 4);
    }
    this.count = files;
    this.stroke = [(tank.width * rows) / files / 2, tank.height / rows / 2];
    gl.bindVertexArray(this.strokes);
    gl.deleteBuffer(this.buffer);
    this.buffer = attribute(gl, 0, 4, data);
    gl.vertexAttribDivisor(0, 1);
  }

  /**
   * Draws the picture `elapsed` seconds into the task. Files are on their way from `-FLIGHT` on, so that the first one
   * lands at 0. `heads` is how far the files get that are still on their way to each window, or that queue up for the
   * next time, as a part of their flight.
   */
  draw(
    task: Task,
    panes: readonly Pane[],
    texts: readonly Rect[],
    { elapsed, clock, time, heads, rise, fade }: Moment,
  ) {
    const { gl, canvas, reach } = this;
    const { ratio } = this.sharpness;
    drawInView(gl, canvas);
    const [width, height] = [canvas.width / ratio, canvas.height / ratio - reach];
    const durations = [task.arke, task.explorer];
    const done = durations.map((duration) => clamp01(elapsed / duration));
    const rates = durations.map((duration) => task.files / duration);
    gl.viewport(0, 0, canvas.width, canvas.height);

    gl.bindVertexArray(this.empty);
    this.back.use();
    gl.uniform2f(this.back.at.uSize, width, height);
    gl.uniform1f(this.back.at.uRatio, ratio);
    gl.uniform1f(this.back.at.uTime, time);
    const full = done.map((d) => (task.removes ? (1 - d) * 0.5 : d ** 8));
    // How brightly each stream shines, by how many files are in the air.
    const flow = durations.map((duration, i) => {
      const running = clamp01(elapsed / 0.5) * clamp01((duration + 0.4 - elapsed) / 0.4);
      return running * Math.min(1, Math.sqrt(rates[i] / 3000));
    });
    gl.uniform2f(this.back.at.uFull, full[0], full[1]);
    gl.uniform2f(this.back.at.uFlow, flow[0], flow[1]);
    gl.uniform4fv(
      this.back.at.uWindows,
      panes.flatMap(({ window: w }) => [w.x, w.y, w.width, w.height]),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.strokes);
    this.file.use();
    const { at } = this.file;
    gl.uniform2f(at.uSize, width, height);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform2f(at.uStroke, ...this.stroke);
    gl.uniform1f(at.uRemoves, task.removes ? 1 : 0);
    gl.uniform1f(at.uFlight, FLIGHT);
    gl.uniform1f(at.uTime, time);
    gl.uniform4fv(
      at.uTexts,
      texts.flatMap((r) => [r.x, r.y, r.width, r.height]),
    );
    gl.uniform1f(at.uReach, reach);
    gl.uniform1f(at.uRise, rise);
    gl.uniform1f(at.uFade, fade);
    panes.forEach(({ window: w, tank }, i) => {
      // The more files are in the air at once, the fainter each is, or their light would add up to white.
      const inAir = task.files * Math.min(1, FLIGHT / durations[i]);
      const spread = Math.min(1, durations[i] / FLIGHT);
      gl.uniform1f(at.uLight, Math.min(1, (5000 / inAir) ** 0.85) * (0.5 + 0.5 * spread));
      gl.uniform4f(at.uWindow, w.x, w.y, w.width, w.height);
      gl.uniform4f(at.uTank, tank.x, tank.y, tank.width, tank.height);
      gl.uniform1f(at.uSide, i ? 1 : -1);
      gl.uniform1f(at.uDuration, durations[i]);
      gl.uniform1f(at.uSpread, w.width * Math.min(0.62, 0.62 * Math.sqrt(rates[i] / 3000)));
      if (!task.removes && heads[i] > 0.01) {
        gl.uniform1f(at.uLoop, 1);
        gl.uniform1f(at.uHead, heads[i]);
        gl.uniform1f(at.uElapsed, clock % FLIGHT);
        this.drawFiles(Math.min(this.count, Math.ceil(this.count * (FLIGHT / durations[i] + UNEVEN))));
        gl.uniform1f(at.uLoop, 0);
      }
      if (!task.removes && elapsed < 0) return;
      gl.uniform1f(at.uElapsed, elapsed);
      this.drawFiles(this.count);
    });
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
  }

  /** First their glow, then the strokes themselves. */
  private drawFiles(count: number) {
    const { gl } = this;
    for (const bloom of [1, 0]) {
      gl.uniform1f(this.file.at.uBloom, bloom);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    }
  }
}

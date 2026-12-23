import type { Rect } from '@/home/geometry';
import { attribute, glOf, Program, type GL } from '@/home/gl';
import type { Random } from '@/home/random';
import { FULLSCREEN } from '@/home/shaders';
import { COMPUTER_FILES, OLDEST, YEAR, type Computer } from './computer';
import {
  BACK,
  BACK_UNIFORMS,
  DISCS,
  FILE_FRAGMENT,
  FILE_UNIFORMS,
  FILE_VERTEX,
  FLATTEN,
  LEAN,
  LINE_FRAGMENT,
  LINE_STEPS,
  LINE_UNIFORMS,
  LINE_VERTEX,
  RISE,
  TURN,
} from './shaders';

export interface Disc {
  x: number;
  y: number;
  radius: number;
}

/** A line of light from a file to its row. */
export interface Thread {
  file: number;
  to: [number, number];
  /** 0 to 1 while it grows. */
  grown: number;
  power: number;
}

/** The parts of the section without text: above the title, and between the window and the examples. */
export interface Gaps {
  above: number;
  below: [number, number];
}

type Place = readonly [x: number, y: number, radius: number];

/** Around the window: across as a part of the width, down as a part of the height. */
const AROUND: readonly Place[] = [
  [0.085, 0.3, 0.205],
  [0.925, 0.26, 0.175],
  [0.93, 0.8, 0.2],
  [0.1, 0.83, 0.17],
  [0.31, 0.1, 0.075],
  [0.71, 0.085, 0.062],
];
/** On a phone there is no room beside the window: down is a part of the gap above, then of the gap below. */
const ABOVE: readonly Place[] = [
  [0.09, 0.56, 0.3],
  [0.93, 0.6, 0.26],
];
const BELOW: readonly Place[] = [
  [0.93, 0.62, 0.31],
  [0.07, 0.58, 0.29],
];
const ABOVE_SMALL: readonly Place[] = [[0.52, 0.32, 0.12]];
const BELOW_SMALL: readonly Place[] = [
  [0.42, 0.2, 0.09],
  [0.6, 0.45, 0.085],
  [0.4, 0.66, 0.07],
  [0.62, 0.86, 0.04],
];

/** One disc for each place of the computer, in the same order. */
export function discsFor(width: number, height: number, window: Rect, { above, below }: Gaps): Disc[] {
  const unit = Math.min(width, height * 1.9);
  const put =
    (top: number, tall: number) =>
    ([x, y, radius]: Place): Disc => ({ x: x * width, y: top + y * tall, radius: radius * unit });
  if (width < 900) {
    const [up, down] = [put(0, above), put(below[0], below[1] - below[0])];
    return [ABOVE.map(up), BELOW.map(down), ABOVE_SMALL.map(up), BELOW_SMALL.map(down)].flat();
  }
  const between = put(below[0], below[1] - below[0]);
  const desktop = 0.028 * unit;
  return [
    ...AROUND.map(put(0, height)),
    between([0.345, 0.42, 0.06]),
    between([0.64, 0.42, 0.045]),
    { x: Math.max(desktop, window.x - desktop * 1.5), y: 0.545 * height, radius: desktop },
  ];
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The computer as a picture: a disc for each place, a circle for each year and a stroke for each file. */
export class Field {
  private readonly back: Program<(typeof BACK_UNIFORMS)[number]>;
  private readonly file: Program<(typeof FILE_UNIFORMS)[number]>;
  private readonly line: Program<(typeof LINE_UNIFORMS)[number]>;
  private readonly empty: WebGLVertexArrayObject;
  private readonly strokes: WebGLVertexArrayObject;
  /** For each file: angle, distance from the middle, a random number, and its disc and kind in one number. */
  private readonly data = new Float32Array(COMPUTER_FILES * 4);
  /** For each file: found by the query before, and by this one. */
  private readonly found = new Uint8Array(COMPUTER_FILES * 2);
  private readonly foundBuffer: WebGLBuffer;
  private readonly ratio = Math.min(2, Math.max(1.5, devicePixelRatio));
  private discs: Disc[] = [];

  static create(canvas: HTMLCanvasElement, computer: Computer, random: Random): Field | null {
    const gl = glOf(canvas);
    return gl && new Field(canvas, gl, computer, random);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: GL,
    private readonly computer: Computer,
    random: Random,
  ) {
    this.back = new Program(gl, FULLSCREEN, BACK, BACK_UNIFORMS);
    this.file = new Program(gl, FILE_VERTEX, FILE_FRAGMENT, FILE_UNIFORMS);
    this.line = new Program(gl, LINE_VERTEX, LINE_FRAGMENT, LINE_UNIFORMS);
    this.empty = gl.createVertexArray();
    this.strokes = gl.createVertexArray();
    const { times, places, kinds, now } = computer;
    for (let i = 0; i < COMPUTER_FILES; i++) {
      const years = (now - times[i]) / YEAR;
      const year = Math.floor(years);
      // Leave a gap around each year's circle, and put the files of a week on one groove.
      const within = Math.round((years - year) * 13) / 13;
      const distance = 0.2 + (0.8 * (year + 0.1 + 0.8 * within)) / OLDEST;
      this.data.set([random() * Math.PI * 2, distance, random(), places[i] * 16 + kinds[i]], i * 4);
    }
    gl.bindVertexArray(this.strokes);
    attribute(gl, 0, 4, this.data);
    gl.vertexAttribDivisor(0, 1);
    this.foundBuffer = attribute(gl, 1, 2, this.found);
    gl.vertexAttribDivisor(1, 1);
  }

  resize(width: number, height: number, window: Rect, gaps: Gaps): Disc[] {
    this.canvas.width = Math.round(width * this.ratio);
    this.canvas.height = Math.round(height * this.ratio);
    this.discs = discsFor(width, height, window, gaps);
    return this.discs;
  }

  /** Lights these files instead of the ones before. */
  show(files: Uint32Array) {
    const { gl, found } = this;
    for (let i = 0; i < found.length; i += 2) {
      found[i] = found[i + 1];
      found[i + 1] = 0;
    }
    for (const file of files) found[file * 2 + 1] = 255;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.foundBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, found);
  }

  /** Where a found file is, the same way the shader works it out. */
  private spot(file: number, time: number): [number, number] {
    const [angle, distance, k] = this.data.subarray(file * 4, file * 4 + 3);
    const disc = this.discs[this.computer.places[file]];
    const a = angle + time * mix(TURN[0], TURN[1], distance);
    const [x, y] = [Math.cos(a) * distance * disc.radius, Math.sin(a) * distance * disc.radius * FLATTEN];
    const [c, s] = [Math.cos(LEAN), Math.sin(LEAN)];
    const rise = Math.min(1, disc.radius / 170) * (RISE[0] + RISE[1] * k);
    return [disc.x + c * x - s * y, disc.y + s * x + c * y - rise];
  }

  /** `asked` is 0 without a query and 1 with one; `change` runs from 0 to 1 after each new result. */
  draw(window: Rect, threads: readonly Thread[], found: number, asked: number, change: number, time: number) {
    const { gl, canvas, ratio } = this;
    const [width, height] = [canvas.width / ratio, canvas.height / ratio];
    const discs = this.discs.flatMap(({ x, y, radius }) => [x, y, radius, 0]);
    if (discs.length !== DISCS * 4) return;
    gl.viewport(0, 0, canvas.width, canvas.height);

    gl.bindVertexArray(this.empty);
    this.back.use();
    gl.uniform2f(this.back.at.uSize, width, height);
    gl.uniform1f(this.back.at.uRatio, ratio);
    gl.uniform1f(this.back.at.uTime, time);
    gl.uniform1f(this.back.at.uAsked, asked);
    gl.uniform4fv(this.back.at.uDiscs, discs);
    gl.uniform4f(this.back.at.uWindow, window.x, window.y, window.width, window.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.strokes);
    this.file.use();
    gl.uniform2f(this.file.at.uSize, width, height);
    gl.uniform1f(this.file.at.uRatio, ratio);
    gl.uniform1f(this.file.at.uTime, time);
    gl.uniform1f(this.file.at.uAsked, asked);
    gl.uniform1f(this.file.at.uMix, change);
    gl.uniform4fv(this.file.at.uDiscs, discs);
    // A few files shine brightly; many at once would add up to white.
    gl.uniform1f(this.file.at.uLight, Math.min(1, (2500 / Math.max(1, found)) ** 0.45));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, COMPUTER_FILES);

    gl.bindVertexArray(this.empty);
    this.line.use();
    gl.uniform2f(this.line.at.uSize, width, height);
    gl.uniform1f(this.line.at.uRatio, ratio);
    gl.uniform1f(this.line.at.uTime, time);
    for (const { file, to, grown, power } of threads) {
      const [x, y] = this.spot(file, time);
      // It leaves upwards, the way the file rose, and arrives level with the row.
      const reach = Math.max(60, Math.abs(to[0] - x) * 0.55) * Math.sign(to[0] - window.x - window.width / 2);
      gl.uniform4f(this.line.at.uPath, x, y, x, y - 50);
      gl.uniform4f(this.line.at.uPathEnd, to[0] + reach, to[1], to[0], to[1]);
      gl.uniform1f(this.line.at.uKind, this.computer.kinds[file]);
      gl.uniform1f(this.line.at.uGrown, grown);
      gl.uniform1f(this.line.at.uPower, power);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (LINE_STEPS + 1) * 2);
    }
    gl.disable(gl.BLEND);
  }
}

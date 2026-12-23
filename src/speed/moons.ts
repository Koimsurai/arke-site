import { attribute, glOf, Program, type GL } from '@/home/gl';
import { seededRandom } from '@/home/random';
import { FULLSCREEN } from '@/home/shaders';
import { engrave, STROKE_SIZE, type Engraving } from './engraving';
import { SPACE, SPACE_UNIFORMS, STROKE_FRAGMENT, STROKE_UNIFORMS, STROKE_VERTEX } from './shaders';
import type { Task } from './tasks';

/** Seconds a file takes from the outer edge of the ring to its place. It lands on time; it only starts earlier. */
const FLIGHT = 1.9;

export interface Moon {
  x: number;
  y: number;
  radius: number;
}

/** Two moons in one picture. Each file is a stroke, so how full a moon is shows how many files are done. */
export class Moons {
  private readonly space: Program<(typeof SPACE_UNIFORMS)[number]>;
  private readonly stroke: Program<(typeof STROKE_UNIFORMS)[number]>;
  private readonly empty: WebGLVertexArrayObject;
  private strokes: WebGLVertexArrayObject | null = null;
  private buffers: WebGLBuffer[] = [];
  private engraving: Engraving | null = null;
  private files = 0;
  private readonly ratio: number;

  static create(canvas: HTMLCanvasElement): Moons | null {
    const gl = glOf(canvas);
    return gl && new Moons(canvas, gl);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: GL,
  ) {
    this.space = new Program(gl, FULLSCREEN, SPACE, SPACE_UNIFORMS);
    this.stroke = new Program(gl, STROKE_VERTEX, STROKE_FRAGMENT, STROKE_UNIFORMS);
    this.empty = gl.createVertexArray();
    this.ratio = Math.min(2, Math.max(1.5, devicePixelRatio));
  }

  resize(width: number, height: number) {
    this.canvas.width = Math.round(width * this.ratio);
    this.canvas.height = Math.round(height * this.ratio);
  }

  /** Engraves the moon again when a task has another number of files. */
  prepare(files: number) {
    if (files === this.files) return;
    const { gl } = this;
    this.files = files;
    this.engraving = engrave(files, seededRandom(1969));
    const { strokes } = this.engraving;
    const places = new Float32Array(files * 4);
    const turns = new Float32Array(files * 2);
    for (let i = 0; i < files; i++) {
      const from = i * STROKE_SIZE;
      places.set(strokes.subarray(from, from + 4), i * 4);
      turns.set(strokes.subarray(from + 4, from + 6), i * 2);
    }
    this.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    this.strokes ??= gl.createVertexArray();
    gl.bindVertexArray(this.strokes);
    this.buffers = [attribute(gl, 0, 4, places), attribute(gl, 1, 2, turns)];
    gl.vertexAttribDivisor(0, 1);
    gl.vertexAttribDivisor(1, 1);
  }

  /** Draws both moons `elapsed` seconds into the task. */
  draw(task: Task, moons: readonly [Moon, Moon], elapsed: number) {
    const { gl, canvas, ratio, engraving } = this;
    if (!engraving) return;
    const [width, height] = [canvas.width / ratio, canvas.height / ratio];
    const durations = [task.arke, task.explorer];
    const lit = durations.map((duration) => {
      const done = Math.min(1, Math.max(0, elapsed / duration));
      return task.removes ? 1 - done : done;
    });
    gl.viewport(0, 0, canvas.width, canvas.height);

    gl.bindVertexArray(this.empty);
    this.space.use();
    gl.uniform2f(this.space.at.uSize, width, height);
    gl.uniform1f(this.space.at.uRatio, ratio);
    gl.uniform1f(this.space.at.uTime, elapsed);
    gl.uniform2f(this.space.at.uLit, lit[0], lit[1]);
    gl.uniform3fv(
      this.space.at.uMoons,
      moons.flatMap(({ x, y, radius }) => [x, y, radius]),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.strokes);
    this.stroke.use();
    const { at } = this.stroke;
    gl.uniform2f(at.uSize, width, height);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform2f(at.uStroke, engraving.length / 2, engraving.pitch / 2);
    gl.uniform1f(at.uElapsed, elapsed);
    gl.uniform1f(at.uRemoves, task.removes ? 1 : 0);
    gl.uniform1f(at.uFlight, FLIGHT);
    moons.forEach(({ x, y, radius }, i) => {
      gl.uniform3f(at.uMoon, x, y, radius);
      gl.uniform1f(at.uDuration, durations[i]);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.files);
    });
    gl.disable(gl.BLEND);
  }

  /** Nothing moves any more: every file is where it belongs. */
  static isDone(task: Task, elapsed: number): boolean {
    return elapsed > Math.max(task.arke, task.explorer) + (task.removes ? FLIGHT : 0);
  }
}

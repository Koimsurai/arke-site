import type { Rect } from '@/home/geometry';
import { drawInView, glOf, Program, type GL } from '@/home/gl';
import { Sharpness } from '@/home/sharpness';
import { POINT_SIZE } from './course';
import { STAR_FRAGMENT, STAR_UNIFORMS, STAR_VERTEX, STRAND_FRAGMENT, STRAND_UNIFORMS, STRAND_VERTEX } from './shaders';

const STARS = 70;

export interface Shape {
  /** The way of the bow, on the page. */
  points: Float32Array;
  /** Where the canvas starts on the page. */
  top: number;
  /** On the canvas. */
  window: Rect;
}

export interface Moment {
  time: number;
  /** From 0 to 1: how far the bow has come to the front of the window. */
  open: number;
  /** How far along its way it reaches, and where on it a brighter spot is, in pixels. */
  grown: number;
  pulse: number;
  gain: number;
}

/** Draws a part of the bow on a canvas that is see-through everywhere else. */
export class Strands {
  private readonly strand: Program<(typeof STRAND_UNIFORMS)[number]>;
  private readonly star: Program<(typeof STAR_UNIFORMS)[number]>;
  private readonly band: WebGLVertexArrayObject;
  private readonly empty: WebGLVertexArrayObject;
  private readonly points: WebGLBuffer;
  private pieces = 0;
  private shape: Shape | null = null;
  readonly sharpness: Sharpness;

  static create(canvas: HTMLCanvasElement, signal: AbortSignal): Strands | null {
    const gl = glOf(canvas, signal, true);
    return gl && new Strands(canvas, gl);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: GL,
  ) {
    this.sharpness = new Sharpness(gl, 'strands', Math.min(2, Math.max(1.5, devicePixelRatio)));
    this.strand = new Program(gl, STRAND_VERTEX, STRAND_FRAGMENT, STRAND_UNIFORMS);
    this.star = new Program(gl, STAR_VERTEX, STAR_FRAGMENT, STAR_UNIFORMS);
    this.empty = gl.createVertexArray();
    this.band = gl.createVertexArray();
    this.points = gl.createBuffer();
    gl.bindVertexArray(this.band);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.points);
    // Each piece reads its own point and the next one.
    for (let slot = 0; slot < 4; slot++) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, POINT_SIZE * 4, slot * 16);
      gl.vertexAttribDivisor(slot, 1);
    }
  }

  /** False until the browser has compiled everything. */
  get ready(): boolean {
    return this.strand.ready && this.star.ready;
  }

  resize(width: number, height: number, shape: Shape) {
    const { gl, canvas } = this;
    const { ratio } = this.sharpness;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    this.shape = shape;
    this.pieces = shape.points.length / POINT_SIZE - 1;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.points);
    gl.bufferData(gl.ARRAY_BUFFER, shape.points, gl.STATIC_DRAW);
  }

  draw({ time, open, grown, pulse, gain }: Moment) {
    const { gl, canvas, shape } = this;
    if (!shape) return;
    const { ratio } = this.sharpness;
    const [width, height] = [canvas.width / ratio, canvas.height / ratio];
    const { x, y, width: w, height: h } = shape.window;
    gl.viewport(0, 0, canvas.width, canvas.height);
    drawInView(gl, canvas);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    gl.bindVertexArray(this.empty);
    this.star.use();
    gl.uniform2f(this.star.at.uSize, width, height);
    gl.uniform1f(this.star.at.uRatio, ratio);
    gl.uniform4f(this.star.at.uWindow, x, y, w, h);
    // Others on the last screen, which has no window.
    gl.drawArrays(gl.POINTS, w ? 0 : STARS, STARS);

    gl.bindVertexArray(this.band);
    this.strand.use();
    const { at } = this.strand;
    gl.uniform2f(at.uSize, width, height);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform1f(at.uTop, shape.top);
    gl.uniform1f(at.uTime, time);
    gl.uniform4f(at.uWindow, x, y, w, h);
    gl.uniform1f(at.uOpen, open);
    gl.uniform1f(at.uGrown, grown);
    gl.uniform1f(at.uPulse, pulse);
    gl.uniform1f(at.uGain, gain);
    for (const part of [0, 1, -1]) {
      gl.uniform1f(at.uPart, part);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.pieces);
    }
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
  }
}

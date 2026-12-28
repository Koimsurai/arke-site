import { Blur } from '@/home/blur';
import type { Rect } from '@/home/geometry';
import { drawInView, glOf, Program, Target, type GL } from '@/home/gl';
import type { Random } from '@/home/random';
import { FULLSCREEN } from '@/home/shaders';
import { Sharpness } from '@/home/sharpness';
import type { Computer } from './computer';
import { COLOURS, LANE_HEIGHT, LANE_LENGTH, LANES, LANES_EACH, Lanes, PIECE, type Cell } from './lanes';
import { POINT_SIZE, type Ribbon } from './ribbon';
import { BACK, BACK_UNIFORMS, RIBBON_FRAGMENT, RIBBON_UNIFORMS, RIBBON_VERTEX } from './shaders';

/** How often the names repeat along the ribbon, in lanes. */
const PERIOD = LANE_LENGTH / LANE_HEIGHT;
const PIECES = LANE_LENGTH / PIECE;
/** Where the letters stand in their lane. */
const BASELINE = 0.7;

export interface Moment {
  time: number;
  /** How far the names have come, in lanes. */
  travel: number;
  /** 0 without a query and 1 with one. */
  asked: number;
  /** From 0 to 1 after each new result. */
  change: number;
}

/** The computer as a picture: a bow made of its file names, passing by. */
export class Field {
  private readonly back: Program<(typeof BACK_UNIFORMS)[number]>;
  private readonly ribbon: Program<(typeof RIBBON_UNIFORMS)[number]>;
  private readonly blur: Blur;
  private readonly empty: WebGLVertexArrayObject;
  private readonly strip: WebGLVertexArrayObject;
  private readonly points: WebGLBuffer;
  private readonly names: WebGLTexture;
  private readonly state: WebGLTexture;
  private readonly glow: Target;
  private readonly near: [Target, Target];
  private readonly far: [Target, Target];
  private readonly lanes: Lanes;
  private readonly speeds: number[];
  /** For each piece of a lane: its light when this query came, and whether this one found it. */
  private readonly found = new Uint8Array(PIECES * LANES * 2);
  /** The same for whole lanes: how much of each is lit. */
  private readonly share = new Float32Array(LANES * 2);
  private shape: Ribbon | null = null;
  private reach = 0;
  readonly sharpness: Sharpness;

  /** Many of the names will be of the files in `first`. Writing them all takes a while, so it calls `pause` in between. */
  static async create(
    canvas: HTMLCanvasElement,
    signal: AbortSignal,
    computer: Computer,
    first: Uint32Array,
    random: Random,
    font: string,
    pause: () => Promise<void>,
  ): Promise<Field | null> {
    const gl = glOf(canvas, signal, true);
    if (!gl?.getExtension('EXT_color_buffer_float') && !gl?.getExtension('EXT_color_buffer_half_float')) return null;
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < LANE_LENGTH) return null;
    const pen = document.createElement('canvas').getContext('2d', { alpha: false, willReadFrequently: true });
    if (!pen) return null;
    const field = new Field(canvas, gl, computer, random, pen, font);
    field.lanes.show(first, () => true);
    for (let lane = 0; lane < LANES; lane++) {
      if (lane % LANES_EACH === 0) {
        // oxlint-disable-next-line no-await-in-loop -- one after the other is the point
        await pause();
      }
      field.write(
        field.lanes.cells.filter((cell) => cell.lane === lane),
        0,
        lane,
      );
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    return field;
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: GL,
    private readonly computer: Computer,
    random: Random,
    private readonly pen: CanvasRenderingContext2D,
    private readonly font: string,
  ) {
    this.sharpness = new Sharpness(gl, 'field', Math.min(2, Math.max(1.5, devicePixelRatio)));
    this.back = new Program(gl, FULLSCREEN, BACK, BACK_UNIFORMS);
    this.ribbon = new Program(gl, RIBBON_VERTEX, RIBBON_FRAGMENT, RIBBON_UNIFORMS);
    this.blur = new Blur(gl);
    this.glow = new Target(gl);
    this.near = [new Target(gl), new Target(gl)];
    this.far = [new Target(gl), new Target(gl)];
    this.speeds = Array.from({ length: LANES }, () => 0.8 + 0.4 * random());

    this.empty = gl.createVertexArray();
    this.strip = gl.createVertexArray();
    this.points = gl.createBuffer();
    gl.bindVertexArray(this.strip);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.points);
    for (const [slot, size, from] of [
      [0, 3, 0],
      [1, 3, 3],
      [2, 3, 6],
      [3, 1, 9],
    ]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, POINT_SIZE * 4, from * 4);
    }

    this.setPen(LANE_LENGTH, LANE_HEIGHT);
    this.lanes = new Lanes(computer, random, (name) => pen.measureText(name).width);
    this.state = this.texture(gl.RG8, PIECES, LANES);
    // Left bound for `create` to write on.
    this.names = this.texture(gl.R8, LANE_LENGTH, LANES * LANE_HEIGHT);
  }

  /** False until the browser has compiled everything. */
  get ready(): boolean {
    return this.back.ready && this.ribbon.ready && this.blur.ready;
  }

  /** `reach` is the part of the height that lies above the screen this belongs to. */
  resize(width: number, height: number, reach: number, shape: Ribbon) {
    const { gl, canvas } = this;
    const { ratio } = this.sharpness;
    this.reach = reach;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    this.glow.resize(width / 3, height / 3);
    for (const target of this.near) target.resize(width / 3, height / 3);
    for (const target of this.far) target.resize(width / 14, height / 14);
    this.shape = shape;
    // Both edges of the ribbon start from the same point; the shader tells them apart.
    const twice = new Float32Array(shape.points.length * 2);
    for (let i = 0; i < shape.points.length; i += POINT_SIZE) {
      const point = shape.points.subarray(i, i + POINT_SIZE);
      twice.set(point, i * 2);
      twice.set(point, i * 2 + POINT_SIZE);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.points);
    gl.bufferData(gl.ARRAY_BUFFER, twice, gl.STATIC_DRAW);
  }

  /** Lights the names of these files instead of the ones before, whose light had come as far as `change`. */
  show(files: Uint32Array, travel: number, change: number) {
    const { gl, found, share, lanes, shape } = this;
    const starts = this.starts(travel);
    const changed = lanes.show(files, ({ lane, x }) => {
      if (!shape || lane % LANES_EACH >= shape.lanes / COLOURS) return false;
      const along = ((x / LANE_LENGTH - starts[lane] + 1) % 1) * PERIOD;
      return along > shape.readable.from && along < shape.readable.to;
    });
    for (const pairs of [found, share]) {
      for (let i = 0; i < pairs.length; i += 2) {
        pairs[i] += (pairs[i + 1] - pairs[i]) * change;
        pairs[i + 1] = 0;
      }
    }
    for (const { lane, x, width, lit } of lanes.cells) {
      if (!lit) continue;
      const from = lane * PIECES + x / PIECE;
      for (let i = from; i < from + width / PIECE; i++) found[i * 2 + 1] = 255;
      share[lane * 2 + 1] += width / LANE_LENGTH;
    }
    gl.bindTexture(gl.TEXTURE_2D, this.state);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, PIECES, LANES, gl.RG, gl.UNSIGNED_BYTE, found);
    if (!changed.length) return;
    gl.bindTexture(gl.TEXTURE_2D, this.names);
    for (const cell of changed) this.write([cell], cell.x, cell.lane);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  draw(window: Rect, moment: Moment) {
    const { gl, canvas, glow, near, far, shape } = this;
    const { ratio } = this.sharpness;
    if (!shape) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, glow.buffer);
    gl.viewport(0, 0, glow.width, glow.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.drawRibbon(shape, window, moment, true);

    gl.bindVertexArray(this.empty);
    this.blur.draw(glow, near[0], 1, 0);
    this.blur.draw(near[0], near[1], 0, 1);
    this.blur.draw(near[1], far[0], 1, 0);
    this.blur.draw(far[0], far[1], 0, 1);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    drawInView(gl, canvas);
    const { at } = this.back;
    this.back.use();
    near[1].bindTo(0);
    far[1].bindTo(1);
    gl.uniform1i(at.uNear, 0);
    gl.uniform1i(at.uFar, 1);
    gl.uniform2f(at.uSize, canvas.width / ratio, canvas.height / ratio);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform1f(at.uTime, moment.time);
    gl.uniform1f(at.uReach, this.reach);
    gl.uniform4f(at.uWindow, window.x, window.y, window.width, window.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.drawRibbon(shape, window, moment, false);
    gl.disable(gl.SCISSOR_TEST);
  }

  private drawRibbon(shape: Ribbon, window: Rect, { time, travel, asked, change }: Moment, glow: boolean) {
    const { gl, canvas } = this;
    const { ratio } = this.sharpness;
    const { at } = this.ribbon;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.strip);
    this.ribbon.use();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.names);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.state);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(at.uNames, 0);
    gl.uniform1i(at.uState, 1);
    gl.uniform2f(at.uSize, canvas.width / ratio, canvas.height / ratio);
    gl.uniform2f(at.uEye, shape.eye.x, shape.eye.y);
    gl.uniform1f(at.uFocus, shape.focus);
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uRatio, glow ? this.glow.width / (canvas.width / ratio) : ratio);
    gl.uniform4f(at.uWindow, window.x, window.y, window.width, window.height);
    gl.uniform1f(at.uLanes, shape.lanes);
    gl.uniform1f(at.uAcross, LANES);
    gl.uniform1f(at.uPeriod, PERIOD);
    gl.uniform1fv(at.uTravel, this.starts(travel));
    gl.uniform2fv(at.uShare, this.share);
    gl.uniform1f(at.uAsked, asked);
    gl.uniform1f(at.uMix, change);
    gl.uniform1f(at.uGlow, glow ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (shape.points.length / POINT_SIZE) * 2);
    gl.disable(gl.BLEND);
  }

  /** Which part of the names each lane starts with, from 0 to 1. */
  private starts(travel: number): number[] {
    return this.speeds.map((speed, lane) => ((travel * speed) / PERIOD + lane * 0.618) % 1);
  }

  private setPen(width: number, height: number) {
    const { pen } = this;
    pen.canvas.width = width;
    pen.canvas.height = height;
    // Changing the size of a canvas also resets these.
    pen.font = `500 ${LANE_HEIGHT * 0.62}px ${this.font}`;
    pen.fillStyle = '#fff';
  }

  /** Writes the names of neighbouring cells into the bound texture, starting at `x`. */
  private write(cells: readonly Cell[], x: number, lane: number) {
    const { gl, pen, computer } = this;
    const last = cells[cells.length - 1];
    this.setPen(last.x + last.width - x, LANE_HEIGHT);
    for (const cell of cells) pen.fillText(computer.names[cell.file], cell.x - x, LANE_HEIGHT * BASELINE);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, lane * LANE_HEIGHT, gl.RED, gl.UNSIGNED_BYTE, pen.canvas);
  }

  /** A texture that repeats along the lanes and stays calm at a flat angle. It is left bound. */
  private texture(format: number, width: number, height: number): WebGLTexture {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(width, height))) + 1, format, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const sharper = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharper) gl.texParameteri(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return texture;
  }
}

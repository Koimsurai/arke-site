import type { Rect } from '@/home/geometry';
import { attribute, glOf, Program, type GL } from '@/home/gl';
import { KINDS } from '@/home/library';
import { nudge, type Random } from '@/home/random';
import { FULLSCREEN } from '@/home/shaders';
import { COMPUTER_FILES, type Computer } from './computer';
import { BACK, BACK_UNIFORMS, FILE_FRAGMENT, FILE_UNIFORMS, FILE_VERTEX } from './shaders';

/** The first seven kinds make up the bow, red to violet. */
const COLOURS = KINDS.indexOf('photo') + 1;
/** The bow is looked at in this many pieces to tell how crowded it is. */
const PIECES = 64;

/** A flat piece of a large bow across the whole width. */
export interface Bow {
  x: number;
  centreY: number;
  /** To the inner edge. */
  radius: number;
  thickness: number;
  /** Half the angle that fits on the screen. */
  span: number;
}

/** `under` is where the title starts; the bow keeps some distance from it. */
export function bowFor(width: number, under: number): Bow {
  // The same numbers as the space above the title in search.css.
  const thickness = Math.min(150, Math.max(70, width * 0.09));
  const radius = Math.max(560, width * 1.05);
  return {
    x: width / 2,
    centreY: under - 26 + radius,
    radius,
    thickness,
    span: Math.asin((width / 2 + 10) / radius),
  };
}

/**
 * Turns a place in the line of files by date into one along the bow. The newest files start a little inside the
 * screen and get more room, as most searches are for them.
 */
export const alongBow = (place: number): number => 0.07 + 0.93 * place ** 0.8;

/** The bow of a 1440 pixels wide window: the brightness of a stroke is chosen for how close they are there. */
const USUAL_AREA = 1440 * 130;

/** The point at `place` (0 to 1 along the bow) and `across` (0 inner edge, 1 outer edge), and the angle there. */
export function pointOn(bow: Bow, place: number, across: number): { x: number; y: number; angle: number } {
  const angle = (place - 0.5) * 2 * bow.span;
  const r = bow.radius + across * bow.thickness;
  return { x: bow.x + Math.sin(angle) * r, y: bow.centreY - Math.cos(angle) * r, angle };
}

/** The computer as a picture: the bow, with a stroke for each file. */
export class Field {
  private readonly back: Program<(typeof BACK_UNIFORMS)[number]>;
  private readonly file: Program<(typeof FILE_UNIFORMS)[number]>;
  private readonly empty: WebGLVertexArrayObject;
  private readonly strokes: WebGLVertexArrayObject;
  /** For each file: place along the bow, place across it, and two random numbers. */
  private readonly data = new Float32Array(COMPUTER_FILES * 4);
  /** For each file: found by the query before, and by this one. */
  private readonly found = new Uint8Array(COMPUTER_FILES * 2);
  /** How many found files share a piece of the bow, on average. */
  private crowd = 0;
  private readonly foundBuffer: WebGLBuffer;
  private readonly ratio = Math.min(2, Math.max(1.5, devicePixelRatio));

  static create(canvas: HTMLCanvasElement, computer: Computer, random: Random): Field | null {
    const gl = glOf(canvas);
    return gl && new Field(canvas, gl, computer, random);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: GL,
    computer: Computer,
    random: Random,
  ) {
    this.back = new Program(gl, FULLSCREEN, BACK, BACK_UNIFORMS);
    this.file = new Program(gl, FILE_VERTEX, FILE_FRAGMENT, FILE_UNIFORMS);
    this.empty = gl.createVertexArray();
    this.strokes = gl.createVertexArray();
    for (let i = 0; i < COMPUTER_FILES; i++) {
      const place = alongBow(computer.placeOf[i]) + nudge(random, 0.006);
      this.data.set([place, (computer.kinds[i] + random()) / COLOURS, random(), random()], i * 4);
    }
    gl.bindVertexArray(this.strokes);
    attribute(gl, 0, 4, this.data);
    gl.vertexAttribDivisor(0, 1);
    this.foundBuffer = attribute(gl, 1, 2, this.found);
    gl.vertexAttribDivisor(1, 1);
  }

  resize(width: number, height: number) {
    this.canvas.width = Math.round(width * this.ratio);
    this.canvas.height = Math.round(height * this.ratio);
  }

  /** Lights these files instead of the ones before. */
  show(files: Uint32Array) {
    const { gl, found } = this;
    for (let i = 0; i < found.length; i += 2) {
      found[i] = found[i + 1];
      found[i + 1] = 0;
    }
    const taken = new Set<number>();
    for (const file of files) {
      found[file * 2 + 1] = 255;
      taken.add(Math.floor(this.data[file * 4] * PIECES) * COLOURS + Math.floor(this.data[file * 4 + 1] * COLOURS));
    }
    this.crowd = files.length / Math.max(1, taken.size);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.foundBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, found);
  }

  /** Where a file is on the bow. */
  spot(file: number, bow: Bow): { x: number; y: number } {
    return pointOn(bow, this.data[file * 4], this.data[file * 4 + 1]);
  }

  /** `asked` is 0 without a query and 1 with one; `change` runs from 0 to 1 after each new result. */
  draw(bow: Bow, window: Rect, asked: number, change: number, time: number) {
    const { gl, canvas, ratio } = this;
    const [width, height] = [canvas.width / ratio, canvas.height / ratio];
    gl.viewport(0, 0, canvas.width, canvas.height);

    gl.bindVertexArray(this.empty);
    this.back.use();
    gl.uniform2f(this.back.at.uSize, width, height);
    gl.uniform1f(this.back.at.uRatio, ratio);
    gl.uniform1f(this.back.at.uTime, time);
    gl.uniform1f(this.back.at.uLit, asked);
    gl.uniform4f(this.back.at.uWindow, window.x, window.y, window.width, window.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.strokes);
    this.file.use();
    const { at } = this.file;
    gl.uniform2f(at.uSize, width, height);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform1f(at.uTime, time);
    gl.uniform4f(at.uBow, bow.x, bow.centreY, bow.radius, bow.thickness);
    gl.uniform1f(at.uSpan, bow.span);
    gl.uniform1f(at.uAsked, asked);
    gl.uniform1f(at.uMix, change);
    // Files that stand alone shine brightly; close together they would add up to white.
    const room = Math.min(1, (width * bow.thickness) / USUAL_AREA);
    gl.uniform1f(at.uRoom, room);
    gl.uniform1f(at.uLight, Math.min(1, ((14 * room) / Math.max(1, this.crowd)) ** 0.5));
    for (const bloom of [1, 0]) {
      gl.uniform1f(at.uBloom, bloom);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, COMPUTER_FILES);
    }
    gl.disable(gl.BLEND);
  }
}

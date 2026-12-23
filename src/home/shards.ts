import type { Geometry } from './geometry';
import { Program, attribute, type GL } from './gl';
import { SHARD_FRAGMENT, SHARD_UNIFORMS, SHARD_VERTEX } from './shaders';
import type { PartId } from './site-files';
import { seconds } from './sky';
import type { Dots } from './trace';

/** Seconds until everything has landed, and how long coming back takes. */
const FALL = 3;
const RETURN = 1.25;

interface Shard {
  points: WebGLVertexArrayObject;
  buffers: WebGLBuffer[];
  count: number;
  startedAt: number;
  returning?: { at: number; from: number };
}

/** Parts of the page that were deleted, as dots on their way into the planet or back out of it. */
export class Shards {
  private readonly program: Program<(typeof SHARD_UNIFORMS)[number]>;
  private readonly falling = new Map<PartId, Shard>();

  constructor(
    private readonly gl: GL,
    private readonly reduced: boolean,
  ) {
    this.program = new Program(gl, SHARD_VERTEX, SHARD_FRAGMENT, SHARD_UNIFORMS);
  }

  shatter(part: PartId, dots: Dots) {
    const { gl } = this;
    this.discard(part);
    const points = gl.createVertexArray();
    gl.bindVertexArray(points);
    const buffers = [attribute(gl, 0, 3, dots.places), attribute(gl, 1, 4, dots.colors)];
    gl.bindVertexArray(null);
    this.falling.set(part, { points, buffers, count: dots.places.length / 3, startedAt: seconds() });
  }

  /** Sends a part back to where it was. False when nothing of it is left to send. */
  gather(part: PartId): boolean {
    const shard = this.falling.get(part);
    if (!shard) return false;
    const now = seconds();
    shard.returning = { at: now, from: Math.min(2.4, now - shard.startedAt) };
    return true;
  }

  /** Whether any dots are on their way. */
  get busy(): boolean {
    const now = seconds();
    return [...this.falling.values()].some((shard) => shard.returning !== undefined || now - shard.startedAt < FALL);
  }

  /** Draws the dots over the scene and returns the parts that are whole again. */
  draw(g: Geometry, ratio: number, windowOpen: boolean): PartId[] {
    if (!this.falling.size) return [];
    const { gl } = this;
    const { at } = this.program;
    const now = seconds();
    const whole: PartId[] = [];
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.program.use();
    gl.uniform2f(at.uSize, g.width, g.height);
    gl.uniform2f(at.uCentre, g.window.x + g.window.width / 2, g.window.y + g.window.height / 2);
    gl.uniform3f(at.uRing, g.width / 2, g.centreY, g.rim);
    gl.uniform1f(at.uRatio, ratio);
    gl.uniform4f(at.uWindow, g.window.x, g.window.y, g.window.width, g.window.height);
    for (const [part, shard] of this.falling) {
      let time = now - shard.startedAt;
      if (shard.returning) {
        const done = (now - shard.returning.at) / RETURN;
        if (done >= 1 || this.reduced) {
          whole.push(part);
          this.discard(part);
          continue;
        }
        time = shard.returning.from * Math.pow(1 - done, 1.7);
      } else if (time > FALL || this.reduced) continue;
      gl.uniform1f(at.uTime, time);
      gl.uniform1f(at.uImplode, part === 'window' ? 1 : 0);
      gl.uniform1f(at.uBehind, part !== 'window' && windowOpen ? 1 : 0);
      gl.bindVertexArray(shard.points);
      gl.drawArrays(gl.POINTS, 0, shard.count);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    return whole;
  }

  private discard(part: PartId) {
    const shard = this.falling.get(part);
    if (!shard) return;
    this.gl.deleteVertexArray(shard.points);
    for (const buffer of shard.buffers) this.gl.deleteBuffer(buffer);
    this.falling.delete(part);
  }
}

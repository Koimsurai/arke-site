import { Program, type GL, type Target } from './gl';
import { BLUR, BLUR_UNIFORMS, FULLSCREEN } from './shaders';

/** Softens one off-screen picture into another, in one direction at a time. */
export class Blur {
  private readonly program: Program<(typeof BLUR_UNIFORMS)[number]>;

  constructor(private readonly gl: GL) {
    this.program = new Program(gl, FULLSCREEN, BLUR, BLUR_UNIFORMS);
  }

  get ready(): boolean {
    return this.program.ready;
  }

  /** `x` and `y` are the distance between two samples in pixels of `to`. */
  draw(from: Target, to: Target, x: number, y: number) {
    const { gl, program } = this;
    program.use();
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.buffer);
    gl.viewport(0, 0, to.width, to.height);
    from.bindTo(0);
    gl.uniform1i(program.at.uFrom, 0);
    gl.uniform2f(program.at.uTo, to.width, to.height);
    gl.uniform2f(program.at.uStep, x / to.width, y / to.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

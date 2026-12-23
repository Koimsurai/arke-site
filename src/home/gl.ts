export type GL = WebGL2RenderingContext;

/** What browsers call drawing without a graphics card. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render/i;

/**
 * Null without a graphics card: drawing in software would freeze the page, so it shows its plain version instead.
 * With `alpha` the page shows through wherever the picture is not opaque.
 */
export function glOf(canvas: HTMLCanvasElement, alpha = false): GL | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return SOFTWARE.test(renderer) ? null : gl;
}

function shader(gl: GL, type: number, source: string): WebGLShader {
  const made = gl.createShader(type);
  if (!made) throw new Error('the graphics context is gone');
  gl.shaderSource(made, source);
  gl.compileShader(made);
  if (!gl.getShaderParameter(made, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(made) ?? 'shader error');
  return made;
}

/** A linked program with its uniforms looked up by name. */
export class Program<Name extends string> {
  private readonly program: WebGLProgram;
  readonly at: Record<Name, WebGLUniformLocation | null>;

  constructor(
    private readonly gl: GL,
    vertex: string,
    fragment: string,
    uniforms: readonly Name[],
  ) {
    this.program = gl.createProgram();
    gl.attachShader(this.program, shader(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(this.program, shader(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(this.program) ?? 'link error');
    }
    this.at = Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(this.program, name)])) as Record<
      Name,
      WebGLUniformLocation | null
    >;
  }

  use() {
    this.gl.useProgram(this.program);
  }
}

/** An off-screen picture that keeps light linear, so glows add up the way light does. */
export class Target {
  readonly texture: WebGLTexture;
  readonly buffer: WebGLFramebuffer;
  width = 0;
  height = 0;

  constructor(private readonly gl: GL) {
    this.texture = gl.createTexture();
    this.buffer = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  resize(width: number, height: number) {
    const { gl } = this;
    this.width = Math.max(1, Math.ceil(width));
    this.height = Math.max(1, Math.ceil(height));
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.width, this.height, 0, gl.RGBA, gl.HALF_FLOAT, null);
  }

  bindTo(unit: number) {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
  }
}

/** A vertex buffer feeding attribute `slot` of the bound vertex array. */
export function attribute(gl: GL, slot: number, size: number, data: Float32Array | Uint8Array): WebGLBuffer {
  const buffer = gl.createBuffer();
  const bytes = data instanceof Uint8Array;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, size, bytes ? gl.UNSIGNED_BYTE : gl.FLOAT, bytes, 0, 0);
  return buffer;
}

export type GL = WebGL2RenderingContext;

/** What browsers call drawing without a graphics card. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render/i;

/**
 * Null without a graphics card: drawing in software would freeze the page, so it shows its plain version instead.
 * With `alpha` the page shows through wherever the picture is not opaque.
 */
export function glOf(canvas: HTMLCanvasElement, signal: AbortSignal, alpha = false): GL | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha, failIfMajorPerformanceCaveat: true });
  if (!gl || gl.isContextLost()) return null;
  // The driver can crash, or the browser takes the context back. The page then goes on without the picture.
  canvas.addEventListener('webglcontextlost', () => canvas.closest('section')?.classList.add('flat'), { signal });
  // The browser only gives the graphics card its memory back when it cleans up, which can be many pages later. A canvas
  // that stays in the page is used again, and never gets another context.
  const letGo = () => canvas.isConnected || gl.getExtension('WEBGL_lose_context')?.loseContext();
  signal.addEventListener('abort', () => setTimeout(letGo));
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return SOFTWARE.test(renderer) ? null : gl;
}

/** Pixels around the view that are drawn as well, because the page can scroll on before the next picture is there. */
const AROUND = 300;

/** Limits drawing to the part of the canvas that is in view. Switch SCISSOR_TEST off when done. */
export function drawInView(gl: GL, canvas: HTMLCanvasElement) {
  const { top, bottom, height } = canvas.getBoundingClientRect();
  const scale = canvas.height / height;
  const from = Math.max(0, -AROUND - top) * scale;
  const to = canvas.height - Math.max(0, bottom - window.innerHeight - AROUND) * scale;
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, Math.floor(canvas.height - to), canvas.width, Math.max(0, Math.ceil(to - from)));
}

type Places<Name extends string> = Record<Name, WebGLUniformLocation | null>;

/** A program with its uniforms looked up by name. The browser compiles it on the side; see `ready`. */
export class Program<Name extends string> {
  private readonly program: WebGLProgram;
  private readonly shaders: WebGLShader[];
  private readonly parallel: { COMPLETION_STATUS_KHR: number } | null;
  private places: Places<Name> | null = null;

  constructor(
    private readonly gl: GL,
    vertex: string,
    fragment: string,
    private readonly uniforms: readonly Name[],
  ) {
    this.parallel = gl.getExtension('KHR_parallel_shader_compile');
    this.program = gl.createProgram();
    this.shaders = [[gl.VERTEX_SHADER, vertex] as const, [gl.FRAGMENT_SHADER, fragment] as const].map(
      ([type, source]) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error('the graphics context is gone');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(this.program, shader);
        return shader;
      },
    );
    gl.linkProgram(this.program);
  }

  /**
   * Whether it can be used without waiting, which it never can once the context is lost. Any other question makes the
   * page stand still until it is compiled.
   */
  get ready(): boolean {
    if (this.gl.isContextLost()) return false;
    if (this.places || !this.parallel) return true;
    return this.gl.getProgramParameter(this.program, this.parallel.COMPLETION_STATUS_KHR) === true;
  }

  get at(): Places<Name> {
    this.places ??= this.lookUp();
    return this.places;
  }

  private lookUp(): Places<Name> {
    const { gl, program, shaders } = this;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = [...shaders.map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)];
      throw new Error(logs.filter(Boolean).join('\n') || 'link error');
    }
    return Object.fromEntries(
      this.uniforms.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Places<Name>;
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

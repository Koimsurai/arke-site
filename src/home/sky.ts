import { Blur } from './blur';
import type { Geometry } from './geometry';
import { Program, Target, attribute, drawInView, glOf, type GL } from './gl';
import { FILE_COUNT, type Library } from './library';
import { nudge, type Random } from './random';
import { BOW_FRAGMENT, BOW_UNIFORMS, BOW_VERTEX, FULLSCREEN, SCENE, SCENE_UNIFORMS } from './shaders';
import { Sharpness } from './sharpness';

/** What a file in the bow is doing; read by the vertex shader. */
const IN_SKY = 0;
const SELECTED = 0.5;
const MOVING = 1;
const GONE = 2;

const INTRO = 3.3;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const seconds = (): number => performance.now() / 1000;

/** A value that moves to its goal at a steady pace. */
class Glide {
  goal: number;
  constructor(public value: number) {
    this.goal = value;
  }
  step(elapsed: number, duration: number): number {
    const left = this.goal - this.value;
    this.value =
      Math.abs(left) < 0.001 ? this.goal : this.value + Math.sign(left) * Math.min(Math.abs(left), elapsed / duration);
    return this.value;
  }
  jump(value: number) {
    this.value = this.goal = value;
  }
}

/** The WebGL picture behind the page: space, the planet and a rainbow with one point for each file. */
export class Sky {
  readonly dawn = new Glide(0);
  readonly glass = new Glide(1);
  /** Brightens the planet's rim while something is dragged towards it. */
  readonly rimLight = new Glide(0);
  readonly bowLight = new Glide(0);
  /** Less than 1 while the bow that came along from another page is still in its place. */
  bowThere = 1;
  private readonly selecting = new Glide(0);

  private geometry: Geometry | null = null;
  private readonly sharpness: Sharpness;

  private readonly bow: Program<(typeof BOW_UNIFORMS)[number]>;
  private readonly scene: Program<(typeof SCENE_UNIFORMS)[number]>;
  private readonly blur: Blur;
  private readonly sharp: Target;
  private readonly near: [Target, Target];
  private readonly far: [Target, Target];

  private readonly points: WebGLVertexArrayObject;
  private readonly stateBuffer: WebGLBuffer;
  private readonly seeds = new Float32Array(FILE_COUNT * 4);
  private readonly jitter = new Float32Array(FILE_COUNT);
  private readonly places: Float32Array;
  private readonly states = new Float32Array(FILE_COUNT);

  /** When the first picture was drawn. */
  private born = Infinity;
  private last = seconds();
  private spin = 0;
  private selectedGain = 1;
  private movedAt = 0;
  private moving: 'still' | 'falling' | 'rising' = 'still';
  private allAt = 0;
  private all: 'still' | 'falling' | 'rising' = 'still';
  private fedAt = -Infinity;

  static create(
    canvas: HTMLCanvasElement,
    signal: AbortSignal,
    library: Library,
    random: Random,
    reduced: boolean,
  ): Sky | null {
    const gl = glOf(canvas, signal);
    if (!gl?.getExtension('EXT_color_buffer_float') && !gl?.getExtension('EXT_color_buffer_half_float')) return null;
    gl.getExtension('EXT_float_blend');
    gl.getExtension('OES_texture_float_linear');
    return new Sky(canvas, gl, library, random, reduced);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly gl: GL,
    private readonly library: Library,
    random: Random,
    private readonly reduced: boolean,
  ) {
    this.sharpness = new Sharpness(gl, 'sky', 2);
    this.bow = new Program(gl, BOW_VERTEX, BOW_FRAGMENT, BOW_UNIFORMS);
    this.scene = new Program(gl, FULLSCREEN, SCENE, SCENE_UNIFORMS);
    this.blur = new Blur(gl);
    this.sharp = new Target(gl);
    this.near = [new Target(gl), new Target(gl)];
    this.far = [new Target(gl), new Target(gl)];
    for (let i = 0; i < FILE_COUNT; i++) {
      this.jitter[i] = nudge(random, 0.03);
      for (let k = 0; k < 4; k++) this.seeds[i * 4 + k] = random();
    }
    this.places = this.arrange();
    this.points = gl.createVertexArray();
    gl.bindVertexArray(this.points);
    attribute(gl, 0, 4, this.seeds);
    attribute(gl, 1, 1, this.places);
    this.stateBuffer = attribute(gl, 2, 1, this.states);
  }

  /** Begins this many seconds later, for visitors who bring the bow with them from another page. */
  skipIntro(age: number) {
    this.born = seconds() - Math.max(INTRO, age);
  }

  resize(geometry: Geometry) {
    this.geometry = geometry;
    const { canvas, ratio } = this;
    canvas.width = geometry.width * ratio;
    canvas.height = geometry.height * ratio;
    this.sharp.resize(canvas.width, canvas.height);
    for (const target of this.near) target.resize(canvas.width / 8, canvas.height / 8);
    for (const target of this.far) target.resize(canvas.width / 32, canvas.height / 32);
  }

  /** Spreads the files over the whole bow by date, the newest on the left. */
  private arrange(): Float32Array {
    const places = new Float32Array(FILE_COUNT);
    const order = this.library.sorted('time');
    for (let j = 0; j < FILE_COUNT; j++) {
      const i = order[FILE_COUNT - 1 - j];
      const place = Math.abs((j + 0.5) / FILE_COUNT + this.jitter[i]);
      places[i] = place > 1 ? 2 - place : place;
    }
    return places;
  }

  /** Where a file is along the bow, 0 to 1, without its random offset. */
  placeOf(file: number): number {
    return clamp01(this.places[file] - this.jitter[file]);
  }

  drop(files: readonly number[]) {
    this.setMoving(files, 'falling');
  }

  bringBack(files: readonly number[]) {
    this.setMoving(files, 'rising');
  }

  dropAll() {
    this.all = 'falling';
    this.allAt = seconds();
  }

  bringAllBack() {
    this.all = 'rising';
    this.allAt = seconds();
  }

  /** The planet glows for a while after it took something in. */
  feed() {
    this.fedAt = seconds();
  }

  /** Lights up the selected files: the fewer there are, the brighter each one gets. */
  highlight(selected: ReadonlySet<number>) {
    const count = selected.size;
    this.selecting.goal = Math.min(1, count / 2000);
    if (!count) return;
    this.selectedGain = Math.min(7, Math.max(1, (0.75 * FILE_COUNT) / count));
    this.setStates((i) => (selected.has(i) ? SELECTED : IN_SKY));
  }

  /** Device pixels per CSS pixel. */
  get ratio(): number {
    return this.sharpness.ratio;
  }

  /** Seconds since the intro began. */
  get age(): number {
    return seconds() - this.born;
  }

  /** False until the browser has compiled everything. */
  get ready(): boolean {
    return this.bow.ready && this.scene.ready && this.blur.ready;
  }

  /** Whether something moves so fast that every frame counts. */
  get busy(): boolean {
    const now = seconds();
    return this.age < INTRO || now - Math.max(this.movedAt, this.allAt, this.fedAt) < 4;
  }

  /** Makes room for a slow graphics card. True when the canvas needs its new size. */
  lower(): boolean {
    // The intro is not a good measure of the rest.
    return this.age > 1 && this.sharpness.lower(seconds());
  }

  draw() {
    const g = this.geometry;
    if (!g) return;
    const now = seconds();
    this.born = Math.min(this.born, now);
    this.sharpness.measure(() => this.drawAll(g, now));
  }

  private drawAll(g: Geometry, now: number) {
    const { gl } = this;
    const elapsed = now - this.last;
    this.last = now;
    const step = this.reduced ? Infinity : Math.min(0.1, elapsed);
    const time = this.reduced ? 0 : now - this.born;
    const intro = this.reduced ? 1 : Math.min(1, (now - this.born) / INTRO);
    const glow = this.glow(now);
    if (!this.reduced) this.spin += step * (0.02 + 0.5 * glow);
    drawInView(gl, this.canvas);
    this.drawBow(g, now, step, time, intro, glow);
    gl.disable(gl.SCISSOR_TEST);
    this.blur.draw(this.sharp, this.near[0], 0.7, 0);
    this.blur.draw(this.near[0], this.near[1], 0, 1);
    this.blur.draw(this.near[1], this.far[0], 1, 0);
    this.blur.draw(this.far[0], this.far[1], 0, 1);
    drawInView(gl, this.canvas);
    this.drawScene(g, step, time, intro, glow);
    gl.disable(gl.SCISSOR_TEST);
  }

  private drawBow(g: Geometry, now: number, step: number, time: number, intro: number, glow: number) {
    const { gl, canvas } = this;
    const { at } = this.bow;
    gl.bindVertexArray(this.points);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sharp.buffer);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    this.bow.use();
    gl.uniform2f(at.uSize, g.width, g.height);
    gl.uniform1f(at.uDegree, g.degree);
    gl.uniform1f(at.uCentreY, g.centreY);
    gl.uniform1f(at.uRatio, this.ratio);
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uIntro, intro);
    gl.uniform1f(at.uSpan, g.span);
    gl.uniform3f(at.uRing, g.width / 2, g.centreY, g.rim);
    gl.uniform1f(at.uSelected, this.selecting.step(step, 0.35));
    gl.uniform1f(at.uLit, this.selectedGain);
    gl.uniform1f(at.uFall, this.fallen(this.moving, now - this.movedAt, 2.6, 2.2, 1.4));
    gl.uniform1f(at.uFallAll, this.fallen(this.all, now - this.allAt, 3.4, 2.6, 1.5));
    gl.uniform1f(at.uGain, (1 + 0.55 * glow + 0.6 * this.bowLight.step(step, 0.2)) * this.bowThere);
    gl.drawArrays(gl.POINTS, 0, FILE_COUNT);
    gl.disable(gl.BLEND);
  }

  private drawScene(g: Geometry, step: number, time: number, intro: number, glow: number) {
    const { gl, canvas } = this;
    const { at } = this.scene;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.scene.use();
    this.sharp.bindTo(0);
    this.near[1].bindTo(1);
    this.far[1].bindTo(2);
    gl.uniform1i(at.uBow, 0);
    gl.uniform1i(at.uNear, 1);
    gl.uniform1i(at.uFar, 2);
    gl.uniform2f(at.uSize, g.width, g.height);
    gl.uniform1f(at.uDegree, g.degree);
    gl.uniform1f(at.uCentreY, g.centreY);
    gl.uniform1f(at.uRatio, this.ratio);
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uIntro, intro);
    gl.uniform1f(at.uSpin, this.spin);
    gl.uniform3f(at.uRing, g.width / 2, g.centreY, g.rim);
    gl.uniform4f(at.uWindow, g.window.x, g.window.y, g.window.width, g.window.height);
    gl.uniform1f(at.uDawn, this.dawn.step(step, 2.6));
    gl.uniform1f(at.uGlass, this.glass.value);
    gl.uniform1f(at.uGain, 1 + 0.5 * glow + 0.6 * this.rimLight.step(step, 0.2));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** How far along the fall is: counts up while falling, back down to 0 while rising. */
  private fallen(state: typeof this.all, since: number, most: number, from: number, duration: number): number {
    if (state === 'still') return 0;
    if (this.reduced) return state === 'falling' ? 9 : 0;
    return state === 'falling' ? Math.min(most, since) : from * Math.pow(Math.max(0, 1 - since / duration), 2);
  }

  private glow(now: number): number {
    const x = now - this.fedAt - 0.6;
    if (this.reduced || x < 0 || x > 60) return 0;
    return Math.min(1, x / 0.7) * Math.exp(-Math.max(0, x - 0.7) / 2.2);
  }

  private setMoving(files: readonly number[], state: 'falling' | 'rising') {
    this.setStates(() => IN_SKY);
    for (const i of files) this.states[i] = MOVING;
    this.upload(this.stateBuffer, this.states);
    this.movedAt = seconds();
    this.moving = state;
  }

  private setStates(of: (file: number) => number) {
    for (let i = 0; i < FILE_COUNT; i++) this.states[i] = this.library.removed[i] ? GONE : of(i);
    this.upload(this.stateBuffer, this.states);
  }

  private upload(buffer: WebGLBuffer, data: Float32Array) {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
    this.gl.bufferSubData(this.gl.ARRAY_BUFFER, 0, data);
  }
}

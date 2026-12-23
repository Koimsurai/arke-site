// Draws the photos of the fourth screen with scene.glsl and saves them in src/assets/photos:
// node scripts/photos/render.mjs [width] [samples]
// A graphics card needs a few minutes. E2E_CHANNEL=msedge uses the installed Edge.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

/** In the order of the scenes in scene.glsl. */
const PHOTOS = ['sea', 'mountains', 'dunes', 'meadow', 'lake', 'night'];
const THUMBNAIL = 400;

const [width = '1920', samples = '5'] = process.argv.slice(2);
const source = readFileSync(join(import.meta.dirname, 'scene.glsl'), 'utf8');
const target = join(import.meta.dirname, '../../src/assets/photos');

/** Runs in the browser. Small tiles keep the graphics card responsive. */
function draw({ fragment, columns, passes, small }) {
  const rows = Math.round((columns * 9) / 16);
  const canvas = new OffscreenCanvas(columns, rows);
  const gl = canvas.getContext('webgl2', { antialias: false });
  const program = gl.createProgram();
  const vertex =
    '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
  for (const [type, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.uniform2f(gl.getUniformLocation(program, 'uSize'), columns, rows);
  gl.enable(gl.SCISSOR_TEST);
  const sum = new Float32Array(columns * rows * 3);
  const pixels = new Uint8Array(columns * rows * 4);
  const one = new Uint8Array(4);
  const tile = 120;
  for (let pass = 0; pass < passes; pass++) {
    const [x, y] = passes > 1 ? [((pass * 0.754877) % 1) - 0.5, ((pass * 0.56984) % 1) - 0.5] : [0, 0];
    gl.uniform2f(gl.getUniformLocation(program, 'uJitter'), x, y);
    for (let top = 0; top < rows; top += tile) {
      for (let left = 0; left < columns; left += tile * 2) {
        gl.scissor(left, top, tile * 2, tile);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(left, top, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
      }
    }
    gl.readPixels(0, 0, columns, rows, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    for (let i = 0; i < columns * rows; i++) {
      for (let c = 0; c < 3; c++) sum[i * 3 + c] += (pixels[i * 4 + c] / 255) ** 2.2;
    }
  }

  const image = new ImageData(columns, rows);
  for (let i = 0; i < columns * rows; i++) {
    const from = ((rows - 1 - Math.floor(i / columns)) * columns + (i % columns)) * 3;
    // A little grain, as film has, which also hides steps in the dark sky.
    const grain = (Math.random() - 0.5) * 2.4;
    for (let c = 0; c < 3; c++) image.data[i * 4 + c] = (sum[from + c] / passes) ** (1 / 2.2) * 255 + grain;
    image.data[i * 4 + 3] = 255;
  }
  const save = async (wide, quality) => {
    const high = Math.round((wide * 9) / 16);
    const bitmap = await createImageBitmap(image, { resizeWidth: wide, resizeHeight: high, resizeQuality: 'high' });
    const picture = new OffscreenCanvas(wide, high);
    picture.getContext('2d').drawImage(bitmap, 0, 0);
    const file = await picture.convertToBlob({ type: 'image/webp', quality });
    return [...new Uint8Array(await file.arrayBuffer())];
  };
  return Promise.all([save(columns, 0.82), save(small, 0.8)]);
}

const browser = await chromium.launch({
  channel: process.env.E2E_CHANNEL,
  // Direct3D takes minutes to compile the scenes.
  args: ['--use-angle=gl', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  for (const [scene, name] of PHOTOS.entries()) {
    const fragment = source.replace('=SCENE;', `=${scene};`);
    const settings = { fragment, columns: Number(width), passes: Number(samples), small: THUMBNAIL };
    // oxlint-disable-next-line no-await-in-loop -- one at a time is enough for a graphics card
    const [photo, thumbnail] = await page.evaluate(draw, settings);
    writeFileSync(join(target, `${name}.webp`), Buffer.from(photo));
    writeFileSync(join(target, `${name}-s.webp`), Buffer.from(thumbnail));
    console.log(name, photo.length);
  }
} finally {
  await browser.close();
}

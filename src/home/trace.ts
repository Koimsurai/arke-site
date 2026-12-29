import type { Rect } from './geometry';

export interface Dots {
  /** x, y and size of each dot, in page pixels. */
  places: Float32Array;
  colors: Uint8Array;
}

const colorOf = (svg: Element) => getComputedStyle(svg).color;
const isClear = (color: string) => color === 'transparent' || color.endsWith(', 0)');
const fontOf = (s: CSSStyleDeclaration) => `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;

/** Icons have to be images before a canvas can draw them, and images load later: keep them ready. */
export class IconImages {
  private readonly images = new Map<string, HTMLImageElement>();

  prepare(root: ParentNode) {
    for (const svg of root.querySelectorAll('svg:not(#orbit)')) {
      const color = colorOf(svg);
      const key = color + svg.outerHTML;
      if (this.images.has(key)) continue;
      const image = new Image();
      const source = svg.outerHTML.includes('xmlns=')
        ? svg.outerHTML
        : svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      image.src = `data:image/svg+xml,${encodeURIComponent(source.replaceAll('currentColor', color))}`;
      this.images.set(key, image);
    }
  }

  get(svg: Element): HTMLImageElement | undefined {
    const image = this.images.get(colorOf(svg) + svg.outerHTML);
    return image?.complete && image.naturalWidth ? image : undefined;
  }
}

interface Job {
  hero: HTMLElement;
  elements: readonly Element[];
  /** Where the elements are, in page pixels relative to the hero. */
  bounds: Rect;
  /** Size of the finest dot. */
  step: number;
  /** How far the elements have been dragged; SVG coordinates don't include it. */
  dragged: readonly [number, number];
  /** Fills this area first and merges flat areas into bigger dots: for the window. */
  panel: boolean;
  /** What the area shows, if the elements can't tell. */
  picture?: HTMLCanvasElement | null;
  icons: IconImages;
}

const MARGIN = 6;

/** Redraws a part of the page on a canvas and turns every pixel into a dot, so it can break apart in WebGL. */
export function trace({ hero, elements, bounds, step, dragged, panel, picture, icons }: Job): Dots {
  const origin = hero.getBoundingClientRect();
  const left = bounds.x + origin.left - MARGIN;
  const top = bounds.y + origin.top - MARGIN;
  const width = bounds.width + 2 * MARGIN;
  const height = bounds.height + 2 * MARGIN;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width / step);
  canvas.height = Math.ceil(height / step);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  // It has no size when the visitor has left for another page.
  if (!g || !canvas.width || !canvas.height) return { places: new Float32Array(), colors: new Uint8Array() };
  g.scale(1 / step, 1 / step);
  g.translate(-left, -top);
  g.textBaseline = 'alphabetic';
  if (panel) {
    g.fillStyle = '#101113';
    g.beginPath();
    g.roundRect(left + MARGIN, top + MARGIN, bounds.width, bounds.height, 10);
    g.fill();
  }
  if (picture) g.drawImage(picture, left + MARGIN, top + MARGIN, bounds.width, bounds.height);

  const drawPath = (path: Element, s: CSSStyleDeclaration) => {
    const shape = new Path2D(path.getAttribute('d') ?? '');
    g.save();
    g.translate(origin.left + dragged[0], origin.top + dragged[1]);
    if (s.fill !== 'none') {
      g.fillStyle = s.fill;
      g.fill(shape);
    }
    if (s.stroke !== 'none') {
      g.strokeStyle = s.stroke;
      g.lineWidth = Number.parseFloat(s.strokeWidth);
      g.stroke(shape);
    }
    g.restore();
  };

  const drawCurvedText = (text: SVGTextElement, s: CSSStyleDeclaration) => {
    const content = text.textContent;
    g.font = fontOf(s);
    g.fillStyle = s.fill;
    for (let i = 0; i < Math.min(content.length, text.getNumberOfChars()); i++) {
      const at = text.getStartPositionOfChar(i);
      g.save();
      g.translate(at.x + origin.left + dragged[0], at.y + origin.top + dragged[1]);
      g.rotate((text.getRotationOfChar(i) * Math.PI) / 180);
      g.fillText(content[i], 0, 0);
      g.restore();
    }
  };

  const drawText = (node: Text, s: CSSStyleDeclaration) => {
    const content = node.data.trim();
    if (!content) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const box = Array.from(range.getClientRects()).at(0);
    if (!box) return;
    g.font = fontOf(s);
    g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    g.fillStyle = s.color;
    const size = g.measureText(content);
    g.fillText(
      content,
      box.left,
      box.top + (box.height + size.fontBoundingBoxAscent - size.fontBoundingBoxDescent) / 2,
    );
    g.letterSpacing = '0px';
  };

  const draw = (element: Element) => {
    const s = getComputedStyle(element);
    if (s.display === 'none' || s.visibility === 'hidden') return;
    if (s.display !== 'contents') {
      const r = element.getBoundingClientRect();
      if (r.bottom < top || r.top > top + height) return;
      if (element.tagName === 'path') return drawPath(element, s);
      if (element.tagName === 'text') return drawCurvedText(element as SVGTextElement, s);
      if (element.tagName === 'svg' && element.id !== 'orbit') {
        const image = s.opacity === '0' ? undefined : icons.get(element);
        if (image) g.drawImage(image, r.left, r.top, r.width, r.height);
        return;
      }
      if (!isClear(s.backgroundColor)) {
        g.fillStyle = s.backgroundColor;
        g.beginPath();
        g.roundRect(r.left, r.top, r.width, r.height, Math.min(r.height / 2, Number.parseFloat(s.borderRadius) || 0));
        g.fill();
      }
      if (element instanceof HTMLImageElement || element instanceof HTMLCanvasElement) {
        if (element.width) g.drawImage(element, r.left, r.top, r.width, r.height);
        return;
      }
    }
    for (const node of element.childNodes) {
      if (node instanceof Element) draw(node);
      else if (node instanceof Text) drawText(node, s);
    }
  };
  elements.forEach(draw);

  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = new Uint32Array(data.buffer);
  const columns = canvas.width;
  const places: number[] = [];
  const colors: number[] = [];
  const put = (x: number, y: number, size: number) => {
    const at = (y * columns + x) * 4;
    if (data[at + 3] <= 12) return;
    places.push(left - origin.left + (x + size / 2) * step, top - origin.top + (y + size / 2) * step, size * step);
    colors.push(data[at], data[at + 1], data[at + 2], data[at + 3]);
  };
  const block = panel ? 4 : 2;
  const isFlat = (x: number, y: number) => {
    const first = pixels[y * columns + x];
    for (let dy = 0; dy < block; dy++) {
      for (let dx = 0; dx < block; dx++) if (pixels[(y + dy) * columns + x + dx] !== first) return false;
    }
    return true;
  };
  for (let y = 0; y + block <= canvas.height; y += block) {
    for (let x = 0; x + block <= columns; x += block) {
      const size = panel && isFlat(x, y) ? 2 : 1;
      for (let dy = 0; dy < block; dy += size) for (let dx = 0; dx < block; dx += size) put(x + dx, y + dy, size);
    }
  }
  return { places: new Float32Array(places), colors: new Uint8Array(colors) };
}

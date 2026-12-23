import { find } from './dom';
import { arcPath, eyePath, type Geometry } from './geometry';

export interface OrbitState {
  /** The download button is still on the page. */
  download: boolean;
  /** There is something to undo, so the undo button shows. */
  undo: boolean;
}

/**
 * The thin line over the planet and everything on it. The title, the tagline and the download button share the
 * centre axis; the buttons are the line itself, opened up around their text.
 */
export class Orbit {
  /** Where the undo button is now. It slides to the centre when the download button is gone. */
  private undoAngle: number | null = null;
  private undoShown = false;
  private frame = 0;
  private readonly svg: SVGSVGElement;
  private readonly title: HTMLElement;

  constructor(
    hero: HTMLElement,
    private readonly geometry: () => Geometry,
    private readonly state: () => OrbitState,
    private readonly reduced: boolean,
  ) {
    this.svg = find<SVGSVGElement>(hero, '#orbit');
    this.title = find(hero, '#title');
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  layout = () => {
    cancelAnimationFrame(this.frame);
    const g = this.geometry();
    const { phone, degree, width } = g;
    const state = this.state();
    const unit = phone ? 1 : Math.max(1, degree / 22);
    const radius = (phone ? 42.9 : 43.05) * degree;
    const taglineRadius = (phone ? 45.2 : 45.3) * degree;
    this.svg.style.setProperty('--unit', String(unit));
    this.svg.setAttribute('viewBox', `0 0 ${width} ${g.height}`);
    this.placeTitle(g);

    /** The line runs a little past both edges of the screen. */
    const edge = Math.asin(Math.min(0.95, width / 2 / radius)) + 0.02;
    this.set('#line-arc', 'd', arcPath(g, -edge, edge, radius));
    this.set('#tagline-arc', 'd', arcPath(g, -edge, edge, taglineRadius));

    const gap = 12 / radius;
    const space = 6 / radius;
    const hint = this.lengthOf('#hint') / radius;
    const undoHalf = this.button('undo', this.undoAngle ?? 0, radius, unit);
    const downloadAngle = phone && state.undo ? -undoHalf : 0;
    const downloadHalf = this.button('download', downloadAngle, radius, unit);

    // Undo sits left of the download button, mirroring the version on the right.
    let goal = 0;
    if (state.download) goal = phone ? downloadHalf : -(downloadHalf + space + gap + hint / 2 + 20 / radius);
    if (this.undoAngle === null || !this.undoShown || this.reduced) this.undoAngle = goal;
    else if (Math.abs(goal - this.undoAngle) > 0.0004) {
      this.undoAngle += (goal - this.undoAngle) * 0.16;
      this.frame = requestAnimationFrame(this.layout);
    } else this.undoAngle = goal;
    this.undoShown = state.undo;
    this.button('undo', this.undoAngle, radius, unit);

    const hintAngle = -(downloadHalf + space + gap + hint / 2);
    const versionAngle = downloadHalf + space + gap;
    this.set('#hint-arc', 'd', arcPath(g, hintAngle - 0.9, hintAngle + 0.9, radius));
    this.set('#version textPath', 'startOffset', `${((versionAngle + edge) / (2 * edge)) * 100}%`);
    for (const id of ['#hint', '#version']) find<SVGElement>(this.svg, id).style.display = phone ? 'none' : '';

    // The line itself, broken where there is text or a button.
    let path = '';
    if (!phone) {
      const breaks = state.undo
        ? [[this.undoAngle - undoHalf, this.undoAngle + undoHalf]]
        : [[hintAngle - hint / 2 - gap, hintAngle + hint / 2 + gap]];
      if (state.download) {
        breaks.push([downloadAngle - downloadHalf, downloadAngle + downloadHalf]);
        breaks.push([versionAngle - gap, versionAngle + this.lengthOf('#version') / radius + gap]);
      }
      breaks.sort((a, b) => a[0] - b[0]);
      let from = -edge;
      for (const [start, end] of breaks) {
        if (start > from) path += arcPath(g, from, start, radius);
        from = Math.max(from, end);
      }
      if (edge > from) path += arcPath(g, from, edge, radius);
    }
    this.set('#line', 'd', path);
  };

  private placeTitle(g: Geometry) {
    const { style } = this.title;
    const size = Math.min((g.phone ? 4.1 : 3.8) * g.degree, g.width * 0.2);
    style.top = `${g.centreY - (g.phone ? 48.2 : 47.75) * g.degree}px`;
    style.fontSize = `${size}px`;
    const width = this.title.scrollWidth;
    const room = g.phone ? g.width - 32 : g.width * 0.5;
    if (width > room) style.fontSize = `${(size * room) / width}px`;
  }

  /** Draws a button at `angle` and returns half the angle it takes up. */
  private button(id: 'download' | 'undo', angle: number, radius: number, unit: number): number {
    const g = this.geometry();
    const button = find(this.svg, `#${id}`);
    const eye = {
      angle,
      radius,
      half: this.lengthOf(`#${id} text`) / 2 - (g.phone ? 5 : 9 * unit),
      height: 20 * unit,
      tip: (g.phone ? 40 : 66) * unit,
    };
    this.set(`#${id}-arc`, 'd', arcPath(g, angle - 0.9, angle + 0.9, radius));
    find(button, '.rim').setAttribute('d', eyePath(g, eye));
    find(button, '.fill').setAttribute('d', eyePath(g, eye, 3.4 * unit));
    // Three engraved lines along the bottom edge, drawn the way the planet is.
    button.querySelectorAll('.engraved').forEach((line, i) => {
      line.setAttribute('d', eyePath(g, eye, (5.3 + i * 1.9) * unit, true));
    });
    return (eye.half + eye.tip) / radius;
  }

  private lengthOf(selector: string): number {
    return find<SVGTextElement>(this.svg, selector).getComputedTextLength();
  }

  private set(selector: string, name: string, value: string) {
    find(this.svg, selector).setAttribute(name, value);
  }
}

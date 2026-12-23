/** Below this width the page uses its single-column layout. */
const PHONE_WIDTH = 900;

/** Angular radii in degrees. The bows are where real ones are: 40.6-42.4 and 50.4-53.7. */
export const PLANET_RIM = 41.3;
export const BOW_INNER = 50.4;
export const BOW_WIDTH = 3.3;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where everything in the first screen sits. All arcs share one centre: (width / 2, centreY). */
export interface Geometry {
  width: number;
  height: number;
  phone: boolean;
  /** Pixels per degree of radius. */
  degree: number;
  centreY: number;
  /** Half the angle of the rainbow that fits on screen. */
  span: number;
  rim: number;
  window: Rect;
}

/** How much of the first screen is left below its window. */
export const gapBelow = (width: number): number => (width < PHONE_WIDTH ? 12 : 26);

export function measure(width: number, height: number): Geometry {
  const scale = (Math.max(width, PHONE_WIDTH) / 1440 + height / 900) / 2;
  const degree = 22 * scale;
  const centreY = 18 + 53.7 * degree;
  const phone = width < PHONE_WIDTH;
  const top = Math.round(centreY - 40.6 * degree + 10);
  const windowWidth = phone ? width - 20 : Math.round(Math.max(width * 0.74, Math.min(1200, width - 160)));
  return {
    width,
    height,
    phone,
    degree,
    centreY,
    span: Math.asin(Math.min(0.95, (width / 2 + 6) / (BOW_INNER * degree))),
    rim: PLANET_RIM * degree,
    window: {
      x: Math.round((width - windowWidth) / 2),
      y: top,
      width: windowWidth,
      height: height - top - gapBelow(width),
    },
  };
}

type Arcs = Pick<Geometry, 'width' | 'centreY'>;

/** The point at `angle` (clockwise from straight up) on the circle of `radius`, as path data. */
const pointAt = (g: Arcs, angle: number, radius: number): string =>
  `${(g.width / 2 + Math.sin(angle) * radius).toFixed(1)} ${(g.centreY - Math.cos(angle) * radius).toFixed(1)}`;

export const arcPath = (g: Arcs, from: number, to: number, radius: number): string =>
  `M${pointAt(g, from, radius)}A${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 1 ${pointAt(g, to, radius)}`;

export interface Eye {
  angle: number;
  radius: number;
  /** Half the width of the flat middle, where the text goes. */
  half: number;
  height: number;
  /** Length of each pointed end. */
  tip: number;
}

const EYE_STEPS = 120;

/**
 * The outline of a button: the thin line splits in two, goes around the text and closes again.
 * `inset` shrinks it towards the text; `lower` returns the bottom edge alone.
 */
export function eyePath(g: Arcs, eye: Eye, inset = 0, lower = false): string {
  const reach = eye.half + eye.tip;
  const upper: string[] = [];
  const under: string[] = [];
  for (let i = 0; i <= EYE_STEPS; i++) {
    const along = -reach + (2 * reach * i) / EYE_STEPS;
    const k = Math.min(1, (reach - Math.abs(along)) / eye.tip);
    const rise = eye.height * k * k * k * (k * (k * 6 - 15) + 10) - inset;
    if (rise < 0) continue;
    const angle = eye.angle + along / eye.radius;
    upper.push(pointAt(g, angle, eye.radius + rise));
    under.push(pointAt(g, angle, eye.radius - rise));
  }
  return lower ? `M${under.join('L')}` : `M${upper.concat(under.reverse()).join('L')}Z`;
}

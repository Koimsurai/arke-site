import { seededRandom } from '@/home/random';
import { spectrumAt } from '@/lib/spectrum';

/**
 * The bow beside a long text, which is also its table of contents, after the orbit of sora-to-ki: sections are marks at
 * the place they have in the text, and what has been read is bright. Nearly upright, as its centre is far to the right.
 */
interface Shape {
  /** The inner edge at half its height, and the height. */
  x: number;
  top: number;
  height: number;
  radius: number;
  strands: number;
  pitch: number;
  narrow: boolean;
}

/** Below this there is no room for names: the bow stands at the edge and opens a list. */
const NARROW = 900;
/** Between the text and the bow. */
const GAP = 84;
/** What two names need, and what a patch release or the like gets by with. */
const LINE = { major: 25, minor: 20, least: 15 };
const GROW_MS = 1100;
/** A section is being read once it is this close to the top; a link to it leaves it a little higher. */
const NEAR_TOP = 110;

const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

const random = seededRandom(27);
/** Every strand starts and ends somewhere else, and is brighter in some places. */
const STRANDS = Array.from({ length: 13 }, () => {
  const from = -0.02 - 0.13 * random();
  const to = 1.02 + 0.13 * random();
  const pieces: { from: number; to: number; light: number }[] = [];
  for (let at = from; at < to;) {
    const next = Math.min(to, at + 0.06 + 0.24 * random());
    pieces.push({ from: at, to: next, light: 0.35 + 0.65 * random() });
    at = next;
  }
  return pieces;
});

function shapeOf(text: DOMRect): Shape {
  const { innerWidth: width, innerHeight: height } = window;
  if (width < NARROW) {
    return { x: width - 6, top: 84, height: height - 120, radius: 20_000, strands: 6, pitch: 1.5, narrow: true };
  }
  const strands = STRANDS.length;
  const pitch = 3;
  const x = text.right + GAP + strands * pitch;
  return { x, top: 128, height: Math.max(200, height - 240), radius: 1150, strands, pitch, narrow: false };
}

/** Pushes the marks apart where sections are short, and tells whether the small ones have room for their names. */
export function spread(places: readonly number[], minor: readonly boolean[], height: number) {
  const natural = minor.map((small, i) => (i === 0 ? 0 : small ? LINE.minor : LINE.major));
  const need = natural.reduce((sum, gap) => sum + gap, 0);
  const squeeze = Math.min(1, height / Math.max(1, need));
  const crowded = squeeze * LINE.minor < LINE.least && minor.includes(true);
  const majors = minor.filter((small) => !small).length;
  const gaps = crowded
    ? minor.map((small, i) => (i === 0 || small ? 0 : Math.min(LINE.major, height / majors)))
    : natural.map((gap) => gap * squeeze);
  const ys = places.map((place) => clamp(place) * height);
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gaps[i]);
  if (ys.length) ys[ys.length - 1] = Math.min(ys[ys.length - 1], height);
  for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gaps[i + 1]);
  return { at: ys.map((y) => y / height), crowded };
}

/**
 * How far the page is scrolled when each section begins to be read. The last ones never get to the top of the window,
 * so they share what is left to scroll.
 */
export function stopsOf(marks: readonly number[], furthest: number): number[] {
  const stops = marks.map((mark) => Math.max(0, mark - NEAR_TOP));
  const first = stops.findIndex((stop) => stop > furthest);
  if (first < 0) return stops;
  const from = first ? stops[first - 1] : 0;
  const share = (furthest - from) / (stops.length - first);
  return stops.map((stop, i) => (i < first ? stop : from + share * (i - first + 1)));
}

/** The value at x on the line through the points; both lists go up. */
export function between(xs: readonly number[], ys: readonly number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (x < xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  }
  return ys[ys.length - 1];
}

interface Options {
  root: HTMLElement;
  text: HTMLElement;
  /** The names, each with the id of its section in `data-id`, and `data-minor` for the small ones. */
  names: readonly HTMLElement[];
  signal: AbortSignal;
}

export function railOf({ root, text, names, signal }: Options): void {
  const canvas = root.querySelector('canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;
  const minor = names.map((name) => 'minor' in name.dataset);
  let shape = shapeOf(text.getBoundingClientRect());
  let start = 0;
  let end = 0;
  let stops: number[] = [];
  let at: number[] = [];
  let crowded = false;
  let current = -2;
  let frame = 0;
  let quiet = 0;
  let born = matchMedia('(prefers-reduced-motion: reduce)').matches ? -GROW_MS : 0;

  /** 0 is the upper end of the bow, 1 the lower one. */
  const angle = (u: number) => Math.PI + ((0.5 - u) * shape.height) / shape.radius;
  const point = (u: number, radius = shape.radius) => ({
    x: shape.x + shape.radius + Math.cos(angle(u)) * radius,
    y: shape.top + shape.height / 2 + Math.sin(angle(u)) * radius,
  });

  const measure = () => {
    const box = text.getBoundingClientRect();
    shape = shapeOf(box);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(innerWidth * ratio);
    const height = Math.round(innerHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    start = box.top + scrollY;
    end = document.documentElement.scrollHeight - innerHeight;
    const marks = names.map((name) => {
      const section = document.getElementById(name.dataset.id ?? '');
      return section ? section.getBoundingClientRect().top + scrollY : start;
    });
    stops = stopsOf(marks, end);
    ({ at, crowded } = spread(
      marks.map((mark) => (mark - start) / Math.max(1, box.height)),
      minor,
      shape.height,
    ));
    root.classList.toggle('narrow', shape.narrow);
    names.forEach((name, i) => {
      const { x, y } = point(at[i]);
      name.style.transform = shape.narrow ? '' : `translate(${x + 18}px, ${y}px) translateY(-50%)`;
      name.style.maxWidth = shape.narrow ? '' : `${Math.max(80, innerWidth - x - 34)}px`;
    });
    current = -2;
    redraw();
  };

  const light = (index: number) => {
    current = index;
    names.forEach((name, i) => {
      name.classList.toggle('past', i < index);
      name.classList.toggle('on', i === index);
      // Without room, a small one is only named while it is read, in place of the names it would cover.
      const beside = crowded && minor[index] && Math.abs(at[i] - at[index]) * shape.height < LINE.least;
      name.classList.toggle('unnamed', i !== index && (beside || (crowded && minor[i])));
    });
  };

  const draw = (now: number) => {
    frame = 0;
    if (!born) born = now;
    const grown = 1 - (1 - clamp((now - born) / GROW_MS)) ** 3;
    const { radius, strands, pitch, narrow } = shape;
    // Positions on a scaled screen are not whole numbers.
    const scrolled = scrollY + 1;
    const read = between([Math.max(0, start - NEAR_TOP), ...stops, end], [0, ...at, 1], scrolled);
    const centre = { x: shape.x + radius, y: shape.top + shape.height / 2 };
    context.clearRect(0, 0, innerWidth, innerHeight);
    const stroke = (r: number, from: number, to: number) => {
      if (to <= from) return;
      context.beginPath();
      context.arc(centre.x, centre.y, r, angle(to), angle(from));
      context.stroke();
    };

    context.lineWidth = narrow ? 1 : 1.3;
    for (let i = 0; i < strands; i++) {
      // Violet is inside, red outside, as in the sky.
      context.strokeStyle = spectrumAt(1 - i / (strands - 1));
      for (const piece of STRANDS[i]) {
        const to = Math.min(piece.to, piece.from + (piece.to - piece.from) * grown, 1.2 * grown);
        context.globalAlpha = 0.95 * piece.light;
        stroke(radius + i * pitch, piece.from, Math.min(to, read * grown));
        context.globalAlpha = 0.38 * piece.light;
        stroke(radius + i * pitch, Math.max(piece.from, read * grown), to);
      }
    }
    context.globalAlpha = 1;

    const index = stops.findLastIndex((stop) => stop <= scrolled);
    at.forEach((u, i) => {
      if (u > grown) return;
      const inner = point(u, radius - (minor[i] ? 4 : 8));
      const outer = point(u, radius + (narrow ? 0 : 3));
      context.strokeStyle = `rgba(241, 239, 233, ${i === index ? 1 : i < index ? 0.7 : 0.36})`;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(inner.x, inner.y);
      context.lineTo(outer.x, outer.y);
      context.stroke();
    });

    const reader = point(Math.min(read, grown));
    const glow = context.createRadialGradient(reader.x, reader.y, 0, reader.x, reader.y, 13);
    glow.addColorStop(0, 'rgba(255, 246, 228, 0.6)');
    glow.addColorStop(1, 'rgba(255, 246, 228, 0)');
    context.fillStyle = glow;
    context.fillRect(reader.x - 13, reader.y - 13, 26, 26);
    context.fillStyle = '#fffaf0';
    context.beginPath();
    context.arc(reader.x, reader.y, 2.4, 0, 2 * Math.PI);
    context.fill();

    if (index !== current) light(index);
    root.classList.toggle('early', start - scrollY > innerHeight * 0.6);
    root.classList.add('ready');
    if (grown < 1) redraw();
  };

  function redraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  addEventListener(
    'scroll',
    () => {
      root.classList.add('moving');
      clearTimeout(quiet);
      quiet = window.setTimeout(() => root.classList.remove('moving'), 700);
      redraw();
    },
    { signal, passive: true },
  );
  addEventListener('resize', measure, { signal });
  const watcher = new ResizeObserver(measure);
  watcher.observe(text);
  signal.addEventListener('abort', () => {
    watcher.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(quiet);
  });
  measure();
}

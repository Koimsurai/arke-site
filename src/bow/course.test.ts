import { describe, expect, it } from 'vite-plus/test';
import { courseThrough, lengthDownTo, lengthToButton, PHOTO_BOW, POINT_SIZE, riseOf } from './course';

const photo = { x: 290, y: 4000, width: 860, height: 484 };
const eye = { x: 720, y: 5300, half: 86, height: 31, tip: 92 };
const points = courseThrough(photo, eye, 1440);
const at = (i: number) => [...points.subarray(i * POINT_SIZE, (i + 1) * POINT_SIZE)];
const count = points.length / POINT_SIZE;
const all = Array.from({ length: count }, (_, i) => at(i));

describe('the way of the bow', () => {
  it('lies on the bow of the photo wherever it crosses it', () => {
    const inside = all.filter(([x, y]) => x > photo.x + 200 && x < photo.x + photo.width && y < photo.y + photo.height);
    expect(inside.length).toBeGreaterThan(40);
    const centre = [photo.x + PHOTO_BOW.x * photo.width, photo.y + PHOTO_BOW.y * photo.width];
    const middle = (PHOTO_BOW.radius - PHOTO_BOW.width / 2) * photo.width;
    for (const [x, y, , , wide] of inside) {
      expect(Math.hypot(x - centre[0], y - centre[1])).toBeCloseTo(middle, 1);
      expect(wide).toBeCloseTo(PHOTO_BOW.width * photo.width, 1);
    }
  });

  it('has no corners and no gaps', () => {
    for (let i = 2; i < count; i++) {
      const [a, b, c] = [at(i - 2), at(i - 1), at(i)];
      const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
      expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))).toBeLessThan(0.12);
      expect(Math.hypot(c[0] - b[0], c[1] - b[1])).toBeLessThan(40);
      expect(c[6]).toBeGreaterThan(b[6]);
    }
  });

  it('knows how far it has come down', () => {
    const lengths = [4400, 4700, 5000, 6000].map((y) => lengthDownTo(points, y));
    expect(lengths).toEqual(lengths.toSorted((a, b) => a - b));
    expect(lengths[1] - lengths[0]).toBeGreaterThanOrEqual(260);
    expect(lengths[3]).toBeLessThanOrEqual(lengthToButton(points));
  });

  it('opens around the button and leaves the page on the left', () => {
    const [x, y, , , wide] = at(count - 1);
    expect(x).toBeLessThan(-2.6 * wide);
    expect(y).toBeLessThan(eye.y);
    // Beside the button it is level with it, on both sides.
    for (const side of [-1, 1]) {
      const end = eye.x + side * (eye.half + eye.tip);
      expect(Math.min(...all.map((point) => Math.hypot(point[0] - end, point[1] - eye.y)))).toBeLessThan(0.01);
    }
    expect(Math.max(...all.map((point) => point[5]))).toBeCloseTo(2 * eye.height, 3);
    expect(riseOf(eye, eye.half + eye.tip)).toBe(0);
    expect(lengthToButton(points)).toBeLessThan(at(count - 1)[6]);
  });
});

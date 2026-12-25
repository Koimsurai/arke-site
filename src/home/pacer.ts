import { listenUntil } from './dom';

/** Often enough for things that move slowly. A screen may refresh 165 times a second, which costs three times as much. */
const CALM = 1000 / 60;
/** Enough while nobody does anything: what still moves then moves so slowly that one cannot tell. */
const RESTING = 1000 / 30;
/** Milliseconds after the last sign of a visitor. */
const REST_AFTER = 1500;

/**
 * Decides which frames to draw. It draws every second, third or fourth one rather than after a certain time, or the
 * pauses between two pictures would vary and look like stutter.
 */
export class Pacer {
  /** Milliseconds between two frames of this screen, on average. */
  private refresh = CALM;
  private last = -Infinity;
  private skipped = Infinity;
  private busyUntil = Infinity;

  /** From now on it takes a rest whenever the visitor does. Only for pictures that hardly change by themselves. */
  rest(signal: AbortSignal) {
    const listen = listenUntil(signal);
    for (const type of ['scroll', 'pointermove', 'pointerdown', 'wheel', 'keydown']) {
      listen(window, type, () => this.wake(), { capture: true, passive: true });
    }
    this.wake();
  }

  /** Something is about to move. */
  wake(now = performance.now()) {
    this.busyUntil = now + REST_AFTER;
  }

  /** Call this on every frame. `full` is for fast movements: those get every frame. */
  due(now: number, full = false): boolean {
    const passed = now - this.last;
    this.last = now;
    // Longer pauses come from the page having been busy or hidden, not from the screen.
    if (passed > 2 && passed < 40) this.refresh += (passed - this.refresh) * 0.05;
    const pause = now > this.busyUntil ? RESTING : CALM;
    if (!full && ++this.skipped < Math.round(pause / this.refresh)) return false;
    this.skipped = 0;
    return true;
  }
}

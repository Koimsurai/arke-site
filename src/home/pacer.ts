/** Often enough for things that move slowly. A screen may refresh 165 times a second, which costs three times as much. */
const CALM = 1000 / 60;

/**
 * Decides which frames to draw. It draws every second, third or fourth one rather than after a certain time, or the
 * pauses between two pictures would vary and look like stutter.
 */
export class Pacer {
  /** Milliseconds between two frames of this screen, on average. */
  private refresh = CALM;
  private last = -Infinity;
  private skipped = Infinity;

  /** Call this on every frame. `full` is for fast movements: those get every frame. */
  due(now: number, full = false): boolean {
    const passed = now - this.last;
    this.last = now;
    // Longer pauses come from the page having been busy or hidden, not from the screen.
    if (passed > 2 && passed < 40) this.refresh += (passed - this.refresh) * 0.05;
    if (!full && ++this.skipped < Math.round(CALM / this.refresh)) return false;
    this.skipped = 0;
    return true;
  }
}

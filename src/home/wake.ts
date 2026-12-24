/** If there is no answer after this many milliseconds, go on without. */
const PATIENCE = 2000;

let awake: Promise<void> | null = null;

/**
 * The first WebGL canvas of a page starts the graphics driver, and the page stands still until that is done: up to half
 * a second. So a worker asks first, and the page only waits for it.
 */
export function graphicsAwake(): Promise<void> {
  awake ??= new Promise((resolve) => {
    if (typeof OffscreenCanvas === 'undefined') {
      resolve();
      return;
    }
    const worker = new Worker(new URL('./graphics.worker.ts', import.meta.url), { type: 'module' });
    const done = () => {
      worker.terminate();
      resolve();
    };
    worker.addEventListener('message', done);
    worker.addEventListener('error', done);
    setTimeout(done, PATIENCE);
  });
  return awake;
}

/** Lets the page do other things before a long piece of work goes on. */
export const breathe = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

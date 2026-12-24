import type { Page } from '@playwright/test';

/** Draws in software if it must. Without a graphics card, as on CI, the pages would show their plain version. */
export const pretendGraphicsCard = (page: Page) =>
  page.addInitScript(() => {
    // oxlint-disable-next-line typescript/unbound-method -- the proxy passes `this` on
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (target, canvas, [kind, options]: [string, object | undefined]) =>
        Reflect.apply(target, canvas, [
          kind,
          { ...options, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true },
        ]) as unknown,
    });
    // oxlint-disable-next-line typescript/unbound-method -- the same
    WebGL2RenderingContext.prototype.getParameter = new Proxy(WebGL2RenderingContext.prototype.getParameter, {
      apply: (target, gl, [name]: [number]) =>
        name === 0x9246 ? 'a graphics card' : (Reflect.apply(target, gl, [name]) as unknown),
    });
  });

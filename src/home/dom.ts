/** Finds an element the markup in Hero.tsx is known to have. */
export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`missing element: ${selector}`);
  return element;
}

export type Listen = <E extends Event>(
  target: EventTarget,
  type: string,
  handler: (event: E) => void,
  options?: { capture?: boolean; passive?: boolean; once?: boolean },
) => void;

/** Event listeners that all go away when `signal` aborts. */
export const listenUntil =
  (signal: AbortSignal): Listen =>
  (target, type, handler, options) => {
    target.addEventListener(type, handler as EventListener, { ...options, signal });
  };

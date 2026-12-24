/** Finds an element the markup in Hero.tsx is known to have. */
export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`missing element: ${selector}`);
  return element;
}

/**
 * For an IntersectionObserver that watches one element. A busy browser hands over several reports at once, and only the
 * last one says how things are now.
 */
export const newest =
  (tell: (entry: IntersectionObserverEntry) => void): IntersectionObserverCallback =>
  (entries) =>
    tell(entries[entries.length - 1]);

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

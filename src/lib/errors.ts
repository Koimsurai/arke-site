import type { ErrorEvent as Report, StackFrame } from '@sentry/browser';
import { REPORTS } from './reports';

/** An error in a drawing comes back with every frame. */
const MOST = 10;

/** They open pages in browsers with half of everything, and nobody sees what breaks there. */
const ROBOTS = /bot|crawl|spider|slurp|lighthouse|headless|preview/i;

/** Safari hides the name of an extension. */
const EXTENSION = /^(?:[a-z-]+-extension|webkit-masked-url):/;
/** Where our own scripts are. Browsers and apps put more of theirs into every page. */
const OURS = /\/(?:assets|arke)\//;

/** Errors that say nothing about the site. Without `frames` nobody knows where it comes from. */
export function isNoise(error: unknown, frames: readonly Pick<StackFrame, 'filename'>[] = []): boolean {
  const { name = '', message = '' } =
    error instanceof Error || error instanceof DOMException ? error : { message: String(error) };
  return (
    frames.some(({ filename = '' }) => EXTENSION.test(filename)) ||
    (frames.length > 0 && !frames.some(({ filename = '' }) => OURS.test(filename))) ||
    // The connection was gone, or the page is from before an update. It loads again by itself, see again.ts.
    /dynamically imported module|Importing a module script failed|^Failed to fetch$|^Load failed$/.test(message) ||
    // Something put elements into the page before React took it over. If the site did, the tests would fail as well.
    /React error #(?:418\b.*args\[\]=HTML|422\b)/.test(message) ||
    // The browser had more to lay out than fits into a frame.
    message.includes('ResizeObserver loop') ||
    // Another page was opened while the last one was still fading over.
    (/^(?:Abort|InvalidState|Timeout)Error$/.test(name) && /transition/i.test(message))
  );
}

/** Whether the browser translates the page. Chrome puts elements around the text, Edge attributes on them. */
export const isTranslated = (): boolean => document.querySelector('font, [_msttexthash]') !== null;

function withoutNoise(report: Report, { originalException }: { originalException?: unknown }): Report | null {
  const frames = report.exception?.values?.flatMap(({ stacktrace }) => stacktrace?.frames ?? []);
  return isNoise(originalException, frames) ? null : report;
}

/** Most visitors never need it, so it is only fetched for the first error. */
async function start() {
  const sentry = await import('@sentry/browser');
  const { captureException, dedupeIntegration, eventFiltersIntegration, httpContextIntegration, init } = sentry;
  init({
    dsn: REPORTS.dsn,
    tunnel: REPORTS.errors,
    release: import.meta.env.VITE_RELEASE,
    // Only the error, the page and the browser: not what was clicked before, and nothing about the visitor.
    defaultIntegrations: false,
    integrations: [eventFiltersIntegration(), dedupeIntegration(), httpContextIntegration()],
    dataCollection: { userInfo: false, cookies: false },
    beforeSend: withoutNoise,
  });
  return captureException;
}

let started: ReturnType<typeof start> | undefined;
let sent = 0;
let crashed = false;

/** Sends an error to the site's own error list. `caught` is where: the visitor saw a broken page, or nothing at all. */
export async function report(error: unknown, caught: string, extra: Record<string, unknown> = {}): Promise<void> {
  if (!import.meta.env.PROD || ROBOTS.test(navigator.userAgent) || sent >= MOST || isNoise(error)) return;
  // Browsers from before 2022 show the site without any of its styles, so there is nothing to fix for them.
  if (!('CSSLayerBlockRule' in window)) return;
  // Once the real Arke has crashed, everything it is asked to do fails in the same way.
  const crash = error instanceof WebAssembly.RuntimeError;
  if (crash && crashed) return;
  crashed ||= crash;
  sent += 1;
  try {
    started ??= start();
    const capture = await started;
    capture(error, { mechanism: { type: caught, handled: false }, captureContext: { extra } });
  } catch {
    // Without a connection there is nothing to send it with. An error from here would come right back.
    started = undefined;
  }
}

/** Everything that nothing else catches, from before the page is alive. */
export function watchForErrors(): void {
  window.addEventListener('error', ({ error, message, filename }) => {
    const thrown: unknown = error ?? message;
    if (!isNoise(thrown, [{ filename }])) void report(thrown, 'onerror');
  });
  window.addEventListener('unhandledrejection', ({ reason }) => void report(reason, 'onunhandledrejection'));
}

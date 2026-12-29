import { REPORTS } from '../src/lib/reports';

/** What GlitchTip takes from us: errors, and what the content security policy blocked. */
const KINDS = {
  envelope: { type: 'application/x-sentry-envelope', most: 200 * 1024 },
  security: { type: 'application/csp-report', most: 16 * 1024 },
};

type Kind = keyof typeof KINDS;

/** Where to send it: `http://KEY@host/7` is project 7 on that host. */
export function addressOf(dsn: string, kind: Kind): string {
  const { protocol, host, username, pathname } = new URL(dsn);
  return `${protocol}//${host}/api${pathname}/${kind}/?sentry_key=${username}`;
}

function parse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
}

const has = <K extends string>(value: unknown, key: K): value is Record<K, unknown> =>
  typeof value === 'object' && value !== null && key in value;

const urlIn = (report: object, key: string): URL | null => {
  const value = has(report, key) ? String(report[key]) : '';
  return URL.canParse(value) ? new URL(value) : null;
};

/**
 * Whether the browser says that one of our own files asked for what was blocked. Extensions, apps and translators that
 * visitors have put something into every page. For pictures and fonts it never says who asked, so those stay here too:
 * if one of ours was blocked, the tests of the pages would fail.
 */
function isAskedByUs(report: object): boolean {
  const [page, source] = [urlIn(report, 'document-uri'), urlIn(report, 'source-file')];
  return source !== null && source.origin === page?.origin && /^\/(?:assets|arke)\//.test(source.pathname);
}

/** Anyone can send something here, so only what our own pages send goes on. */
function isOurs(kind: Kind, body: string): boolean {
  if (kind === 'envelope') {
    const head = parse(body.slice(0, Math.max(0, body.indexOf('\n'))));
    return has(head, 'dsn') && head.dsn === REPORTS.dsn;
  }
  const sent = parse(body);
  const report = has(sent, 'csp-report') ? sent['csp-report'] : null;
  return typeof report === 'object' && report !== null && isAskedByUs(report);
}

/**
 * Passes a report on to GlitchTip, with the key that only the server knows. The visitor's address stays here. The
 * browser gets the same answer every time: it can do nothing about what goes wrong, and strangers learn nothing.
 */
export async function passOn(kind: Kind, request: Request): Promise<Response> {
  const done = new Response(null, { status: 202, headers: { 'cache-control': 'no-store' } });
  const dsn = process.env.SENTRY_DSN;
  const { type, most } = KINDS[kind];
  if (!dsn || Number(request.headers.get('content-length')) > most) return done;
  const body = await request.text();
  if (body.length > most || !isOurs(kind, body)) return done;
  try {
    const response = await fetch(addressOf(dsn, kind), {
      method: 'POST',
      headers: { 'content-type': type, 'user-agent': request.headers.get('user-agent') ?? '' },
      body,
      signal: AbortSignal.timeout(5000),
    });
    // It says so when the key is wrong or the project is gone. Nobody would notice otherwise.
    if (!response.ok) console.warn(`GlitchTip did not take the ${kind}: ${response.status}`);
  } catch (error) {
    console.warn(`GlitchTip cannot be reached: ${String(error)}`);
  }
  return done;
}

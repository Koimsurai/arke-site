import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test';
import { REPORTS } from '../src/lib/reports';
import { addressOf, passOn } from './glitchtip';

const envelope = (dsn: string) => `${JSON.stringify({ dsn, event_id: 'a' })}\n{"type":"event"}\n{"message":"broken"}`;
const blocked = (report: unknown) => JSON.stringify({ 'csp-report': report });
const post = (body: string) =>
  new Request('https://arke.page/', { method: 'POST', body, headers: { 'x-forwarded-for': '203.0.113.7' } });

const upstream = vi.fn(() => Promise.resolve(new Response()));

beforeEach(() => {
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('SENTRY_DSN', 'http://secret@glitchtip:8000/7');
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  upstream.mockClear();
});

test('an address has the project and the real key', () => {
  expect(addressOf('https://key@example.com/12', 'security')).toBe(
    'https://example.com/api/12/security/?sentry_key=key',
  );
});

test('our own errors go on, without the address of the visitor', async () => {
  const body = envelope(REPORTS.dsn);
  expect((await passOn('envelope', post(body))).status).toBe(202);
  expect(upstream).toHaveBeenCalledExactlyOnceWith(
    'http://glitchtip:8000/api/7/envelope/?sentry_key=secret',
    expect.objectContaining({ body, headers: { 'content-type': 'application/x-sentry-envelope', 'user-agent': '' } }),
  );
});

const page = 'https://arke.page/en';
const elsewhere = { 'document-uri': page, 'blocked-uri': 'https://example.com/a.js' };

test('what the security policy blocked of our own goes on', async () => {
  await passOn('security', post(blocked({ ...elsewhere, 'source-file': 'https://arke.page/assets/a.js' })));
  expect(upstream).toHaveBeenCalledOnce();
});

test.each([
  ['envelope', envelope('https://someone@else.example/1')],
  ['envelope', 'not an envelope'],
  ['envelope', envelope(REPORTS.dsn).padEnd(201 * 1024)],
  ['security', blocked('text')],
  ['security', '{}'],
  ['security', 'null'],
  ['security', blocked(elsewhere)],
  ['security', blocked({ ...elsewhere, 'source-file': page })],
  ['security', blocked({ ...elsewhere, 'source-file': 'chrome-extension' })],
  ['security', blocked({ ...elsewhere, 'source-file': 'https://example.com/assets/a.js' })],
  ['security', blocked({ 'source-file': 'https://arke.page/assets/a.js' })],
] as const)('anything else stops here and gets the same answer: %s %s', async (kind, body) => {
  expect((await passOn(kind, post(body))).status).toBe(202);
  expect(upstream).not.toHaveBeenCalled();
});

test('without a project nothing is sent', async () => {
  vi.stubEnv('SENTRY_DSN', '');
  expect((await passOn('envelope', post(envelope(REPORTS.dsn)))).status).toBe(202);
  expect(upstream).not.toHaveBeenCalled();
});

test('the log says when GlitchTip refuses or is away', async () => {
  upstream.mockResolvedValueOnce(new Response(null, { status: 403 })).mockRejectedValueOnce(new Error('down'));
  expect((await passOn('envelope', post(envelope(REPORTS.dsn)))).status).toBe(202);
  expect((await passOn('envelope', post(envelope(REPORTS.dsn)))).status).toBe(202);
  expect(console.warn).toHaveBeenCalledTimes(2);
});

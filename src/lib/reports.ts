/** Where the browser sends errors, and what it calls itself there. Both ends use this, so it needs nothing of either. */
export const REPORTS = {
  /** Our own server passes them on (server/glitchtip.ts). The name has no word that ad blockers look for. */
  errors: '/api/_report',
  /** What the content security policy kept from loading. */
  blocked: '/api/csp-report',
  /** The error reporting package wants a key. This one opens nothing: the server puts the real one in its place. */
  dsn: 'https://website@arke.page/1',
};

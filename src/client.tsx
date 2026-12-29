import '@/lib/missing';
import { isNotFound, isRedirect } from '@tanstack/react-router';
import { StartClient } from '@tanstack/react-start/client';
import { StrictMode, startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { graphicsAwake } from '@/home/wake';
import { isHome, localeIn } from '@/i18n/locales';
import { loadTexts } from '@/i18n/texts';
import { loadAgain } from '@/lib/again';
import { isTranslated, report, watchForErrors } from '@/lib/errors';

watchForErrors();
// It has time to start while React takes over the page.
if (isHome(location)) void graphicsAwake();

// The usual entry of TanStack Start, but React needs the texts the server wrote the page with first.
const locale = localeIn(location.pathname);
const texts = Promise.resolve(locale && loadTexts(locale));
const waiting = new AbortController();
// Whoever leaves before they are there stops them too, and has to get to the other page.
addEventListener('beforeunload', () => waiting.abort(), { signal: waiting.signal });
texts.then(
  () => waiting.abort(),
  () => waiting.signal.aborted || loadAgain(),
);
void texts.then(() => {
  startTransition(() => {
    // Then the texts are not the ones React expects. It writes the page again, and takes the traces of it away.
    const translated = isTranslated() || document.documentElement.lang !== locale;
    hydrateRoot(
      document,
      <StrictMode>
        <StartClient />
      </StrictMode>,
      {
        // The visitor only sees the page flicker, but something wrote on it before React did.
        onRecoverableError: (error, { componentStack }) => {
          console.error(error);
          if (!translated && !isTranslated()) void report(error, 'recovered', { componentStack });
        },
        // The router shows its own page for these, and then nobody else hears of them.
        onCaughtError: (error, { componentStack }) => {
          console.error(error);
          if (!isNotFound(error) && !isRedirect(error)) void report(error, 'router', { componentStack });
        },
      },
    );
  });
});

import { isNotFound, isRedirect } from '@tanstack/react-router';
import { StartClient } from '@tanstack/react-start/client';
import { StrictMode, startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { localeIn } from '@/i18n/locales';
import { loadTexts } from '@/i18n/texts';
import { report, watchForErrors } from '@/lib/errors';

watchForErrors();

// The usual entry of TanStack Start, but React needs the texts the server wrote the page with first.
const locale = localeIn(location.pathname);
void Promise.resolve(locale && loadTexts(locale)).then(() => {
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <StartClient />
      </StrictMode>,
      {
        // The router shows its own page for these, and then nobody else hears of them.
        onCaughtError: (error, { componentStack }) => {
          console.error(error);
          if (!isNotFound(error) && !isRedirect(error)) void report(error, 'router', { componentStack });
        },
      },
    );
  });
});

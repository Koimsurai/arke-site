import { createRouter } from '@tanstack/react-router';
import { Broken } from './components/Broken';
import { isHome } from './i18n/locales';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: Broken,
    scrollRestoration: true,
    defaultPreload: 'intent',
    // From page to page the texts fade into one another, see stage/stage.css.
    defaultViewTransition: {
      types: ({ fromLocation, toLocation, pathChanged }) => {
        if (!fromLocation || !pathChanged) return false;
        return [isHome(fromLocation) && isHome(toLocation) ? 'words' : 'page'];
      },
    },
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    // From page to page the texts fade into one another, see stage/stage.css.
    defaultViewTransition: { types: ({ fromLocation, pathChanged }) => !!fromLocation && pathChanged && ['page'] },
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

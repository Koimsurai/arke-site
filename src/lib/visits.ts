/**
 * Counts visits with Plausible, which needs no cookies. nginx passes `/s/` on to it (deploy/nginx/arke.page.conf), so the
 * browser talks to nobody but us. Only with VITE_PLAUSIBLE_SCRIPT: the name of the script Plausible made for the site.
 *
 * To leave a browser out, run `localStorage.plausible_ignore = 'true'` in it once.
 */
export function visitScripts(name = import.meta.env.VITE_PLAUSIBLE_SCRIPT) {
  if (!name) return [];
  return [
    { src: `/s/js/${name}`, async: true },
    {
      // Plausible's own snippet: it keeps the settings until the script is there. The script would send the visits to
      // Plausible itself, where ad blockers and our own security policy stop them.
      children:
        'window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},' +
        'plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init({endpoint:"/s/event"})',
    },
  ];
}

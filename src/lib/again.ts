const KEY = 'loaded-again';
/** A page that breaks again this soon, in milliseconds, would do so every time. */
const SOON = 10_000;

/**
 * Loads the page again when it cannot go on, mostly because the connection was gone for a moment and one of its files did
 * not come. False if that was just tried, or if the browser keeps no note of it.
 */
export function loadAgain(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < SOON) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  location.reload();
  return true;
}

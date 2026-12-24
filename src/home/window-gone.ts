import type { Listen } from './dom';

/** Tells the second screen, whose files come from under the window of the first one, when that window is deleted. */
const news = new EventTarget();

export function tellWindowGone(gone: boolean): void {
  news.dispatchEvent(new CustomEvent('window', { detail: gone }));
}

export function onWindowGone(listen: Listen, handler: (gone: boolean) => void): void {
  listen<CustomEvent<boolean>>(news, 'window', ({ detail }) => handler(detail));
}

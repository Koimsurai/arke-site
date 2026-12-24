import type { Kind } from './library';

type Raw = Record<string, string>;
const lineArt = import.meta.glob<string>('../assets/arke/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const fileArt = import.meta.glob<string>('../assets/arke/files/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const placeArt = import.meta.glob<string>('../assets/arke/places/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const read = (from: Raw, folder: string, name: string): string => from[`../assets/arke/${folder}/${name}.svg`].trim();
const inner = (svg: string) => svg.replace(/<\/?svg[^>]*>/g, '').replace('fill="black"', '');
const paint = (svg: string, colors: Record<string, string>) =>
  svg.replace(/\{(\w+)\}/g, (_, name: string) => colors[name] ?? '');
const sized = (svg: string, px: number) =>
  svg.replace(/<svg[^>]*>/, (tag) =>
    tag.replace(/ (width|height)="[^"]*"/g, '').replace('<svg', `<svg width="${px}" height="${px}"`),
  );

/** One of Arke's line icons, drawn in the text colour. */
export const lineIcon = (name: string): string => read(lineArt, 'icons', name).replaceAll('"black"', '"currentColor"');

export const folderIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><g fill="#e0a02f">${inner(read(lineArt, 'icons', 'folder-back'))}</g><g fill="#f7c64f">${inner(read(lineArt, 'icons', 'folder-front'))}</g></svg>`;

const PAPER = { deep: '#b07a3a', body: '#e6bd80', ink: '#7d5423', pale: '#f8e6c6', band: '#c9992c', letters: '' };

export const kindIcon = (kind: Kind): string =>
  kind === 'folder' ? folderIcon : sized(paint(read(fileArt, 'files', `${kind}-s`), PAPER), 16);

/** The large version, for the preview pane and the views with pictures. */
export const largeKindIcon = (kind: Kind): string =>
  kind === 'folder' ? sized(folderIcon, 48) : paint(read(fileArt, 'files', `${kind}-l`), PAPER);

/** The colours of Arke's dark theme, from place_colors() in its theme.rs. */
const PLACES = {
  home: { light: '#feb992', deep: '#ce6f33' },
  user: { light: '#cec0ff', deep: '#9379d7' },
  desktop: { light: '#77d9ff', deep: '#089ac3' },
  download: { light: '#98dfa2', deep: '#46a359' },
  documents: { light: '#adccfe', deep: '#588be0' },
  drive: { light: '#b5cde7', deep: '#738fad' },
};
export type PlaceArt = keyof typeof PLACES;

export const placeIcon = (name: PlaceArt, px = 20): string =>
  sized(paint(read(placeArt, 'places', name), PLACES[name]), px);

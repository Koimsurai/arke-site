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

/** The large version for the preview pane; only the kinds found in ordinary folders have one. */
export const largeKindIcon = (kind: Kind): string => paint(read(fileArt, 'files', `${kind}-l`), PAPER);

const PLACES = {
  desktop: { light: '#7fd0e8', deep: '#2ba3c4' },
  downloads: { light: '#8fd6a0', deep: '#3da35d' },
  documents: { light: '#a9c8ff', deep: '#5b8def' },
};

export const placeIcon = (name: keyof typeof PLACES, px = 22): string =>
  sized(paint(read(placeArt, 'places', name), PLACES[name]), px);

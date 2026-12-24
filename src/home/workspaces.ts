import type { Place } from './disk';

/** One folder of a tab, with its own way back and forward, and what was selected in it while another tab is shown. */
export interface Side {
  place: Place;
  readonly before: Place[];
  readonly after: Place[];
  selected: number[];
  /** The row its keyboard moves start from. */
  anchor: number;
  scroll: number;
}

export interface Tab {
  /** One folder, or two next to each other. */
  readonly sides: Side[];
  /** The side that has the keys. */
  active: number;
}

export type WorkspaceId = 'work' | 'photos' | 'home';

/** A set of tabs with a name, an icon and a colour. */
export interface Workspace {
  readonly id: WorkspaceId;
  readonly icon: string;
  readonly color: string;
  readonly tabs: Tab[];
  /** The tab that is shown, as its place among `tabs`. */
  active: number;
}

export const sideOn = (place: Place): Side => ({
  place,
  before: [],
  after: [],
  selected: [],
  anchor: 0,
  scroll: 0,
});
export const tabOn = (place: Place): Tab => ({ sides: [sideOn(place)], active: 0 });

export const makeWorkspaces = (): Workspace[] => [
  { id: 'work', icon: 'brush', color: '#c39bf0', tabs: [tabOn('site'), tabOn('rainbow'), tabOn('design')], active: 0 },
  { id: 'photos', icon: 'camera', color: '#4cc3bd', tabs: [tabOn('trip'), tabOn('family')], active: 0 },
  { id: 'home', icon: 'kf-home', color: '#8fd6a0', tabs: [tabOn('recipes'), tabOn('downloads')], active: 0 },
];

import type { PhotoId } from './desk';

const art = import.meta.glob<string>('../assets/photos/*.webp', { query: '?url', import: 'default', eager: true });

export const photoUrl = (photo: PhotoId): string => art[`../assets/photos/${photo}.webp`];
export const thumbnailUrl = (photo: PhotoId): string => art[`../assets/photos/${photo}-s.webp`];
export const lightUrl = (photo: PhotoId): string => art[`../assets/photos/${photo}-light.webp`];

export const PHOTO_WIDTH = 1920;
export const PHOTO_HEIGHT = 1080;

/** Bytes. */
export const PHOTO_SIZES: Record<PhotoId, number> = {
  lake: 336_378,
  meadow: 129_298,
  mountains: 286_920,
  dunes: 45_150,
  sea: 91_868,
  night: 83_318,
};

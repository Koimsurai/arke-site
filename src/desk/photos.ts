import type { PhotoId } from './desk';

const art = import.meta.glob<string>('../assets/photos/*.webp', { query: '?url', import: 'default', eager: true });

export const photoUrl = (photo: PhotoId): string => art[`../assets/photos/${photo}.webp`];
export const thumbnailUrl = (photo: PhotoId): string => art[`../assets/photos/${photo}-s.webp`];
export const lightUrl = (photo: PhotoId): string => art[`../assets/photos/${photo}-light.webp`];

export const PHOTO_WIDTH = 1920;
export const PHOTO_HEIGHT = 1080;

/** Bytes. */
export const PHOTO_SIZES: Record<PhotoId, number> = {
  lake: 451_370,
  meadow: 83_584,
  mountains: 171_416,
  dunes: 42_622,
  sea: 84_780,
  night: 103_046,
};

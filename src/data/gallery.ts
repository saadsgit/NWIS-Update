// Event albums. Photos for each album are served by the existing NWIS gallery
// (see site.legacyGalleryAlbum). Add a new album by dropping its cover photo into
// src/assets/gallery/<id>.jpg and adding a line below (newest first).
import type { ImageMetadata } from 'astro';

const covers = import.meta.glob<{ default: ImageMetadata }>('../assets/gallery/*.jpg', { eager: true });

export type Album = { id: number; year: string; title: string };

const albums: Album[] = [
  { id: 267, year: '2026-2027', title: 'Sports Day' },
  { id: 266, year: '2026-2027', title: 'Cooking Day' },
  { id: 265, year: '2026-2027', title: 'Children’s Day' },
  { id: 264, year: '2026-2027', title: 'Red Day' },
  { id: 263, year: '2026-2027', title: 'Blue Day' },
  { id: 262, year: '2026-2027', title: 'Sustainability Week' },
  { id: 261, year: '2026-2027', title: 'Field Trip' },
  { id: 260, year: '2026-2027', title: 'Investiture Ceremony' },
  { id: 259, year: '2026-2027', title: 'Safety Awareness Week' },
  { id: 258, year: '2026-2027', title: 'Saudi National Day' },
  { id: 257, year: '2026-2027', title: 'Ice-Cream Day' },
  { id: 256, year: '2026-2027', title: 'Friendship Day' },
  { id: 255, year: '2026-2027', title: 'Back to School' },
  { id: 254, year: '2025-2026', title: 'Graduation Day' },
  { id: 253, year: '2025-2026', title: 'Walkathon' },
  { id: 251, year: '2025-2026', title: 'Children’s Day' },
  { id: 250, year: '2025-2026', title: 'Yellow Day' },
  { id: 249, year: '2025-2026', title: 'Gergean' },
  { id: 248, year: '2025-2026', title: 'Founding Day' },
  { id: 247, year: '2025-2026', title: 'Welcome Ramadan' },
  { id: 246, year: '2025-2026', title: '100 Days of School' },
  { id: 241, year: '2025-2026', title: 'Cooking Class' },
  { id: 240, year: '2025-2026', title: 'Sustainability Week' },
  { id: 239, year: '2025-2026', title: 'Field Trip' },
  { id: 238, year: '2025-2026', title: 'Blue Day' },
  { id: 237, year: '2025-2026', title: 'Red Day' },
  { id: 236, year: '2025-2026', title: 'Saudi National Day' },
  { id: 235, year: '2025-2026', title: 'Investiture Ceremony' },
  { id: 233, year: '2025-2026', title: 'Safety Awareness Week' },
  { id: 232, year: '2025-2026', title: 'Friendship Day' },
  { id: 231, year: '2025-2026', title: 'Ice-Cream Day' },
  { id: 230, year: '2025-2026', title: 'Back to School' },
  { id: 205, year: '2024-2025', title: 'Graduation Day' },
  { id: 204, year: '2024-2025', title: 'Dramatics' },
  { id: 203, year: '2024-2025', title: 'Gergean' },
  { id: 201, year: '2024-2025', title: 'Flag Day' },
  { id: 200, year: '2024-2025', title: 'Welcome Ramadan' },
  { id: 198, year: '2024-2025', title: 'Founding Day' },
  { id: 197, year: '2024-2025', title: 'Pink Day' },
  { id: 196, year: '2024-2025', title: 'Yellow Day' },
  { id: 195, year: '2024-2025', title: '100 Days of School' },
  { id: 194, year: '2024-2025', title: 'Fun Sale' },
  { id: 193, year: '2024-2025', title: 'Sports Day' },
  { id: 192, year: '2024-2025', title: 'Teddy Bear Picnic' },
  { id: 191, year: '2024-2025', title: 'Hygiene Week' },
  { id: 190, year: '2024-2025', title: 'Green Day' },
  { id: 189, year: '2024-2025', title: 'Brown Day' },
  { id: 188, year: '2024-2025', title: 'Children’s Day' },
  { id: 187, year: '2024-2025', title: 'Sustainability Week' },
  { id: 186, year: '2024-2025', title: 'Blue Day' },
  { id: 185, year: '2024-2025', title: 'Field Trip' },
  { id: 184, year: '2024-2025', title: 'Character Day' },
  { id: 183, year: '2024-2025', title: 'Saudi National Day' },
  { id: 182, year: '2024-2025', title: 'Safety Awareness Week' },
  { id: 181, year: '2024-2025', title: 'World Peace Day' },
  { id: 180, year: '2024-2025', title: 'Red Day' },
  { id: 179, year: '2024-2025', title: 'Quran Recitation' },
  { id: 177, year: '2024-2025', title: 'Investiture Ceremony' },
  { id: 176, year: '2024-2025', title: 'Ice-Cream Day' },
  { id: 175, year: '2024-2025', title: 'Friendship Day' },
  { id: 174, year: '2024-2025', title: 'Back to School' },
];

export const galleryAlbums = albums.map((a) => ({
  ...a,
  cover: covers[`../assets/gallery/${a.id}.jpg`].default,
}));

export const galleryYears = [...new Set(albums.map((a) => a.year))];

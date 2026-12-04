import type { ImageMetadata } from 'astro';

const STEPS = [160, 240, 320, 480, 640, 800, 960, 1280, 1600, 2000, 2560];

/**
 * Responsive `widths` and `sizes` for a photo shown with `object-fit: cover`
 * inside a frame of a fixed aspect ratio (width / height).
 *
 * Browsers choose from `srcset` by width only. When a wide photo fills a
 * taller frame, the visible height decides sharpness, so the browser picked a
 * file far too small (for example a 1040×376 file stretched to fill a frame
 * 540px tall). This scales `sizes` by how much the frame crops the photo, and
 * always offers the full-resolution original as the largest option.
 *
 * Pass the narrowest (tallest) aspect ratio the frame uses at any breakpoint.
 */
export function coverImage(src: ImageMetadata, frameAspect: number, sizes: string) {
  const crop = Math.max(1, src.width / src.height / frameAspect);
  const widths = [...STEPS.filter((w) => w < src.width), src.width];
  const scaled =
    crop < 1.02
      ? sizes
      : sizes
          .split(',')
          .map((entry) => {
            const match = entry.trim().match(/^(\([^)]*\)\s+)?(.+)$/);
            if (!match) return entry.trim();
            const [, media = '', length] = match;
            return `${media}calc(${length.trim()} * ${crop.toFixed(2)})`;
          })
          .join(', ');
  return { widths, sizes: scaled };
}

// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Static build: `npm run build` outputs plain HTML/CSS/JS to ./dist,
// which can be uploaded to any web host (Apache, Nginx, S3, Netlify, etc.).
//
// SITE_URL and BASE_PATH let the same code be served from a sub-folder
// (e.g. GitHub Pages: SITE_URL=https://saadsgit.github.io BASE_PATH=/NWIS).
// Without them the site builds for the real domain root.
const site = process.env.SITE_URL || 'https://www.newworldschool.com.sa';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  image: {
    // Responsive images get srcset/sizes automatically.
    layout: 'constrained',
  },
  // Prefetch internal links on hover so view transitions feel instant.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // The Three.js globe chunk (~560 KB, ~140 KB gzipped) loads only on the
      // home page, after the first paint, so it is allowed to exceed 500 KB.
      chunkSizeWarningLimit: 650,
    },
  },
});

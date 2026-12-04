# New World International School website

A redesign of [newworldschool.com.sa](https://www.newworldschool.com.sa/), built with [Astro](https://astro.build/), [Tailwind CSS](https://tailwindcss.com/), [GSAP](https://gsap.com/) and [Three.js](https://threejs.org/) as a fully static site. It keeps the school's logo and blue-and-white identity, and carries over all content from the current site.

The visual and motion rules (palette, type, motion, page layouts) are written up in [docs/design-direction.md](docs/design-direction.md).

## Quick start

Requires Node.js 22.23.4 or newer (Astro 7's minimum).

```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production build into ./dist
npm run preview  # serve the production build locally
npm run check    # type-check all pages and components
```

## Grounded school chatbot

The site-wide **Ask NWIS** widget is mounted from `src/layouts/BaseLayout.astro`. It calls the separate Flask service in `backend/`, which retrieves relevant text from a generated corpus of all rendered site pages and public PDFs before asking the language model to answer. Answers include links to the source pages. Unrelated questions are declined politely, and speech is available on demand through Fish Audio.

The Astro site is static and cannot hold API keys or run RAG itself. Set `PUBLIC_CHAT_API_URL` to the deployed backend's HTTPS origin when building the site. Keep `OPENROUTER_API_KEY` and `FISH_AUDIO_API_KEY` only in the backend environment. See [`backend/README.md`](backend/README.md) for corpus generation, local setup, environment variables, API details and production deployment.

After changing public content, rebuild and regenerate the checked-in corpus:

```bash
npm run build
python backend/ingest.py
```

### Viewing in VS Code

1. Clone the repo and open the folder in VS Code (**File → Open Folder…**).
2. Accept the prompt to install the recommended **Astro** extension (syntax highlighting for `.astro` files).
3. Open the terminal (**Terminal → New Terminal**) and run `npm install`, then `npm run dev`.
4. Ctrl/Cmd-click the `http://localhost:4321/` link in the terminal. Pages reload automatically when you save a file.

## Deploying

`npm run build` produces plain HTML, CSS, JS and optimised images in `dist/`. Upload the **contents** of `dist/` to the web root of any static host (the current Apache/cPanel hosting works, as do Netlify, Vercel, Cloudflare Pages or S3).

- `public/.htaccess` adds 301 redirects from every old URL (`about.html`, `kinder.html`, `terms.html`, `gallery.php`, …) to its new page, so existing links and Google results keep working. It is used automatically on Apache hosts.
- The **Gallery** page links each album to the existing `galview.php?functionId=…` pages, so keep `galview.php` and the `img/20xx-20xx/` photo folders on the server when you deploy.

## Pages

| URL | Content |
| --- | --- |
| `/` | Home: hero, accreditations, welcome, programmes, stats, news and upcoming dates, school life, testimonials, gallery, map |
| `/about/` | Who we are, vision, mission, aims |
| `/leadership/` | Leadership team and messages (tabbed) |
| `/staff/` | Leadership portraits, searchable staff directory, careers |
| `/news/` | Featured story, filterable news and achievements, recent event albums |
| `/calendar/` | School year strip, month grid, filterable list of term dates, holidays and exams |
| `/calendar.ics`, `/calendar/<id>.ics` | The whole calendar as a subscribable feed, and one file per date |
| `/graduate-profile/` | The eight graduate attributes |
| `/accolades/` | Academic honours and a filterable trophy gallery |
| `/programmes/` and `/programmes/{kindergarten,primary,middle,high}/` | Cambridge Pathway overview and one page per stage |
| `/external-exams/` | Checkpoint, IGCSE, AS & A Level, subject codes, university notes |
| `/teaching-learning/` | Smart classrooms, 21st-century skills, safety |
| `/admissions/` | Six-step process, documents, downloadable forms, fees and terms |
| `/admissions/uniform/` | Uniform guide |
| `/campus/` | Facilities, photo tour, library, anti-bullying, university visits |
| `/students/` | Student Council, houses, mentoring, counselling |
| `/parents/` | EdConnect LMS, Parent Council, quick links |
| `/alumni/` | Alumni stories and yearly graduate lists (PDF) |
| `/gallery/` | Event albums filtered by school year |
| `/contact/` | Contact cards, enquiry form, map, key contacts |

## Editing content

Most content lives in small, typed data files, so routine updates don't require touching page layouts:

| File | What it controls |
| --- | --- |
| `src/data/site.ts` | Phone, email, address, admissions year, social links, LMS link, navigation menu, home-page stats |
| `src/data/calendar.ts` | School calendar: term dates, holidays, exams and school events. Feeds the Calendar page, the `.ics` files and the "upcoming dates" lists on Home, Admissions and External Exams |
| `src/data/news.ts` | News and achievements with their photos (the first is featured on the News page; the first three appear on the home page) |
| `src/data/programmes.ts` | Kindergarten / Primary / Middle / High School text and photos |
| `src/data/subjects.ts` | IGCSE / AS & A Level / O Level subject codes and university notes |
| `src/data/leadership.ts` | Leadership team and their messages |
| `src/data/contacts.ts` | Staff directory on the Staff page and key contacts on the Contact page |
| `src/data/accolades.ts` | Trophy gallery on the Accolades page |
| `src/data/alumni.ts` | Alumni stories and yearly PDF lists |
| `src/data/testimonials.ts` | Graduate testimonials carousel |
| `src/data/gallery.ts` | Event albums. To add one, save its cover as `src/assets/gallery/<album-id>.jpg` and add a line at the top of the list |

Downloadable forms and PDFs are in `public/documents/`. Replace a file with one of the same name to update it.

### Changing the admissions year

Edit `admissionsYear` in `src/data/site.ts`. The announcement bar, hero button, admissions page and call-to-action banners all update together.

### Updating the calendar

Each date is one line in `src/data/calendar.ts`, for example:

```ts
{ id: 'sports-day', title: 'Sports Day', start: '2027-03-25', category: 'event', note: 'Parents are welcome from 8 am.' },
```

Use `end` (inclusive) for dates longer than one day. Keep the list in date order and give every entry a unique `id`. Past dates are dimmed automatically and the next one is highlighted, based on today's date in Riyadh. At the start of each school year, update `schoolYear` and replace the holiday and exam dates.

## Design system

Full rules are in [docs/design-direction.md](docs/design-direction.md). In short:

- **Colours** (tokens in `src/styles/global.css` under `@theme`): NWIS Blue `#0d19a3` and Navy `#080f5b` on white, the emblem's Globe Blue `#1b9ce5` for graphic lines, and the logo's yellow `#ffcc00` only as a small signal colour.
- **Type**: Bricolage Grotesque for headlines, Figtree for text, and Instrument Serif Italic for one accent phrase per headline. All self-hosted (no Google Fonts requests). Mark the accent phrase with asterisks in component props, e.g. `title="Join the New World *family*"`.
- **Styling**: Tailwind CSS 4 utilities in the markup, with shared components (`.btn`, `.card`, `.eyebrow`, `.orbit`, `.chip`…) defined in `global.css`.
- **Icons**: Lucide (UI) and Simple Icons (Facebook/Instagram), inlined at build time.
- **Logo**: the original emblem and wordmark, cropped from the current site header into separate transparent PNGs in `src/assets/brand/`.

## Motion

Animation is added with data attributes, so pages stay plain HTML:

| Attribute | Effect |
| --- | --- |
| `data-reveal` (`="fade"`, `"scale"`, `"left"`, `"right"`, `"clip"`) | Fade up (or the named variant) once when scrolled into view; `clip` wipes an image in |
| `data-stagger` | Reveals each child in turn |
| `data-split` | Headline lines rise out of a mask (`data-split="hero"` plays on page load) |
| `data-scrub` | Words light up with the scroll position |
| `data-count` | Counts up to the number |
| `data-parallax="8"` | Drifts by up to that percentage while scrolling (desktop only) |
| `data-journey` | A line that fills with the scroll and marks `data-journey-step` items as reached |
| `data-spotlight` | Soft glow that follows the pointer |

| `data-tilt="5"` | Turns towards the mouse pointer by up to that many degrees, with a moving highlight (links styled as `.card` tilt by default) |

The code is in `src/scripts/motion.ts` (GSAP ScrollTrigger and SplitText) and `src/scripts/ui.ts` (menus, filters, calendar, directory, tilt, the page-transition origin and the "Pause motion" switch). Page transitions use Astro's `<ClientRouter />`: the new page opens as a circle from the clicked link. Because the router swaps the page without a reload, every script sets itself up on each page and tears down before the next one (see `src/scripts/main.ts`).

### 3D globe

The home hero globe is built with [Three.js](https://threejs.org/) in `src/scripts/globe/`. It loads only on pages with a `[data-globe3d]` element, after the browser is idle, and falls back to the SVG globe without WebGL or JavaScript, or with Save-Data on.

- Campus position, destinations and caption: `src/data/globe.ts`.
- Land and Saudi Arabia dots: `src/scripts/globe/mask.ts`, a compact bitmask generated from Natural Earth data by `node scripts/generate-globe-mask.mjs`. The dev dependencies `world-atlas`, `topojson-client` and `d3-geo` are only needed to re-run that script.
- The "Pause motion" button (`[data-motion-toggle]`, in the top bar of every page) stops the globe, the marquee and other looping animation, and remembers the choice in `localStorage`. Without JavaScript the loops don't start, because the button can't work.

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus rings, ARIA-correct menus, tabs, carousel and dialogs, and keyboard support (Esc closes menus, arrow keys switch tabs).
- With `prefers-reduced-motion: reduce`, nothing animates and all content shows immediately.
- All content is readable without JavaScript. A safety timer reveals everything if the animation script fails to start.
- Images are converted to responsive WebP with `srcset`, and below-the-fold images are lazy-loaded.
- The client JavaScript is the animation and interface bundle (about 55 KB gzipped, mostly GSAP) and Astro's router. GSAP Flip loads only on pages with filters, and Three.js (about 140 KB gzipped) only on the home page.

## Notes

- The **Contact** form opens the visitor's email app with the message pre-filled, so no server is needed. To receive submissions directly instead, point the form at a form service (e.g. Formspree) or a small backend.
- The home-page statistics (students, teachers, awards) are taken from the current site. The "50+ nationalities" figure comes from the current About page. Update them in `src/data/site.ts`.
- **Calendar sources.** Holiday dates and the first and last school days come from the Ministry of Education calendar for 1448 AH, as published by [Al-Ain News](https://al-ain.com/article/saudi-school-year-2026-start) on 23 August 2026. Exam dates come from Cambridge International's key-dates documents for the June 2027 series and the May 2027 Checkpoint series. The school should confirm these and add its own events (sports day, parent meetings, graduation).
- **News photos** are general NWIS photos chosen to suit each story. They do not show the students named in the stories.

## Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main` (and on manual runs). In the repository settings, set **Pages > Source** to **GitHub Actions**. GitHub Pages on a private repository needs a paid GitHub plan (Pro, Team or Enterprise).

The site is served from a sub-folder named after the repository, for example `https://saadsgit.github.io/NWIS-Update/`. The workflow works out two environment variables from the repository's owner and name, and `astro.config.mjs` reads them:

- `SITE_URL`: the origin, used for canonical URLs and social image links (default `https://www.newworldschool.com.sa`).
- `BASE_PATH`: the sub-folder (default `/`).
- `PUBLIC_CHAT_API_URL`: set this GitHub Actions repository variable to the deployed chatbot backend's HTTPS origin. If it is empty, the widget explains that chat is not connected rather than sending questions anywhere.

Internal links and `public/` file URLs go through the `url()` helper in `src/utils/url.ts`, which adds the base path. Use it for any new root-relative link, for example `href={url('/about/')}`.

To deploy at the real domain root, run `npm run build` without those variables and upload `dist/`.

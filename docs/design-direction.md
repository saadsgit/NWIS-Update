# NWIS website revamp: design direction

This document sets the visual and motion rules for the New World International School (NWIS) website. It covers the palette, type, layout, motion and the page layouts for Home, Admissions, Calendar, Staff, News and Contact. Every other page reuses the same templates and components.

## 1. Goals

| Audience | What they need first |
| --- | --- |
| Prospective parents | Why NWIS, the Cambridge pathway, how to apply, how to visit |
| Current parents | Term dates and holidays, school news, who to contact, the LMS |
| Students and alumni | Achievements, school life, exam dates |
| Job seekers | Who leads the school and where to send a CV |

1. Admissions is always one click away (header button, home hero, every page footer banner).
2. Everyday information (dates, news, phone numbers) is reachable in two clicks or fewer.
3. The site feels current and confident while staying recognisably NWIS: same logo, blue and white.

## 2. Logo

The emblem (globe, map and three children with the "For a Brighter Future" ribbon) and the serif wordmark are used exactly as supplied. They are not redrawn or recoloured.

| Background | Emblem | Wordmark |
| --- | --- | --- |
| White or light tint | Full colour | Navy (`wordmark.png`) |
| NWIS Blue, Navy, Midnight | Full colour on a white disc (otherwise the blue globe disappears into the background) | White (`wordmark-white.png`) |

- Minimum emblem size: 40 px.
- Clear space: a quarter of the emblem's width on every side.
- The emblem's latitude and longitude lines give the site its main graphic motif (section 6).

## 3. Colour

Blue and white carry the brand. The logo's yellow survives only as a small signal colour.

| Token | Hex | Name | Use |
| --- | --- | --- | --- |
| `white` | `#FFFFFF` | White | Page background; text on blue |
| `blue-50` | `#F4F6FF` | Mist | Alternate section background |
| `blue-100` | `#E6EAFF` | Cloud | Chips, hover fills, input focus halo |
| `blue-200` | `#C9D1FB` | Haze | Borders on hover, dividers on tint |
| `blue-500` | `#3A4EE0` | Bright | Gradients only |
| `blue-600` | `#1D2BC4` | Hover | Hover state of primary buttons and links |
| `blue-700` | `#0D19A3` | **NWIS Blue** | Primary: hero fields, buttons, links, active states |
| `blue-800` | `#0A1383` | Deep | Gradient partner for NWIS Blue |
| `blue-900` | `#080F5B` | **Navy** | Headings on white; dark sections |
| `blue-950` | `#050A3D` | Midnight | Footer, overlays, lightbox |
| `sky-200` | `#BCE3FA` | Sky light | Accent words and icons on blue |
| `sky-400` | `#1B9CE5` | Globe Blue (from the emblem) | Graphic lines, dots, icons on navy. Never text on white |
| `ink` | `#0B1035` | Ink | Body text |
| `muted` | `#545B80` | Slate | Secondary text |
| `line` | `#E3E7F5` | Line | Borders and rules |
| `sun` | `#FFCC00` | Crest Yellow (from the emblem) | Signals only: "live" dot, today marker on the calendar, focus ring on blue |

**Proportions.** Roughly 70% white and tints, 25% blue family, under 5% Globe Blue, under 1% yellow. A page never has two full-bleed blue sections back to back, except the closing call-to-action banner followed by the footer.

**Contrast (WCAG 2.2).**

| Pair | Ratio | Allowed for |
| --- | --- | --- |
| Navy on white | 17.1 : 1 | All text |
| NWIS Blue on white | 12.5 : 1 | All text, links, buttons |
| White on NWIS Blue | 12.5 : 1 | All text |
| Sky light on NWIS Blue | 9.2 : 1 | All text (accent words) |
| White at 80% on NWIS Blue | 8.3 : 1 | Body text on blue |
| Slate on white | 6.6 : 1 | Secondary text |
| Globe Blue on Navy | 5.6 : 1 | Small labels on navy only |
| Crest Yellow on NWIS Blue | 8.2 : 1 | Focus ring, signal dots |
| Globe Blue on white | 3.0 : 1 | Decoration only, never text |
| Crest Yellow on white | 1.5 : 1 | Never |

## 4. Typography

Three self-hosted families (no Google Fonts requests), about 120 KB in total for the Latin subsets.

| Role | Family | Why |
| --- | --- | --- |
| Display (h1, h2, big numbers) | **Bricolage Grotesque** (variable, weight 200 to 800, optical size 12 to 96) | Modern and friendly, with enough character for a K–12 school. The optical-size axis tightens it automatically at headline sizes |
| Accent (one to three words per headline, pull quotes) | **Instrument Serif Italic** | Echoes the classical serif of the NWIS wordmark. Used for emphasis only |
| Text and UI | **Figtree** (variable, 300 to 900) | Clear, open letterforms that stay legible at small sizes for families reading in a second language |

**Scale** (fluid with `clamp()`):

| Style | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Display XL (home hero) | 2.6 rem → 5.25 rem | 0.98 | 750 | −0.035 em |
| H1 (page hero) | 2.4 rem → 4.5 rem | 1.02 | 700 | −0.03 em |
| H2 | 1.9 rem → 3.1 rem | 1.08 | 650 | −0.025 em |
| H3 | 1.25 rem → 1.5 rem | 1.2 | 650 | −0.015 em |
| Lead | 1.125 rem → 1.3 rem | 1.55 | 400 | 0 |
| Body | 1.0625 rem (17 px) | 1.65 | 400 | 0 |
| Small | 0.9375 rem | 1.55 | 500 | 0 |
| Eyebrow | 0.8125 rem, uppercase | 1.2 | 700 | +0.14 em |

**Rules.**

- Headline emphasis: one serif-italic phrase per headline, for example "Inspiring minds for a *brighter future*". On blue it is Sky light; on white it is NWIS Blue.
- Body copy stays between 60 and 72 characters per line. Headlines wrap at about 20 characters.
- Stats, dates and times use tabular numerals.
- Split-animated headlines do not use `text-wrap: balance` (it breaks line splitting); all other headings do.

## 5. Layout, space and surfaces

- **Container:** 1280 px of content, gutters `clamp(1.25rem, 4vw, 2.5rem)`.
- **Grid:** 12 columns with 24 to 32 px gaps on desktop, 4 columns on mobile.
- **Breakpoints:** 640, 768, 1024, 1280 px.
- **Section rhythm:** vertical padding `clamp(4.5rem, 3rem + 5vw, 8rem)`. Sections alternate white and Mist; one blue band at most between light sections.
- **Radii:** 10 px inputs, 20 px cards, 28 px media, full pill for buttons and chips.
- **Signature shape, the "orbit corner":** photos use the 28 px radius with one corner (top right by default) at about 40% of the width. It echoes the curve of the globe and is the single most recognisable shape on the site.
- **Shadows:** navy-tinted and soft. `sm` for resting cards, `lg` for hover and floating panels. No grey shadows.
- **Borders:** 1 px Line. On hover, Haze.

## 6. Graphic language

- **Globe lines.** Thin (1 to 1.5 px) meridians and parallels taken from the emblem, drawn as large SVGs on blue sections at 12 to 30% opacity. They draw in once.
- **The 3D globe** (home hero only). The emblem's globe brought to life: a dotted Earth in NWIS Blue with Saudi Arabia picked out in Crest Yellow, as on the emblem's map, a beacon on the Al Khobar campus, and arcs to the countries where graduates go on to study. See section 7b.
- **Grain and light.** Blue surfaces carry a fine grain (16% overlay) and two or three soft light fields that drift slowly behind heroes, so large areas of colour have depth instead of reading as flat fills.
- **Journey line.** A dotted line that connects steps: the four-stage pathway on Home, the six admission steps, the months on the Calendar. It fills as the visitor scrolls.
- **Photography.** Real NWIS photos only. Crop to faces and hands-on moments. The only overlays are Navy-to-transparent gradients that keep text legible.
- **Icons.** Lucide, 2 px stroke for UI, 1.5 px for large decorative icons. Inlined at build time.
- **Portraits.** Leadership photos sit in arch frames with a light blue duotone at rest that turns to full colour on hover or focus.

## 7. Motion rules

Motion explains hierarchy and state. If an animation doesn't help the visitor understand what changed or where to look, it is removed.

### Tokens

| Token | Value | GSAP equivalent | Used for |
| --- | --- | --- | --- |
| `ease-out` (house ease) | `cubic-bezier(0.16, 1, 0.3, 1)` | `expo.out` | Entrances, reveals, hovers |
| `ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | `power3.inOut` | Page transitions, panels |
| `instant` | 120 ms | | Button press |
| `fast` | 200 ms | | Colour and border hovers |
| `base` | 350 ms | | Menus, tabs, accordions |
| `slow` | 700 ms | | Scroll reveals, image zoom, page transitions |
| `slower` | 1000 to 1200 ms | | Hero headline lines, image clip reveals |
| Stagger | 70 ms per item, capped at 500 ms total | | Grids and lists |
| Reveal distance | 28 px, or 110% of line height for masked lines | | |

### Patterns

1. **Hero intro** (once per page load). Headline lines rise out of a mask (1 s, 80 ms stagger), then the lead and buttons fade up, then photos clip-reveal from the bottom. The globe lines draw in at the same time. The text is readable within 0.8 s and everything settles by 1.6 s. After a client-side navigation the photos appear at once, because the page transition already supplies the movement.
2. **Scroll reveal.** Section headlines rise out of a line mask; everything else fades up 28 px. Both trigger when the element's top crosses 90% of the viewport height, play once and never reverse. Siblings in the same row stagger by 70 ms.
3. **Image reveal.** `clip-path: inset(100% 0 0 0)` to `inset(0)` while the image scales from 1.08 to 1 over 1.1 s.
4. **Scrubbed statement.** The home welcome statement lights up word by word as it scrolls through the viewport (opacity 0.18 to 1). There is one scrubbed effect per page at most.
5. **Counters.** Stats count up over 1.6 s the first time they appear.
6. **Parallax.** Only on decorative layers and hero photos, at most ±12% of the element's height, and off below 768 px.
7. **Journey line.** Draws with the scroll position (scrubbed), so it doubles as a progress indicator.
8. **Marquee.** One looping strip of school facts under the home hero. It takes 40 s per loop and pauses on hover or focus.
9. **Hover and focus.**
   - Cards lift 4 px and their shadow grows (300 ms). Images inside scale to 1.05 (700 ms). Arrows nudge 4 px right.
   - Text links draw their underline from left to right (300 ms).
   - Buttons shift to the hover colour and their arrow slides right.
   - Navigation links show a sliding underline. Dropdowns fade in and drop 8 px (250 ms).
   - Blue cards show a soft spotlight that follows the pointer.
   - Portraits go from duotone to full colour (400 ms).
   - Every hover effect has a matching `:focus-visible` style.
10. **Page transitions.** Astro view transitions (`<ClientRouter />`). The new page opens as a circle from the point that was clicked (700 ms, ease-in-out), while the old page sinks back to 94% and dims over Midnight. Back and forward navigation opens from the centre. The header stays still. A programme photo morphs from its card into the programme page's hero. A 3 px progress bar appears at the top if loading takes longer than 150 ms.
11. **Mobile menu.** Slides in from the right (400 ms), and its links follow with a 40 ms stagger.
12. **Filters and search.** When a filter or the staff search changes the results, the remaining cards glide to their new positions (GSAP Flip, 600 ms) and newly shown cards fade and scale in. The calendar's month grid slides 24 px in the direction of travel.
13. **3D tilt.** Cards turn towards the mouse pointer by up to 6° (programme cards 5°, portraits 7°, wide cards 3°), with a soft highlight that follows the pointer. Icon badges sit 28 px in front of the card so they move with depth. Mouse only; nothing tilts on touch screens.

### 7b. The 3D globe

The home hero's centrepiece, built with Three.js.

| Element | Rule |
| --- | --- |
| Earth | About 10,600 dots on a Fibonacci sphere (half that on phones), from Natural Earth land data. Land is pale sky blue; Saudi Arabia is Crest Yellow. The sphere is shaded from Navy to NWIS Blue with a Globe Blue rim |
| Campus | A white beacon on Al Khobar with two Crest Yellow pulse rings, and a pinned "Al Khobar · our campus" label that hides when the campus turns away |
| Arcs | Seven arcs to Canada, the UK, Malaysia, Australia, Egypt, Jordan and Pakistan (the countries the site names as places graduates study). Each grows from Al Khobar in 1.5 s, flashes its destination, then its tail follows; one starts every 0.85 s |
| Intro | Dots spread out from Al Khobar across the world in 2.6 s while the globe settles from 88% to full size |
| Movement | The globe sways ±29° around the campus over 48 s, leans up to 11° towards the pointer, turns a little as the page scrolls, can be dragged, and drifts back to Al Khobar 2 s after a drag |
| Performance | Three.js loads only on the home page, after the browser is idle (about 140 KB gzipped). Rendering stops when the globe is off screen or the tab is hidden; pixel ratio is capped at 2 |
| Fallbacks | Without WebGL or JavaScript, or with Save-Data on, the static SVG globe stays. With reduced motion, the globe is a still frame with every arc drawn |
| Control | A "Pause motion" button in the top bar of every page stops the globe, the marquee, the drifting light, the floating cards and the pulsing dots, and the choice is remembered. WCAG 2.2.2 requires a way to pause motion that lasts more than 5 s, on every page that has it. The button needs JavaScript, so without JavaScript these loops don't start |

**Why Three.js rather than Remotion.** Remotion renders videos from React code. A video can't be dragged or follow the pointer, it would add a React runtime and a multi-megabyte file, and Remotion's free licence doesn't cover for-profit organisations with more than three employees. Three.js is MIT-licensed and renders live in the browser.

### Reduced motion

When `prefers-reduced-motion: reduce` is set:

- All content is visible immediately. Nothing fades, rises or scrubs.
- No parallax, marquee, drifting light, 3D tilt or counters (final numbers are shown). The 3D globe is a still frame.
- Page transitions become an instant swap (built into Astro's router).
- Hover colour changes stay; hover movement is removed.

### Performance and robustness

- Only `transform`, `opacity` and `clip-path` are animated.
- All ScrollTriggers and SplitText instances are reverted before each page swap and rebuilt after it.
- Split text waits for fonts (`autoSplit`), so lines never break mid-word.
- Without JavaScript, every page is complete and readable: content is never hidden by default, and a 2.5 s safety timer reveals everything if the animation script fails to start.

## 8. Page layouts

Wireframes read top to bottom. `[B]` is a full-bleed NWIS Blue band, `[M]` is Mist, everything else is white.

### Home

```
[B] HERO ─ nearly full viewport height, grain + drifting light
    (Cognia accredited) British curriculum · KG to A Level   [award card]
    Inspiring minds for a                                     ╭─ 3D globe ───────────╮
    brighter future  (serif italic, Sky light)                │  ● Al Khobar label   │
    lead paragraph                                            │  arcs to graduates'  │
    [Apply for 2026–2027 →]  [Book a visit]                   │  countries           │
                                                         (photo)  ╰──── [2,725 · 202] ╯
                                                     caption: where graduates go on to study
    MARQUEE: Cambridge Pathway · Cognia accredited · 50+ nationalities · …
    Accreditation logos: Cognia, Cambridge, Pearson Edexcel, MOE licence
    WELCOME: large scrubbed statement + "Discover our story" link + photo with orbit corner
[M] PATHWAY: four stage cards (KG, Primary, Middle, High) joined by the journey line
[B] NUMBERS: 2,725 students · 202 teachers · 50+ nationalities · 17 awards (counters)
    NEWS + DATES: left, featured story + two stories → /news/ ; right, next 4 dates → /calendar/
[M] LIFE AT NWIS: six feature cards with spotlight hover
    TESTIMONIALS: carousel of graduate quotes
[M] GALLERY: five-tile mosaic of the latest albums
[B] CTA BANNER: admissions open, apply / book a visit / call
    VISIT: address, phone, email + map
```

### Admissions

```
[B] PAGE HERO: "Join the New World family" + photo window + [See how to apply] [Download forms]
    QUICK FACTS: KG 1 to Grade 12 · three sections · 50+ nationalities
    WELCOME: "Every child brings unique gifts" + registrar phone and email cards + photo
[M] SIX STEPS: sticky heading on the left; vertical timeline on the right whose journey line fills as you scroll
    DOCUMENTS: checklist (left) + Navy downloads panel (right)
[M] FEES & TERMS: two accordions (terms and conditions, tuition fees)
    KEY DATES FOR FAMILIES: next 4 calendar dates → /calendar/
    NEXT STEPS: uniform · transport · visit the campus
[B] CTA BANNER
```

### Calendar (new)

```
[B] PAGE HERO: "School calendar 2026–2027" + [Subscribe] [Download .ics] Add to Google Calendar
    YEAR STRIP: the school year as one blue bar, holidays striped in white, a yellow "today" marker
    LAYOUT (desktop two columns)
      left, sticky: month grid (prev / next), dots on event days, today ringed in yellow
                    category filters: Term dates · Holidays · Exams (School events appear once added)
      right: agenda grouped by month
             each row: date block · title · category tag · note · "Add to calendar"
             past dates dimmed, the next upcoming date highlighted
    SOURCE NOTE: holidays from the Ministry of Education calendar for 1448 AH;
                 exam dates from Cambridge International
[B] CTA BANNER (contact the office about dates)
```

Without JavaScript the month grid is hidden and the agenda shows every date.

### Staff (new)

```
[B] PAGE HERO: "Our people" + photo + [Find a staff member] [Careers at NWIS]
    STATS STRIP: 202 teachers · 50+ nationalities · 3 sections
    LEADERSHIP: five arch portraits (duotone → colour on hover), name, role, "Read message" → /leadership/#id
[M] DIRECTORY
      search box (filters as you type) + group chips (Management · Administration · Admissions & Accounts)
      result count (announced to screen readers)
      rows: initials or photo · name · role · phone · email
[B] CAREERS: "Teach at New World" blue panel with the careers email (takes the place of the CTA banner)
```

### News (new)

```
[B] PAGE HERO: "News & achievements"
    FEATURED: large split card (photo with orbit corner + story)
    FILTERS: All · Cambridge · Pearson Edexcel · ETEC · Competitions · Research
    GRID: three-column cards (photo, tag, exam series, title, summary), revealed in a stagger
[M] RECENT EVENTS: latest gallery albums → full album on the existing gallery
    FOLLOW: Instagram and Facebook
[B] CTA BANNER
```

### Contact

```
[B] PAGE HERO (short): "Contact us"
    CONTACT CARDS overlapping the hero edge: call · email · visit · careers
    TWO COLUMNS: enquiry form (left) │ map + address card (right)
[M] KEY CONTACTS: registrar, accounts, transport + link to the full staff directory
```

### Other pages

About, Leadership, Graduate Profile, Accolades, Programmes (overview and four stages), External Exams, Teaching & Learning, Uniform, Campus, Students, Parents, Alumni and Gallery use the same page hero, section headings, cards, split text and media blocks, and closing banner.

## 9. Navigation

```
Utility bar (Midnight): ● Admissions open 2026–2027 → Apply   │  Calendar · Staff directory · Student LMS · 013 814 4801 · (❚❚ Pause motion)
Header (white):         [logo]   About ▾  Academics ▾  Admissions ▾  School Life ▾  News & Events ▾  Contact   [Book a visit] [Apply now]
```

- **News & Events** holds News, Calendar and Gallery. **About** gains Our Staff.
- The header stays white. It hides when scrolling down past 400 px and returns as soon as the visitor scrolls up.
- Below 1200 px the links move into a full-height menu panel. "Book a visit" appears from 1440 px.
- Without JavaScript the menu button links to the full sitemap in the footer.

## 10. Accessibility

- WCAG 2.2 AA throughout, using the contrast table above.
- Focus ring: 2 px NWIS Blue with a 2 px offset on light backgrounds; Crest Yellow on blue.
- Skip link, landmarks, one `h1` per page, logical heading order.
- Touch targets of at least 44 × 44 px.
- Menus, tabs, carousel, dialogs and the lightbox follow the WAI-ARIA patterns and work by keyboard (Esc closes, arrow keys move between tabs).
- Split headlines keep a readable `aria-label` (GSAP SplitText's default behaviour).
- Filter and search results announce their count through a live region.

## 11. Implementation

| Layer | Choice |
| --- | --- |
| Framework | Astro 7, static output (the existing stack, hosting and redirects keep working) |
| Styling | Tailwind CSS 4 through `@tailwindcss/vite`, with the design tokens in `@theme` |
| Animation | GSAP 3 with ScrollTrigger and SplitText (all GSAP plugins are free to use) |
| 3D | Three.js for the home hero globe, loaded on demand |
| Page transitions | Astro view transitions (`<ClientRouter />`) |
| Fonts | Fontsource packages, self-hosted |
| Icons | Lucide and Simple Icons, inlined at build time |

**Why Astro rather than Next.js.** The site is static content and already runs on Astro. Next.js would add a React runtime to every page and lose Astro's image pipeline in a static export, without adding anything this site needs.

**Why GSAP rather than Framer Motion.** Framer Motion targets React components. GSAP works directly with Astro's HTML, and ScrollTrigger and SplitText cover the scroll reveals, scrubbing and split headlines this design calls for.

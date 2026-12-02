// Motion layer (docs/design-direction.md, section 7).
// Everything here runs only when the visitor allows motion. With
// prefers-reduced-motion: reduce, CSS never hides content and nothing animates.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const EASE = 'expo.out';
const MOTION_OK = '(prefers-reduced-motion: no-preference)';

const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));

export function initMotion({ firstLoad }: { firstLoad: boolean }): () => void {
  // The safety timer already revealed everything (very slow first load):
  // leave this page static rather than hiding visible content again.
  if (document.documentElement.classList.contains('motion-failed')) return () => {};

  const mm = gsap.matchMedia();

  mm.add(MOTION_OK, () => {
    const restore: Array<() => void> = [];
    heroIntro(firstLoad);
    splitHeadings();
    reveals();
    clipReveals();
    scrubbedText();
    restore.push(counters());
    restore.push(journeys());
    restore.push(globes());
    return () => restore.forEach((fn) => fn());
  });

  mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
    parallax();
  });

  // Layout can shift once fonts and images arrive; re-measure trigger positions.
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true });

  return () => mm.revert();
}

/* ---------- 1. Hero intro: masked lines rise, then lead/buttons, then media ---------- */
function heroIntro(firstLoad: boolean) {
  const title = document.querySelector<HTMLElement>('[data-split="hero"]');
  const delay = firstLoad ? 0.1 : 0.2;

  if (title) {
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(title, { opacity: 1 });
        return gsap.from(self.lines, { yPercent: 115, duration: 1.15, stagger: 0.085, ease: EASE, delay });
      },
    });
  }

  const fades = $$('[data-hero-fade]');
  if (fades.length) {
    gsap.fromTo(fades, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: EASE, delay: delay + 0.3 });
  }

  for (const media of $$('[data-hero-media]')) {
    // After a client-side navigation the page transition already moves the
    // page (and may morph this image from a card), so skip the clip reveal.
    if (!firstLoad) continue;
    const img = media.querySelector('img');
    const tl = gsap.timeline({ delay: delay + 0.15 });
    // CSS starts hero media clipped (no flash before this runs), so finish on
    // an explicit 'none' rather than clearing the inline style.
    tl.fromTo(
      media,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: EASE, onComplete: () => gsap.set(media, { clipPath: 'none' }) },
    );
    if (img) tl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: EASE, clearProps: 'transform' }, 0);
  }

  const floats = $$('[data-hero-float]');
  if (floats.length) {
    gsap.fromTo(
      floats,
      { opacity: 0, y: 30, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 1, stagger: 0.12, ease: EASE, delay: delay + 0.7, clearProps: 'transform' },
    );
  }
}

/* ---------- 2. Section headings: lines rise out of a mask when scrolled into view ---------- */
function splitHeadings() {
  for (const el of $$('[data-split]:not([data-split="hero"])')) {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { opacity: 1 });
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.05,
          stagger: 0.08,
          ease: EASE,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      },
    });
  }
}

/* ---------- 3. Scroll reveals: fade up 28 px, once, siblings staggered ---------- */
function reveals() {
  const variants: Record<string, gsap.TweenVars> = {
    up: { y: 28 },
    fade: {},
    scale: { scale: 0.94 },
    left: { x: -32 },
    right: { x: 32 },
  };

  const groups = new Map<string, HTMLElement[]>();
  for (const el of $$('[data-reveal], [data-stagger] > *')) {
    const kind = el.dataset.reveal || 'up';
    if (kind === 'clip') continue;
    if (!groups.has(kind)) groups.set(kind, []);
    groups.get(kind)!.push(el);
  }

  for (const [kind, els] of groups) {
    const from = variants[kind] ?? variants.up;
    gsap.set(els, { opacity: 0, ...from });
    ScrollTrigger.batch(els, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.95,
          ease: EASE,
          stagger: { each: 0.07, amount: Math.min(0.5, batch.length * 0.07) },
          overwrite: true,
          // Hand control back to CSS once revealed (e.g. dimmed past dates).
          onComplete: () => {
            for (const el of batch as HTMLElement[]) el.classList.add('is-revealed');
            gsap.set(batch, { clearProps: 'opacity,transform' });
          },
        }),
    });
  }
}

/* ---------- 4. Image reveal: clip from the bottom while the image settles ---------- */
function clipReveals() {
  for (const el of $$('[data-reveal="clip"]')) {
    const img = el.querySelector('img');
    gsap.set(el, { opacity: 1 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE, clearProps: 'clipPath' });
    if (img) tl.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.5, ease: EASE, clearProps: 'transform' }, 0);
  }
}

/* ---------- 5. Scrubbed statement: words light up with the scroll ---------- */
function scrubbedText() {
  for (const el of $$('[data-scrub]')) {
    SplitText.create(el, {
      type: 'words',
      onSplit(self) {
        return gsap.fromTo(
          self.words,
          { opacity: 0.16 },
          { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 } },
        );
      },
    });
  }
}

/* ---------- 6. Counters ---------- */
function counters(): () => void {
  const els = $$('[data-count]');
  const originals = els.map((el) => el.textContent ?? '');
  const format = new Intl.NumberFormat('en');

  for (const el of els) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix ?? '';
    const state = { value: 0 };
    el.textContent = format.format(0) + suffix;
    gsap.to(state, {
      value: target,
      duration: 1.6,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => {
        el.textContent = format.format(Math.round(state.value)) + suffix;
      },
    });
  }

  return () => els.forEach((el, i) => (el.textContent = originals[i]));
}

/* ---------- 7. Journey line: fills with the scroll and marks steps as reached ---------- */
function journeys(): () => void {
  const roots = $$('[data-journey]');
  for (const root of roots) {
    const horizontal = root.dataset.journey === 'x';
    const fill = root.querySelector<HTMLElement>('[data-journey-fill]');
    const steps = $$('[data-journey-step]', root);
    const at = steps.map((s, i) => Number(s.dataset.journeyAt ?? (steps.length > 1 ? i / (steps.length - 1) : 0)));
    root.classList.add('is-animated');
    if (!fill) continue;

    gsap.fromTo(
      fill,
      { [horizontal ? 'scaleX' : 'scaleY']: 0 },
      {
        [horizontal ? 'scaleX' : 'scaleY']: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: horizontal ? 'top 75%' : 'top 65%',
          end: horizontal ? 'bottom 55%' : 'bottom 65%',
          scrub: 0.5,
          onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('is-reached', self.progress >= at[i] - 0.001)),
        },
      },
    );
  }

  return () => {
    for (const root of roots) {
      root.classList.remove('is-animated');
      $$('[data-journey-step]', root).forEach((s) => s.classList.remove('is-reached'));
    }
  };
}

/* ---------- 8. Globe lines: draw in once; the home hero globe turns slowly ---------- */
function globes(): () => void {
  const stoppers: Array<() => void> = [];

  for (const svg of $$<SVGSVGElement>('[data-globe]')) {
    // CSS starts the lines undrawn (dasharray 1 / offset 1 with pathLength="1").
    const lines = $$<SVGGeometryElement>('[data-globe-line]', svg);
    gsap.fromTo(
      lines,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: 'power2.inOut',
        stagger: 0.05,
        scrollTrigger: { trigger: svg, start: 'top 95%', once: true },
      },
    );

    if (svg.dataset.globe !== 'spin') continue;

    const meridians = $$<SVGEllipseElement>('[data-globe-meridian]', svg);
    const radius = Number(svg.dataset.globeRadius ?? 200);
    const satellite = svg.querySelector<SVGCircleElement>('[data-globe-satellite]');
    const orbit = svg.querySelector<SVGEllipseElement>('[data-globe-orbit]');
    const orbitRx = Number(orbit?.getAttribute('rx') ?? 0);
    const orbitRy = Number(orbit?.getAttribute('ry') ?? 0);
    const state = { turn: 15 };

    const spin = gsap.to(state, {
      turn: 195,
      duration: 40,
      ease: 'none',
      repeat: -1,
      paused: document.documentElement.classList.contains('motion-paused'),
      onUpdate: () => {
        meridians.forEach((m, i) => {
          const angle = ((i * 180) / meridians.length + state.turn) * (Math.PI / 180);
          m.setAttribute('rx', (Math.abs(Math.sin(angle)) * radius).toFixed(2));
        });
        if (satellite) {
          const a = state.turn * 2 * (Math.PI / 180);
          satellite.setAttribute('cx', (Math.cos(a) * orbitRx).toFixed(2));
          satellite.setAttribute('cy', (Math.sin(a) * orbitRy).toFixed(2));
        }
      },
    });

    // Pause while the globe is off screen, or while "Pause motion" is on.
    const paused = () => document.documentElement.classList.contains('motion-paused');
    const trigger = ScrollTrigger.create({
      trigger: svg,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive && !paused() ? spin.play() : spin.pause()),
    });
    const onMotion = () => (trigger.isActive && !paused() ? spin.play() : spin.pause());
    document.addEventListener('nwis:motion', onMotion);
    stoppers.push(() => {
      document.removeEventListener('nwis:motion', onMotion);
      spin.kill();
    });
  }

  return () => stoppers.forEach((fn) => fn());
}

/* ---------- 9. Parallax: decorative layers and hero photos, ±12% at most ---------- */
function parallax() {
  for (const el of $$('[data-parallax]')) {
    const amount = Math.min(12, Number(el.dataset.parallax || 8));
    const trigger = el.closest<HTMLElement>('section') ?? el;
    gsap.fromTo(
      el,
      { yPercent: -amount / 2 },
      { yPercent: amount / 2, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  }
}

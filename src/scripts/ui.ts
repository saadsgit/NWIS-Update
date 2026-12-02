// Interface behaviour: header, menus, tabs, filters, carousel, lightbox,
// forms, the staff directory and the calendar. Each page-level function
// receives an AbortSignal so its listeners are removed before the next page.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Flip as FlipType } from 'gsap/Flip';
import { todayInRiyadh } from '@/utils/dates';

gsap.registerPlugin(ScrollTrigger);

// Flip is only needed on pages with filters, so it loads on demand.
let Flip: typeof FlipType | null = null;
let flipRequest: Promise<void> | null = null;
const loadFlip = () =>
  (flipRequest ??= import('gsap/Flip').then((m) => {
    gsap.registerPlugin(m.Flip);
    Flip = m.Flip;
  }));

const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   Run once per visit (these survive client-side navigation)
   ========================================================================== */
export function initOnce() {
  routeProgress();
  spotlight();
  tilt();
  transitionOrigin();
  motionToggle();
  lightbox();
}

/** Cards turn towards the pointer (mouse only, and only when motion is allowed). */
function tilt() {
  const selector = '[data-tilt], a.card, .card-hover';
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let active: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;

  const release = () => {
    if (!active) return;
    active.classList.remove('is-tilting');
    active.style.removeProperty('--rx');
    active.style.removeProperty('--ry');
    active = null;
  };

  const update = () => {
    frame = 0;
    if (!active) return;
    const rect = active.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
    const max = Number(active.dataset.tilt) || 6;
    active.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
    active.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
    active.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    active.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || prefersReducedMotion() || motionPaused()) {
        release();
        return;
      }
      const el = (event.target as Element | null)?.closest?.<HTMLElement>(selector) ?? null;
      if (el !== active) {
        release();
        active = el;
        active?.classList.add('is-tilting');
      }
      if (!active) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
  document.addEventListener('pointerout', (event) => {
    if (active && !active.contains(event.relatedTarget as Node | null)) release();
  });
  document.addEventListener('astro:before-swap', release);
}

/**
 * The circular page transition opens from the link that was clicked
 * (or from the centre for back/forward). Sets --vt-x/--vt-y/--vt-r on <html>.
 */
function transitionOrigin() {
  let clickX = 0;
  let clickY = 0;
  let clickTime = 0;
  document.addEventListener(
    'click',
    (event) => {
      if (event.detail === 0) return; // keyboard activation has no pointer position
      clickX = event.clientX;
      clickY = event.clientY;
      clickTime = performance.now();
    },
    { capture: true },
  );

  document.addEventListener('astro:before-preparation', (event) => {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    const source = event.sourceElement;
    if (source && performance.now() - clickTime < 1000) {
      x = clickX;
      y = clickY;
    } else if (source instanceof Element) {
      const rect = source.getBoundingClientRect();
      if (rect.width && rect.bottom > 0 && rect.top < window.innerHeight) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
    }
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const root = document.documentElement.style;
    root.setProperty('--vt-x', `${Math.round(x)}px`);
    root.setProperty('--vt-y', `${Math.round(y)}px`);
    root.setProperty('--vt-r', `${Math.ceil(radius)}px`);
  });
}

const motionPaused = () => document.documentElement.classList.contains('motion-paused');

/**
 * The "Pause motion" button in the top bar stops the globe, marquee, drifting
 * light, floating cards and pulsing dots on every page. Its label ("Pause
 * motion" / "Play motion") follows html.motion-paused in CSS, so it needs no
 * aria-pressed (a toggle's label must not change with its state).
 */
function motionToggle() {
  document.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-motion-toggle]');
    if (!button) return;
    const paused = !motionPaused();
    document.documentElement.classList.toggle('motion-paused', paused);
    try {
      localStorage.setItem('nwis-motion', paused ? 'paused' : 'on');
    } catch {
      /* storage blocked: the choice still applies until the page is closed */
    }
    document.dispatchEvent(new CustomEvent('nwis:motion'));
  });
}

/** Thin progress bar at the top while a page loads (shown after 150 ms). */
function routeProgress() {
  let timer: number | undefined;
  let shown = false;
  const bar = () => document.querySelector<HTMLElement>('[data-route-progress]');

  document.addEventListener('astro:before-preparation', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const el = bar();
      if (!el) return;
      shown = true;
      el.style.transition = 'transform 6s cubic-bezier(0.1, 0.6, 0.2, 1), opacity 0.2s';
      el.style.opacity = '1';
      el.style.transform = 'scaleX(0.85)';
    }, 150);
  });

  document.addEventListener('astro:after-preparation', () => {
    window.clearTimeout(timer);
    const el = bar();
    if (!el || !shown) return;
    shown = false;
    el.style.transition = 'transform 0.25s ease-out, opacity 0.3s 0.25s';
    el.style.transform = 'scaleX(1)';
    el.style.opacity = '0';
    window.setTimeout(() => {
      el.style.transition = 'none';
      el.style.transform = 'scaleX(0)';
    }, 600);
  });
}

/** Soft glow that follows the pointer on [data-spotlight] surfaces. */
function spotlight() {
  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      const el = (event.target as Element | null)?.closest?.<HTMLElement>('[data-spotlight]');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    },
    { passive: true },
  );
}

/** One shared <dialog> per page opens links marked a[data-lightbox="group"]. */
function lightbox() {
  let group: HTMLAnchorElement[] = [];
  let index = 0;

  const dialog = () => document.querySelector<HTMLDialogElement>('[data-lightbox-dialog]');
  const show = (box: HTMLDialogElement, i: number) => {
    index = (i + group.length) % group.length;
    const link = group[index];
    const img = box.querySelector('img')!;
    img.src = link.href;
    img.alt = link.querySelector('img')?.alt ?? '';
    box.querySelector('figcaption')!.textContent = link.dataset.caption ?? '';
    box.querySelector('[data-lightbox-count]')!.textContent = `${index + 1} / ${group.length}`;
    if (!prefersReducedMotion()) gsap.fromTo(img, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' });
  };

  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    const box = dialog();
    if (!box) return;

    const link = target.closest<HTMLAnchorElement>('a[data-lightbox]');
    if (link) {
      event.preventDefault();
      group = $$<HTMLAnchorElement>(`a[data-lightbox="${link.dataset.lightbox}"]`).filter((a) => !a.closest('[hidden]'));
      show(box, group.indexOf(link));
      box.showModal();
      return;
    }
    if (!box.open) return;
    if (target.closest('[data-lightbox-prev]')) show(box, index - 1);
    else if (target.closest('[data-lightbox-next]')) show(box, index + 1);
    else if (target.closest('[data-lightbox-close]') || target === box) box.close();
  });

  document.addEventListener('keydown', (event) => {
    const box = dialog();
    if (!box?.open) return;
    if (event.key === 'ArrowRight') show(box, index + 1);
    if (event.key === 'ArrowLeft') show(box, index - 1);
  });
}

/* ==========================================================================
   Per page
   ========================================================================== */
export function initPage(signal: AbortSignal): () => void {
  header(signal);
  menus(signal);
  navIndicator(signal);
  mobileNav(signal);
  toTop(signal);
  tabs(signal);
  messageLinks(signal);
  filters(signal);
  carousels(signal);
  mailtoForms(signal);
  directory(signal);
  calendar(signal);
  upcoming();
  return () => {};
}

/* ---------- Header: shadow when scrolled, hides on the way down, returns on the way up ---------- */
function header(signal: AbortSignal) {
  const el = document.querySelector<HTMLElement>('[data-header]');
  if (!el) return;
  let lastY = window.scrollY;
  let queued = false;

  const update = () => {
    queued = false;
    const y = window.scrollY;
    el.classList.toggle('is-scrolled', y > 8);
    const busy = !!el.querySelector('[data-menu].is-open') || el.contains(document.activeElement);
    if (y > lastY + 6 && y > 400 && !busy) el.classList.add('is-hidden');
    else if (y < lastY - 6 || y <= 400) el.classList.remove('is-hidden');
    lastY = y;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true, signal },
  );
  el.addEventListener('focusin', () => el.classList.remove('is-hidden'), { signal });
  update();
}

/* ---------- Desktop dropdowns (disclosure pattern) ---------- */
function menus(signal: AbortSignal) {
  const items = $$('[data-menu]');
  if (!items.length) return;

  const close = (except?: HTMLElement) => {
    for (const item of items) {
      if (item === except) continue;
      item.classList.remove('is-open');
      item.querySelector('button')?.setAttribute('aria-expanded', 'false');
    }
  };

  for (const item of items) {
    const button = item.querySelector('button')!;
    button.addEventListener(
      'click',
      () => {
        const open = !item.classList.contains('is-open');
        close(item);
        item.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
      },
      { signal },
    );
    item.addEventListener('mouseleave', () => window.matchMedia('(hover: hover)').matches && close(), { signal });
    item.addEventListener(
      'focusout',
      (event) => {
        if (item.contains(event.relatedTarget as Node)) return;
        item.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
      },
      { signal },
    );
  }

  document.addEventListener('click', (event) => !(event.target as Element).closest('[data-menu]') && close(), { signal });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      const open = items.find((m) => m.classList.contains('is-open'));
      if (!open) return;
      close();
      open.querySelector('button')?.focus();
    },
    { signal },
  );
}

/* ---------- Sliding underline under the hovered / active nav item ---------- */
function navIndicator(signal: AbortSignal) {
  // The bar is positioned inside <nav>, next to the [data-nav] list.
  const nav = document.querySelector<HTMLElement>('[data-nav]')?.closest<HTMLElement>('nav');
  const bar = nav?.querySelector<HTMLElement>('[data-nav-indicator]');
  if (!nav || !bar) return;
  const items = $$('[data-nav-item]', nav);
  const active = items.find((i) => i.classList.contains('is-active'));

  const moveTo = (item?: HTMLElement) => {
    if (!item || !item.offsetWidth) {
      bar.style.opacity = '0';
      return;
    }
    const navBox = nav.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    bar.style.width = `${box.width - 28}px`;
    bar.style.transform = `translateX(${box.left - navBox.left + 14}px)`;
    bar.style.opacity = '1';
  };

  for (const item of items) {
    item.addEventListener('pointerenter', () => moveTo(item), { signal });
    item.addEventListener('focus', () => moveTo(item), { signal });
  }
  nav.addEventListener('pointerleave', () => moveTo(active), { signal });
  nav.addEventListener('focusout', (e) => !nav.contains(e.relatedTarget as Node) && moveTo(active), { signal });
  window.addEventListener('resize', () => moveTo(active), { passive: true, signal });

  const place = () => {
    bar.style.transition = 'none';
    moveTo(active);
    void bar.offsetWidth;
    bar.style.transition = '';
  };
  place();
  document.fonts?.ready.then(() => !signal.aborted && place());
}

/* ---------- Mobile navigation (native <dialog>) ---------- */
function mobileNav(signal: AbortSignal) {
  const dialog = document.querySelector<HTMLDialogElement>('[data-mobile-nav]');
  const openButton = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  if (!dialog || !openButton) return;

  openButton.addEventListener(
    'click',
    () => {
      dialog.showModal();
      openButton.setAttribute('aria-expanded', 'true');
    },
    { signal },
  );
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', () => dialog.close(), { signal });
  dialog.addEventListener('close', () => openButton.setAttribute('aria-expanded', 'false'), { signal });
  dialog.addEventListener(
    'click',
    (event) => {
      // A click on the backdrop, or on any link, closes the menu.
      if (event.target === dialog || (event.target as Element).closest('a')) dialog.close();
    },
    { signal },
  );
  window.addEventListener('resize', () => dialog.open && window.innerWidth >= 1200 && dialog.close(), { passive: true, signal });
}

/* ---------- Back to top, with a ring showing how far down the page you are ---------- */
function toTop(signal: AbortSignal) {
  const button = document.querySelector<HTMLElement>('[data-to-top]');
  if (!button) return;
  const ring = button.querySelector<SVGCircleElement>('[data-to-top-ring]');
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    button.classList.toggle('is-visible', window.scrollY > 900);
    ring?.style.setProperty('stroke-dashoffset', String(1 - progress));
  };
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true, signal },
  );
  update();
}

/* ---------- Tabs (WAI-ARIA tabs pattern, with #hash deep links) ---------- */
function tabs(signal: AbortSignal) {
  for (const root of $$('[data-tabs]')) {
    const list = $$<HTMLButtonElement>('[role="tab"]', root);
    const panels = list.map((t) => document.getElementById(t.getAttribute('aria-controls')!)!);

    const select = (i: number, focus = false) => {
      list.forEach((tab, n) => {
        const on = n === i;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[n].hidden = !on;
      });
      if (focus) list[i].focus();
      if (!prefersReducedMotion()) gsap.fromTo(panels[i], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', clearProps: 'transform' });
    };

    list.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i), { signal });
      tab.addEventListener(
        'keydown',
        (event) => {
          const keys: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 };
          if (!(event.key in keys)) return;
          event.preventDefault();
          select((keys[event.key] + list.length) % list.length, true);
        },
        { signal },
      );
    });

    const fromHash = () => {
      const i = list.findIndex((t) => t.dataset.hash && `#${t.dataset.hash}` === location.hash);
      if (i < 0) return;
      select(i);
      panels[i].scrollIntoView({ block: 'start' });
    };
    fromHash();
    window.addEventListener('hashchange', fromHash, { signal });
  }
}

/** Leadership cards open the matching message tab. */
function messageLinks(signal: AbortSignal) {
  for (const link of $$<HTMLAnchorElement>('[data-message-link]')) {
    link.addEventListener(
      'click',
      (event) => {
        const tab = document.getElementById(`tab-${link.dataset.messageLink}`);
        if (!tab) return;
        event.preventDefault();
        tab.click();
        history.replaceState(history.state, '', `#${link.dataset.messageLink}`);
        document.getElementById('messages')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      },
      { signal },
    );
  }
}

/* ---------- Filter chips; remaining items glide into place (GSAP Flip) ---------- */
function flipLayout(items: HTMLElement[], change: () => void) {
  if (prefersReducedMotion() || !Flip) {
    change();
    ScrollTrigger.refresh();
    return;
  }
  // Finish any scroll reveals still running on these items first. Flip records
  // inline styles and restores them afterwards, so a half-finished reveal would
  // otherwise be frozen in place.
  for (const tween of gsap.getTweensOf(items, true)) tween.progress(1);
  const state = Flip.getState(items);
  change();
  Flip.from(state, {
    duration: 0.6,
    ease: 'expo.out',
    scale: true,
    nested: true,
    onEnter: (els) => {
      // Mark as revealed so the scroll-reveal CSS doesn't hide them again.
      for (const el of els as HTMLElement[]) el.classList.add('is-revealed');
      return gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out', clearProps: 'opacity,transform' });
    },
    onComplete: () => ScrollTrigger.refresh(),
  });
}

function filters(signal: AbortSignal) {
  const roots = $$('[data-filter]');
  if (roots.length && !prefersReducedMotion()) void loadFlip();
  for (const root of roots) {
    const buttons = $$<HTMLButtonElement>('[data-filter-value]', root);
    const target = document.getElementById(root.dataset.filter!);
    if (!target) continue;
    const items = $$('[data-filter-item]', target);
    const groups = $$('[data-filter-group]', target);
    const count = document.querySelector<HTMLElement>(`[data-filter-count="${root.dataset.filter}"]`);

    const apply = (value: string, animate = true) => {
      let shown = 0;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterValue === value)));
      const change = () => {
        for (const el of items) {
          // An item can belong to several groups: data-filter-item="a|b".
          const match = value === 'all' || (el.dataset.filterItem ?? '').split('|').includes(value);
          el.hidden = !match;
          if (match) shown++;
        }
        // Hide group wrappers (e.g. calendar months) that have nothing left to show.
        for (const g of groups) g.hidden = !$$('[data-filter-item]', g).some((el) => !el.hidden);
      };
      if (animate) flipLayout(items, change);
      else change();
      if (count) count.textContent = String(shown);
    };

    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filterValue!), { signal }));
    const initial = buttons.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (initial) apply(initial.dataset.filterValue!, false);
  }
}

/* ---------- Carousels (scroll-snap with buttons, dots and gentle autoplay) ---------- */
function carousels(signal: AbortSignal) {
  for (const root of $$('[data-carousel]')) {
    const track = root.querySelector<HTMLElement>('[data-carousel-track]')!;
    const slides = Array.from(track.children) as HTMLElement[];
    const dotsWrap = root.querySelector<HTMLElement>('[data-carousel-dots]');
    let dots: HTMLButtonElement[] = [];

    const step = () => slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || '0');
    const maxIndex = () => Math.max(0, Math.round((track.scrollWidth - track.clientWidth) / step()));
    const current = () => Math.min(maxIndex(), Math.round(track.scrollLeft / step()));
    const goTo = (i: number) => {
      const max = maxIndex();
      const index = i < 0 ? max : i > max ? 0 : i;
      track.scrollTo({ left: index * step(), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    };

    const buildDots = () => {
      if (!dotsWrap) return;
      const total = maxIndex() + 1;
      if (dots.length === total) return;
      dotsWrap.replaceChildren();
      dots = Array.from({ length: total }, (_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'carousel-dot';
        b.setAttribute('aria-label', `Go to slide ${i + 1}`);
        b.addEventListener('click', () => goTo(i), { signal });
        dotsWrap.append(b);
        return b;
      });
      dotsWrap.hidden = total < 2;
    };
    const sync = () => {
      const i = current();
      dots.forEach((d, n) => d.setAttribute('aria-current', String(n === i)));
    };

    root.querySelector('[data-carousel-prev]')?.addEventListener('click', () => goTo(current() - 1), { signal });
    root.querySelector('[data-carousel-next]')?.addEventListener('click', () => goTo(current() + 1), { signal });
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true, signal });
    window.addEventListener('resize', () => (buildDots(), sync()), { passive: true, signal });
    buildDots();
    sync();

    if (root.hasAttribute('data-autoplay') && !prefersReducedMotion()) {
      let timer: number | undefined;
      const stop = () => window.clearInterval(timer);
      const start = () => {
        stop();
        timer = window.setInterval(() => goTo(current() + 1), 7000);
      };
      root.addEventListener('mouseenter', stop, { signal });
      root.addEventListener('mouseleave', start, { signal });
      root.addEventListener('focusin', stop, { signal });
      root.addEventListener('focusout', start, { signal });
      track.addEventListener('pointerdown', stop, { signal });
      document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()), { signal });
      signal.addEventListener('abort', stop);
      start();
    }
  }
}

/* ---------- Enquiry form: composes an email, so no server is needed ---------- */
function mailtoForms(signal: AbortSignal) {
  for (const form of $$<HTMLFormElement>('[data-mailto-form]')) {
    form.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const subject = `${data.get('topic') || 'Enquiry'}: ${data.get('name')}`;
        const body = [
          `Name: ${data.get('name')}`,
          `Email: ${data.get('email')}`,
          `Phone: ${data.get('phone') || '-'}`,
          `Topic: ${data.get('topic')}`,
          `Grade of interest: ${data.get('grade') || '-'}`,
          '',
          String(data.get('message') || ''),
        ].join('\n');
        window.location.href = `mailto:${form.dataset.mailtoForm}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        const note = form.querySelector<HTMLElement>('[data-form-note]');
        if (note) {
          note.hidden = false;
          if (!prefersReducedMotion()) gsap.fromTo(note, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' });
        }
      },
      { signal },
    );
  }
}

/* ---------- Staff directory: search as you type + group chips ---------- */
function directory(signal: AbortSignal) {
  const root = document.querySelector<HTMLElement>('[data-directory]');
  if (!root) return;
  if (!prefersReducedMotion()) void loadFlip();
  const input = root.querySelector<HTMLInputElement>('[data-directory-search]');
  const chips = $$<HTMLButtonElement>('[data-directory-group]', root);
  const people = $$('[data-person]', root);
  const sections = $$('[data-directory-section]', root);
  const count = root.querySelector<HTMLElement>('[data-directory-count]');
  const empty = root.querySelector<HTMLElement>('[data-directory-empty]');
  let group = 'all';

  const apply = (animate = true) => {
    const terms = (input?.value ?? '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    const change = () => {
      for (const person of people) {
        const haystack = person.dataset.search ?? '';
        const match = (group === 'all' || person.dataset.group === group) && terms.every((t) => haystack.includes(t));
        person.hidden = !match;
        if (match) shown++;
      }
      for (const section of sections) section.hidden = !$$('[data-person]', section).some((p) => !p.hidden);
      if (empty) empty.hidden = shown > 0;
    };
    if (animate) flipLayout(people, change);
    else {
      change();
      ScrollTrigger.refresh();
    }
    if (count) count.textContent = `${shown} ${shown === 1 ? 'person' : 'people'}`;
  };

  input?.addEventListener('input', () => apply(false), { signal });
  for (const chip of chips) {
    chip.addEventListener(
      'click',
      () => {
        group = chip.dataset.directoryGroup!;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        apply();
      },
      { signal },
    );
  }
  root.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault(), { signal });
  apply(false);
}

/* ---------- Calendar: month grid, today marker, past and next-up dates ---------- */
function markEvents(root: ParentNode, today: string) {
  const events = $$('[data-event]', root);
  let next: HTMLElement | undefined;
  for (const ev of events) {
    const past = (ev.dataset.end ?? '') < today;
    ev.classList.toggle('is-past', past);
    ev.classList.remove('is-next', 'is-now');
    if (!past && !next) next = ev;
  }
  if (next) next.classList.add((next.dataset.start ?? '') <= today ? 'is-now' : 'is-next');
}

function calendar(signal: AbortSignal) {
  const root = document.querySelector<HTMLElement>('[data-calendar]');
  if (!root) return;
  const today = todayInRiyadh();
  markEvents(root, today);

  // Year strip "today" marker.
  const strip = root.querySelector<HTMLElement>('[data-year-strip]');
  const marker = strip?.querySelector<HTMLElement>('[data-today-marker]');
  if (strip && marker) {
    const start = Date.parse(strip.dataset.start!);
    const end = Date.parse(strip.dataset.end!);
    const now = Date.parse(today);
    if (now >= start && now <= end) {
      marker.style.left = `${((now - start) / (end - start)) * 100}%`;
      marker.hidden = false;
    } else {
      marker.hidden = true;
    }
  }

  // Month grid.
  const grid = root.querySelector<HTMLElement>('[data-cal-grid]');
  if (!grid) return;
  const months = $$('[data-cal-month]', grid);
  const label = grid.querySelector<HTMLElement>('[data-cal-label]');
  const prev = grid.querySelector<HTMLButtonElement>('[data-cal-prev]');
  const next = grid.querySelector<HTMLButtonElement>('[data-cal-next]');
  const thisMonth = today.slice(0, 7);
  let index = months.findIndex((m) => m.dataset.calMonth === thisMonth);
  if (index < 0) index = thisMonth < (months[0]?.dataset.calMonth ?? '') ? 0 : months.length - 1;

  const show = (i: number, direction = 0) => {
    index = Math.max(0, Math.min(months.length - 1, i));
    months.forEach((m, n) => (m.hidden = n !== index));
    if (label) label.textContent = months[index].dataset.calLabel ?? '';
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === months.length - 1;
    if (direction && !prefersReducedMotion()) {
      gsap.fromTo(months[index], { opacity: 0, x: direction * 24 }, { opacity: 1, x: 0, duration: 0.45, ease: 'expo.out', clearProps: 'transform' });
    }
  };

  grid.querySelector(`[data-date="${today}"]`)?.classList.add('is-today');
  prev?.addEventListener('click', () => show(index - 1, -1), { signal });
  next?.addEventListener('click', () => show(index + 1, 1), { signal });
  grid.hidden = false;
  show(index);

  // Picking a day jumps to its entry in the agenda and highlights it briefly.
  grid.addEventListener(
    'click',
    (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const entry = link && document.getElementById(link.hash.slice(1));
      if (!entry) return;
      if (entry.hidden) document.querySelector<HTMLButtonElement>('[data-filter-value="all"]')?.click();
      entry.classList.remove('is-flash');
      void entry.offsetWidth;
      entry.classList.add('is-flash');
    },
    { signal },
  );
}

/** "Upcoming dates" lists: hide dates that have passed since the build, show the next N. */
function upcoming() {
  const today = todayInRiyadh();
  for (const list of $$('[data-upcoming]')) {
    const limit = Number(list.dataset.upcoming) || 4;
    let shown = 0;
    for (const item of $$('[data-event]', list)) {
      const keep = (item.dataset.end ?? '') >= today && shown < limit;
      item.hidden = !keep;
      if (keep) shown++;
    }
    markEvents(list, today);
    const empty = list.parentElement?.querySelector<HTMLElement>('[data-upcoming-empty]');
    if (empty) empty.hidden = shown > 0;
  }
}

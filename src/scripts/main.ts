// Entry point for all client-side behaviour. Every page works without
// JavaScript; this adds menus, filters, the calendar, and the motion layer.
//
// Astro's <ClientRouter /> swaps the <body> on navigation, so everything is
// set up per page (boot) and torn down before the next swap.
import { initMotion } from './motion';
import { initOnce, initPage } from './ui';

declare global {
  interface Window {
    __nwisRevealTimer?: number;
  }
}

// Classes on <html> that must survive navigation (the router replaces root attributes).
const PERSISTENT_CLASSES = ['js', 'motion-failed'];

let teardown: Array<() => void> = [];
let firstLoad = true;

function boot() {
  // The first page boots on DOM ready. Astro also fires astro:page-load on
  // window load for that same page, so skip bodies that already booted.
  if (document.body.dataset.booted === 'true') return;
  document.body.dataset.booted = 'true';

  const controller = new AbortController();
  teardown.push(() => controller.abort());

  try {
    teardown.push(initPage(controller.signal));
  } catch (error) {
    console.error('[nwis] interface setup failed', error);
  }

  try {
    teardown.push(initMotion({ firstLoad }));
    window.clearTimeout(window.__nwisRevealTimer);
  } catch (error) {
    console.error('[nwis] motion setup failed', error);
    document.documentElement.classList.add('motion-failed');
  }

  firstLoad = false;
}

initOnce();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

document.addEventListener('astro:page-load', boot);

document.addEventListener('astro:before-swap', (event) => {
  for (const fn of teardown) {
    try {
      fn();
    } catch (error) {
      console.error('[nwis] teardown failed', error);
    }
  }
  teardown = [];

  const next = event.newDocument.documentElement;
  for (const name of PERSISTENT_CLASSES) {
    if (document.documentElement.classList.contains(name)) next.classList.add(name);
  }
});

// Entry point for all client-side behaviour. Every page works without
// JavaScript; this adds menus, filters, the calendar, and the motion layer.
//
// Astro's <ClientRouter /> swaps the <body> on navigation, so everything is
// set up per page (boot) and torn down before the next swap.
import { initMotion } from './motion';
import { initOnce, initPage } from './ui';
import { initGlobes } from './globe';
import { initChat } from './chat';

declare global {
  interface Window {
    __nwisRevealTimer?: number;
  }
}

// Classes and custom properties on <html> that must survive navigation
// (the router replaces the root element's attributes on every swap).
const PERSISTENT_CLASSES = ['js', 'motion-failed', 'motion-paused'];
const PERSISTENT_PROPERTIES = ['--vt-x', '--vt-y', '--vt-r'];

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
    teardown.push(initChat(controller.signal));
  } catch (error) {
    console.error('[nwis] chat setup failed', error);
  }

  try {
    teardown.push(initMotion({ firstLoad }));
    window.clearTimeout(window.__nwisRevealTimer);
  } catch (error) {
    console.error('[nwis] motion setup failed', error);
    document.documentElement.classList.add('motion-failed');
  }

  try {
    teardown.push(initGlobes());
  } catch (error) {
    console.error('[nwis] globe setup failed', error);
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

  const current = document.documentElement;
  const next = event.newDocument.documentElement;
  for (const name of PERSISTENT_CLASSES) {
    if (current.classList.contains(name)) next.classList.add(name);
  }
  for (const property of PERSISTENT_PROPERTIES) {
    const value = current.style.getPropertyValue(property);
    if (value) next.style.setProperty(property, value);
  }
});

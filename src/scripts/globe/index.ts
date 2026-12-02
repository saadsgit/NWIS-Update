// Loads the Three.js globe only on pages that have one ([data-globe3d]) and
// only when it can run: WebGL available and no Save-Data request. Until it is
// ready (or if it can't run), the SVG globe inside the stage stays visible.

type Connection = { saveData?: boolean };

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the probe context straight away
    return !!gl;
  } catch {
    return false;
  }
}

export function initGlobes(): () => void {
  const stages = Array.from(document.querySelectorAll<HTMLElement>('[data-globe3d]'));
  if (!stages.length) return () => {};
  if ((navigator as Navigator & { connection?: Connection }).connection?.saveData || !webglAvailable()) return () => {};

  let cancelled = false;
  const teardowns: Array<() => void> = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Wait until the browser is idle so the hero text and intro animation come first.
  // (Safari has no requestIdleCallback; fall back to a short timeout there.)
  const idle = (fn: () => void) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 1200 });
    else setTimeout(fn, 200);
  };

  new Promise<void>((resolve) => idle(resolve))
    .then(() => (cancelled ? null : import('./globe')))
    .then((module) => {
      if (!module) return;
      const { mountGlobe } = module;
      if (cancelled) return;
      for (const stage of stages) {
        const teardown = mountGlobe(stage, {
          reducedMotion,
          pointerArea: stage.closest<HTMLElement>('section'),
          onReady: () => stage.classList.add('is-ready'),
        });
        if (teardown) teardowns.push(teardown);
      }
    })
    .catch((error) => console.error('[nwis] globe failed to load', error));

  return () => {
    cancelled = true;
    teardowns.forEach((fn) => fn());
  };
}

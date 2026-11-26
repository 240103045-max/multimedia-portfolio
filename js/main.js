import { mountAnimations } from './animations.js';
import { mountTraces } from './canvas.js';
import { mountNavigation } from './transitions.js';

mountNavigation();

const stage = document.querySelector('#stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let motion;
let firstVisit = true;

async function applyMotionPreference() {
  motion?.abort();
  if (!stage || reduced.matches) {
    firstVisit = false;
    return;
  }

  const controller = new AbortController();
  motion = controller;
  const { signal } = controller;
  mountAnimations(signal, firstVisit);
  firstVisit = false;
  mountTraces(stage, signal);
  try {
    const { mountScene } = await import('./scene3d.js');
    if (!signal.aborted) mountScene(stage, signal);
  } catch {
    // The static sculpture remains available when WebGL cannot initialize.
  }
}

reduced.addEventListener('change', applyMotionPreference);
window.addEventListener('pagehide', () => motion?.abort());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) applyMotionPreference();
});

applyMotionPreference();

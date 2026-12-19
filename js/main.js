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
  if (!stage) {
    firstVisit = false;
    return;
  }

  const controller = new AbortController();
  motion = controller;
  const { signal } = controller;
  if (!reduced.matches) mountAnimations(signal, firstVisit);
  firstVisit = false;
  if (!reduced.matches) mountTraces(stage, signal);
  try {
    const { mountScene } = await import('./scene3d.js?v=6');
    if (!signal.aborted) await mountScene(stage, signal, reduced.matches);
  } catch {
    if (!signal.aborted) stage.querySelector('#scene-state').textContent = 'MODEL UNAVAILABLE';
  }
}

reduced.addEventListener('change', applyMotionPreference);
window.addEventListener('pagehide', () => motion?.abort());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) applyMotionPreference();
});

applyMotionPreference();

if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate(
        [{ opacity: .65, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 550, easing: 'cubic-bezier(.22,.61,.36,1)' },
      );
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.discipline, .media-slot, .video-project, .feature-3d, .about-heading, .about-portrait, .about-body, .home-contact').forEach(node => observer.observe(node));
}

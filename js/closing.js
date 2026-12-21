const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const refresh = [];
let paused = false;
let target = 0;
let glide = 0;
let previous = 0;

function stopGlide() {
  cancelAnimationFrame(glide);
  glide = 0;
}

function toggleMotion() {
  paused = !paused;
  stopGlide();
  refresh.forEach(sync => sync());
}

// Ease wheel input only. Native touch, anchor links and keyboard scrolling stay independent.
function step(now) {
  const distance = target - scrollY;
  const alpha = 1 - Math.exp(-Math.max(8, now - previous) / 102);
  previous = now;
  const done = Math.abs(distance) <= 1;
  const advance = Math.sign(distance) * Math.max(1, Math.abs(distance) * alpha);
  const before = scrollY;
  window.scrollTo({ top: done ? target : scrollY + advance, behavior: 'instant' });
  glide = done || scrollY === before ? 0 : requestAnimationFrame(step);
}

window.addEventListener('wheel', event => {
  if (paused || reduced.matches || !event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
    stopGlide();
    return;
  }
  const unit = [1, 16, innerHeight][event.deltaMode] || 1;
  const limit = Math.max(0, document.documentElement.scrollHeight - innerHeight);
  if (!glide) target = scrollY;
  if ((target - scrollY) * event.deltaY < 0) target = scrollY;
  target = Math.min(limit, Math.max(0, target + event.deltaY * unit));
  event.preventDefault();
  if (!glide) {
    previous = performance.now();
    glide = requestAnimationFrame(step);
  }
}, { passive: false });

for (const type of ['keydown', 'pointerdown', 'touchstart', 'resize', 'pagehide', 'hashchange']) {
  window.addEventListener(type, stopGlide, { passive: true });
}
reduced.addEventListener('change', stopGlide);

for (const section of document.querySelectorAll('.opening, .closing')) {
  const button = section.querySelector('button');
  let visible = false;
  let frame = 0;

  function update() {
    frame = 0;
    const rect = section.getBoundingClientRect();
    if (section.id !== 'contact') {
      const scrolled = Math.min(1, Math.max(0, -rect.top / rect.height));
      section.style.setProperty('--radius', 124 / Math.sqrt(Math.max(.01, 1 - scrolled)) + '%');
      return;
    }
    const progress = Math.max(0, Math.min(1, (innerHeight - rect.top) / Math.min(innerHeight, rect.height)));
    const remaining = 1 - progress;
    section.style.setProperty('--depth', Math.max(1, Math.min(innerWidth * .072, innerHeight * .1) * remaining) + 'px');
    section.style.setProperty('--lift', -Math.min(innerHeight, rect.height) * .38 * remaining + 'px');
    section.style.setProperty('--drift', Math.min(innerWidth * .09, 110) * remaining + 'px');
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function sync() {
    button.hidden = reduced.matches;
    button.textContent = paused ? 'Resume motion' : 'Pause motion';
    const active = visible && !paused && !reduced.matches;
    section.classList.toggle('moving', active);
    if (active) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    } else {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      section.style.removeProperty('--radius');
      section.style.removeProperty('--lift');
      section.style.removeProperty('--depth');
      section.style.removeProperty('--drift');
    }
  }

  button.addEventListener('click', toggleMotion);
  refresh.push(sync);
  reduced.addEventListener('change', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '80px' }).observe(section);
}
